const MODULE_ID = "evil-twd-compendium";
const IMAGE_URL = new URL("../assets/animation/Merder.png", import.meta.url).href;
const SOUND_URL = new URL("../assets/animation/son_merder.mp3", import.meta.url).href;
const DURATION = 5_000;
const SESSION_DURATION = 20_000;
const SESSION_REPLACEMENT_FADE = 250;
const LEGACY_SETTINGS = "stressAnimation";
const MODE_SETTING = "stressAnimationMode";
const VOLUME_SETTING = "stressAnimationVolume";
const MODES = { card: "Carte de chat", automatic: "Lancement automatique", disabled: "Désactivé" };
const PLAY_QUERY = `${MODULE_ID}.playStressAnimation`;
const SESSION_PLAY_QUERY = `${MODULE_ID}.playSessionAnimation`;
const SOURCE_FLAG = "stressAnimationSource";
const BUTTON_CLASS = "evil-twd-play-stress-animation";
const CHAT_RENDER_TIMEOUT = 15_000;

let animationQueue = Promise.resolve();
let sessionAnimationController;
let sessionRequest = 0;

Hooks.once("init", () => {
  if (game.system.id !== "twdu") return;
  game.settings.register(MODULE_ID, LEGACY_SETTINGS, {
    scope: "world",
    config: false,
    type: Object,
    default: { mode: "card", volume: 20 }
  });
  game.settings.register(MODULE_ID, MODE_SETTING, {
    name: "Type de lancement",
    scope: "world",
    config: true,
    type: String,
    choices: MODES,
    default: "card"
  });
  game.settings.register(MODULE_ID, VOLUME_SETTING, {
    name: "Volume de l’audio",
    scope: "world",
    config: true,
    type: Number,
    range: { min: 0, max: 100, step: 1 },
    default: 20
  });
  Hooks.on("renderSettingsConfig", (_app, html) => {
    groupSettingsRows(html, [MODE_SETTING, VOLUME_SETTING], "Animation « Tu as merdé »",
      "Règle l’animation proposée ou lancée quand un joueur obtient au moins un 1 sur un dé de stress.");
  });
});

export function groupSettingsRows(html, keys, title, description) {
  const rows = keys.map(key => html.querySelector(`[name="${MODULE_ID}.${key}"]`)?.closest(".form-group"));
  const [first] = rows;
  if (!first || rows.some(row => !row) || first.closest(".evil-twd-settings-group")) return;

  const fieldset = document.createElement("fieldset");
  fieldset.className = "evil-twd-settings-group";
  const legend = document.createElement("legend");
  legend.textContent = title;
  const intro = document.createElement("p");
  intro.className = "evil-twd-settings-description";
  intro.textContent = description;
  first.before(fieldset);
  fieldset.append(legend, intro, ...rows);
  return fieldset;
}

function getStoredSetting(key) {
  return game.settings.storage.get("world").getSetting(`${MODULE_ID}.${key}`);
}

async function migrateAnimationSettings() {
  if (!game.user.isActiveGM || !getStoredSetting(LEGACY_SETTINGS)) return;
  const { mode, volume } = game.settings.get(MODULE_ID, LEGACY_SETTINGS);
  if (!getStoredSetting(MODE_SETTING) && Object.hasOwn(MODES, mode)) {
    await game.settings.set(MODULE_ID, MODE_SETTING, mode);
  }
  if (!getStoredSetting(VOLUME_SETTING) && Number.isInteger(volume) && volume >= 0 && volume <= 100) {
    await game.settings.set(MODULE_ID, VOLUME_SETTING, volume);
  }
}

function getAnimationMode() {
  return game.settings.get(MODULE_ID, MODE_SETTING);
}

Hooks.once("ready", () => {
  if (game.system.id !== "twdu") return;

  migrateAnimationSettings().catch(error => console.warn(`${MODULE_ID} | Migration des réglages d’animation`, error));
  Hooks.on("createChatMessage", onCreateChatMessage);
  Hooks.on("renderChatMessageHTML", onRenderChatMessage);
  CONFIG.queries[PLAY_QUERY] = ({ messageId }, { user }) => {
    if (!user.isGM || getAnimationMode() !== "card" || !getVisibleStressRoll(messageId)) return false;
    enqueueAnimation(() => getAnimationMode() === "card" && Boolean(getVisibleStressRoll(messageId)));
    return true;
  };
  CONFIG.queries[SESSION_PLAY_QUERY] = ({ key }, { user }) => {
    if (!user.isGM) return false;
    const imageUrl = getSessionImageUrl(key);
    if (!imageUrl) return false;
    enqueueSessionAnimation(imageUrl);
    return true;
  };
  const module = game.modules.get(MODULE_ID);
  (module.api ??= {}).previewStressAnimation = () => enqueueAnimation(() => true);
  module.api.playSessionAnimation = playSessionAnimation;
});

