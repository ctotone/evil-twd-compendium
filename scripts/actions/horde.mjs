import { openWorldRollTable } from "./world-roll-table.mjs";

export async function openHorde() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Ce pense-bête est réservé au MJ dans un monde TWDU.");
    return;
  }

  const id = "twd-macro-horde";
  if (document.getElementById(id)) {
    ui.notifications.info("Le pense-bête Horde est déjà ouvert.");
    return;
  }

  const sizes = ["5–10", "11–20", "21–50", "51–100", "100+", "1 000+"];
  const threatScenes = [
    "Vous êtes dans une zone dégagée et sûre. \nPour l’instant.",
    "Il y a des rôdeurs aux alentours, mais ils ne vous ont pas encore remarqué. \nVous risquez de subir une attaque de rôdeur isolée si vous merdez lors d’un test de compétence.",
    "Il y a des rôdeurs proches, mais ils n’ont pas conscience de votre présence.",
    "Les rôdeurs savent que vous êtes là. \nTous les rôdeurs à proximité titubent dans votre direction, et vous devez vous battre pour vous en sortir vivants.",
    "Les rôdeurs approchent de vous. \nIls ne sont pas encore à portée de main.",
    "Les rôdeurs sont à portée de bras.",
    "Les morts sont sur vous, ils vous entourent."
  ];

  // Compétences de la table « Attaque de meute » (p. 83), regroupées par intention.
  const roundActions = {
    3: { flee: "Mobilité · Discrétion", fight: "Combat à distance", push: "Force", endure: "Endurance" },
    4: { flee: "Mobilité", fight: "Combat à distance", push: "Force" },
    5: { fight: "Combat rapproché · Combat à distance", push: "Force" },
    6: { fight: "Combat rapproché", push: "Force" }
  };
  const actionLabels = {
    flee: "Fuir ou se cacher",
    fight: "Combattre",
    push: "Se frayer un passage",
    endure: "Tenir le coup"
  };

  const dialog = new foundry.applications.api.DialogV2({
    id,
    window: {
      title: "TWD — Combat de Horde",
      minimizable: true,
      resizable: true
    },
    position: { width: Math.min(988, window.innerWidth - 24), height: Math.min(722, window.innerHeight - 40) },
    content: `
    <div class="twdu standard-form" data-horde>
      <div data-horde-layout>
        <fieldset>
          <legend>Menace et Horde</legend>
          <div data-setup>
            <button type="button" data-current-threshold data-tooltip-text="Partager le seuil et les actions possibles dans le chat" disabled>
              <img data-threshold-image alt="" hidden>
              <strong>Seuil à atteindre</strong>
              <span data-threshold-value aria-label="Seuil à atteindre">-</span>
            </button>
            <div>
              <strong id="${id}-attacks-label">Attaques de la horde résolues</strong>
              <div data-stepper role="group" aria-labelledby="${id}-attacks-label">
                <button type="button" class="icon" data-attack-step="-1" aria-label="Retirer une attaque résolue">−</button>
                <input data-attacks type="number" min="0" step="1" value="0" aria-labelledby="${id}-attacks-label" aria-describedby="${id}-attacks-note">
                <button type="button" class="icon" data-attack-step="1" aria-label="Ajouter une attaque résolue">+</button>
              </div>
              <small id="${id}-attacks-note">−1 au seuil par attaque</small>
            </div>
            <div>
              <strong id="${id}-threat-label">Niveau de menace</strong>
              <div data-stepper role="group" aria-labelledby="${id}-threat-label">
                <button type="button" class="icon" data-threat-step="-1" aria-label="Baisser la menace">−</button>
                <strong data-threat aria-live="polite"></strong>
                <button type="button" class="icon" data-threat-step="1" aria-label="Augmenter la menace">+</button>
              </div>
            </div>
            <div data-size-control>
              <strong id="${id}-size-label">Taille de la horde</strong>
              <div data-stepper role="group" aria-labelledby="${id}-size-label">
                <button type="button" class="icon" data-size-step="-1" aria-label="Réduire la taille de la horde">−</button>
                <strong data-size aria-live="polite"></strong>
                <button type="button" class="icon" data-size-step="1" aria-label="Augmenter la taille de la horde">+</button>
              </div>
            </div>
          </div>
          <div data-context aria-live="polite">
            <div data-roleplay>
              <p data-scene><span></span> <strong hidden></strong></p>
            </div>
            <div data-mechanics>
              <strong>Effets mécaniques</strong>
              <p data-threat-note></p>
              <p data-size-note hidden><strong></strong><span></span></p>
              <p data-attack-note hidden><strong></strong><span></span></p>
            </div>
          </div>
          <section data-actions role="button" tabindex="0" aria-disabled="true" aria-labelledby="${id}-actions" data-tooltip-text="Partager le seuil et les actions possibles dans le chat">
            <strong id="${id}-actions">Actions possibles</strong>
            <p data-action-context></p>
            <dl>
              ${Object.entries(actionLabels).map(([action, label]) => `
                <div data-action="${action}" hidden><dt>${label}</dt><dd></dd></div>
              `).join("")}
            </dl>
          </section>
        </fieldset>
        <div data-horde-sidebar>
          <fieldset>
            <legend>Résolution du round</legend>
            <div data-round-inputs>
              <div class="form-group">
                <label for="${id}-successes">Succès lus dans le chat</label>
                <div class="form-fields">
                  <button type="button" class="icon" data-step="-1" aria-label="Retirer un succès">−</button>
                  <input id="${id}-successes" data-successes type="number" min="0" step="1" placeholder="—">
                  <button type="button" class="icon" data-step="1" aria-label="Ajouter un succès">+</button>
                </div>
              </div>
              <div class="form-group">
                <label for="${id}-mishap">Une action a merdé (1 sur un dé de stress)</label>
                <input id="${id}-mishap" data-mishap type="checkbox">
              </div>
              <div class="form-group">
                <label for="${id}-carry">+1 succès acquis au round précédent</label>
                <input id="${id}-carry" data-carry type="checkbox">
              </div>
            </div>
            <section data-round-result aria-labelledby="${id}-result">
              <h3 id="${id}-result">Résultat si le round se termine maintenant</h3>
              <div aria-live="polite" aria-atomic="true">
                <p data-threshold></p>
                <p data-outcome></p>
                <p data-consequence></p>
                <p data-half-threshold hidden><strong>Tu as atteint la moitié du seuil :</strong> +1 succès au prochain round.</p>
              </div>
            </section>
            <div data-round-controls>
              <p data-round-progress aria-live="polite"></p>
              <div data-round-buttons>
                <button type="button" data-round-action="raiseThreat" hidden>Menace +1</button>
                <button type="button" data-round-action="raiseSize" hidden>Taille +1</button>
                <button type="button" data-round-action="attack" hidden>Attaque de la horde</button>
                <button type="button" data-round-action="shrink" hidden>Réduire la taille de 1</button>
                <button type="button" data-round-action="endThreat" data-level="0" hidden>Fixer la menace à 0</button>
                <button type="button" data-round-action="endThreat" data-level="1" hidden>Fixer la menace à 1</button>
                <button type="button" data-round-action="endThreat" data-level="2" hidden>Fixer la menace à 2</button>
              </div>
            </div>
            <section data-attack-workflow aria-labelledby="${id}-attack-workflow-title" hidden>
              <h3 id="${id}-attack-workflow-title">Attaque de la horde</h3>
              <div class="form-group">
                <label for="${id}-attack-type">Type d’attaque</label>
                <select id="${id}-attack-type" data-attack-type>
                  <option value="isolated">Attaque isolée</option>
                  <option value="block">Encerclement</option>
                  <option value="mass">Attaque groupée</option>
                </select>
              </div>
              <p data-attack-instructions></p>
              <div data-round-buttons>
                <button type="button" data-open-attack-table>D66 - Attaque de rôdeur</button>
                <button type="button" data-finish-attack>Attaque résolue</button>
                <button type="button" data-cancel-attack>Annuler</button>
              </div>
            </section>
            <button type="button" data-reset>Réinitialiser les jets et passer au round suivant</button>
          </fieldset>
          <fieldset>
            <legend>Rappel de règles</legend>
            <details>
              <summary><strong>Petits groupes, aide et Commandement</strong></summary>
              <p>Faire trois jets de compétence par round.</p>
              <p><strong>À deux :</strong> L'un des personnages fait deux jets, avec -2 dés au deuxième.</p>
              <p><strong>Seul :</strong> Le personnage fait les trois jets, avec -2 dés au deuxième et -4 dés au troisième.</p>
              <p><strong>Les autres personnages peuvent aider :</strong> Un PJ qui ne fait pas l’un des trois jets peut lancer Commandement et répartir les dés gagnés, avec au plus trois dés donnés au même personnage.</p>
            </details>
            <details>
              <summary><strong>Attaque isolée, encerclement et attaque de masse</strong></summary>
              <p><strong>Attaque isolée</strong> Tire une cible exposée au hasard. Elle tente un jet pour s’en sortir. En cas d’échec, lance la D66 Attaque de rôdeur.</p>
              <p><strong>Encerclement</strong> Jusqu’à la fin du combat, les jets de Mobilité ou de Discrétion demandent un succès de plus.</p>
              <p><strong>Attaque de masse</strong> Tire une cible exposée au hasard. Elle passe directement à la D66 Attaque de rôdeur.</p>
              <p>Chaque attaque effectuée par la horde réduit ensuite son seuil de 1. S’il tombe à 0 de cette façon, les rôdeurs se dispersent.</p>
            </details>
          </fieldset>
        </div>
      </div>
    </div>`,
    buttons: [{ action: "close", label: "Fermer" }]
  });

  await dialog.render({ force: true });
  const content = dialog.element.querySelector("[data-horde]");
  // Ancre le style sur le contenu que la macro contrôle, après le rendu du dialogue.
  content.id = `${id}-content`;
  const scope = `#${content.id}`;
  const style = document.createElement("style");
  style.textContent = `
  .application .window-content:has(${scope}) {
    overflow-y: auto;
    min-height: 0;
    background-color: #e9e3d5;
    background-size: auto;
    background-position: left top;
  }

  #${id} .window-content :is(footer, .dialog-buttons):has(button[data-action="close"]),
  #${id} .window-content button[data-action="close"] {
    display: none;
  }

  ${scope} {
    font-size: 95%;
    --horde-threshold-image-opacity: .18;
    --horde-ink: #343326;
    --horde-field: #f7f2e7;
    --horde-red: hsl(355, 53%, 31%);
    color: var(--horde-ink);
  }

  ${scope} [data-horde-layout] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 22.8rem), 1fr));
    align-items: start;
    gap: .75rem;
  }

  ${scope}[data-size-unset] :is([data-context], [data-actions], [data-horde-sidebar]) {
    filter: blur(1.25px);
  }

  ${scope} [data-horde-sidebar] {
    display: grid;
    min-width: 0;
    gap: .75rem;
  }

  ${scope} :is(label, legend, summary, button, input) { font-size: inherit; }

  ${scope} :is(label, legend, summary, button) {
    color: var(--horde-ink) !important;
  }

  ${scope} fieldset { display: grid; min-width: 0; gap: .75rem; }
  ${scope} fieldset p { margin-block: 0; }
  ${scope} fieldset p:empty { display: none; }
  ${scope} h3 {
    margin: 0 0 .4rem;
    color: var(--horde-ink);
    font-size: .95rem;
  }

  ${scope} [data-setup] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, max(9.5rem, (100% - .65rem) / 2)), 1fr));
    gap: .65rem;
  }
  ${scope} [data-setup] > :is(div, [data-current-threshold]) {
    display: grid;
    justify-items: center;
    text-align: center;
    align-content: start;
    gap: .35rem;
    padding: .6rem .35rem;
    background: var(--horde-field);
    border: 1px solid #b6a997;
    border-radius: .25rem;
  }
  ${scope}[data-size-unset] [data-setup] > [data-size-control] {
    background-color: #cd574f;
    border-color: var(--horde-red);
  }

  ${scope} [data-setup] > [data-current-threshold] {
    position: relative;
    isolation: isolate;
    align-content: center;
    gap: .15rem;
    overflow: hidden;
    width: 100%;
    height: auto;
    cursor: pointer;
  }
  ${scope} [data-current-threshold]:hover:not(:disabled),
  ${scope} [data-current-threshold]:focus-visible {
    border-color: var(--horde-red);
    box-shadow: inset 0 0 0 1px var(--horde-red);
  }
  ${scope} [data-current-threshold]:disabled {
    cursor: default;
    opacity: 1;
  }
  ${scope} [data-threshold-image] {
    position: absolute;
    inset: 0;
    z-index: -1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: var(--horde-threshold-image-opacity);
  }
  ${scope} [data-threshold-image][hidden] { display: none; }
  ${scope} [data-threshold-value] {
    font-size: 1.6em;
    font-weight: bold;
    line-height: 1;
  }
  ${scope} [data-stepper] {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr) 2rem;
    align-items: center;
    gap: .25rem;
    width: 100%;
    max-width: 14rem;
    text-align: center;
  }
  ${scope} [data-stepper] button { width: 2rem; }
  ${scope} [data-threat],
  ${scope} [data-size],
  ${scope} [data-attacks] { font-size: 1.0925rem; }
  ${scope} [data-attacks] { min-width: 0; text-align: center; }
  ${scope} [data-attacks]::-webkit-inner-spin-button { appearance: none; }

  ${scope} [data-context], ${scope} [data-round-inputs] { display: grid; gap: .5rem; }
  ${scope} [data-roleplay], ${scope} [data-mechanics],
  ${scope} [data-actions], ${scope} [data-round-result], ${scope} [data-attack-workflow] {
    padding: .5rem .65rem;
    background: var(--horde-field);
    border-left: 3px solid #756a58;
  }
  ${scope} [data-roleplay] {
    color: #594637;
    background: #e2d7c6;
    border-left-color: var(--horde-red);
  }
  ${scope} [data-scene] { font-style: italic; white-space: pre-line; }
  ${scope} [data-mechanics] :is([data-size-note], [data-attack-note]) { margin-top: .5rem; }
  ${scope} [data-actions] :is(dt, dd) {
    color: var(--horde-ink) !important;
    text-shadow: none;
    line-height: 1.2;
  }
  ${scope} [data-action-context]:not(:empty) { margin-bottom: .25rem; }
  ${scope} [data-actions] dl, ${scope} [data-actions] :is(dt, dd) { margin: 0; }
  ${scope} [data-actions] dl > div {
    display: grid;
    grid-template-columns: minmax(0, 40%) minmax(0, 1fr);
    column-gap: .45rem;
    margin: 0;
    padding: 0;
  }
  ${scope} [data-actions] dl > [hidden] { display: none; }
  ${scope} [data-actions] dd, ${scope} [data-outcome] { font-weight: bold; }
  ${scope} [data-round-inputs] input[type="checkbox"] { flex: 0 0 auto; justify-self: end; }
  ${scope} [data-round-controls], ${scope} [data-round-buttons] {
    display: flex;
    flex-wrap: wrap;
    gap: .35rem;
  }
  ${scope} [data-round-progress] { width: 100%; }
  ${scope} :is([data-round-controls], [data-actions], [data-attack-workflow]) button[hidden] { display: none; }
  ${scope} [data-attack-workflow][hidden] { display: none; }
  ${scope} [data-attack-workflow] [data-round-buttons] { margin-top: .5rem; }
  ${scope} [data-round-action][data-applied]:disabled {
    opacity: 1;
    background: var(--horde-field);
    border-color: var(--horde-red);
    font-weight: bold;
  }
  ${scope} [data-actions][aria-disabled="false"] { cursor: pointer; }
  ${scope} [data-actions][aria-disabled="false"]:is(:hover, :focus-visible) {
    border-left-color: var(--horde-red);
    box-shadow: inset 0 0 0 1px var(--horde-red);
  }
  ${scope} :is([data-reset], [data-round-controls] button, [data-attack-workflow] button) { height: auto; min-height: 2rem; white-space: normal; }

  ${scope} input[type="number"] {
    background-color: var(--horde-field) !important;
    border-color: #756a58;
    color: var(--horde-ink) !important;
    -webkit-text-fill-color: var(--horde-ink);
  }

  ${scope} input[type="number"]::placeholder {
    color: #655b4e !important;
    -webkit-text-fill-color: #655b4e;
  }

  ${scope} input[type="checkbox"] {
    appearance: none;
    display: inline-grid;
    place-items: center;
    width: 1.2rem;
    height: 1.2rem;
    padding: 0;
    background: var(--horde-field) !important;
    border: 1px solid #756a58;
    border-radius: .2rem;
  }

  ${scope} input[type="checkbox"]::before,
  ${scope} input[type="checkbox"]::after {
    content: none;
  }

  ${scope} input[type="checkbox"]:checked {
    border-color: var(--horde-red);
  }

  ${scope} input[type="checkbox"]:checked::before {
    content: "✓";
    position: static;
    color: var(--horde-red);
    font: bold 1.05rem / 1 system-ui;
    -webkit-text-fill-color: var(--horde-red);
  }

  ${scope} input[type="checkbox"]:focus-visible {
    outline: 2px solid var(--horde-red);
    outline-offset: 2px;
  }
`;
  content.prepend(style);

  const thresholdImage = content.querySelector("[data-threshold-image]");
  const thresholdButton = content.querySelector("[data-current-threshold]");
  const actionsBlock = content.querySelector("[data-actions]");
  let sharingThreshold = false;
  const thresholdImagePath = "modules/evil-twd-compendium/assets/icons/divers/horde_icone";
  const thresholdImageExtensions = ["webp", "png", "jpg", "jpeg", "svg"];
  function loadThresholdImage() {
    const extension = thresholdImageExtensions.shift();
    if (extension) thresholdImage.src = `${thresholdImagePath}.${extension}`;
  }
  thresholdImage.addEventListener("load", () => { thresholdImage.hidden = false; });
  thresholdImage.addEventListener("error", loadThresholdImage);
  loadThresholdImage();

  const fields = Object.fromEntries(
    [...content.querySelectorAll("[data-successes], [data-mishap], [data-attacks], [data-carry]")]
      .map(element => [Object.keys(element.dataset)[0], element])
  );
  const display = {
    threat: content.querySelector("[data-threat]"),
    scene: content.querySelector("[data-scene] span"),
    sceneStress: content.querySelector("[data-scene] strong"),
    size: content.querySelector("[data-size]"),
    threatNote: content.querySelector("[data-threat-note]"),
    sizeNote: content.querySelector("[data-size-note]"),
    threshold: content.querySelector("[data-threshold]"),
    currentThreshold: content.querySelector("[data-threshold-value]"),
    outcome: content.querySelector("[data-outcome]"),
    consequence: content.querySelector("[data-consequence]"),
    halfThreshold: content.querySelector("[data-half-threshold]"),
    actionContext: content.querySelector("[data-action-context]"),
    attacks: content.querySelector("[data-attack-note]")
  };
  const actionRows = content.querySelectorAll("[data-action]");
  const roundHeading = content.querySelector(`#${id}-result`);
  const roundProgress = content.querySelector("[data-round-progress]");
  const roundButtons = [...content.querySelectorAll("[data-round-action]")];
  for (const button of roundButtons) button.dataset.label = button.textContent;
  const roundInputs = content.querySelectorAll("[data-round-inputs] :is(button, input)");
  let roundResult = null;
  let resolvedRound = null;
  const lossActions = ["raiseThreat", "raiseSize", "attack"];
  const attackPanel = content.querySelector("[data-attack-workflow]");
  const attackType = content.querySelector("[data-attack-type]");
  const attackInstructions = content.querySelector("[data-attack-instructions]");
  const openAttackTable = content.querySelector("[data-open-attack-table]");
  const finishAttack = content.querySelector("[data-finish-attack]");
  let attackInProgress = null;
  const attackSteps = {
    isolated: "Détermine au hasard la cible parmi les personnages exposés. Elle fait un test adapté à la situation. En cas d’échec, lance la D66 Attaque de rôdeur.",
    block: "Le passage est bloqué. Jusqu’à ce que le groupe remporte le combat, les tests de Mobilité et de Discrétion demandent une réussite supplémentaire.",
    mass: "Détermine au hasard la cible parmi les personnages exposés, puis lance directement la D66 Attaque de rôdeur."
  };

  function readThreat() {
    return game.settings.get("twdu", "threatLevel");
  }

  let currentThreat = readThreat();
  let size = 0;
  let pendingThreat = null;
  let writingThreat = null;
  let threatTimeout = null;
  const decreaseThreat = content.querySelector('[data-threat-step="-1"]');
  const increaseThreat = content.querySelector('[data-threat-step="1"]');
  const decreaseSize = content.querySelector('[data-size-step="-1"]');
  const increaseSize = content.querySelector('[data-size-step="1"]');

  const decreaseAttacks = content.querySelector('[data-attack-step="-1"]');

  function updateNote(note, label, text) {
    note.hidden = !text;
    note.querySelector("strong").textContent = label;
    note.querySelector("span").textContent = text ? ` ${text}` : "";
  }

  function updateAttackWorkflow(threat, remaining, dispersed) {
    attackPanel.hidden = !attackInProgress;
    if (!attackInProgress) return;

    const canFinish = remaining > 0 && !dispersed && threat >= 3;
    const grouped = threat === 6;
    for (const option of attackType.options) {
      option.hidden = option.disabled = grouped !== (option.value === "mass");
    }
    if (attackType.selectedOptions[0]?.disabled) attackType.value = grouped ? "mass" : "isolated";
    attackType.disabled = grouped || !canFinish;
    finishAttack.disabled = !canFinish;
    openAttackTable.hidden = !canFinish || attackType.value === "block";
    attackInstructions.textContent = canFinish
      ? attackSteps[attackType.value]
      : "L’attaque ne peut plus être comptée avec le résultat et le niveau de menace actuels.";
  }

  const attackCardButtonLayout = {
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

  function styleAttackCardButtons(controls) {
    Object.assign(controls.style, { display: "grid", gap: ".35rem" });
    const rollLink = controls.querySelector("a.inline-roll");
    if (rollLink) {
      Object.assign(rollLink.style, attackCardButtonLayout, {
        background: "var(--button-background-color, var(--color-bg-option, #d9d4c8))",
        color: "var(--button-text-color, var(--color-h0, #343326))",
        border: "1px solid var(--button-border-color, #89544f)",
        borderRadius: "var(--button-border-radius, 0)",
        textDecoration: "none"
      });
    }
  }

  // Le bouton MJ est ajouté au rendu local, sans inclure le lien dans le message public.
  const gmAttackCardHook = Symbol.for("evil-twd-compendium.hordeAttackCardHook");
  if (globalThis[gmAttackCardHook] != null) {
    Hooks.off("renderChatMessageHTML", globalThis[gmAttackCardHook]);
  }
  {
    const addTableButtons = root => {
      if (!game.user.isGM) return;
      for (const controls of root.querySelectorAll("[data-twd-horde-attack-card]")) {
        styleAttackCardButtons(controls);
        const existing = controls.querySelector("[data-twd-open-attack-table]");
        const button = document.createElement("button");
        button.type = "button";
        Object.assign(button.style, attackCardButtonLayout);
        button.dataset.twdOpenAttackTable = "";
        button.textContent = "Table Attaque de Rôdeur";
        button.addEventListener("click", async () => {
          if (!game.user.isGM) return;
          button.disabled = true;
          try {
            await openWorldRollTable("evil-twd-compendium.twd-tables", "TWDTableRO000001");
          } catch (error) {
            console.error("TWD — Table d’attaque de rôdeur", error);
            ui.notifications.warn("Impossible d’ouvrir la table Attaque de rôdeur.");
          } finally {
            button.disabled = false;
          }
        });
        if (existing) existing.replaceWith(button);
        else controls.append(button);
      }
    };
    globalThis[gmAttackCardHook] = Hooks.on("renderChatMessageHTML", (_message, html) => addTableButtons(html));
    addTableButtons(document);
  }

  async function shareAttackRoll() {
    openAttackTable.disabled = true;
    try {
      const editor = foundry.applications.ux.TextEditor.implementation;
      const card = await editor.enrichHTML(`
      <section class="twdu chat-card">
        <h2 class="center m-0 pi-1 header w-100 color-h0 text-center" style="font-size: 20px">Attaque de rôdeur · D66</h2>
        <p>Vous subissez une attaque, lancez un D66 pour en connaitre les conséquences...</p>
        <div class="card-buttons" data-twd-horde-attack-card>[[/pr 1d6 * 10 + 1d6 # Attaque de rôdeur - D66]]{Lancer le D66}</div>
      </section>
    `);
      const template = document.createElement("template");
      template.innerHTML = card;
      const controls = template.content.querySelector("[data-twd-horde-attack-card]");
      if (controls) styleAttackCardButtons(controls);
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker(), content: template.innerHTML, whisper: [] });
    } catch (error) {
      console.error("TWD — Jet d’attaque de rôdeur", error);
      ui.notifications.warn("Impossible de publier le jet D66.");
    } finally {
      openAttackTable.disabled = false;
    }
  }

  function updateRoundControls(threat) {
    roundHeading.textContent = resolvedRound
      ? "Résultat avant application des effets"
      : "Résultat si le round se termine maintenant";
    for (const input of roundInputs) input.disabled = Boolean(resolvedRound);
    const result = resolvedRound ?? roundResult;
    const applied = resolvedRound?.applied;
    const used = applied ? lossActions.filter(action => applied.has(action)).length : 0;
    const remaining = result?.won === false ? result.choices - used : 0;
    const dispersed = Boolean(resolvedRound?.dispersed);
    roundProgress.textContent = resolvedRound?.won === false
      ? `Conséquences appliquées : ${used} / ${resolvedRound.choices}.${dispersed ? " Le seuil est tombé à 0. Les rôdeurs se dispersent." : ""}`
      : "";
    updateAttackWorkflow(threat, remaining, dispersed);
    for (const button of roundButtons) {
      const action = button.dataset.roundAction;
      const available = result && (
        (lossActions.includes(action) && !result.won) ||
        (action === "shrink" && result.won && !result.escaped) ||
        (action === "endThreat" && result.escaped)
      );
      button.hidden = !available;
      const done = applied?.has(action);
      const usedThisButton = applied?.get(action) === button;
      button.toggleAttribute("data-applied", usedThisButton);
      button.disabled = !available || done ||
        (lossActions.includes(action) && (remaining <= 0 || dispersed)) ||
        (action === "attack" && (threat < 3 || attackInProgress)) ||
        (action === "raiseThreat" && threat >= 6) ||
        (action === "raiseSize" && size >= sizes.length) ||
        (action === "shrink" && size <= 1) ||
        ((action === "raiseThreat" || action === "endThreat") && writingThreat !== null);
      button.textContent = usedThisButton ? `✓ ${button.dataset.label}` : button.dataset.label;
    }
  }

  function refresh() {
    content.toggleAttribute("data-size-unset", size === 0);
    currentThreat = readThreat();
    const threat = pendingThreat ?? writingThreat ?? currentThreat;
    const attackCount = Number(fields.attacks.value);
    decreaseAttacks.disabled = attackCount <= 0;
    const bonus = Number(fields.carry.checked);
    const rolled = Number(fields.successes.value);
    const total = rolled + bonus;
    const canResolveRound = threat >= 2 && threat <= 6;
    const threshold = Math.max(0, threat + size - attackCount);
    const showThreshold = canResolveRound && size > 0 && fields.attacks.validity.valid;
    display.currentThreshold.textContent = showThreshold ? threshold : "—";
    thresholdButton.disabled = !showThreshold || threshold === 0 || sharingThreshold;
    actionsBlock.setAttribute("aria-disabled", String(thresholdButton.disabled));
    actionsBlock.tabIndex = thresholdButton.disabled ? -1 : 0;

    display.threat.textContent = threat;
    decreaseThreat.disabled = threat <= 0;
    increaseThreat.disabled = threat >= 6;
    display.scene.textContent = threatScenes[threat] ?? threatScenes[0];
    display.sceneStress.hidden = threat < 3;
    display.sceneStress.textContent = threat === 3
      ? "\nTous les PJ présents subissent 1 point de stress."
      : "\nTous les PJ présents subissent 1 point de stress s’ils n’en ont pas déjà pris lors de la rencontre.";
    display.size.textContent = size ? `${size} · ${sizes[size - 1]} rôdeurs` : "À choisir";
    decreaseSize.disabled = size <= 1;
    increaseSize.disabled = size >= sizes.length;
    display.threatNote.textContent = threat === 3
      ? "Au moment où les rôdeurs repèrent le groupe, pense au +1 stress des PJ présents et aux talents concernés."
      : threat === 2 ? "Un round de horde est possible si les PJ attaquent préventivement."
      : threat >= 4 ? "Le niveau de menace entre dans le calcul du seuil du round."
      : "Aucun round de horde à ce niveau de menace.";
    const smallHorde = size <= 3;
    updateNote(display.sizeNote, smallHorde ? "Taille 1–3 ·" : "Taille 4–6 ·",
      !size ? "" : smallHorde ? "Un round gagné suffit pour se dégager."
        : "Un round gagné réduit la taille de 1. Le combat continue.");
    const actions = roundActions[threat] ?? (threat === 1 || threat === 2
      ? { flee: "Mobilité · Discrétion" }
      : {});
    display.actionContext.textContent = threat === 0 ? "Aucune restriction liée à la horde."
      : threat === 1 ? "Hors round de horde : le MJ décide si un test est nécessaire."
      : threat === 2 ? "Hors round : le MJ décide si un test est nécessaire. \nLe groupe peut aussi lancer une attaque préventive, à distance ou au corps à corps."
      : "";
    for (const row of actionRows) {
      const skills = actions[row.dataset.action];
      row.hidden = !skills;
      row.querySelector("dd").textContent = skills ?? "";
    }
    updateNote(display.attacks, threat === 2 ? "Attaque préventive :" : "Attaque de la horde :",
      threat === 6 ? "Attaque de masse."
        : threat >= 3 ? "Attaque isolée ou encerclement."
        : threat === 2 ? "Si le premier round ne suffit pas à éliminer la horde, la menace passe à 3 en tirant ou à 5 au corps à corps. Pense alors au stress."
        : "");
    if (resolvedRound) {
      updateRoundControls(threat);
      return;
    }
    roundResult = null;
    display.threshold.textContent = showThreshold
      ? `Seuil : ${threshold} · menace ${threat} + taille ${size}${attackCount ? ` − ${attackCount} attaque(s)` : ""}.`
      : "";
    display.consequence.textContent = "";
    display.halfThreshold.hidden = true;

    if (!canResolveRound) {
      display.outcome.textContent = "Les rounds de horde commencent à menace 3, ou à menace 2 lors d’une attaque préventive.";
    } else if (!size) {
      display.outcome.textContent = "Choisis la taille pour afficher le seuil.";
    } else if (!fields.attacks.validity.valid || !fields.successes.validity.valid) {
      display.outcome.textContent = "Saisis des nombres entiers positifs ou nuls.";
    } else if (threshold === 0) {
      display.outcome.textContent = "Seuil ramené à zéro par les attaques. Les rôdeurs se dispersent.";
    } else if (fields.successes.value === "" && !fields.carry.checked && !fields.mishap.checked) {
      display.outcome.textContent = "Saisis les succès au fil des jets.";
    } else if (total >= threshold) {
      roundResult = { won: true, escaped: size <= 3 };
      display.outcome.textContent = `${total} / ${threshold} · Round gagné. ${size <= 3
        ? "Le groupe se dégage. Fixe la menace restante entre 0 et 2."
        : `Taille ${size - 1} au prochain round.`}`;
      if (fields.mishap.checked) {
        display.consequence.textContent = "Chaque PJ qui a fait 1 sur un dé de stress subit une attaque isolée, sans hausse de menace.";
      }
    } else {
      roundResult = {
        won: false,
        choices: fields.mishap.checked ? 2 : 1,
        earnsCarry: total * 2 >= threshold
      };
      const choices = fields.mishap.checked ? "Deux conséquences à choisir" : "Une conséquence à choisir";
      display.outcome.textContent = `${total} / ${threshold} · Round perdu. ${choices}.`;
      display.consequence.textContent = "Menace +1, taille +1 ou attaque de la horde.";
      display.halfThreshold.hidden = !roundResult.earnsCarry;
    }
    updateRoundControls(threat);
  }

  async function commitThreat(resolution) {
    threatTimeout = null;
    if (writingThreat !== null || pendingThreat === null) return;

    writingThreat = pendingThreat;
    pendingThreat = null;
    try {
      if (writingThreat !== readThreat()) {
        const { setThreatLevel } = await import("/systems/twdu/module/util/threat.js");
        if (writingThreat !== readThreat()) await setThreatLevel(writingThreat);
      }
    } catch (error) {
      if (resolution) {
        resolution.round.applied.delete(resolution.action);
        if (resolvedRound === resolution.round && !resolvedRound.applied.size) resolvedRound = null;
      }
      console.error("TWD — Pense-bête Horde", error);
      ui.notifications.warn("Impossible de modifier la jauge de menace TWDU.");
    } finally {
      writingThreat = null;
      refresh();
      // Un clic peut avoir démarré puis terminé sa temporisation pendant l’écriture.
      if (pendingThreat !== null && threatTimeout === null) void commitThreat();
    }
  }

  async function shareActions() {
    if (!game.user.isGM || sharingThreshold) return;
    sharingThreshold = true;
    try {
      refresh();
      if (!/^\d+$/.test(display.currentThreshold.textContent)
          || Number(display.currentThreshold.textContent) <= 0) return;
      const card = document.createElement("section");
      card.className = "twdu chat-card";
      const title = document.createElement("h2");
      title.className = "center m-0 pi-1 header w-100 color-h0 text-center";
      title.style.fontSize = "20px";
      {
        title.textContent = "Combat de horde";
        card.append(title);
        const threshold = document.createElement("p");
        threshold.textContent = `${display.currentThreshold.textContent} réussites seront nécessaires pour remporter le round.`;
        card.append(threshold);
        const threatTitle = title.cloneNode(false);
        threatTitle.textContent = `Niveau de menace ${display.threat.textContent}`;
        card.append(threatTitle);
        const actions = document.createElement("p");
        const label = document.createElement("strong");
        label.textContent = "Actions possibles :";
        actions.append(label);
        card.append(actions);
      }
      const list = document.createElement("ul");
      for (const row of actionRows) {
        if (row.hidden) continue;
        const item = document.createElement("li");
        const label = document.createElement("strong");
        label.textContent = row.querySelector("dt").textContent;
        item.append(label, ` · ${row.querySelector("dd").textContent}`);
        list.append(item);
      }
      if (list.childElementCount) card.append(list);
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker(),
        content: card.outerHTML,
        whisper: []
      });
    } catch (error) {
      console.error("TWD — Partage des actions de horde", error);
      ui.notifications.warn("Impossible de partager les actions dans le chat.");
    } finally {
      sharingThreshold = false;
      refresh();
    }
  }

  content.addEventListener("input", refresh);
  actionsBlock.addEventListener("keydown", event => {
    if (!["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    if (!thresholdButton.disabled) void shareActions();
  });
  content.addEventListener("click", event => {
    if (event.target.closest("[data-actions]") === actionsBlock) {
      if (!thresholdButton.disabled) void shareActions();
      return;
    }
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if (button === thresholdButton) {
      void shareActions();
    } else if (button.matches("[data-open-attack-table]") && !attackPanel.hidden && !button.hidden) {
      void shareAttackRoll();
    } else if (button.matches("[data-cancel-attack]")) {
      attackInProgress = null;
      refresh();
    } else if (button.matches("[data-finish-attack]") && attackInProgress && (resolvedRound || roundResult)) {
      const threat = pendingThreat ?? writingThreat ?? readThreat();
      resolvedRound ??= { ...roundResult, applied: new Map() };
      resolvedRound.applied.set("attack", attackInProgress);
      fields.attacks.value = Math.max(0, Math.trunc(Number(fields.attacks.value))) + 1;
      resolvedRound.dispersed = Number(fields.attacks.value) >= threat + size;
      attackInProgress = null;
      refresh();
    } else if (button.matches('[data-round-action="attack"]') && !button.hidden) {
      attackInProgress = button;
      attackType.value = "isolated";
      refresh();
    } else if (button.matches("[data-round-action]") && !button.hidden && (resolvedRound || roundResult)) {
      const action = button.dataset.roundAction;
      resolvedRound ??= { ...roundResult, applied: new Map() };
      resolvedRound.applied.set(action, button);
      if (action === "raiseThreat" || action === "raiseSize") attackInProgress = null;
      if (action === "raiseThreat" || action === "endThreat") {
        const threat = pendingThreat ?? writingThreat ?? readThreat();
        pendingThreat = action === "raiseThreat" ? threat + 1 : Number(button.dataset.level);
        clearTimeout(threatTimeout);
        void commitThreat({ round: resolvedRound, action });
      } else if (action === "raiseSize") {
        size += 1;
      } else if (action === "shrink") {
        size -= 1;
      }
      refresh();
    } else if (button.matches("[data-threat-step]")) {
      const threat = pendingThreat ?? writingThreat ?? readThreat();
      pendingThreat = Math.min(6, Math.max(0, threat + Number(button.dataset.threatStep)));
      clearTimeout(threatTimeout);
      threatTimeout = setTimeout(commitThreat, 1500);
      refresh();
    } else if (button?.matches("[data-size-step]")) {
      size = Math.min(sizes.length, Math.max(1, size + Number(button.dataset.sizeStep)));
      refresh();
    } else if (button?.matches("[data-attack-step]")) {
      const delta = Number(button.dataset.attackStep);
      fields.attacks.value = Math.max(0, Math.trunc(Number(fields.attacks.value)) + delta);
      refresh();
    } else if (button?.matches("[data-step]")) {
      const delta = Number(button.dataset.step);
      fields.successes.value = Math.max(0, (Number(fields.successes.value) || 0) + delta);
      refresh();
    } else if (button?.matches("[data-reset]")) {
      fields.successes.value = "";
      fields.mishap.checked = false;
      fields.carry.checked = (resolvedRound ?? roundResult)?.earnsCarry ?? false;
      resolvedRound = null;
      attackInProgress = null;
      refresh();
      if (!thresholdButton.disabled) void shareActions();
    }
  });

  refresh();
  // La jauge native peut changer pendant que le pense-bête reste ouvert.
  const timer = setInterval(() => {
    if (!content.isConnected) clearInterval(timer);
    else if (readThreat() !== currentThreat) refresh();
  }, 300);
}
