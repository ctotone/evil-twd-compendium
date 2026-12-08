import { groupSettingsRows } from "./stress-animation.mjs";

const MODULE_ID = "evil-twd-compendium";
const REMINDER_SETTINGS = {
  remindBroken: "Un PJ passe à l’état Brisé",
  remindCriticalInjury: "Une blessure critique est tirée ou ajoutée à un PJ",
  remindThreat: "La Menace passe à 3 ou plus",
  remindStress: "Un PJ atteint ou dépasse 5 points de stress"
};
const CARD_FLAG = "brokenReminder";
const FATAL_FLAG = "fatalInjuryReminder";
const INJURY_FLAG = "criticalInjuryReminder";
const APPLIED_FLAG = "criticalInjuryApplied";
const THREAT_FLAG = "threatReminder";
const STRESS_FLAG = "stressBreakingPointReminder";
const INJURY_ROLL_FLAGS = { delay: "criticalInjuryDelay", recovery: "criticalInjuryRecovery" };
const CRITICAL_INJURY_MACRO = "6s3CpKxE0O5lOOZM";
const HORDE_MACRO = "wMAg4bf3UoADHDn5";
const CRITICAL_INJURY_TABLE = "TWDTableCS000005";
const FATAL_DELAY_UNITS = { minutes: "minutes", hours: "heures", days: "jours" };
const RECOVERY_UNITS = { ...FATAL_DELAY_UNITS, weeks: "semaines", months: "mois" };
const stateByActor = new Map();
let injuryQueue = Promise.resolve();
let threatLevel;

Hooks.once("init", () => {
  if (game.system.id !== "twdu") return;
  for (const [key, name] of Object.entries(REMINDER_SETTINGS)) {
    game.settings.register(MODULE_ID, key, {
      name, scope: "world", config: true, type: Boolean, default: true
    });
  }
  Hooks.on("renderSettingsConfig", (_app, html) => {
    groupSettingsRows(html, Object.keys(REMINDER_SETTINGS), "Rappel de regles",
      "Choisis quelles cartes de chat automatiques rappellent au MJ une règle ou une action à réaliser.")
      ?.classList.add("evil-twd-reminder-settings");
  });
});

function reminderEnabled(key) {
  return game.settings.get(MODULE_ID, key);
}

Hooks.once("ready", () => {
  if (game.system.id !== "twdu") return;

  const module = game.modules.get(MODULE_ID);
  (module.api ??= {}).postFearReminder = () => {
    if (!game.user.isGM) return;
    return postRuleCard(null, "Surmonter sa peur", { [STRESS_FLAG]: true });
  };
  threatLevel = Number(game.settings.get("twdu", "threatLevel"));
  Hooks.on("createSetting", onThreatSetting);
  Hooks.on("updateSetting", onThreatSetting);
  for (const actor of game.actors) trackActorState(actor);
  for (const scene of game.scenes) {
    for (const token of scene.tokens) {
      if (!token.actorLink) trackActorState(token.actor);
    }
  }
  Hooks.on("createActor", trackActorState);
  Hooks.on("deleteActor", actor => stateByActor.delete(actor.uuid));
  Hooks.on("createToken", token => {
    if (!token.actorLink) trackActorState(token.actor);
  });
  Hooks.on("deleteToken", token => {
    if (!token.actorLink && token.actor) stateByActor.delete(token.actor.uuid);
  });
  Hooks.on("updateActor", onActorUpdate);
  Hooks.on("createItem", item => {
    if (game.user.isActiveGM && reminderEnabled("remindCriticalInjury")
        && item.type === "criticalInjury" && isPlayerCharacter(item.parent)) {
      queueInjuryReminder(() => onItemCreate(item));
    }
  });
  Hooks.on("createChatMessage", message => {
    if (!game.user.isActiveGM || !reminderEnabled("remindCriticalInjury")
        || !message.isContentVisible || message.flavor?.trim() !== "Blessure critique"
        || message.rolls.length !== 1 || message.rolls[0].formula.replace(/\s/g, "") !== "1d6*10+1d6") return;
    queueInjuryReminder(() => onInjuryRoll(message));
  });
  Hooks.on("renderChatMessageHTML", onRenderChatMessage);
});