function getSessionImageUrl(key) {
  const file = key === "surmonter-peur" ? "fin_session_surmonter_peur.png"
    : /^[1-6]$/.test(key) ? `fin_session_xp_${key}.png` : null;
  return file ? new URL(`../assets/animation/${file}`, import.meta.url).href : null;
}

async function playSessionAnimation(key, { optional = false } = {}) {
  if (!game.user.isGM) return;
  const imageUrl = getSessionImageUrl(key);
  if (!imageUrl) throw new Error("Animation de fin de séance inconnue.");
  const request = ++sessionRequest;

  const image = new Image();
  image.src = imageUrl;
  try {
    await image.decode();
  } catch {
    if (optional) return;
    throw new Error(`Animation indisponible : ${imageUrl.split("/").at(-1)}.`);
  }
  if (request !== sessionRequest) return;

  const recipients = game.users.filter(user => user.active && user.id !== game.user.id);
  await Promise.all([
    enqueueSessionAnimation(imageUrl),
    ...recipients.map(user => user.query(SESSION_PLAY_QUERY, { key }, { timeout: 5000 })
      .catch(error => console.warn(`${MODULE_ID} | Envoi de l’animation de fin de séance`, error)))
  ]);
}

function hasNewStressOne(roll) {
  return roll.dice.some(die => {
    if (die.denomination !== "z") return false;

    // TWDU adds one stress die before rerolling. Its initial result is appended
    // to the old results, and the subsequent rerolls carry the new push index.
    const addedResult = roll.pushed ? die.results.findLast(result => !result.indexPush) : null;
    return die.results.some(result => {
      if (!result.active || result.discarded || result.result !== 1) return false;
      return !roll.pushed || result === addedResult || result.indexPush === roll.pushCount;
    });
  });
}

function getVisibleStressRoll(messageId) {
  const message = game.messages.get(messageId);
  if (message?.isContentVisible && message.rolls.some(hasNewStressOne)) return message;
}

function canSeeRoll(user, message) {
  if (user.id === message.author?.id) return !message.blind || user.isGM;
  return !message.whisper.length || message.whisper.includes(user.id);
}

async function waitForRollCard(messageId) {
  const selector = `.chat-message[data-message-id="${CSS.escape(messageId)}"]:not(.dsn-hide):not([hidden])`;
  const deadline = Date.now() + CHAT_RENDER_TIMEOUT;
  // Foundry posts the message asynchronously, and Dice So Nice can hide it until the dice finish.
  do {
    await new Promise(resolve => setTimeout(resolve, 50));
    if (document.querySelector(selector)) return;
  } while (Date.now() < deadline && game.messages.has(messageId));
}

async function onCreateChatMessage(message) {
  const mode = getAnimationMode();
  if (mode === "disabled" || (mode === "card" && !game.user.isActiveGM)
      || !message.isContentVisible || !message.rolls.some(hasNewStressOne)) return;
  try {
    await waitForRollCard(message.id);
    const canDisplay = () => getAnimationMode() === mode && Boolean(getVisibleStressRoll(message.id));
    if (!canDisplay()) return;
    if (mode === "automatic") {
      await enqueueAnimation(canDisplay);
      return;
    }
    if (!game.user.isActiveGM) return;
    const characterName = foundry.utils.escapeHTML(message.speakerActor?.name || message.speaker.alias || "Le personnage");
    await ChatMessage.create({
      speaker: { ...message.speaker },
      whisper: ChatMessage.getWhisperRecipients("GM").filter(user => canSeeRoll(user, message)).map(user => user.id),
      content: `<section class="twdu chat-card evil-twd-stress-card">
        <h2 class="walker">${characterName}<br>a merdé</h2>
        <div class="card-buttons">
          <button type="button" class="${BUTTON_CLASS}">Déclencher l’animation « Tu as merdé »</button>
        </div>
      </section>`,
      flags: { [MODULE_ID]: { [SOURCE_FLAG]: message.id } }
    });
  } catch (error) {
    console.warn(`${MODULE_ID} | Carte d’animation de stress`, error);
  }
}

