// Macro Script pour Foundry VTT V14 et TWDU 5.0.0.
if (!game.user.isGM || game.system.id !== "twdu") {
  ui.notifications.warn("Cette console est réservée au MJ dans un monde TWDU.");
  return;
}

const id = "twd-macro-console-mj";
if (document.getElementById(id)) {
  ui.notifications.info("La console MJ est déjà ouverte.");
  return;
}

const moduleId = "evil-twd-compendium";
const groups = [
  {
    label: "Gestion partie",
    entries: [
      { key: "threatManager", tooltip: "Modifie le niveau de menace et le synchronise avec la jauge TWDU.", icon: "divers/menace_icone.webp", label: "Gestion de la menace", aliases: ["Gestion menace", "Gestion de menace", "MJ - Niveau de menace"], signature: "twd-macro-gestion-menace" },
      { key: "horde", tooltip: "Aide le MJ à gérer un combat contre une horde : seuil, succès et conséquences à chaque round.", icon: "divers/horde_icone.webp", label: "Gestion de Horde", aliases: ["Horde", "Pense-bête Horde", "Gestion de combat contre horde", "MJ - Combat de Horde"], signature: "twd-macro-horde" },
      { key: "perils", tooltip: "Consulte les règles et résous les jets des autres périls, comme les chutes, les feux et les poisons.", icon: "tables/submerge-par-la-peur.webp", label: "Autres périls", aliases: ["MJ - Autres périls"], signature: "twd-macro-autres-perils" },
      { key: "sessionEnd", macroId: "aHueazCMRwioiME8", tooltip: "Accéder à l’outil de fin de session avec les animations d’XP et Surmonter sa peur", icon: "divers/icone_xp.webp", label: "XP et fin de session", aliases: ["MJ - XP fin de session", "MJ – Fin de séance"], signature: "data-twd-session-animation" }
    ]
  },
  {
    label: "Demande de jet",
    entries: [
      { key: "injury", tooltip: "Propose au joueur un D66 public pour sa blessure critique.", icon: "tables/stabilisation-ratee.webp", label: "Blessure critique", aliases: ["Blessure critique D66", "Blessures critiques (D66)", "JET - Blessure critique"], signature: "function getWorldCriticalInjuryTable(" },
      { key: "loot", tooltip: "Propose au joueur un D666 public pour sa fouille.", icon: "tables/trouvaille-generique.webp", label: "Fouille", aliases: ["Fouille — carte de chat", "Fouille classique", "Fouille D666", "JET - Fouille"], signature: "lootCardHook" },
      { key: "mishap", tooltip: "Propose au joueur un D6 public pour une complication en combat.", icon: "tables/merder-en-combat.webp", label: "Merder en combat", aliases: ["Ça a merdé", "Merder combat", "JET - Merder en combat"], signature: "mishapCardHook" },
      { key: "walkerAttack", tooltip: "Propose au joueur un D66 sur la table Attaque de rôdeur.", icon: "divers/attaque_rodeur.png", label: "Attaque de rôdeur", aliases: ["JET - Attaque de rôdeur", "Attaque de rôdeur (D66)"], signature: "walkerAttackCardHook" },
      { key: "rollRequest", tooltip: "Lance un jet libre pour le MJ ou demande aux joueurs un jet de compétence, des D6, un D66 ou un D666.", icon: "divers/demander-jet.webp", label: "Demander un jet", aliases: ["JET - Demande de jet", "Demandes de jets", "Jet libre de D6"], signature: "twd-macro-jet-libre-d6" }
    ]
  },
  {
    label: "Générateur",
    entries: [
      { key: "exploration", tooltip: "Tire un lieu, son contenu et une trouvaille pour le MJ.", icon: "tables/exploration-fouilles.webp", label: "Exploration et fouilles", aliases: ["Exploration et fouille", "Générateur de lieux"], signature: "data-exploration" },
      { key: "npc", tooltip: "Génère un PNJ, sa réaction, ses problèmes et son équipement.", icon: "tables/survivants-rencontres.webp", label: "Génération PNJ", aliases: ["Rencontre improvisée", "Génération de PNJ", "Générateur PNJ"], signature: "twd-macro-rencontre-improvisee" },
      { key: "threat", tooltip: "Tire la menace du lieu et le délai d’arrivée des rôdeurs.", icon: "tables/rodeurs.webp", label: "Génération menace", aliases: ["Les rôdeurs approchent", "Génération de menace", "Générateur de menace"], signature: "twd-macro-rodeurs-approchent" }
    ]
  }
];
const entries = groups.flatMap(group => group.entries);

function normalize(name) {
  return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/^twd(?: macro)? /, "");
}

function findMatchingMacro(macros, entry) {
  const candidates = macros.filter(macro =>
    (macro.type == null || macro.type === "script") &&
    !macro.command?.includes("data-console-mj") &&
    !["console mj", "mj console mj", "mj console"].includes(normalize(macro.name ?? ""))
  );
  const names = [entry.label, ...entry.aliases].map(normalize);
  return candidates.find(macro => entry.macroId && (macro.id ?? macro._id) === entry.macroId)
    ?? candidates.find(macro => names.includes(normalize(macro.name ?? "")))
    ?? candidates.find(macro => macro.command?.includes(entry.signature));
}

