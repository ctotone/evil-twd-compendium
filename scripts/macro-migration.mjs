import { legacyMacroCommands } from "./legacy-macro-commands.mjs";

const PACK_ID = "evil-twd-compendium.twd-macros";
const SOURCE_PREFIX = `Compendium.${PACK_ID}.`;
const LAUNCHER_START = 'const module = game.modules.get("evil-twd-compendium");';
const PLAYER_CONSOLE_ID = "aEXLmaYbjAl1Dnwd";
const PREVIOUS_PLAYER_NAME = "D6 / 66 / 666";

export async function migrateWorldMacros() {
  if (!game.user.isActiveGM) return;
  const pack = game.packs.get(PACK_ID);
  if (!pack) return;
  let needsSecureContext = false;
  for (const macro of game.macros) {
    if (macro.type !== "script") continue;
    const sourceId = getSourceId(macro);
    if (!sourceId) continue;
    const previous = macro.command;
    const normalized = normalizeCommand(previous);
    const launcher = normalized.startsWith(LAUNCHER_START);
    if (launcher && sourceId !== PLAYER_CONSOLE_ID) continue;

    try {
      if (!launcher && !globalThis.crypto?.subtle) {
        needsSecureContext = true;
        continue;
      }
      const source = await pack.getDocument(sourceId);
      if (!source?.command.startsWith(LAUNCHER_START)) continue;
      if (launcher) {
        const previousLauncher = source.command.replaceAll("openPlayerConsole", "openDiceRoller");
        if (normalized !== normalizeCommand(source.command) && normalized !== normalizeCommand(previousLauncher)) continue;
      } else if (!legacyMacroCommands[sourceId].includes(await digest(previous))) {
        continue;
      }

      if (!game.user.isActiveGM) return;
      if (macro.command !== previous) continue;
      const update = {};
      if (previous !== source.command) update.command = source.command;
      if (sourceId === PLAYER_CONSOLE_ID && macro.name === PREVIOUS_PLAYER_NAME && source.name !== macro.name) {
        update.name = source.name;
      }
      if (Object.keys(update).length) await macro.update(update);
    } catch (error) {
      console.warn("evil-twd-compendium | Migration de macro", macro.id, error);
    }
  }
  if (needsSecureContext) ui.notifications.warn("Ouvre Foundry en HTTPS ou sur localhost pour convertir les anciennes macros TWD.");
}

function getSourceId(macro) {
  const source = macro._stats?.compendiumSource ?? macro.getFlag("core", "sourceId");
  // Les anciennes copies créées à la main peuvent ne pas avoir d’UUID de provenance.
  // Leur nom les rend candidates, mais leur commande officielle doit aussi correspondre.
  if (!source && macro.name === PREVIOUS_PLAYER_NAME) return PLAYER_CONSOLE_ID;
  if (!source?.startsWith(SOURCE_PREFIX)) return;
  const id = source.slice(SOURCE_PREFIX.length).replace(/^Macro\./, "");
  if (Object.hasOwn(legacyMacroCommands, id)) return id;
}

async function digest(command) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalizeCommand(command)));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

function normalizeCommand(command) {
  return command.replace(/\r\n/g, "\n").trim();
}
