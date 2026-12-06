const MODULE_ID = "evil-twd-compendium";
const IMAGE_URL = new URL("../assets/animation/merder.png", import.meta.url).href;
const SOUND_URL = new URL("../assets/animation/son_merder.mp3", import.meta.url).href;
const DURATION = 5_000;
const SOUND_VOLUME = 0.2;
const DICE_WAIT_LIMIT = 12_000;

const playedMessages = new Set();
let animationQueue = Promise.resolve();

Hooks.once("ready", () => {
  if (game.system.id !== "twdu") return;

  Hooks.on("createChatMessage", onCreateChatMessage);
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

function onCreateChatMessage(message) {
  if (!message.isContentVisible || playedMessages.has(message.id)) return;
  if (!message.rolls.some(hasNewStressOne)) return;
  playedMessages.add(message.id);

  const diceAnimation = waitForDiceAnimation(message.id);
  enqueueAnimation(() => game.messages.get(message.id)?.isContentVisible, diceAnimation);
}

async function waitForDiceAnimation(messageId) {
  const dice3d = game.dice3d;
  if (!dice3d?.waitFor3DAnimationByMessageID) return;

  let timeout;
  try {
    await Promise.race([
      dice3d.waitFor3DAnimationByMessageID(messageId),
      new Promise(resolve => { timeout = setTimeout(resolve, DICE_WAIT_LIMIT); })
    ]);
  } catch (error) {
    console.warn(`${MODULE_ID} | Dice So Nice`, error);
  } finally {
    clearTimeout(timeout);
  }
}

function enqueueAnimation(canDisplay, diceAnimation) {
  animationQueue = animationQueue.then(async () => {
    await diceAnimation;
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
