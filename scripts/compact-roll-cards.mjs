const MODULE_ID = "evil-twd-compendium";
const COMPACT_ROLL_SETTING = "compactRollCards";

Hooks.once("init", () => {
  if (game.system.id !== "twdu") return;
  game.settings.register(MODULE_ID, COMPACT_ROLL_SETTING, {
    name: "Amélioration des cartes de chat",
    hint: "Utilise une présentation compacte pour les cartes de jets TWDU.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    requiresReload: true
  });
});

const SKILL_POOL_FLAG = "skillPoolBreakdown";

// Record the sheet baseline at creation, so later sheet edits cannot change old cards.
Hooks.on("preCreateChatMessage", (message) => {
  if (game.system.id !== "twdu" || message.rolls?.length !== 1) return;
  const roll = message.rolls[0];
  const actor = message.speakerActor ?? game.actors.get(roll.options?.owner);
  const name = roll.options?.name;
  if (!actor || typeof name !== "string") return;
  const skills = Object.entries(actor.system.skills ?? {});
  const matches = skills.filter(([key, skill]) =>
    [key, skill.label, game.i18n.localize("twdu." + key),
      game.i18n.localize("twdu." + skill.label)].includes(name));
  if (matches.length !== 1) return;
  const [, skill] = matches[0];
  const base = actor.type === "npc"
    ? ({ base: 4, trained: 5, expert: 8, master: 10 })[skill.level]
    : actor.type === "character" && Number.isFinite(skill.value)
      && Number.isFinite(actor.system.attributes?.[skill.attribute]?.value)
        ? skill.value + actor.system.attributes[skill.attribute].value : undefined;
  const dice = roll.dice?.filter(die => ["skill", "base"].includes(die.type)) ?? [];
  if (!Number.isFinite(base) || !dice.length || !dice.every(die => Number.isInteger(die.number))) return;
  const pool = dice.reduce((sum, die) => sum + die.number, 0);
  message.updateSource({ [`flags.${MODULE_ID}.${SKILL_POOL_FLAG}`]: { base, pool } });
});

function renderActorPortraits(message, html) {
  for (const image of html.querySelectorAll('img[src="systems/twdu/assets/images/unkown_roller.svg"]')) {
    image.src = `modules/${MODULE_ID}/assets/icons/divers/dice_classique.webp`;
  }
  if (!message.rolls?.length || message.isContentVisible === false) return;
  for (const card of html.querySelectorAll(".card-holder > .chat-card[data-owner-id]")) {
    const owner = card.dataset.ownerId;
    if (!owner || !message.rolls.some(roll => roll.options?.owner === owner)) continue;
    const image = card.parentElement.querySelector(":scope > .roll-token > img.roll-token");
    const original = image?.getAttribute("src");
    if (!original || original === "systems/twdu/assets/images/twdu-challenge.png") continue;
    // Pushed rolls can have a different speaker. Prefer the actual rolling actor.
    const speaker = message.speakerActor;
    const actor = speaker?.id === owner ? speaker : game.actors.get(owner);
    if (!actor?.img) continue;
    image.classList.add("evil-twd-actor-portrait");
    if (original === actor.img) continue;
    image.addEventListener("error", () => {
      image.classList.remove("evil-twd-actor-portrait");
      image.src = original;
    }, { once: true });
    image.src = actor.img;
  }
}