async function onThreatSetting(setting) {
  if (setting.key !== "twdu.threatLevel") return;
  const previous = threatLevel;
  threatLevel = Number(setting.value);
  if (!game.user.isActiveGM || !reminderEnabled("remindThreat") || !(previous < 3 && threatLevel >= 3)) return;
  try {
    await waitForThreatCard(threatLevel);
    if (!game.user.isActiveGM || !reminderEnabled("remindThreat")) return;
    await postRuleCard(null, "La menace passe à 3 ou plus", { [THREAT_FLAG]: true });
  } catch (error) {
    console.warn(`${MODULE_ID} | Rappel Menace`, error);
  }
}

async function waitForThreatCard(level) {
  const imagePath = `systems/twdu/assets/images/threat_meter/threat_${level}.png`;
  const messageId = await new Promise(resolve => {
    const hook = Hooks.on("createChatMessage", message => {
      if (message.isContentVisible && message.content.includes(imagePath)) finish(message.id);
    });
    const timeout = setTimeout(() => finish(), 2000);
    function finish(id) {
      clearTimeout(timeout);
      Hooks.off("createChatMessage", hook);
      resolve(id);
    }
  });
  if (!messageId) return;

  const selector = `.chat-message[data-message-id="${CSS.escape(messageId)}"]`;
  const deadline = Date.now() + 2000;
  while (!document.querySelector(selector) && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }
}

function trackActorState(actor) {
  if (actor?.type !== "character" || actor.pack) return;
  const state = {
    health: readActorValue(actor.system.health?.value),
    stress: readActorValue(actor.system.stress?.value)
  };
  stateByActor.set(actor.uuid, state);
  return state;
}

function readActorValue(value) {
  // TWDU sheet fields can submit numbers as strings.
  const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  return Number.isFinite(number) ? number : undefined;
}

async function onActorUpdate(actor) {
  const previous = stateByActor.get(actor.uuid);
  const state = trackActorState(actor);
  if (!game.user.isActiveGM || !previous || !state) return;

  try {
    const name = foundry.utils.escapeHTML(actor.name);
    if (reminderEnabled("remindBroken") && previous.health > 0 && state.health === 0) {
      await postRuleCard(actor, `${name} est brisé`, { [CARD_FLAG]: true });
    }
    if (reminderEnabled("remindStress") && previous.stress < 5 && state.stress >= 5) {
      await postRuleCard(actor, `${name} atteint 5 points de stress`, { [STRESS_FLAG]: true });
    }
  } catch (error) {
    console.warn(`${MODULE_ID} | Rappel Santé ou Stress`, error);
  }
}

function isPlayerCharacter(actor) {
  return actor?.documentName === "Actor" && actor.type === "character" && !actor.pack;
}

function queueInjuryReminder(operation) {
  injuryQueue = injuryQueue.then(() => game.user.isActiveGM && reminderEnabled("remindCriticalInjury") && operation())
    .catch(error => console.warn(`${MODULE_ID} | Rappel Blessure critique`, error));
}

async function onInjuryRoll(message) {
  const table = await game.packs.get(`${MODULE_ID}.twd-tables`)?.getDocument(CRITICAL_INJURY_TABLE);
  const total = message.rolls[0].total;
  const result = table?.results.find(entry => total >= entry.range[0] && total <= entry.range[1]);
  const injury = result?.documentUuid ? await fromUuid(result.documentUuid) : null;
  if (injury?.type !== "criticalInjury") throw new Error(`Blessure critique introuvable pour le D66 : ${total}`);
  const actor = isPlayerCharacter(message.speakerActor) ? message.speakerActor : null;
  await postInjuryReminder(actor, injury, message.id);
}

