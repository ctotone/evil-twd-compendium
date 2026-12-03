// Macro Script pour Foundry VTT V14 et TWDU 5.0.0.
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
const threatRules = {
  2: { scene: "Les rôdeurs sont proches. Une attaque préventive est possible.", skills: "Compétences selon l’action et la situation." },
  3: { scene: "Les rôdeurs ont repéré le groupe. Au moment où cela arrive, pense au +1 stress des PJ présents et aux talents concernés.", skills: "Endurance, Force, Mobilité, Combat à distance, Discrétion." },
  4: { scene: "Les rôdeurs se rapprochent.", skills: "Force, Mobilité, Combat à distance." },
  5: { scene: "Les rôdeurs sont à portée de bras.", skills: "Force, Combat rapproché, Combat à distance." },
  6: { scene: "Le groupe est encerclé, au contact des rôdeurs.", skills: "Force, Combat rapproché." }
};

const dialog = new foundry.applications.api.DialogV2({
  id,
  window: { title: "TWD — Pense-bête Horde" },
  position: { width: 580 },
  content: `
    <div class="twdu standard-form" data-horde>
      <fieldset>
        <legend>Menace et horde</legend>
        <div data-setup>
          <div>
            <strong>Menace TWDU</strong>
            <div class="flexrow" data-stepper>
              <button type="button" class="icon" data-threat-step="-1" aria-label="Baisser la menace">−</button>
              <strong data-threat aria-live="polite"></strong>
              <button type="button" class="icon" data-threat-step="1" aria-label="Augmenter la menace">+</button>
            </div>
          </div>
          <div>
            <strong id="${id}-size-label">Taille de la horde</strong>
            <div class="flexrow" data-stepper role="group" aria-labelledby="${id}-size-label">
              <button type="button" class="icon" data-size-step="-1" aria-label="Réduire la taille de la horde">−</button>
              <strong data-size aria-live="polite"></strong>
              <button type="button" class="icon" data-size-step="1" aria-label="Augmenter la taille de la horde">+</button>
            </div>
          </div>
        </div>
        <p data-size-note></p>
        <p data-scene></p>
        <p><strong>Actions possibles</strong><br><span data-skills></span></p>
        <p data-attack-note></p>
      </fieldset>
      <fieldset>
        <legend>Round de horde</legend>
        <div class="form-group">
          <label for="${id}-successes">Succès lus dans le chat</label>
          <div class="form-fields">
            <button type="button" class="icon" data-step="-1" aria-label="Retirer un succès">−</button>
            <input id="${id}-successes" data-successes type="number" min="0" step="1" placeholder="—">
            <button type="button" class="icon" data-step="1" aria-label="Ajouter un succès">+</button>
          </div>
        </div>
        <div class="form-group">
          <label for="${id}-mishap">Un dé de stress a fait 1</label>
          <input id="${id}-mishap" data-mishap type="checkbox">
        </div>
        <details>
          <summary>Attaques déjà résolues et succès reporté</summary>
          <div class="form-group">
            <label for="${id}-attacks">Attaques de la horde déjà résolues</label>
            <input id="${id}-attacks" data-attacks type="number" min="0" step="1" value="0">
          </div>
          <div class="form-group">
            <label for="${id}-carry">+1 succès acquis au round précédent</label>
            <input id="${id}-carry" data-carry type="checkbox">
          </div>
        </details>
        <div data-round-result aria-live="polite">
          <p data-threshold></p>
          <p data-outcome></p>
          <p data-consequence></p>
        </div>
        <button type="button" data-reset>Effacer les jets du round</button>
      </fieldset>
      <fieldset>
        <legend>Repères MJ</legend>
        <details>
          <summary>Petits groupes, aide et Commandement</summary>
          <p>Jusqu’à trois jets de compétence par round. À deux, l’un des personnages rejoue à −2. Seul, le personnage fait les trois jets, avec −2 au deuxième et −4 au troisième.</p>
          <p>Les autres personnages peuvent aider. Un PJ qui ne fait pas l’un des trois jets peut lancer Commandement et répartir les dés gagnés, avec au plus trois dés donnés au même personnage.</p>
        </details>
        <details>
          <summary>Attaque isolée, blocage et attaque de masse</summary>
          <p><strong>Attaque isolée</strong> Tire une cible exposée au hasard. Elle tente un jet pour s’en sortir. En cas d’échec, lance la D66 Attaque de rôdeur.</p>
          <p><strong>Blocage</strong> Jusqu’à la fin du combat, les jets de Mobilité ou de Discrétion demandent un succès de plus.</p>
          <p><strong>Attaque de masse</strong> Tire une cible exposée au hasard. Elle passe directement à la D66 Attaque de rôdeur.</p>
          <p>Chaque attaque effectuée par la horde réduit ensuite son seuil de 1. S’il tombe à 0 de cette façon, les rôdeurs se dispersent.</p>
        </details>
      </fieldset>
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
    background-color: #e9e3d5;
    background-size: auto;
    background-position: left top;
  }

  ${scope} {
    --horde-ink: #29251e;
    --horde-field: #f7f2e7;
    --horde-red: hsl(355, 53%, 31%);
    color: var(--horde-ink);
  }

  ${scope} :is(label, legend, summary, button) {
    color: var(--horde-ink) !important;
  }

  ${scope} fieldset { display: grid; gap: .55rem; }
  ${scope} fieldset p { margin-block: 0; }
  ${scope} fieldset p:empty { display: none; }
  ${scope} [data-setup] { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 1.25rem; }
  ${scope} [data-setup] > div { display: grid; gap: .3rem; align-content: start; }
  ${scope} [data-stepper] { align-items: center; gap: .6rem; width: fit-content; }
  ${scope} [data-stepper] > * { flex: 0 0 auto; }
  ${scope} [data-size] { min-width: 10rem; text-align: center; }
  ${scope} [data-threat] { font-size: 1.35rem; min-width: 2rem; text-align: center; }
  ${scope} [data-round-result] { background: #f7f2e7; border-left: 3px solid #756a58; padding: .5rem .65rem; }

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

const fields = Object.fromEntries(
  [...content.querySelectorAll("[data-successes], [data-mishap], [data-attacks], [data-carry]")]
    .map(element => [Object.keys(element.dataset)[0], element])
);
const display = {
  threat: content.querySelector("[data-threat]"),
  scene: content.querySelector("[data-scene]"),
  size: content.querySelector("[data-size]"),
  sizeNote: content.querySelector("[data-size-note]"),
  threshold: content.querySelector("[data-threshold]"),
  outcome: content.querySelector("[data-outcome]"),
  consequence: content.querySelector("[data-consequence]"),
  skills: content.querySelector("[data-skills]"),
  attacks: content.querySelector("[data-attack-note]")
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

function refresh() {
  currentThreat = readThreat();
  const threat = pendingThreat ?? writingThreat ?? currentThreat;
  const attackCount = Number(fields.attacks.value);
  const bonus = Number(fields.carry.checked);
  const rolled = Number(fields.successes.value);
  const total = rolled + bonus;
  const rule = threatRules[threat];
  const threshold = Math.max(0, threat + size - attackCount);

  display.threat.textContent = threat;
  decreaseThreat.disabled = threat <= 0;
  increaseThreat.disabled = threat >= 6;
  display.scene.textContent = rule?.scene ?? (threat === 1
    ? "Des rôdeurs sont dans le secteur. Ils n’ont pas encore repéré le groupe."
    : "Aucune menace immédiate.");
  display.size.textContent = size ? `${size} · ${sizes[size - 1]} rôdeurs` : "À choisir";
  decreaseSize.disabled = size <= 1;
  increaseSize.disabled = size >= sizes.length;
  display.sizeNote.textContent = !size ? "" : size <= 3
    ? "Taille 1–3 · Un round gagné suffit pour se dégager."
    : "Taille 4–6 · Un round gagné réduit la taille de 1. Le combat continue.";
  display.skills.textContent = threat === 0 ? "Le groupe peut agir librement."
    : threat === 1 ? "Éviter les rôdeurs avec Discrétion ou Mobilité, selon l’action décrite."
    : threat === 2 ? "Les éviter avec Discrétion ou Mobilité, ou engager une attaque préventive."
    : rule?.skills ?? "";
  display.attacks.textContent = threat === 6 ? "Attaque de la horde · Attaque de masse."
    : threat >= 3 ? "Attaque de la horde · Attaque isolée ou blocage."
    : threat === 2 ? "Attaque préventive · Si le premier round ne suffit pas à éliminer la horde, la menace passe à 3 en tirant ou à 5 au corps à corps. Pense alors au stress."
    : "";
  display.threshold.textContent = rule && size && fields.attacks.validity.valid
    ? `Seuil : ${threshold} · menace ${threat} + taille ${size}${attackCount ? ` − ${attackCount} attaque(s)` : ""}.`
    : "";
  display.consequence.textContent = "";

  if (!rule) {
    display.outcome.textContent = "Les rounds de horde commencent à menace 3, ou à menace 2 lors d’une attaque préventive.";
  } else if (!size) {
    display.outcome.textContent = "Choisis la taille pour afficher le seuil.";
  } else if (!fields.attacks.validity.valid || !fields.successes.validity.valid) {
    display.outcome.textContent = "Saisis des nombres entiers positifs ou nuls.";
  } else if (threshold === 0) {
    display.outcome.textContent = "Seuil ramené à zéro par les attaques. Les rôdeurs se dispersent.";
  } else if (fields.successes.value === "") {
    display.outcome.textContent = "Saisis les succès au fil des jets.";
  } else if (total >= threshold) {
    display.outcome.textContent = `${total} / ${threshold} · Round gagné. ${size <= 3
      ? "Le groupe se dégage. Fixe la menace restante entre 0 et 2."
      : `Taille ${size - 1} au prochain round.`}`;
    if (fields.mishap.checked) {
      display.consequence.textContent = "Chaque PJ qui a fait 1 sur un dé de stress subit une attaque isolée, sans hausse de menace.";
    }
  } else {
    const choices = fields.mishap.checked ? "Deux conséquences à choisir" : "Une conséquence à choisir";
    display.outcome.textContent = `${total} / ${threshold} · Round perdu. ${choices}.`;
    display.consequence.textContent = `Menace +1, taille +1 ou attaque de la horde.${total * 2 >= threshold
      ? " Tu as atteint la moitié du seuil : +1 succès au prochain round." : ""}`;
  }
}

async function commitThreat() {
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
    console.error("TWD — Pense-bête Horde", error);
    ui.notifications.warn("Impossible de modifier la jauge de menace TWDU.");
  } finally {
    writingThreat = null;
    refresh();
    // Un clic peut avoir démarré puis terminé sa temporisation pendant l’écriture.
    if (pendingThreat !== null && threatTimeout === null) void commitThreat();
  }
}

content.addEventListener("input", refresh);
content.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button?.matches("[data-threat-step]")) {
    const threat = pendingThreat ?? writingThreat ?? readThreat();
    pendingThreat = Math.min(6, Math.max(0, threat + Number(button.dataset.threatStep)));
    clearTimeout(threatTimeout);
    threatTimeout = setTimeout(commitThreat, 1500);
    refresh();
  } else if (button?.matches("[data-size-step]")) {
    size = Math.min(sizes.length, Math.max(1, size + Number(button.dataset.sizeStep)));
    refresh();
  } else if (button?.matches("[data-step]")) {
    const delta = Number(button.dataset.step);
    fields.successes.value = Math.max(0, (Number(fields.successes.value) || 0) + delta);
    refresh();
  } else if (button?.matches("[data-reset]")) {
    fields.successes.value = "";
    fields.mishap.checked = false;
    fields.carry.checked = false;
    refresh();
  }
});

refresh();
// La jauge native peut changer pendant que le pense-bête reste ouvert.
const timer = setInterval(() => {
  if (!content.isConnected) clearInterval(timer);
  else if (readThreat() !== currentThreat) refresh();
}, 300);
