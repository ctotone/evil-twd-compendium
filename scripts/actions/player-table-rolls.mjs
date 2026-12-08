import { diceFormulas, rollPublicDice } from "./dice-roller.mjs";
import { openWorldRollTable } from "./world-roll-table.mjs";

const MODULE_ID = "evil-twd-compendium";
const ROLL_FLAG = "playerTableRoll";

export const playerTableRolls = {
  injury: {
    label: "Blessure critique", die: "D66", icon: "tables/stabilisation-ratee.webp",
    pack: "twd-tables", id: "TWDTableCS000005", tableName: "Blessures critiques (D66)"
  },
  loot: {
    label: "Fouille", die: "D666", icon: "tables/trouvaille-generique.webp",
    pack: "twd-fouilles", id: "TWDTableEX000006", tableName: "Fouilles (D666)"
  },
  mishap: {
    label: "Merder en combat", die: "D6", icon: "tables/merder-en-combat.webp",
    pack: "twd-tables", id: "TWDTableCS000002", tableName: "Merder en combat"
  },
  walkerAttack: {
    label: "Attaque de rôdeur", die: "D66", icon: "divers/attaque_rodeur.png",
    pack: "twd-tables", id: "TWDTableRO000001", tableName: "Attaque de rôdeur (D66)"
  }
};

export function rollOnPlayerTable(key) {
  const { label, die } = playerTableRolls[key];
  return rollPublicDice(diceFormulas[die.toLowerCase()], label, {
    [MODULE_ID]: { [ROLL_FLAG]: key }
  });
}

Hooks.once("init", () => {
  if (game.system.id === "twdu") Hooks.on("renderChatMessageHTML", addTableButton);
});

function addTableButton(message, html) {
  if (!game.user.isGM || !message.isRoll || !message.isContentVisible) return;
  const key = message.getFlag(MODULE_ID, ROLL_FLAG);
  if (!Object.hasOwn(playerTableRolls, key)) return;
  const diceResult = html.querySelector(".message-content .dice-roll > .dice-result");
  if (!diceResult || diceResult.querySelector("[data-twd-player-table-button]")) return;

  const entry = playerTableRolls[key];
  const button = document.createElement("button");
  button.type = "button";
  button.className = "w-100";
  button.dataset.twdPlayerTableButton = "";
  button.textContent = "Ouvrir la table";
  button.dataset.tooltipText = `Ouvrir la table "${entry.tableName}"`;
  button.addEventListener("click", async event => {
    event.stopPropagation();
    if (!game.user.isGM || button.disabled) return;
    button.disabled = true;
    try {
      await openWorldRollTable(`${MODULE_ID}.${entry.pack}`, entry.id);
    } catch (error) {
      console.error("TWD — Ouverture de la table", error);
      ui.notifications.error(`Impossible d’ouvrir la table « ${entry.label} ».`);
    } finally {
      button.disabled = false;
    }
  });
  diceResult.append(button);
}