async function onItemCreate(item) {
  const actor = item.parent;
  const source = item._stats?.compendiumSource;
  const prior = game.messages.contents.findLast(message => {
    const data = message.getFlag(MODULE_ID, INJURY_FLAG);
    return data?.rollId && data.actorUuid === actor.uuid
      && (data.injuryUuid === source || data.name === item.name)
      && !message.getFlag(MODULE_ID, APPLIED_FLAG);
  });
  if (prior) {
    await prior.setFlag(MODULE_ID, APPLIED_FLAG, item.uuid);
    return;
  }
  await postInjuryReminder(actor, item);
}

function postInjuryReminder(actor, injury, rollId) {
  const { fatal, timeLimit, complexity, effect, recovery } = injury.system;
  const data = { name: injury.name, fatal, timeLimit, complexity, effect, recovery };
  if (rollId) Object.assign(data, { rollId, actorUuid: actor?.uuid, injuryUuid: injury.uuid });
  const title = actor ? `${actor.name} — ${injury.name}` : injury.name;
  return postRuleCard(actor, foundry.utils.escapeHTML(title), { [INJURY_FLAG]: data });
}

function postRuleCard(actor, title, flags) {
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    whisper: ChatMessage.getWhisperRecipients("GM").map(user => user.id),
    flags: { [MODULE_ID]: flags },
    content: `<section class="twdu chat-card evil-twd-rule-card">
      <h2 class="walker">${title}</h2>
      <div class="card-buttons">
        <button type="button" class="w-100" data-twd-rule>Voir point de règle</button>
      </div>
    </section>`
  });
}

function onRenderChatMessage(message, html) {
  if (!game.user.isGM || !message.isContentVisible) return;
  const legacyInjury = message.getFlag(MODULE_ID, FATAL_FLAG);
  const injury = message.getFlag(MODULE_ID, INJURY_FLAG) ?? (legacyInjury && { ...legacyInjury, fatal: true });
  const threat = message.getFlag(MODULE_ID, THREAT_FLAG);
  const stress = message.getFlag(MODULE_ID, STRESS_FLAG);
  if (!injury && !threat && !stress && !message.getFlag(MODULE_ID, CARD_FLAG)) return;
  const button = html.querySelector("[data-twd-rule], [data-twd-broken-rule]");
  if (!button) return;
  const card = button.closest(".chat-card");
  card?.classList.add("evil-twd-rule-card");
  const title = card?.querySelector("h2");
  if (title) title.className = "walker";
  button.addEventListener("click", () => {
    if (injury) return showInjuryRule(injury, message);
    if (threat) return showThreatRule();
    if (stress) return showStressRule();
    return showBrokenRule();
  });
}

function showStressRule() {
  const { DialogV2 } = foundry.applications.api;
  return DialogV2.prompt({
    classes: ["evil-twd-rule-dialog"],
    window: { title: "Point de règle — Surmonter sa peur" },
    position: { width: 470 },
    content: `<ul>
      <li><strong>Fin de séance</strong> · Le PJ doit tenter de <strong>Surmonter sa peur</strong>, même si son stress est redescendu. Un seul test suffit s’il a déjà un autre point de rupture pour cette séance.</li>
      <li><strong>Test</strong> · Lancez autant de dés que son <strong>Esprit</strong> ou son <strong>Empathie</strong>, au choix, plus <strong>2 dés par Attache</strong> encore en vie et de son côté. Aucun dé de stress. Le test ne peut pas être forcé.</li>
      <li><strong>Résultat</strong> · Un <strong>6</strong> suffit. Sinon, lancez <strong>1D6</strong> sur la table <strong>Submergé par la peur</strong>.</li>
    </ul>`,
    ok: { label: "Fermer" }
  });
}

