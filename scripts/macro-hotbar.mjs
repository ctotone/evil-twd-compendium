import { migrateWorldMacros } from "./macro-migration.mjs";

const MODULE_ID = "evil-twd-compendium";
const MACRO_PACK = `${MODULE_ID}.twd-macros`;
const SHORTCUT_FLAG = "hotbarShortcutHandled";
const FIRST_PAGE_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SHORTCUTS = {
  gm: { id: "OPaeAR6nzXsL2gRE", name: "MJ - Console MJ" },
  player: { id: "aEXLmaYbjAl1Dnwd", name: "Console joueur", previousName: "D6 / 66 / 666" }
};

let pending = Promise.resolve();

Hooks.once("ready", () => {
  if (game.system.id !== "twdu") return;

  if (game.user.isActiveGM) {
    queueTask(migrateWorldMacros, "Migration des macros");
    for (const user of game.users) queueShortcut(user.id);
  }

  Hooks.on("userConnected", (user, connected) => {
    if (!game.user.isActiveGM) return;
    if (user.isGM) queueTask(migrateWorldMacros, "Migration des macros");
    if (connected) queueShortcut(user.id);
  });
});

function queueShortcut(userId) {
  queueTask(() => placeShortcut(userId), `Installation du raccourci (${userId})`);
}

function queueTask(task, description) {
  pending = pending.then(task).catch(error => {
    console.warn(`${MODULE_ID} | ${description}`, error);
  });
}

async function placeShortcut(userId) {
  const user = game.users.get(userId);
  if (!game.user.isActiveGM || !user || user.isBanned || user.getFlag(MODULE_ID, SHORTCUT_FLAG)) return;

  const shortcut = user.isGM ? SHORTCUTS.gm : SHORTCUTS.player;
  const pack = game.packs.get(MACRO_PACK);
  if (!pack) throw new Error(`Compendium introuvable (${MACRO_PACK})`);

  const sourceUuid = pack.getUuid(shortcut.id);
  const update = { [`flags.${MODULE_ID}.${SHORTCUT_FLAG}`]: true };
  let slot = findShortcutSlot(user, shortcut, sourceUuid);
  if (slot !== undefined) {
    const source = await pack.getDocument(shortcut.id);
    if (!source) throw new Error(`Macro introuvable (${shortcut.name})`);
    if (!game.user.isActiveGM) return;

    const macro = await getWorldMacro(user, source);
    // L'import peut prendre du temps. Relire la barre avant de choisir la case.
    slot = findShortcutSlot(user, shortcut, sourceUuid);
    if (slot !== undefined) update[`hotbar.${slot}`] = macro.id;
  }

  // La case et le marqueur sont enregistrés ensemble pour respecter un retrait ultérieur.
  if (game.user.isActiveGM && !user.getFlag(MODULE_ID, SHORTCUT_FLAG)) await user.update(update);
}

function findShortcutSlot(user, shortcut, sourceUuid) {
  const hasShortcut = Object.values(user.hotbar).some(id => {
    const macro = game.macros.get(id);
    return macro && (macro.name === shortcut.name || macro.name === shortcut.previousName
      || macro._stats?.compendiumSource === sourceUuid);
  });
  if (!hasShortcut) return FIRST_PAGE_SLOTS.find(slot => !(slot in user.hotbar));
}

async function getWorldMacro(user, source) {
  const existing = game.macros.find(macro => macro.name === source.name && macro.type === source.type
    && macro.command === source.command && macro.canUserExecute(user));
  if (existing) return existing;

  const data = game.macros.fromCompendium(source, {clearFolder: true});
  const levels = CONST.DOCUMENT_OWNERSHIP_LEVELS;
  data.ownership.default = user.isGM ? levels.NONE : levels.LIMITED;
  const macro = await game.macros.documentClass.create(data, {fromCompendium: true});
  if (!macro?.canUserExecute(user)) throw new Error(`Macro indisponible pour ce compte (${source.name})`);
  return macro;
}
