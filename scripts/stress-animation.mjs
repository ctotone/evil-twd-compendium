const MODULE_ID = "evil-twd-compendium";
const IMAGE_URL = new URL("../assets/animation/Merder.png", import.meta.url).href;
const SOUND_URL = new URL("../assets/animation/son_merder.mp3", import.meta.url).href;
const DURATION = 5_000;
const SOUND_VOLUME = 0.2;
const PLAY_QUERY = `${MODULE_ID}.playStressAnimation`;
const SOURCE_FLAG = "stressAnimationSource";
const BUTTON_CLASS = "evil-twd-play-stress-animation";
const CHAT_RENDER_TIMEOUT = 15_000;

let animationQueue = Promise.resolve();

Hooks.once("ready", () => {
  if (game.system.id !== "twdu") return;

  Hooks.on("createChatMessage", onCreateChatMessage);
  Hooks.on("renderChatMessageHTML", onRenderChatMessage);
  CONFIG.queries[PLAY_QUERY] = ({ messageId }, { user }) => {
    if (!user.isGM || !getVisibleStressRoll(messageId)) return false;
    enqueueAnimation(() => Boolean(getVisibleStressRoll(messageId)));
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
  if (!game.user.isActiveGM || !message.isContentVisible || !message.rolls.some(hasNewStressOne)) return;
  try {
    await waitForRollCard(message.id);
    if (!game.user.isActiveGM || !getVisibleStressRoll(message.id)) return;
    await ChatMessage.create({
      speaker: { ...message.speaker },
      whisper: ChatMessage.getWhisperRecipients("GM").filter(user => canSeeRoll(user, message)).map(user => user.id),
      content: `<div class="chat-card">
        <div class="card-content group">
          <div class="walker center header p-1">Tu as merdé !</div>
          <p class="m-1">Un dé de stress a fait 1.</p>
          <div class="dice-buttons">
            <button type="button" class="dice-button ${BUTTON_CLASS}">Déclencher l’animation « Tu as merdé »</button>
          </div>
        </div>
      </div>`,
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
    const rollMessage = getVisibleStressRoll(messageId);
    if (!rollMessage) {
      ui.notifications.warn("Le jet de stress associé à cette carte est indisponible.");
      return;
    }

    button.disabled = true;
    try {
      const recipients = game.users.filter(user => user.active && user.id !== game.user.id && canSeeRoll(user, rollMessage));
      await Promise.all([
        enqueueAnimation(() => Boolean(getVisibleStressRoll(messageId))),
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
  const sound = new Audio(SOUND_URL);
  sound.preload = "auto";
  sound.volume = SOUND_VOLUME;
  await image.decode();
  if (!canDisplay()) return;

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
    sound.play().catch(error => {
      if (error.name !== "AbortError") console.warn(`${MODULE_ID} | Stress animation sound`, error);
    });
    await fade.finished;
  } finally {
    sound.pause();
    overlay.remove();
  }
}