function showThreatRule() {
  const { DialogV2 } = foundry.applications.api;
  return DialogV2.prompt({
    classes: ["evil-twd-rule-dialog"],
    window: { title: "Point de règle — Menace 3" },
    position: { width: 470 },
    content: `<ul>
      <li><strong>Tout de suite</strong> · Les PJ présents prennent <strong>+1 stress</strong>.</li>
      <li><strong>Rôdeurs</strong> · Ceux qui sont à proximité convergent vers le groupe. Si le groupe doit se battre pour s’en sortir, utilise <button type="button" class="inline-control" data-twd-open-horde data-tooltip-text="Ouvrir la macro MJ – Combat de Horde">Combattre la meute</button>.</li>
    </ul>`,
    render: (_event, dialog) => {
      dialog.element.querySelector("[data-twd-open-horde]")?.addEventListener("click", event => {
        return executeReminderMacro(event, HORDE_MACRO, "Impossible d’ouvrir le combat de horde.");
      });
    },
    ok: { label: "Fermer" }
  });
}

function injuryRollControl(kind, unit, message) {
  const result = message.getFlag(MODULE_ID, INJURY_ROLL_FLAGS[kind]);
  return `<span aria-live="polite">${Number.isInteger(result)
    ? `<strong>${formatDuration(result, unit)}</strong>`
    : `<button type="button" class="inline-control" data-twd-injury-roll="${kind}"
        data-tooltip-text="Lancer le D6 en secret dans cette fenêtre">Lancer 1D6 (${unit})</button>`}</span>`;
}

function formatDuration(total, unit) {
  return `${total} ${total === 1 && unit !== "mois" ? unit.slice(0, -1) : unit}`;
}

async function rollInjuryValue(event, message, unit) {
  if (!game.user.isGM || !unit) return;
  const button = event.currentTarget;
  if (button.disabled) return;
  button.disabled = true;
  const flag = INJURY_ROLL_FLAGS[button.dataset.twdInjuryRoll];
  try {
    let total = message.getFlag(MODULE_ID, flag);
    if (!Number.isInteger(total)) {
      const roll = await new Roll("1d6").evaluate({ allowInteractive: false });
      total = roll.total;
      await message.setFlag(MODULE_ID, flag, total);
    }
    const result = document.createElement("strong");
    result.textContent = formatDuration(total, unit);
    button.replaceWith(result);
  } catch (error) {
    console.warn(`${MODULE_ID} | Jet de blessure critique`, error);
    ui.notifications.warn("Impossible de calculer la durée de la blessure.");
    button.disabled = false;
  }
}

