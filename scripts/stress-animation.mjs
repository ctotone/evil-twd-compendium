const MODULE_ID = "evil-twd-compendium";
const IMAGE_URL = new URL("../assets/animation/Merder.png", import.meta.url).href;
const SOUND_URL = new URL("../assets/animation/son_merder.mp3", import.meta.url).href;
const DURATION = 5_000;
const LEGACY_SETTINGS = "stressAnimation";
const MODE_SETTING = "stressAnimationMode";
const VOLUME_SETTING = "stressAnimationVolume";
const MODES = { card: "Carte de chat", automatic: "Lancement automatique", disabled: "Désactivé" };
const PLAY_QUERY = `${MODULE_ID}.playStressAnimation`;
const SOURCE_FLAG = "stressAnimationSource";
const BUTTON_CLASS = "evil-twd-play-stress-animation";
const CHAT_RENDER_TIMEOUT = 15_000;

let animationQueue = Promise.resolve();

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
    const modeRow = html.querySelector(`[name="${MODULE_ID}.${MODE_SETTING}"]`)?.closest(".form-group");
    const volumeRow = html.querySelector(`[name="${MODULE_ID}.${VOLUME_SETTING}"]`)?.closest(".form-group");
    if (!modeRow || !volumeRow || modeRow.closest(".evil-twd-animation-settings")) return;

    const fieldset = document.createElement("fieldset");
    fieldset.className = "evil-twd-animation-settings";
    const legend = document.createElement("legend");
    legend.textContent = "Animation « Tu as merdé »";
    modeRow.before(fieldset);
    fieldset.append(legend, modeRow, volumeRow);
  });
});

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
  const module = game.modules.get(MODULE_ID);
  (module.api ??= {}).previewStressAnimation = () => enqueueAnimation(() => true);
});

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

function enqueueAnimation(canDisplay) {
  animationQueue = animationQueue.then(async () => {
    if (canDisplay()) await showAnimation(canDisplay);
  }).catch(error => console.warn(`${MODULE_ID} | Stress animation`, error));
  return animationQueue;
}

async function showAnimation(canDisplay) {
  const image = new Image();
  image.src = IMAGE_URL;
  image.alt = "";
  image.draggable = false;
  await image.decode();
  if (!canDisplay()) return;
  const volume = game.settings.get(MODULE_ID, VOLUME_SETTING);
  const sound = volume > 0 ? new Audio(SOUND_URL) : null;
  if (sound) sound.volume = volume / 100;

  const overlay = document.createElement("button");
  overlay.type = "button";
  overlay.className = "evil-twd-stress-animation";
  overlay.setAttribute("aria-label", "Fermer l’animation de stress");
  overlay.append(image);

  document.body.append(overlay);

  const fade = overlay.animate([
    { opacity: 0 },
    { opacity: 1, offset: 0.1 },
    { opacity: 1, offset: 0.85 },
    { opacity: 0 }
  ], { duration: DURATION, fill: "both" });
  overlay.addEventListener("click", () => fade.finish(), { once: true });

  try {
    sound?.play().catch(error => {
      if (error.name !== "AbortError") console.warn(`${MODULE_ID} | Stress animation sound`, error);
    });
    await fade.finished;
  } finally {
    sound?.pause();
    overlay.remove();
  }
}
