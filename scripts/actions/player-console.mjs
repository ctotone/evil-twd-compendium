import { openD6Prompt, rollPublicDice, diceFormulas } from "./dice-roller.mjs";
import { playerTableRolls, rollOnPlayerTable } from "./player-table-rolls.mjs";
import { openToolConsole } from "./tool-console.mjs";

export function openPlayerConsole() {
  if (game.system.id !== "twdu") return;

  return openToolConsole({
    id: "twd-macro-console-joueur",
    title: "TWD — Console joueur",
    alreadyOpen: "La console joueur est déjà ouverte.",
    groups: [
      {
        label: "Lancer des dés",
        entries: [
          { key: "d6", label: "Lancer D6", icon: "divers/1d6.webp", tooltip: "Choisir le nombre de D6 à lancer.", run: openD6Prompt },
          { key: "d66", label: "Lancer D66", icon: "divers/1d66.webp", tooltip: "Lancer un D66 public.", run: () => rollPublicDice(diceFormulas.d66, "Jet de D66") },
          { key: "d666", label: "Lancer D666", icon: "divers/1d666.webp", tooltip: "Lancer un D666 public.", run: () => rollPublicDice(diceFormulas.d666, "Jet de D666") }
        ]
      },
      {
        label: "Lancer sur une table",
        entries: Object.entries(playerTableRolls).map(([key, { label, icon, die }]) => ({
          key, label, icon, tooltip: `Lancer un ${die} sur la table.`, run: () => rollOnPlayerTable(key)
        }))
      }
    ]
  });
}
