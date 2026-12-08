import { openWorldRollTable } from "./world-roll-table.mjs";

export async function requestCombatMishap() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Cette macro est réservée au MJ dans un monde TWDU.");
    return;
  }

  const tables = game.packs.get("evil-twd-compendium.twd-tables");
  if (!tables) {
    ui.notifications.warn("Active le module Evilbram pour accéder à la table Merder en combat.");
    return;
  }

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

  function styleMishapCard(controls) {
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
  function addMishapTableButtons(root) {
    if (!game.user.isGM) return;
    for (const controls of root.querySelectorAll("[data-twd-mishap-card]")) {
      if (controls.querySelector("[data-twd-mishap-table]")) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.twdMishapTable = "";
      button.textContent = "Table Merder en combat";
      Object.assign(button.style, buttonLayout);
      button.addEventListener("click", async () => {
        if (!game.user.isGM) return;
        button.disabled = true;
        try {
          const index = await tables.getIndex();
          const entry = index.find(table => /^Merder en combat(?:\s*\(D6\))?$/iu.test(table.name?.trim()));
          if (!entry) throw new Error("Table Merder en combat introuvable dans le compendium.");
          await openWorldRollTable(tables.collection, entry._id);
        } catch (error) {
          console.error("TWD — Table Merder en combat", error);
          ui.notifications.error("Impossible d’ouvrir la table Merder en combat.");
        } finally {
          button.disabled = false;
        }
      });
      controls.append(button);
    }
  }

  const cardHook = Symbol.for("evil-twd-compendium.mishapCardHook");
  if (globalThis[cardHook] != null) Hooks.off("renderChatMessageHTML", globalThis[cardHook]);
  globalThis[cardHook] = Hooks.on("renderChatMessageHTML", (_message, html) => addMishapTableButtons(html));
  addMishapTableButtons(document);

  try {
    const editor = foundry.applications.ux.TextEditor.implementation;
    const content = await editor.enrichHTML(`
    <section class="twdu chat-card">
      <h2 class="center m-0 pi-1 header w-100 color-h0 text-center" style="font-size:20px">Ça a merdé</h2>
      <p>En plein combat, votre action tourne mal. Lancez un D6 pour découvrir ce qui vous arrive…</p>
      <div class="card-buttons" data-twd-mishap-card>[[/pr 1d6 # Merder en combat]]{Lancer le D6}</div>
    </section>
  `);
    const template = document.createElement("template");
    template.innerHTML = content;
    const controls = template.content.querySelector("[data-twd-mishap-card]");
    if (controls) styleMishapCard(controls);
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker(), content: template.innerHTML, whisper: [] });
  } catch (error) {
    console.error("TWD — Ça a merdé", error);
    ui.notifications.error("Impossible de publier la demande de jet.");
  }
}
