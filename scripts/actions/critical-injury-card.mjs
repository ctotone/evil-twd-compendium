import { openWorldRollTable } from "./world-roll-table.mjs";

const buttonLayout = {
  boxSizing: "border-box",
  display: "flex",
  width: "100%",
  minHeight: "2em",
  margin: "0",
  alignItems: "center",
  justifyContent: "center",
  gap: ".35em",
  padding: ".35em .6em",
  font: "inherit",
  lineHeight: "1.2"
};

export function styleCriticalInjuryCard(controls) {
  Object.assign(controls.style, { display: "grid", gap: ".35rem" });
  const rollLink = controls.querySelector("a.inline-roll");
  if (rollLink) {
    Object.assign(rollLink.style, buttonLayout, {
      background: "var(--button-background-color, var(--color-bg-option, #d9d4c8))",
      color: "var(--button-text-color, var(--color-h0, #343326))",
      border: "1px solid var(--button-border-color, #89544f)",
      borderRadius: "var(--button-border-radius, 0)",
      textDecoration: "none"
    });
  }
}

// Le bouton de table est ajouté uniquement sur le client MJ.
function addCriticalInjuryTableButtons(root) {
  if (!game.user.isGM) return;
  for (const controls of root.querySelectorAll("[data-twd-critical-injury-card]")) {
    if (controls.querySelector("[data-twd-critical-injury-table]")) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.twdCriticalInjuryTable = "";
    button.textContent = "Table Blessures critiques";
    Object.assign(button.style, buttonLayout);
    button.addEventListener("click", async () => {
      if (!game.user.isGM) return;
      button.disabled = true;
      try {
        const tables = game.packs.get("evil-twd-compendium.twd-tables");
        if (!tables) throw new Error("Active le module Evilbram pour accéder aux tables.");
        const index = await tables.getIndex();
        const entry = index.find(table => /^Blessures? critiques?\s*\(D66\)$/iu.test(table.name?.trim()));
        if (!entry) throw new Error("Table Blessures critiques (D66) introuvable dans le compendium.");
        await openWorldRollTable(tables.collection, entry._id);
      } catch (error) {
        console.error("TWD — Table Blessures critiques", error);
        ui.notifications.error("Impossible d’ouvrir la Table Blessures critiques.");
      } finally {
        button.disabled = false;
      }
    });
    controls.append(button);
  }
}

Hooks.once("ready", () => {
  if (game.system.id !== "twdu" || !game.user.isGM) return;
  Hooks.on("renderChatMessageHTML", (_message, html) => addCriticalInjuryTableButtons(html));
  addCriticalInjuryTableButtons(document);
});
