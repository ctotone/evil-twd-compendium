// Macro de type Script pour Foundry VTT V14 et TWDU 5.0.0.
if (!game.user.isGM || game.system.id !== "twdu") {
  ui.notifications.warn("Cette macro est réservée au MJ dans un monde TWDU.");
  return;
}

const pack = game.packs.get("evil-twd-compendium.twd-tables");
if (!pack) {
  ui.notifications.warn("Active Evilbram - Ressources The Walking Dead pour accéder à la table Attaque de rôdeur.");
  return;
}

const tableId = "TWDTableRO000001";
const sourceUuid = `Compendium.${pack.collection}.RollTable.${tableId}`;
const legacyUuid = `Compendium.${pack.collection}.${tableId}`;
const importKey = Symbol.for("evil-twd-compendium.walkerAttackTableImport");
const cardHook = Symbol.for("evil-twd-compendium.walkerAttackCardHook");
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

async function getWorldTable() {
  const existing = game.tables.find(table => {
    const source = table._stats?.compendiumSource ?? table.getFlag("core", "sourceId");
    return source === sourceUuid || source === legacyUuid;
  });
  return existing ?? game.tables.importFromCompendium(pack, tableId, {}, { renderSheet: false });
}

function addTableButtons(root) {
  if (!game.user.isGM) return;
  for (const controls of root.querySelectorAll("[data-twd-walker-attack-card]")) {
    if (controls.querySelector("[data-twd-walker-attack-table]")) continue;

    const button = document.createElement("button");
    button.type = "button";
    button.dataset.twdWalkerAttackTable = "";
    button.textContent = "Table Attaque de rôdeur";
    Object.assign(button.style, buttonLayout);
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        globalThis[importKey] ??= getWorldTable().finally(() => { delete globalThis[importKey]; });
        const table = await globalThis[importKey];
        if (!table?.sheet) throw new Error("Table Attaque de rôdeur introuvable.");
        await table.sheet.render(true);
      } catch (error) {
        console.error("TWD — Table Attaque de rôdeur", error);
        ui.notifications.error("Impossible d’ouvrir la table Attaque de rôdeur.");
      } finally {
        button.disabled = false;
      }
    });
    controls.append(button);
  }
}

if (globalThis[cardHook] != null) Hooks.off("renderChatMessageHTML", globalThis[cardHook]);
globalThis[cardHook] = Hooks.on("renderChatMessageHTML", (_message, html) => addTableButtons(html));
addTableButtons(document);

try {
  const editor = foundry.applications.ux.TextEditor.implementation;
  const content = await editor.enrichHTML(`
    <section class="twdu chat-card">
      <h2 class="center m-0 pi-1 header w-100 color-h0 text-center" style="font-size:20px">Attaque de rôdeur</h2>
      <p>Un rôdeur a pris le dessus. Lancez un D66 pour découvrir les conséquences de l’attaque.</p>
      <div class="card-buttons" data-twd-walker-attack-card>[[/pr 1d6 * 10 + 1d6 # Attaque de rôdeur]]{Lancer le D66}</div>
    </section>
  `);
  const template = document.createElement("template");
  template.innerHTML = content;
  const controls = template.content.querySelector("[data-twd-walker-attack-card]");
  if (controls) {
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
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker(), content: template.innerHTML, whisper: [] });
} catch (error) {
  console.error("TWD — Attaque de rôdeur", error);
  ui.notifications.error("Impossible de publier la demande de jet.");
}