const packs = game.packs.filter(pack => pack.documentName === "Macro" && pack.visible !== false);
const packIndexes = await Promise.all(packs.map(async pack => {
  try {
    const fields = pack.collection.startsWith(`${moduleId}.`) ? ["command"] : [];
    return { pack, index: Array.from(await pack.getIndex({ fields })) };
  } catch (error) {
    console.warn("TWD — Compendium de macros indisponible", pack.collection, error);
    return { pack, index: [] };
  }
}));
packIndexes.sort((a, b) => Number(b.pack.collection.startsWith(`${moduleId}.`))
  - Number(a.pack.collection.startsWith(`${moduleId}.`)));

function findMacro(entry) {
  const local = findMatchingMacro(Array.from(game.macros), entry);
  if (local) return { resolve: () => local };

  for (const { pack, index } of packIndexes) {
    const match = findMatchingMacro(index, entry);
    if (match) return { resolve: () => pack.getDocument(match._id) };
  }
  return null;
}

const shortcuts = new Map(entries.map(entry => [entry.key, findMacro(entry)]));
if (document.getElementById(id)) return;

const panel = new foundry.applications.api.DialogV2({
  id,
  window: { title: "TWD — Console MJ", minimizable: true, resizable: true },
  position: { width: Math.min(440, window.innerWidth - 24) },
  content: `
    <div class="twdu flexcol" data-console-mj>
      ${groups.map(group => `
        <section class="group" aria-label="${group.label}">
          <h2 class="subheader m-0 p-1 border-bottom">${group.label}</h2>
          <div data-console-grid>
            ${group.entries.map(entry => `
              <div data-console-tile>
                <button type="button" data-console-shortcut="${entry.key}" aria-labelledby="${id}-${entry.key}"></button>
                <span id="${id}-${entry.key}">${entry.label}</span>
              </div>
            `).join("")}
          </div>
        </section>
      `).join("")}
    </div>
  `,
  buttons: [{ action: "close", label: "Fermer" }]
});
await panel.render({ force: true });
const footerClose = [...panel.element.querySelectorAll("button")]
  .find(button => !button.closest(".window-header") && button.textContent.trim() === "Fermer");
if (footerClose) {
  const footer = footerClose.closest("footer, .dialog-buttons");
  footerClose.remove();
  if (footer && !footer.querySelector("button")) footer.remove();
}

const content = panel.element.querySelector("[data-console-mj]");
const style = document.createElement("style");
style.textContent = `
  [data-console-mj] {
    gap: .4rem;
  }
  [data-console-mj] [data-console-grid] {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 5.5rem));
    align-items: start;
    justify-content: center;
    gap: .75rem;
    padding: .35rem;
  }
  [data-console-mj] [data-console-tile] {
    display: grid;
    gap: .35rem;
    justify-items: center;
    min-width: 0;
    text-align: center;
  }
  [data-console-mj] [data-console-grid] > :last-child:nth-child(4n+1) {
    translate: calc(150% + 1.125rem);
  }
  [data-console-mj] [data-console-grid]:has(> :last-child:nth-child(4n+2)) > :nth-last-child(-n+2) {
    translate: calc(100% + .75rem);
  }
  [data-console-mj] [data-console-grid]:has(> :last-child:nth-child(4n+3)) > :nth-last-child(-n+3) {
    translate: calc(50% + .375rem);
  }
  [data-console-mj] [data-console-shortcut] {
    width: 100%;
    max-width: 5.5rem;
    height: auto;
    aspect-ratio: 1;
    padding: 0;
    background-image: var(--twd-shortcut-image) !important;
    background-position: center;
    background-repeat: no-repeat;
    background-size: cover;
  }
`;
content.prepend(style);
const entriesByKey = new Map(entries.map(entry => [entry.key, entry]));
for (const button of content.querySelectorAll("[data-console-shortcut]")) {
  const key = button.dataset.consoleShortcut;
  const entry = entriesByKey.get(key);
  const icon = `modules/${moduleId}/assets/icons/${entry.icon}`;
  button.style.setProperty("--twd-shortcut-image", `url("${icon}")`);
  const shortcut = shortcuts.get(key);
  if (!shortcut) {
    button.disabled = true;
    button.title = "Macro introuvable dans le monde et les compendiums accessibles.";
  } else {
    button.dataset.tooltip = entry.tooltip;
  }
}

content.addEventListener("click", async event => {
  const button = event.target.closest("[data-console-shortcut]");
  if (!button || button.disabled) return;

  const shortcut = shortcuts.get(button.dataset.consoleShortcut);
  if (!shortcut) return;
  button.disabled = true;
  try {
    const macro = await shortcut.resolve();
    if (macro?.type !== "script") throw new Error("Macro Script introuvable.");
    await macro.execute();
    await panel.close();
  } catch (error) {
    console.error("TWD — Console MJ", error);
    ui.notifications.error(`Impossible de lancer « ${entriesByKey.get(button.dataset.consoleShortcut).label} ».`);
  } finally {
    button.disabled = false;
  }
});
