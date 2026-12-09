const MODULE_ID = "evil-twd-compendium";
const DIRECTORY = `modules/${MODULE_ID}/assets/token/rodeurs`;
const HISTORY_SETTING = "walkerDeploymentHistory";
const DRAG_TYPE = `${MODULE_ID}.walker`;
const HISTORY_LENGTH = 39;
let pending = Promise.resolve();

export function startWalkerDrag(event) {
  if (!game.user.isGM || !event.dataTransfer) return;
  event.dataTransfer.setData("text/plain", JSON.stringify({ type: DRAG_TYPE }));
  event.dataTransfer.effectAllowed = "copy";
}

export function registerWalkerDeployment() {
  game.settings.register(MODULE_ID, HISTORY_SETTING, {
    scope: "world",
    config: false,
    type: Array,
    default: []
  });
  Hooks.on("dropCanvasData", (board, data, event) => {
    if (data.type !== DRAG_TYPE) return;
    if (!game.user.isGM || !board.ready || !board.scene
        || !board.dimensions.rect.contains(data.x, data.y)) return false;
    const scene = board.scene;
    const point = { x: data.x, y: data.y };
    const snap = !event.shiftKey;
    pending = pending.then(() => deployWalker(scene, point, snap)).catch(error => {
      console.error(MODULE_ID, "Déploiement de rôdeur", error);
      ui.notifications.error(error.message || "Impossible de déployer le rôdeur.");
    });
    return false;
  });
}

// If the library becomes smaller than the exclusion window, relax it only
// as much as needed to avoid a dead end (oldest asset becomes eligible first).
export function chooseWalkerAsset(files, history, random = Math.random) {
  const assets = [...new Set(files)];
  if (!assets.length) return null;
  const recent = history.slice(-HISTORY_LENGTH);
  let candidates = assets.filter(asset => !recent.includes(asset));
  while (!candidates.length && recent.length) {
    recent.shift();
    candidates = assets.filter(asset => !recent.includes(asset));
  }
  return candidates[Math.floor(random() * candidates.length)];
}

async function deployWalker(scene, point, snap) {
  if (canvas.scene !== scene || !canvas.ready) return;
  const picker = CONFIG.ux?.FilePicker ?? foundry.applications.apps.FilePicker;
  const listing = await picker.browse("data", DIRECTORY);
  const files = listing.files.filter(path => /\.(png|webp|jpe?g|avif|svg)$/i.test(path));
  const history = game.settings.get(MODULE_ID, HISTORY_SETTING);
  const asset = chooseWalkerAsset(files, history);
  if (!asset) throw new Error("Aucun visuel de rôdeur disponible.");
  if (canvas.scene !== scene || !canvas.ready) return;

  const TokenDocument = foundry.utils.getDocumentClass("Token");
  const token = new TokenDocument({
    name: "Rôdeur",
    actorId: null,
    actorLink: false,
    width: 1,
    height: 1,
    texture: { src: asset, scaleX: 1, scaleY: 1 },
    disposition: CONST.TOKEN_DISPOSITIONS.HOSTILE,
    displayName: CONST.TOKEN_DISPLAY_MODES.NONE,
    sort: Math.max(canvas.tokens.getMaxSort() + 1, 0),
    flags: { [MODULE_ID]: { walker: true } }
  }, { parent: scene });
  const position = CONFIG.Token.objectClass._getDropActorPosition(token, point, { snap });
  token.updateSource(position);
  canvas.tokens.activate();
  const created = await TokenDocument.create(token, { parent: scene });
  if (created) await game.settings.set(MODULE_ID, HISTORY_SETTING, [...history, asset].slice(-HISTORY_LENGTH));
}
