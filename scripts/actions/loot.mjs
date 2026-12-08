import { openWorldRollTable } from "./world-roll-table.mjs";

export async function requestLoot() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Cette macro est réservée au MJ dans un monde TWDU.");
    return;
  }

  const tables = game.packs.get("evil-twd-compendium.twd-fouilles");
  if (!tables) {
    ui.notifications.warn("Active le module Evilbram pour accéder à la Table de fouille.");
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

  function styleLootCard(controls) {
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
  function addLootTableButtons(root) {
    if (!game.user.isGM) return;
    for (const controls of root.querySelectorAll("[data-twd-loot-card]")) {
      if (controls.querySelector("[data-twd-loot-table]")) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.twdLootTable = "";
      button.textContent = "Table de fouille";
      Object.assign(button.style, buttonLayout);
      button.addEventListener("click", async () => {
        if (!game.user.isGM) return;
        button.disabled = true;
        try {
          await openWorldRollTable(tables.collection, "TWDTableEX000006");
        } catch (error) {
          console.error("TWD — Table de fouille", error);
          ui.notifications.error("Impossible d’ouvrir la Table de fouille.");
        } finally {
          button.disabled = false;
        }
      });
      controls.append(button);
    }
  }

  const cardHook = Symbol.for("evil-twd-compendium.lootCardHook");
  if (globalThis[cardHook] != null) Hooks.off("renderChatMessageHTML", globalThis[cardHook]);
  globalThis[cardHook] = Hooks.on("renderChatMessageHTML", (_message, html) => addLootTableButtons(html));
  addLootTableButtons(document);

  try {
    const editor = foundry.applications.ux.TextEditor.implementation;
    const content = await editor.enrichHTML(`
    <section class="twdu chat-card">
      <h2 class="center m-0 pi-1 header w-100 color-h0 text-center" style="font-size:20px">Fouille</h2>
      <p>Vous fouillez les lieux. Lancez un D666 pour découvrir ce que vous trouvez…</p>
      <div class="card-buttons" data-twd-loot-card>[[/pr 1d6 * 100 + 1d6 * 10 + 1d6 # Fouille]]{Lancer le D666}</div>
    </section>
  `);
    const template = document.createElement("template");
    template.innerHTML = content;
    const controls = template.content.querySelector("[data-twd-loot-card]");
    if (controls) styleLootCard(controls);
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker(), content: template.innerHTML, whisper: [] });
  } catch (error) {
    console.error("TWD — Fouille", error);
    ui.notifications.error("Impossible de publier la demande de jet.");
  }
}