Hooks.on("renderChatMessageHTML", (_message, html) => {
  if (game.system.id !== "twdu") return;
  renderActorPortraits(_message, html);
  // TWDU's raw-roll template can print dice.values even in its private view.
  // Never display those dice when Foundry masks the roll or the template does.
  for (const result of html.querySelectorAll(".card-holder > .chat-card .dice-roll > .dice-result")) {
    const formula = result.querySelector(":scope > .dice-formula");
    if (_message.isContentVisible === false || /^\?+$/.test(formula?.textContent.trim() ?? "")) {
      for (const dice of result.querySelectorAll(".dice-rolls")) dice.replaceChildren();
      if (game.settings.get(MODULE_ID, COMPACT_ROLL_SETTING)) {
        const card = result.closest(".chat-card");
        card.classList.add("evil-twd-compact-private-roll");
        const placeholder = document.createElement("div");
        placeholder.className = "evil-twd-private-placeholder";
        placeholder.textContent = "?";
        placeholder.setAttribute("aria-label", "Jet privé");
        result.append(placeholder);
      }
    }
  }
  // Limit native push buttons to the GM and owners of the rolling character.
  const isObsUser = game.user.name === "OBS";
  if (isObsUser || !game.user.isGM) {
    for (const push of html.querySelectorAll(".card-holder > .chat-card .dice-button.push")) {
      const actorId = push.dataset.ownerId || _message.rolls?.[0]?.options?.owner || _message.speaker?.actor;
      const actor = game.actors.get(actorId);
      if (isObsUser || !actor?.isOwner) push.remove();
    }
  }
  if (!game.settings.get(MODULE_ID, COMPACT_ROLL_SETTING)) return;
  addRevealRollButton(_message, html);
  for (const card of html.querySelectorAll(".card-holder > .chat-card")) {
    const result = card.querySelector(".dice-roll > .dice-result");
    if (!result || _message.isContentVisible === false || card.classList.contains("evil-twd-compact-private-roll")) continue;
    if (!result.querySelector(".dice-total")) {
      compactNumericRoll(card, result, _message);
      continue;
    }
    // TWDU renders .failure only for zero successes. Recheck each card after a push.
    if (result.querySelector(":scope > .dice-total.failure")) {
      card.querySelector(":scope > .card-content > .dice-infos > .roll-damage")?.remove();
    }
    const parts = [...result.querySelectorAll(".dice-tooltip .tooltip-part")];
    if (!parts.length || !parts.every(part => part.matches(".stress, .skill, .base"))) continue;
    card.classList.add("evil-twd-compact-skill-roll");
    const breakdown = _message.getFlag(MODULE_ID, SKILL_POOL_FLAG);
    const title = card.querySelector(".dice-roll > .header");
    if (breakdown && Number.isFinite(breakdown.base) && Number.isFinite(breakdown.pool) && title) {
      title.append(document.createTextNode(` (${breakdown.base})`));
      const modifier = breakdown.pool - breakdown.base;
      const tooltip = `Compétence : ${breakdown.base}\nDés bonus : ${modifier > 0 ? "+" : ""}${modifier}`;
      for (const part of parts.filter(part => part.matches(".skill, .base"))) {
        part.removeAttribute("title");
        delete part.dataset.tooltipText;
        part.dataset.tooltip = tooltip.replace("\n", "<br>");
      }
    }
    // Move existing sections without rebuilding the native dice markup.
    for (const part of parts.filter(part => part.matches(".stress"))) {
      part.parentElement.append(part);
    }
    for (const part of parts) {
      const header = part.querySelector(".part-header");
      const formula = header?.querySelector(".part-formula");
      const total = header?.querySelector(".part-total");
      if (!formula || !total) continue;
      formula.textContent = part.classList.contains("stress") ? "STRESS" : "COMPÉTENCE";
      let flavor = header.querySelector(".part-flavor");
      if (!flavor) {
        flavor = document.createElement("span");
        flavor.className = "part-flavor";
        total.before(flavor);
      }
      flavor.textContent = "Succès";
    }
    const push = card.querySelector(".dice-buttons .dice-button.push");
    if (push) push.textContent = "Forcer le jet";
  }
});
function compactNumericRoll(card, result, message) {
  const formula = result.querySelector(":scope > .dice-formula");
  const tooltip = result.querySelector(":scope > .dice-tooltip.expanded");
  const part = tooltip?.querySelector(".tooltip-part.base-roll");
  const total = part?.querySelector(".part-header .part-total");
  if (!formula || !tooltip || !total || !part.querySelector(".dice-rolls .roll")) return;
  // Limit the change to D6 pools and the native decimal D66/D666 formulas.
  const expression = formula.textContent.replace(/\s+/g, "").toLowerCase();
  if (!/^(?:\d*d6|1d6\*10\+1d6|1d6\*100\+1d6\*10\+1d6)$/.test(expression)) return;
  const value = total.textContent.trim();
  if (!/^\d+$/.test(value)) return;
  // TWDU renders dice.values as one item per term (e.g. "3,5" for 2d6).
  // Split the visible numeric pool using the already evaluated native dice.
  if (/^\d*d6$/.test(expression) && message.rolls?.length === 1) {
    const roll = message.rolls[0];
    const list = part.querySelector("ol.dice-rolls");
    const items = list ? [...list.querySelectorAll(":scope > li.roll")] : [];
    const dice = roll.dice ?? [];
    if (dice.length === 1 && dice[0].faces === 6 && items.length === 1) {
      const values = dice[0].results.filter(entry => entry.active !== false && !entry.discarded).map(entry => entry.result);
      if (values.length > 1 && values.every(value => Number.isInteger(value) && value >= 1 && value <= 6)) {
        const nodes = values.map(value => {
          const item = items[0].cloneNode(false);
          item.textContent = String(value);
          return item;
        });
        list.replaceChildren(...nodes);
      }
    }
  }
  card.classList.add("evil-twd-compact-numeric-roll");
}
function addRevealRollButton(message, html) {
  if (!game.user.isGM || !message.isRoll || !message.isContentVisible
      || !(message.whisper?.length || message.blind)) return;
  const card = html.querySelector(".card-holder > .chat-card");
  if (!card || card.querySelector(".evil-twd-reveal-roll")) return;
  const controls = document.createElement("div");
  controls.className = "evil-twd-reveal-controls";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "evil-twd-reveal-roll";
  button.textContent = "Révéler le jet";
  button.addEventListener("click", async event => {
    event.preventDefault();
    event.stopPropagation();
    const current = game.messages.get(message.id);
    if (!game.user.isGM || !current?.isRoll || !current.isContentVisible
        || !(current.whisper?.length || current.blind) || button.disabled) return;
    button.disabled = true;
    try {
      // Same update as Foundry's native Reveal Message context-menu action.
      await current.update({ whisper: [], blind: false });
    } catch (error) {
      console.error("TWD | Révéler le jet", error);
      ui.notifications.error("Impossible de révéler le jet.");
    } finally {
      button.disabled = false;
    }
  });
  controls.append(button);
  card.append(controls);
}