function onRenderChatMessage(message, html) {
  if (!game.user.isGM || !message.isContentVisible) return;
  const messageId = message.getFlag(MODULE_ID, SOURCE_FLAG);
  const button = html.querySelector(`.${BUTTON_CLASS}`);
  if (!messageId || !button) return;
  button.addEventListener("click", async () => {
    if (getAnimationMode() !== "card") {
      ui.notifications.info("Le lancement depuis une carte est disponible en mode Carte de chat.");
      return;
    }
    const rollMessage = getVisibleStressRoll(messageId);
    if (!rollMessage) {
      ui.notifications.warn("Le jet de stress associé à cette carte est indisponible.");
      return;
    }

    button.disabled = true;
    try {
      const recipients = game.users.filter(user => user.active && user.id !== game.user.id && canSeeRoll(user, rollMessage));
      await Promise.all([
        enqueueAnimation(() => getAnimationMode() === "card" && Boolean(getVisibleStressRoll(messageId))),
        ...recipients.map(user => user.query(PLAY_QUERY, { messageId }, { timeout: 5000 })
          .catch(error => console.warn(`${MODULE_ID} | Envoi de l’animation de stress`, error)))
      ]);
    } finally {
      button.disabled = false;
    }
  });
}

function enqueueSessionAnimation(imageUrl) {
  // A newer session animation supersedes both the displayed and pending one.
  sessionAnimationController?.abort();
  const controller = new AbortController();
  sessionAnimationController = controller;
  return enqueueAnimation(() => !controller.signal.aborted, {
    imageUrl,
    soundUrl: null,
    closeLabel: "Fermer l’animation de fin de séance",
    duration: SESSION_DURATION,
    signal: controller.signal
  });
}

function enqueueAnimation(canDisplay, options) {
  animationQueue = animationQueue.then(async () => {
    if (canDisplay()) await showAnimation(canDisplay, options);
  }).catch(error => console.warn(`${MODULE_ID} | Animation`, error));
  return animationQueue;
}

async function showAnimation(canDisplay, {
  imageUrl = IMAGE_URL,
  soundUrl = SOUND_URL,
  closeLabel = "Fermer l’animation de stress",
  duration = DURATION,
  signal
} = {}) {
  const image = new Image();
  image.src = imageUrl;
  image.alt = "";
  image.draggable = false;
  let abort;
  const cancelled = signal && new Promise(resolve => {
    abort = () => resolve(false);
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  });
  const decode = image.decode().then(() => true);
  let overlay, fade, sound;
  try {
    if (!(await (cancelled ? Promise.race([decode, cancelled]) : decode)) || !canDisplay()) return;
    const volume = soundUrl ? game.settings.get(MODULE_ID, VOLUME_SETTING) : 0;
    sound = volume > 0 ? new Audio(soundUrl) : null;
    if (sound) sound.volume = volume / 100;
  
    overlay = document.createElement("button");
    overlay.type = "button";
    overlay.className = "evil-twd-stress-animation";
    overlay.setAttribute("aria-label", closeLabel);
    overlay.append(image);
  
    document.body.append(overlay);
  
    fade = overlay.animate([
      { opacity: 0 },
      { opacity: 1, offset: 0.1 },
      { opacity: 1, offset: 0.85 },
      { opacity: 0 }
    ], { duration, fill: "both" });
    overlay.addEventListener("click", () => fade.finish(), { once: true });

    sound?.play().catch(error => {
      if (error.name !== "AbortError") console.warn(`${MODULE_ID} | Stress animation sound`, error);
    });
    await (cancelled ? Promise.race([fade.finished, cancelled]) : fade.finished);
  } finally {
    signal?.removeEventListener("abort", abort);
    sound?.pause();
    if (signal?.aborted && overlay && fade) {
      const opacity = getComputedStyle(overlay).opacity;
      overlay.style.pointerEvents = "none";
      fade.cancel();
      const exit = overlay.animate([{ opacity }, { opacity: 0 }], {
        duration: SESSION_REPLACEMENT_FADE,
        easing: "ease-out",
        fill: "both"
      });
      let timeout;
      try {
        // Do not block the next animation if the browser suspends rendering.
        await Promise.race([
          exit.finished,
          new Promise(resolve => {
            timeout = setTimeout(resolve, SESSION_REPLACEMENT_FADE + 50);
          })
        ]);
      } finally {
        clearTimeout(timeout);
        exit.cancel();
        overlay.remove();
      }
    } else overlay?.remove();
  }
}