function showInjuryRule(injury, message) {
  const { DialogV2 } = foundry.applications.api;
  const name = foundry.utils.escapeHTML(injury.name);
  const unit = Object.hasOwn(FATAL_DELAY_UNITS, injury.timeLimit) ? FATAL_DELAY_UNITS[injury.timeLimit] : undefined;
  const recoveryUnit = Object.hasOwn(RECOVERY_UNITS, injury.recovery) ? RECOVERY_UNITS[injury.recovery] : undefined;
  const immediate = injury.fatal && injury.timeLimit === "none";
  const penalty = Number(injury.effect);
  const penaltyLine = Number.isFinite(penalty) && penalty > 0
    ? `<li><strong>Malus</strong> · −${penalty} dé${penalty === 1 ? "" : "s"} aux tests jusqu’à la guérison.</li>`
    : "";
  const recoveryLine = recoveryUnit
    ? `<li><strong>Guérison${injury.fatal ? " après stabilisation" : ""}</strong> · ${injuryRollControl("recovery", recoveryUnit, message)}</li>`
    : "";
  const equipment = injury.complexity === "A" ? "avancé (A)"
    : injury.complexity === "B" ? "basique (B) ou avancé (A)" : "indiqué par la blessure";
  const delay = unit
    ? injuryRollControl("delay", unit, message)
    : "Vérifie le délai indiqué sur la blessure.";

  return DialogV2.prompt({
    classes: ["evil-twd-rule-dialog"],
    window: { title: injury.fatal ? "Point de règle — Blessure critique mortelle" : "Point de règle — Blessure critique" },
    position: { width: 470 },
    content: `<p><strong>${name}</strong></p><ul>${immediate
      ? "<li><strong>Mort immédiate</strong> · Le PJ meurt sur le coup. La stabilisation est impossible.</li>"
      : `${injury.fatal ? `
        <li><strong>Fatale sans stabilisation</strong> · Le PJ meurt si la blessure n’est pas stabilisée avant l’échéance.</li>
        <li><strong>Délai avant la mort</strong> · ${delay}</li>
        <li><strong>Stabilisation</strong> · Avant l’échéance, réussir un test de Médecine avec le matériel ${equipment}.</li>
        <li><strong>Conditions</strong> · Un endroit sûr, de l’eau et de la nourriture. Une tentative par jour pour le médecin.</li>
        <li><strong>Après les soins</strong> · La stabilisation évite la mort. La blessure et son malus persistent jusqu’à la guérison.</li>`
        : "<li><strong>Non mortelle</strong> · Aucun délai avant la mort ni test de stabilisation.</li>"}${penaltyLine}${recoveryLine}`}</ul>`,
    render: (_event, dialog) => {
      for (const button of dialog.element.querySelectorAll("[data-twd-injury-roll]")) {
        const rollUnit = button.dataset.twdInjuryRoll === "delay" ? unit : recoveryUnit;
        button.addEventListener("click", event => rollInjuryValue(event, message, rollUnit));
      }
    },
    ok: { label: "Fermer" }
  });
}

function showBrokenRule() {
  const { DialogV2 } = foundry.applications.api;
  return DialogV2.prompt({
    classes: ["evil-twd-rule-dialog"],
    window: { title: "Point de règle — Brisé" },
    position: { width: 470 },
    content: `<ul>
      <li><strong>Tout de suite</strong> · +1 stress et <button type="button" class="inline-control" data-twd-critical-injury data-tooltip-text="Envoyer la demande de jet dans le chat">Jet sur la table des blessures critiques</button></li>
      <li><strong>Tout de suite</strong> · Les PJ qui ont vu le personnage être Brisé par des dégâts prennent aussi +1 stress.</li>
      <li><strong>Tant qu’il est Brisé</strong> · Il peut parler brièvement ou ramper, rate automatiquement ses tests de compétence et meurt s’il subit de nouveaux dégâts.</li>
      <li><strong>Pour le relever</strong> · Un test de Médecine réussi rend 1 Santé, plus 1 par réussite excédentaire.<br>
      Sans soins réussis, récupération de 1 Santé après D6 minutes. Dans les deux cas, la blessure critique persiste.</li>
      <li><strong>Fin de séance</strong> · Si le PJ a été Brisé par des dégâts, penser au point de rupture pour <strong>Surmonter sa peur</strong>.</li>
    </ul>`,
    render: (_event, dialog) => {
      dialog.element.querySelector("[data-twd-critical-injury]")?.addEventListener("click", event => {
        return executeReminderMacro(event, CRITICAL_INJURY_MACRO, "Impossible de publier la demande de jet de blessure critique.");
      });
    },
    ok: { label: "Fermer" }
  });
}

async function executeReminderMacro(event, macroId, failureMessage) {
  if (!game.user.isGM) return;
  const button = event.currentTarget;
  button.disabled = true;
  try {
    const macro = await game.packs.get(`${MODULE_ID}.twd-macros`)?.getDocument(macroId);
    if (!macro?.canExecute) throw new Error(`Macro indisponible : ${macroId}`);
    await macro.execute();
  } catch (error) {
    console.warn(`${MODULE_ID} | Action du rappel MJ`, error);
    ui.notifications.warn(failureMessage);
  } finally {
    button.disabled = false;
  }
}
