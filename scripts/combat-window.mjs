const MODULE_ID = "evil-twd-compendium";
const OPEN_COMBAT_QUERY = `${MODULE_ID}.openCombatWindow`;
const CHOOSE_ACTION_QUERY = `${MODULE_ID}.chooseBattleAction`;
const JOIN_COMBAT_QUERY = `${MODULE_ID}.joinCombat`;
const POSITION_SETTING = "combatWindowPosition";
const CAROUSEL_SETTING = "combatCarousel";
const BATTLE_FLAG = "battleEnabled";
const LOCK_FLAG = "battleResolution";
const ACTION_FLAG = "battleAction";
const SHARED_ACTION_FLAG = "battleActionShared";
const INITIAL_INITIATIVE_FLAG = "battleInitialInitiative";
const INITIAL_INITIATIVE = 0;
const NAME_ORDER = new Intl.Collator("fr", { sensitivity: "base", numeric: true });
const ACTIONS = [
  { id: "cover", label: "Se mettre à couvert", icon: "fa-shield-halved", hint: "Chercher un abri contre les attaques à distance." },
  { id: "ranged", label: "Combat à distance", icon: "fa-crosshairs", hint: "Attaquer un adversaire à distance." },
  { id: "close", label: "Combat rapproché", icon: "fa-hand-fist", hint: "Attaquer un adversaire à portée courte." },
  { id: "move", label: "Déplacement", icon: "fa-person-running", hint: "Se rapprocher d’un adversaire ou s’en éloigner." },
  { id: "aid", label: "Premiers soins", icon: "fa-kit-medical", hint: "Porter secours à un autre personnage à portée courte." },
  { id: "other", label: "Autres actions", icon: "fa-asterisk", hint: "Tenter une autre action, par exemple barricader une porte." }
];

const { ApplicationV2, DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;

let combatWindow;
let battleUpdates = Promise.resolve();
let combatCarousel;
let carouselSnapshot;
let carouselResizeObserver;
let carouselRefreshScheduled = false;

Hooks.once("init", () => {
  if (game.system.id !== "twdu") return;
  game.settings.register(MODULE_ID, CAROUSEL_SETTING, {
    name: "Carrousel de combat TWDU",
    hint: "Affiche les portraits du combat actif en haut de l’écran.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: scheduleCombatCarousel
  });
  Hooks.on("getSceneControlButtons", controls => {
    const tools = controls.tokens?.tools;
    if (!tools) return;
    tools.evilTwdCombatWindow = {
      name: "evilTwdCombatWindow",
      title: "Ouvrir la Fenêtre de combat",
      icon: "fa-solid fa-hand-fist",
      order: Math.max(0, ...Object.values(tools).map(tool => tool.order ?? 0)) + 1,
      button: true,
      onChange: () => openCombatWindow()
    };
  });
});

Hooks.once("ready", () => {
  if (game.system.id !== "twdu") return;
  game.settings.register(MODULE_ID, POSITION_SETTING, {
    scope: "user",
    config: false,
    type: new foundry.data.fields.ObjectField(),
    default: {}
  });
  const module = game.modules.get(MODULE_ID);
  (module.api ??= {}).openCombatWindow = openCombatWindow;

  CONFIG.queries[OPEN_COMBAT_QUERY] = async ({ combatId }, { user }) => {
    if (!user.isGM || game.user.isGM) return false;
    if (combatWindow?.rendered || combatWindow?.state === ApplicationV2.RENDER_STATES.RENDERING) return true;
    const combat = game.combats.get(combatId);
    if (!combat) return false;
    await openCombatWindow(combat);
    return true;
  };

  CONFIG.queries[CHOOSE_ACTION_QUERY] = (request, { user }) => {
    if (!game.user.isActiveGM) return false;
    return queueBattleUpdate(() => changeBattleAction(request, user));
  };
  CONFIG.queries[JOIN_COMBAT_QUERY] = (request, { user }) => {
    if (!game.user.isActiveGM || user.isGM) return false;
    return queueBattleUpdate(() => joinCombat(request, user));
  };

  Hooks.on("renderCombatTracker", renderBattleTracker);
  for (const hook of [
    "canvasReady", "canvasTearDown", "createCombat", "updateCombat", "deleteCombat",
    "createCombatant", "updateCombatant", "deleteCombatant", "updateActor", "updateToken",
    "createActiveEffect", "updateActiveEffect", "deleteActiveEffect"
  ]) Hooks.on(hook, scheduleCombatCarousel);
  scheduleCombatCarousel();
  if (ui.combat.rendered) ui.combat.render();

  Hooks.on("updateCombat", (combat, changes) => {
    if (changes.flags?.[MODULE_ID]?.[BATTLE_FLAG] === undefined || ui.combat.viewed?.id !== combat.id) return;
    ui.combat.render();
  });

  Hooks.on("deleteCombat", combat => {
    if (combat.id !== combatWindow?.combatId) return;
    if (combatWindow.rendered || combatWindow.state === ApplicationV2.RENDER_STATES.RENDERING) {
      combatWindow.close();
    }
  });

  for (const hook of ["createCombat", "updateCombat", "createCombatant", "updateCombatant", "deleteCombatant"]) {
    Hooks.on(hook, document => {
      const combat = document.documentName === "Combat" ? document : document.parent;
      if (!combat || !combatWindow) return;

      // Foundry émet les hooks des combattants avant de recalculer la liste des tours.
      queueMicrotask(() => {
        const panel = combatWindow;
        if (!panel.rendered && panel.state !== ApplicationV2.RENDER_STATES.RENDERING) return;
        if (!game.combats.has(combat.id)) return;
        if (!panel.combatId && combat.isActive) panel.combatId = combat.id;
        if (panel.combatId === combat.id) {
          panel.render({ growForCombatant: hook === "createCombatant" });
        }
      });
    });
  }

  Hooks.on("updateToken", (token, changes) => {
    if (changes.disposition === undefined) return;
    refreshParticipantViews(combatant => combatant.token === token);
  });

  Hooks.on("updateActor", (actor, changes) => {
    if (changes.ownership && combatWindow?.rendered) combatWindow.render();
    if (!changes.prototypeToken && !changes.ownership && changes.name === undefined) return;
    refreshParticipantViews(combatant => combatant.actor === actor);
  });
  for (const hook of ["createActor", "deleteActor"]) {
    Hooks.on(hook, () => {
      if (combatWindow?.rendered && !game.user.isGM) combatWindow.render();
    });
  }

  Hooks.on("preUpdateCombat", (combat, changes, options) => {
    if (!game.user.isGM || !combat.getFlag(MODULE_ID, LOCK_FLAG)) return;
    if (changes.round !== undefined && changes.round !== combat.round) {
      changes[`flags.${MODULE_ID}.-=${LOCK_FLAG}`] = null;
      return;
    }
    const resolution = getResolution(combat);
    if (!resolution || !Number.isInteger(changes.turn) || options.evilTwdBattleReorder) return;
    const phaseIndex = Math.max(getPhaseProgress(combat, resolution), getPhaseIndex(combat.turns[changes.turn], resolution));
    if (phaseIndex !== resolution.phaseIndex) changes[`flags.${MODULE_ID}.${LOCK_FLAG}.phaseIndex`] = phaseIndex;
  });

  Hooks.on("preCreateCombatant", combatant => {
    if (game.modules.get("twd-combat")?.active || !isBattleManaged(combatant.parent) || combatant.initiative != null) return;
    combatant.updateSource({
      initiative: INITIAL_INITIATIVE,
      [`flags.${MODULE_ID}.${INITIAL_INITIATIVE_FLAG}`]: true
    });
  });

  Hooks.on("preUpdateCombatant", (combatant, changes) => {
    if (changes.initiative !== undefined && combatant.getFlag(MODULE_ID, INITIAL_INITIATIVE_FLAG)) {
      changes[`flags.${MODULE_ID}.-=${INITIAL_INITIATIVE_FLAG}`] = null;
    }
  });
});

function openCombatWindow(combat = ui.combat.viewed ?? game.combat) {
  const panel = getCombatWindow();
  panel.combatId = combat?.id;
  return panel.render({ force: true });
}

function getCombatWindow() {
  return combatWindow ??= new CombatWindow(game.user.isGM ? {} : { position: { width: 360 } });
}

function isBattleManaged(combat) {
  return Boolean(combat && (combat.getFlag(MODULE_ID, BATTLE_FLAG) || getResolution(combat)
    || combat.combatants.some(combatant => combatant.getFlag(MODULE_ID, INITIAL_INITIATIVE_FLAG)
      || combatant.getFlag(MODULE_ID, ACTION_FLAG) || combatant.getFlag(MODULE_ID, SHARED_ACTION_FLAG))));
}

function getBattleActionId(combatant, resolution) {
  return resolution ? resolution.actions[combatant.id] : combatant.getFlag(MODULE_ID, ACTION_FLAG);
}

function getRoundBlockReason(combat) {
  const active = combat.combatants.filter(combatant => !combatant.isDefeated);
  if (!active.length) return "Ajoutez au moins un combattant en jeu pour lancer le round.";
  if (active.some(combatant => !ACTIONS.some(action => action.id === getBattleActionId(combatant, null)))) {
    return "Tous les combattants en jeu doivent choisir une action avant de lancer le round.";
  }
  return "";
}

function canChooseBattleAction(combatant, resolution, phaseIndex, shared = hasSharedAction(combatant)) {
  return !combatant.isDefeated && (combatant.isOwner || (shared && !combatant.hidden))
    && (!resolution || (phaseIndex < ACTIONS.length && getPhaseIndex(combatant, resolution) >= phaseIndex));
}

function refreshParticipantViews(matches) {
  const tracker = ui.combat;
  if (tracker.rendered && isBattleManaged(tracker.viewed) && tracker.viewed.combatants.some(matches)) tracker.render();
  if (combatWindow?.rendered && combatWindow.combat?.combatants.some(matches)) combatWindow.render();
}

function makeTrackerButton(document, label, icon, hint, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `inline-control combat-control icon fa-solid ${icon}`;
  button.setAttribute("aria-label", label);
  button.dataset.tooltipHtml = `<strong>${label}</strong><br>${hint}`;
  button.addEventListener("click", event => {
    event.stopPropagation();
    onClick(button);
  });
  return button;
}

function renderBattleTracker(tracker, html) {
  const document = html.ownerDocument;
  const combat = tracker.viewed;
  const right = html.querySelector(".encounter-controls .control-buttons.right");
  if (right && !right.querySelector(".evil-twd-open-combat")) {
    const open = makeTrackerButton(document, "Ouvrir la Fenêtre de combat", "fa-people-group",
      "Préparer et suivre la bataille de cette rencontre.", () => openCombatWindow(tracker.viewed));
    open.classList.add("evil-twd-open-combat");
    right.prepend(open);
  }

  const legacyActive = game.modules.get("twd-combat")?.active;
  const managed = !legacyActive && isBattleManaged(combat);
  const resolution = managed ? getResolution(combat) : null;
  html.classList.toggle("evil-twd-battle-tracker", managed);
  html.classList.toggle("evil-twd-battle-tracker-resolving", Boolean(resolution));
  html.querySelectorAll(".evil-twd-tracker-extra").forEach(element => element.remove());
  if (!combat || legacyActive) return;

  const run = button => getCombatWindow().runTrackerAction(button, combat);
  const left = html.querySelector(".encounter-controls .control-buttons.left");
  if (left && game.user.isGM && !resolution) {
    const roundBlockReason = managed ? getRoundBlockReason(combat) : "";
    const start = managed
      ? makeTrackerButton(document, "Lancer le round", "fa-play", roundBlockReason || "Regrouper les combattants par action.", run)
      : makeTrackerButton(document, "Activer le mode Bataille", "fa-flag", "Afficher les choix d’action dans cette rencontre.", run);
    start.dataset.evilTwdAction = managed ? "resolve" : "activateBattle";
    start.classList.add("evil-twd-tracker-extra");
    if (roundBlockReason) start.setAttribute("aria-disabled", "true");
    left.append(start);
  }

  const trackerList = html.querySelector("ol.combat-tracker");
  if (!trackerList || !managed) return;
  const rows = new Map(Array.from(trackerList.querySelectorAll("li.combatant[data-combatant-id]"), row => [
    row.dataset.combatantId, row
  ]));
  const phaseProgress = resolution ? getPhaseProgress(combat, resolution) : -1;
  const currentPhase = resolution && combat.combatant ? getPhaseIndex(combat.combatant, resolution) : phaseProgress;
  for (const [id, row] of rows) {
    const combatant = combat.combatants.get(id);
    if (!combatant) continue;
    const chosen = getBattleActionId(combatant, resolution);
    const canChoose = canChooseBattleAction(combatant, resolution, phaseProgress);
    row.classList.toggle("evil-twd-tracker-phase-active", Boolean(resolution && !combatant.isDefeated
      && currentPhase < ACTIONS.length && getPhaseIndex(combatant, resolution) === currentPhase));
    if (!canChoose && (resolution || !chosen)) continue;

    const actions = document.createElement("div");
    actions.className = "evil-twd-tracker-actions evil-twd-tracker-extra";
    if (canChoose) {
      ACTIONS.forEach((action, index) => {
        const passed = index < phaseProgress;
        const button = makeTrackerButton(document, action.label, action.icon,
          passed ? "Cette phase est déjà passée." : action.hint, run);
        button.dataset.evilTwdAction = "chooseAction";
        button.dataset.battleAction = action.id;
        button.setAttribute("aria-pressed", String(chosen === action.id));
        button.disabled = passed;
        actions.append(button);
      });
    } else {
      const action = ACTIONS.find(entry => entry.id === chosen);
      if (!action) continue;
      const badge = document.createElement("span");
      badge.className = `evil-twd-tracker-choice fa-solid ${action.icon}`;
      badge.dataset.battleAction = action.id;
      badge.dataset.tooltipText = action.label;
      badge.setAttribute("role", "img");
      badge.setAttribute("aria-label", action.label);
      actions.append(badge);
    }
    row.querySelector(".token-name")?.append(actions);
  }

  if (!resolution) return;
  const groups = [
    ...ACTIONS.map(action => ({
      ...action,
      members: combat.turns.filter(entry => !entry.isDefeated && getBattleActionId(entry, resolution) === action.id)
    })),
    { label: "Sans action", icon: "fa-minus", members: combat.turns.filter(entry => !entry.isDefeated && !getBattleActionId(entry, resolution)) },
    { label: "Hors combat", icon: "fa-skull", members: combat.turns.filter(entry => entry.isDefeated) }
  ];
  for (const group of groups) {
    const members = group.members.map(entry => rows.get(entry.id)).filter(Boolean);
    if (!members.length) continue;
    const header = document.createElement("li");
    header.className = "evil-twd-tracker-group evil-twd-tracker-extra";
    if (group.id) header.dataset.battleAction = group.id;
    if (group.id && ACTIONS[currentPhase]?.id === group.id) header.setAttribute("aria-current", "step");
    const icon = document.createElement("i");
    icon.className = `fa-solid ${group.icon}`;
    icon.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = group.label;
    if (game.user.isGM && group.id) {
      const button = makeTrackerButton(document, group.label, group.icon, "Passer au premier combattant de ce groupe.", run);
      button.classList.remove("icon", "fa-solid", group.icon);
      button.classList.add("evil-twd-tracker-phase-title");
      button.dataset.evilTwdAction = "jumpPhase";
      button.dataset.battlePhase = group.id;
      button.append(icon, name);
      header.append(button);
    } else {
      const title = document.createElement("span");
      title.className = "evil-twd-tracker-phase-title";
      title.append(icon, name);
      header.append(title);
    }
    trackerList.append(header, ...members);
  }
}

function getResolution(combat) {
  const resolution = combat?.getFlag(MODULE_ID, LOCK_FLAG);
  return resolution && resolution.round === combat.round ? resolution : null;
}

function getPhaseIndex(combatant, resolution) {
  if (!combatant) return -1;
  const index = ACTIONS.findIndex(action => action.id === resolution.actions[combatant.id]);
  return index < 0 ? ACTIONS.length : index;
}

function getPhaseProgress(combat, resolution) {
  // Revenir visuellement sur un tour précédent ne rouvre pas les phases dépassées.
  return Math.max(resolution.phaseIndex ?? -1, getPhaseIndex(combat.combatant, resolution));
}

function queueBattleUpdate(update) {
  const pending = battleUpdates.then(update);
  battleUpdates = pending.catch(() => {});
  return pending;
}

function ownsParticipant(combat, user) {
  return combat.combatants.some(entry => entry.actor?.type === "character"
    && entry.actor.testUserPermission(user, "OWNER"));
}

function ownedCharacters(user) {
  return game.actors.filter(actor => actor.type === "character"
    && actor.testUserPermission(user, "OWNER"))
    .sort((a, b) => NAME_ORDER.compare(a.name, b.name));
}

async function joinCombat({ combatId, actorId }, user) {
  const combat = game.combats.get(combatId);
  const actor = game.actors.get(actorId);
  if (!combat || actor?.type !== "character" || !actor.testUserPermission(user, "OWNER")
      || ownsParticipant(combat, user)) return false;
  // Prefer a visible token of the selected character on the encounter scene.
  const scene = combat.scene || canvas.scene;
  const token = scene?.tokens.find(entry => entry.actorId === actor.id && !entry.hidden
    && entry.actor?.testUserPermission(user, "OWNER"));
  if (!combat.getFlag(MODULE_ID, BATTLE_FLAG)) await combat.setFlag(MODULE_ID, BATTLE_FLAG, true);
  const updates = combat.combatants.filter(entry => entry.initiative == null)
    .map(entry => ({ _id: entry.id, initiative: INITIAL_INITIATIVE }));
  if (updates.length) await combat.updateEmbeddedDocuments("Combatant", updates);
  if (!game.combats.has(combatId) || !actor.testUserPermission(user, "OWNER")
      || ownsParticipant(combat, user)) return false;
  await combat.createEmbeddedDocuments("Combatant", [{
    actorId: actor.id,
    ...(token ? { tokenId: token.id, sceneId: token.parent.id } : {}),
    hidden: false,
    initiative: INITIAL_INITIATIVE,
    flags: { [MODULE_ID]: { [INITIAL_INITIATIVE_FLAG]: true } }
  }]);
  return true;
}

function isGmCombatant(combatant) {
  // OBS needs ownership for camera tracking, but is not a gameplay participant.
  const document = combatant.actor ?? combatant;
  return !game.users.some(user => !user.isGM && user.name !== "OBS"
    && document.testUserPermission(user, "OWNER"));
}

function isFriendlyNpc(combatant) {
  const disposition = combatant.token?.disposition ?? combatant.actor?.prototypeToken?.disposition;
  return isGmCombatant(combatant) && disposition === CONST.TOKEN_DISPOSITIONS.FRIENDLY;
}

function getCombatPortrait(combatant, { preferActor = false } = {}) {
  const fallback = "icons/svg/mystery-man.svg";
  const actorImage = combatant.actor?.img;
  const portrait = preferActor && actorImage !== fallback ? actorImage : undefined;
  const image = portrait || combatant.token?.texture?.src || combatant.img || actorImage || fallback;
  return {
    image,
    animated: foundry.helpers.media.VideoHelper.hasVideoExtension(image),
    portraitSide: !isGmCombatant(combatant) ? "player" : isFriendlyNpc(combatant) ? "ally" : "adversary"
  };
}

function scheduleCombatCarousel() {
  if (!game.ready || carouselRefreshScheduled) return;
  carouselRefreshScheduled = true;
  queueMicrotask(() => {
    carouselRefreshScheduled = false;
    renderCombatCarousel();
  });
}

function getShortCombatantName(name) {
  return name.trim().split(/\s+/)[0];
}

function getBattleActionGroups(rows) {
  return [
    ...ACTIONS.map(action => ({
      ...action,
      rows: rows.filter(row => !row.defeated && row.chosen?.id === action.id)
    })),
    { label: "Sans action", icon: "fa-minus", rows: rows.filter(row => !row.defeated && !row.chosen) },
    { label: "Hors combat", icon: "fa-skull", rows: rows.filter(row => row.defeated) }
  ];
}

function fitCombatCarousel() {
  const scrollLeft = combatCarousel.scrollLeft;
  combatCarousel.classList.remove("is-compact");
  if (combatCarousel.scrollWidth > combatCarousel.clientWidth + 1) {
    combatCarousel.classList.add("is-compact");
  }
  combatCarousel.scrollLeft = scrollLeft;
}

function revealCarouselPortrait(portrait) {
  if (!portrait) return;
  const { clientWidth, scrollLeft } = combatCarousel;
  const group = portrait.closest(".evil-twd-carousel-members");
  const target = group && group.offsetWidth <= clientWidth - 8 ? group : portrait;
  const { offsetLeft, offsetWidth } = target;
  if (offsetLeft < scrollLeft || offsetLeft + offsetWidth > scrollLeft + clientWidth) {
    combatCarousel.scrollLeft = offsetLeft - (clientWidth - offsetWidth) / 2;
  }
}

function renderCombatCarousel() {
  const combat = game.combats.active;
  const mount = document.querySelector("#ui-top");
  const participants = combat?.turns.filter(entry => game.user.isGM || (!entry.hidden && entry.visible));
  if (!game.settings.get(MODULE_ID, CAROUSEL_SETTING) || !mount || !participants?.length) {
    combatCarousel?.remove();
    combatCarousel = undefined;
    carouselSnapshot = undefined;
    carouselResizeObserver?.disconnect();
    return;
  }

  const managed = !game.modules.get("twd-combat")?.active && isBattleManaged(combat);
  const resolution = managed ? getResolution(combat) : null;
  const preparing = managed && !resolution;
  const current = !preparing && combat.started ? combat.combatant : null;
  const rows = participants.map(entry => ({
    ...getCombatPortrait(entry, { preferActor: true }),
    id: entry.id,
    name: entry.name,
    hidden: entry.hidden,
    defeated: entry.isDefeated,
    chosen: managed && !entry.isDefeated
      ? ACTIONS.find(action => action.id === getBattleActionId(entry, resolution)) : null
  }));
  if (preparing) {
    const priority = { player: 0, ally: 1, adversary: 2 };
    rows.sort((a, b) => priority[a.portraitSide] - priority[b.portraitSide]);
  }

  if (!combatCarousel) {
    combatCarousel = document.createElement("ol");
    combatCarousel.className = "evil-twd-combat-carousel";
    combatCarousel.setAttribute("aria-label", "Carrousel de combat TWDU");
    combatCarousel.tabIndex = 0;
  }
  if (combatCarousel.parentElement !== mount) {
    mount.append(combatCarousel);
    carouselResizeObserver ??= new ResizeObserver(() => {
      if (!combatCarousel) return;
      fitCombatCarousel();
      revealCarouselPortrait(combatCarousel.querySelector('[aria-current="step"]'));
    });
    carouselResizeObserver.disconnect();
    carouselResizeObserver.observe(mount);
  }

  const activeId = participants.includes(current) ? current.id : "";
  const snapshot = JSON.stringify([combat.id, activeId, Boolean(resolution), rows]);
  if (snapshot === carouselSnapshot) return;
  carouselSnapshot = snapshot;

  const sameCombat = combatCarousel.dataset.combatId === combat.id;
  const previousCurrent = sameCombat ? combatCarousel.dataset.currentId : "";
  const previousInset = combatCarousel.querySelector('[aria-current="step"]')?.offsetLeft;
  const scrollLeft = sameCombat ? combatCarousel.scrollLeft : 0;
  combatCarousel.dataset.combatId = combat.id;
  combatCarousel.dataset.currentId = activeId;
  let activePortrait;
  const portraits = new Map(rows.map(row => {
    const portrait = document.createElement("li");
    portrait.className = "evil-twd-carousel-card";
    portrait.dataset.battleSide = row.portraitSide;
    portrait.classList.toggle("is-defeated", row.defeated);
    portrait.classList.toggle("is-hidden", row.hidden);
    if (row.id === activeId) {
      portrait.setAttribute("aria-current", "step");
      activePortrait = portrait;
    }

    const media = document.createElement(row.animated ? "video" : "img");
    media.src = row.image;
    if (row.animated) {
      media.autoplay = media.loop = media.muted = media.playsInline = true;
      media.setAttribute("aria-hidden", "true");
    } else {
      media.alt = "";
      media.draggable = false;
    }
    const name = document.createElement("span");
    name.className = "evil-twd-carousel-name";
    const nameText = document.createElement("span");
    nameText.textContent = getShortCombatantName(row.name);
    name.append(nameText);
    const artwork = document.createElement("div");
    artwork.className = "evil-twd-carousel-artwork";
    artwork.append(media);
    portrait.append(artwork, name);

    portrait.dataset.tooltipText = row.name;
    return [row.id, portrait];
  }));

  const items = resolution
    ? getBattleActionGroups(rows).filter(group => group.rows.length).map(group => {
      const item = document.createElement("li");
      item.className = "evil-twd-carousel-group";
      if (group.id) item.dataset.battleAction = group.id;
      const members = document.createElement("ol");
      members.className = "evil-twd-carousel-members";
      members.setAttribute("aria-label", group.label);
      members.append(...group.rows.map(row => portraits.get(row.id)));
      const icon = document.createElement("i");
      icon.className = `evil-twd-carousel-group-icon fa-solid ${group.icon}`;
      icon.dataset.tooltipText = group.label;
      icon.setAttribute("aria-hidden", "true");
      members.firstElementChild.append(icon);
      members.classList.toggle("is-current", Boolean(activePortrait && members.contains(activePortrait)));
      item.append(members);
      return item;
    })
    : [...portraits.values()];
  combatCarousel.replaceChildren(...items);
  fitCombatCarousel();
  combatCarousel.scrollLeft = scrollLeft;
  if (activePortrait && (activeId !== previousCurrent || activePortrait.offsetLeft !== previousInset)) {
    revealCarouselPortrait(activePortrait);
  }
}

// Keep each action phase ahead of the next, with PJ > hostile/neutral NPC > friendly NPC.
function getBattleInitiative(combatant, phaseIndex) {
  if (combatant.isDefeated) return 0;
  if (phaseIndex < 0) return 1;
  const priority = !isGmCombatant(combatant) ? 2 : isFriendlyNpc(combatant) ? 0 : 1;
  return 3 * (ACTIONS.length - phaseIndex) + priority;
}

function hasSharedAction(combatant) {
  return isFriendlyNpc(combatant) && combatant.getFlag(MODULE_ID, SHARED_ACTION_FLAG) === true;
}

async function changeBattleAction({ combatId, combatantId, round, actionId, resolving, clear }, user) {
  const combat = game.combats.get(combatId);
  const resolution = getResolution(combat);
  const combatant = combat?.combatants.get(combatantId);
  const newPhase = ACTIONS.findIndex(action => action.id === actionId);
  if (!combatant || combat.round !== round || combatant.isDefeated
      || Boolean(resolution) !== resolving || newPhase < 0) return false;
  const isOwner = combatant.testUserPermission(user, "OWNER");
  if (!isOwner && (combatant.hidden || !hasSharedAction(combatant))) return false;

  if (!resolution) {
    const previous = combatant.getFlag(MODULE_ID, ACTION_FLAG);
    if (clear && previous !== actionId) return false;
    await combatant.setFlag(MODULE_ID, ACTION_FLAG, clear ? null : actionId);
    return true;
  }

  const phaseIndex = getPhaseProgress(combat, resolution);
  if (newPhase < phaseIndex || getPhaseIndex(combatant, resolution) < phaseIndex) return false;
  if (resolution.actions[combatantId] === actionId) return true;

  const initiative = getBattleInitiative(combatant, newPhase);
  const order = combat.turns.map(entry => ({
    id: entry.id,
    initiative: entry.id === combatantId ? initiative : entry.initiative
  })).sort((a, b) => combat._sortCombatants(a, b));
  const active = combat.combatant;
  const actions = { ...resolution.actions, [combatantId]: actionId };
  const updatedResolution = { ...resolution, actions, phaseIndex };
  let activeId = active?.id;
  const activePhase = getPhaseIndex(active, resolution);
  if (!active && newPhase === phaseIndex) activeId = combatantId;
  else if (activeId === combatantId && newPhase !== activePhase) {
    activeId = order.find(entry => getPhaseIndex(entry, updatedResolution) === activePhase
      && !combat.combatants.get(entry.id)?.isDefeated)?.id;
  }
  const activeTurn = order.findIndex(entry => entry.id === activeId);
  // Une mise à jour commune garde l’ordre natif et son curseur cohérents pendant le reclassement.
  await combat.update({
    combatants: [{ _id: combatantId, initiative, flags: { [MODULE_ID]: { [ACTION_FLAG]: actionId } } }],
    turn: activeTurn < 0 ? null : activeTurn,
    [`flags.${MODULE_ID}.${LOCK_FLAG}`]: updatedResolution
  }, { turnEvents: false, evilTwdBattleReorder: true });
  return true;
}

function getFirstPhaseTurn(combat, resolution, actionId) {
  return combat.turns.findIndex(combatant => !combatant.isDefeated && resolution.actions[combatant.id] === actionId);
}

function getPhaseNavigation(combat, resolution) {
  const active = combat.combatant;
  const current = active ? getPhaseIndex(active, resolution) : getPhaseProgress(combat, resolution);
  const phases = ACTIONS.map((action, index) => ({
    index,
    turn: getFirstPhaseTurn(combat, resolution, action.id)
  })).filter(phase => phase.turn >= 0);

  return {
    previous: phases.findLast(phase => phase.index < current)?.turn,
    next: phases.find(phase => phase.index > current)?.turn
  };
}

class CombatWindow extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "evil-twd-combat-window",
    classes: ["evil-twd-combat"],
    window: { title: "TWD — Fenêtre de combat", icon: "fa-solid fa-people-group", resizable: true },
    position: { width: 520, height: "auto" },
    actions: {
      showHelp: CombatWindow.#showHelp,
      createBattle: CombatWindow.#dispatch,
      showPlayers: CombatWindow.#dispatch,
      joinCombat: CombatWindow.#dispatch,
      resolve: CombatWindow.#dispatch,
      previousPhase: CombatWindow.#dispatch,
      nextPhase: CombatWindow.#dispatch,
      jumpPhase: CombatWindow.#dispatch,
      jumpCombatant: CombatWindow.#dispatch,
      nextRound: CombatWindow.#dispatch,
      endBattle: CombatWindow.#dispatch,
      chooseAction: CombatWindow.#dispatch,
      hideCombatant: CombatWindow.#dispatch,
      shareAction: CombatWindow.#dispatch,
      defeatCombatant: CombatWindow.#dispatch,
      pingToken: CombatWindow.#dispatch,
      removeCombatant: CombatWindow.#dispatch
    }
  };

  static PARTS = {
    main: {
      template: `modules/${MODULE_ID}/templates/combat-window.hbs`,
      scrollable: [".twd-battle-list", ".twd-battle-order"]
    }
  };

  combatId;
  #busy = false;
  #listObserver;
  #scrollbarWidth = 0;

  get combat() {
    return game.combats.get(this.combatId);
  }

  _configureRenderOptions(options) {
    const height = options.position?.height;
    super._configureRenderOptions(options);
    if (!options.isFirstRender && height === undefined && Number.isFinite(this.position.height)) {
      options.position = { ...options.position, height: this.position.height };
    }
  }

  async _preFirstRender(context, options) {
    await super._preFirstRender(context, options);
    if (options.window?.detach || options.window?.host) return;
    if (this.#scrollbarWidth && Number.isFinite(options.position.width)) {
      options.position.width -= this.#scrollbarWidth;
      this.#scrollbarWidth = 0;
    }
    const { left, top } = game.settings.get(MODULE_ID, POSITION_SETTING);
    if (Number.isFinite(left) && Number.isFinite(top)) Object.assign(options.position, { left, top });
  }

  async _preClose(options) {
    await super._preClose(options);
    this.#listObserver?.disconnect();
    if (this.window.windowId) return;
    const { left, top } = this.position;
    if (!Number.isFinite(left) || !Number.isFinite(top)) return;
    const saved = game.settings.get(MODULE_ID, POSITION_SETTING);
    if (saved.left === left && saved.top === top) return;
    try {
      await game.settings.set(MODULE_ID, POSITION_SETTING, { left, top });
    } catch (error) {
      console.warn(`${MODULE_ID} | Enregistrement de la position de la Fenêtre de combat`, error);
    }
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const combat = this.combat;
    const resolution = getResolution(combat);
    const isGM = game.user.isGM;
    const phaseIndex = resolution ? getPhaseProgress(combat, resolution) : -1;
    const currentPhase = resolution && combat.combatant ? getPhaseIndex(combat.combatant, resolution) : phaseIndex;
    const navigation = resolution && isGM ? getPhaseNavigation(combat, resolution) : {};
    const rows = (combat?.turns ?? []).filter(combatant => combatant.visible).map(combatant => {
      const chosenId = getBattleActionId(combatant, resolution);
      const chosen = ACTIONS.find(action => action.id === chosenId);
      const npc = isGmCombatant(combatant);
      const shared = hasSharedAction(combatant);
      const canChoose = canChooseBattleAction(combatant, resolution, phaseIndex, shared);
      return {
        ...getCombatPortrait(combatant),
        id: combatant.id,
        name: combatant.name,
        shortName: getShortCombatantName(combatant.name),
        canJump: Boolean(isGM && resolution),
        chosen,
        canChoose,
        showActions: !resolution || canChoose,
        npc,
        friendly: isGM && isFriendlyNpc(combatant),
        shared,
        hidden: combatant.hidden,
        defeated: combatant.isDefeated,
        canPing: Boolean(combatant.token?.object?.visible),
        actions: ACTIONS.map((action, index) => ({ ...action, active: action === chosen, disabled: index < phaseIndex }))
      };
    });

    if (!resolution) rows.sort((a, b) => NAME_ORDER.compare(a.name, b.name));
    const canJoin = Boolean(combat && !isGM && !ownsParticipant(combat, game.user)
      && ownedCharacters(game.user).length);
    const groups = (resolution ? getBattleActionGroups(rows).map((group, index) => ({
      ...group,
      ...(group.id ? { current: index === currentPhase, canJump: isGM } : {})
    })) : [
      { side: "player", singular: "Personnage joueur", plural: "Personnages joueurs", rows: rows.filter(row => !row.npc), canJoin },
      { side: "ally", singular: "Allié", plural: "Alliés", rows: rows.filter(row => row.shared && !row.hidden) },
      { side: "adversary", singular: "Adversaire", plural: "Adversaires", rows: rows.filter(row => row.npc && (!row.shared || row.hidden)) }
    ].map(({ side, singular, plural, rows, canJoin }) => ({ side, label: rows.length === 1 && !canJoin ? singular : plural, rows, canJoin })))
      .filter(group => group.rows.length || group.canJoin);
    if (resolution && canJoin) groups.unshift({ side: "player", label: "Personnages joueurs", rows: [], canJoin: true });

    const roundBlockReason = combat && !resolution ? getRoundBlockReason(combat) : "";
    const showOrder = Boolean(combat && !resolution);
    const orderPreview = showOrder ? ACTIONS.map(action => ({
      label: action.label,
      icon: action.icon,
      rows: rows.filter(row => !row.defeated && row.chosen?.id === action.id)
    })).filter(group => group.rows.length) : [];
    return {
      ...context, combat, isGM, resolution, groups, roundBlockReason, showOrder, orderPreview,
      canPreviousPhase: navigation.previous !== undefined,
      canNextPhase: navigation.next !== undefined,
      hasRows: rows.length > 0 || canJoin,
      round: combat?.round || 1,
      phase: resolution ? "Résolution d’action" : "Déclaration d’action"
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const list = this.element.querySelector(".twd-battle-list");
    const height = this.position.height;
    if (options.growForCombatant && Number.isFinite(height) && list.scrollHeight > list.clientHeight) {
      options.position = { ...options.position, height: height + list.scrollHeight - list.clientHeight };
    }
    this.#listObserver ??= new ResizeObserver(([entry]) => this.#fitListScrollbar(entry.target));
    this.#listObserver.disconnect();
    this.#listObserver.observe(list);
    if (!game.user.isGM) return;
    const dropZone = this.element.querySelector("[data-battle-drop]");
    dropZone.addEventListener("dragover", event => event.preventDefault());
    dropZone.addEventListener("drop", event => {
      event.preventDefault();
      this.#run(() => this.#addCombatant(foundry.applications.ux.TextEditor.getDragEventData(event)));
    });
  }

  #fitListScrollbar(list) {
    if (!this.rendered || this.minimized || this.window.windowId) return;
    const width = this.position.width;
    if (!Number.isFinite(width)) return;

    const remaining = list.offsetWidth - list.clientWidth - this.#scrollbarWidth;
    // Garder la marge jusqu’à la fermeture évite les oscillations si l’élargissement fait disparaître la barre.
    if (remaining <= 0) return;
    const position = this.setPosition({ width: width + remaining });
    this.#scrollbarWidth += Math.max(0, (position?.width ?? width) - width);
  }

  static #showHelp() {
    const usage = game.user.isGM ? `<p>L’assistant de bataille rassemble les actions envisagées par les PJ et les PNJ, puis vous guide dans leur ordre de résolution. Les actions et les jets se résolvent sur les fiches de personnage.</p>
        <ol>
          <li><strong>Préparation.</strong> Glissez les participants au combat (PJ et PNJ) dans la fenêtre et ouvrez-la chez les joueurs avec le bouton Joueurs. Chacun indique l’action envisagée pour son personnage ou pour un allié qui lui est confié. Le MJ choisit pour les autres PNJ. Pendant le round, un combattant dont la phase est en cours ou à venir peut encore choisir une action de la phase en cours ou d’une phase suivante.</li>
          <li><strong>Résolution.</strong> Cliquez sur <strong>Lancer le round</strong>, puis utilisez les flèches pour faire défiler les types d’action dans l’ordre du livre de règles. À leur tour, le MJ et les joueurs résolvent les actions tentées directement depuis la fiche du personnage concerné.</li>
          <li><strong>Fin du round.</strong> Quand toutes les actions ont été résolues, cliquez sur <strong>Round suivant</strong> pour revenir à la préparation. Les actions du round précédent restent présélectionnées. Utilisez le drapeau pour terminer le combat.</li>
        </ol>` : `<ol>
          <li><strong>Choisir votre action.</strong> Sur la ligne de votre personnage, cliquez sur l’icône de l’action envisagée. Survolez une icône pour lire sa description. L’icône sélectionnée se colore. Pendant la préparation, recliquez dessus pour retirer votre choix. Procédez de même pour un allié qui vous est confié.</li>
          <li><strong>Suivre le round.</strong> Repérez votre personnage dans le groupe de son action. À votre tour, résolvez l’action et faites vos jets depuis sa fiche. Tant que sa phase est en cours ou à venir, vous pouvez encore choisir une action de la phase en cours ou d’une phase suivante.</li>
          <li><strong>Préparer le round suivant.</strong> Votre dernière action reste présélectionnée. Gardez-la ou cliquez sur une autre icône.</li>
        </ol>`;
    const rules = `<section class="twd-battle-help-rules">
      <h2>Rappel de règles</h2>
      <h3 data-battle-action="cover">1 — Se mettre à l’abri</h3>
      <p class="twd-battle-help-test"><strong>Mobilité — Classique</strong></p>
      <ul>
        <li><strong>Réussite :</strong> immédiatement à couvert.</li>
        <li><strong>Échec :</strong> à couvert seulement à la fin du round.</li>
        <li>Être à couvert impose une réussite supplémentaire aux attaques à distance adverses.</li>
      </ul>
      <h3 data-battle-action="ranged">2 — Combat à distance</h3>
      <p class="twd-battle-help-test"><strong>Combat à distance — Classique ou opposition</strong></p>
      <ul>
        <li>Attaques mutuelles : test en opposition.</li>
        <li>Cible qui ne riposte pas : test classique.</li>
        <li>Résoudre les oppositions avant les tests classiques.</li>
      </ul>
      <h3 data-battle-action="close">3 — Combat rapproché</h3>
      <p class="twd-battle-help-test"><strong>Combat rapproché — Classique ou opposition</strong></p>
      <ul>
        <li>Même fonctionnement que le combat à distance.</li>
        <li>Uniquement à portée courte (jusqu’à 25 m).</li>
        <li>Le couvert ne protège pas.</li>
      </ul>
      <h3 data-battle-action="move">4 — Déplacement</h3>
      <p class="twd-battle-help-test"><strong>Mobilité — Classique ou opposition</strong></p>
      <ul>
        <li><strong>Réussite :</strong> changement d’une catégorie de portée.</li>
        <li>Si poursuivi : Mobilité contre Mobilité.</li>
        <li>En cas d’égalité : la distance reste inchangée.</li>
      </ul>
      <h3 data-battle-action="aid">5 — Premiers soins</h3>
      <p class="twd-battle-help-test"><strong>Médecine — Classique</strong></p>
      <ul>
        <li>Cible à portée courte.</li>
        <li>Impossible de se soigner soi-même avec cette action.</li>
        <li>Sur un personnage Brisé : 1 point de Santé récupéré par réussite. La blessure critique persiste.</li>
      </ul>
      <h3 data-battle-action="other">6 — Autre action</h3>
      <p class="twd-battle-help-test"><strong>Compétence et type de test au choix du MJ</strong></p>
      <ul>
        <li>Technique : réparer, barricader, démarrer un véhicule…</li>
        <li>Autres compétences selon la situation.</li>
        <li>Aucun test nécessaire si le MJ le juge inutile.</li>
      </ul>
      <h2>Cas particulier : Commandement</h2>
      <p class="twd-battle-help-test"><strong>Compétence : Commandement — Test classique</strong></p>
      <p>Cette action peut être effectuée <strong>à n’importe quelle phase du round</strong>, à la place de l’action habituelle du personnage.</p>
      <ul>
        <li>Chaque réussite accorde +1 dé bonus à distribuer aux alliés qui suivent les instructions.</li>
        <li>Maximum +3 dés par bénéficiaire.</li>
        <li>Les bonus doivent être utilisés durant le même round.</li>
        <li>Impossible de recevoir de l’aide sur ce test.</li>
        <li>Un seul commandant par camp et par round.</li>
      </ul>
      <h2>Tests en opposition lors d’une attaque</h2>
      <p>Lorsque deux adversaires s’attaquent mutuellement, leurs réussites sont comparées.</p>
      <table>
        <thead><tr><th scope="col">Résultat</th><th scope="col">Conséquence</th></tr></thead>
        <tbody>
          <tr><td>Aucune réussite des deux côtés</td><td>Aucun dégât.</td></tr>
          <tr><td>Même nombre de réussites (au moins 1)</td><td>Chacun inflige les dégâts de son arme à l’autre.</td></tr>
          <tr><td>Une réussite d’écart</td><td>Le vainqueur inflige les dégâts de son arme.</td></tr>
          <tr><td>Deux réussites d’écart ou plus</td><td>Le vainqueur inflige les dégâts de son arme, +1 dégât par réussite au-delà de celle nécessaire pour l’emporter.</td></tr>
        </tbody>
      </table>
    </section>`;
    return DialogV2.prompt({
      classes: ["evil-twd-combat", "twd-battle-help-dialog"],
      window: { title: game.user.isGM ? "TWD — Aide au combat" : "TWD — Aide au combat (joueur)", icon: "fa-solid fa-circle-question" },
      position: { width: Math.min(700, window.innerWidth - 32) },
      modal: true,
      content: `<div class="twd-battle-help-content"><h2>Utilisation de la fenêtre</h2>${usage}${rules}</div>`,
      ok: { label: "Fermer" }
    });
  }

  static #dispatch(event, target) {
    return this.#run(() => this.#handleAction(target));
  }

  runTrackerAction(target, combat) {
    return this.#run(() => this.#handleAction(target, combat));
  }

  async #run(operation) {
    if (this.#busy) return;
    this.#busy = true;
    try {
      await operation();
    } catch (error) {
      console.error(`${MODULE_ID} | Fenêtre de combat`, error);
      ui.notifications.warn(error.message || "Impossible de modifier la rencontre.");
    } finally {
      this.#busy = false;
      if (this.rendered && (!this.combatId || this.combat)) this.render();
    }
  }

  async #handleAction(target, combat = this.combat) {
    if (target.getAttribute("aria-disabled") === "true") return;
    const command = target.dataset.evilTwdAction ?? target.dataset.action;
    const combatantId = target.closest("[data-battle-combatant]")?.dataset.battleCombatant
      ?? target.closest("li.combatant")?.dataset.combatantId;
    const combatant = combat?.combatants.get(combatantId);

    if (command === "joinCombat" && !game.user.isGM) return this.#joinCombat(combat);
    if (command === "chooseAction") {
      if (!combatant || combatant.isDefeated
          || (!combatant.isOwner && (combatant.hidden || !hasSharedAction(combatant)))) return;
      const actionId = target.dataset.battleAction;
      if (!ACTIONS.some(action => action.id === actionId)) return;
      const resolving = Boolean(getResolution(combat));
      if (resolving || !combatant.isOwner) {
        const clear = !resolving && target.getAttribute("aria-pressed") === "true";
        const request = { combatId: combat.id, combatantId: combatant.id, round: combat.round, actionId, resolving, clear };
        const gm = game.users.activeGM;
        if (!game.user.isGM && !gm) throw new Error("Un MJ doit être connecté pour transmettre ce choix.");
        const changed = game.user.isGM
          ? await queueBattleUpdate(() => changeBattleAction(request, game.user))
          : await gm.query(CHOOSE_ACTION_QUERY, request, { timeout: 5000 });
        if (!changed) throw new Error("Ce changement d’action n’est plus disponible pour ce round.");
        return;
      }
      const previous = combatant.getFlag(MODULE_ID, ACTION_FLAG);
      return combatant.setFlag(MODULE_ID, ACTION_FLAG, previous === actionId ? null : actionId);
    }

    if (!game.user.isGM) return;
    if (command === "createBattle") return this.#createBattle();
    if (!combat) return;

    switch (command) {
      case "activateBattle": return this.#activateBattle(combat);
      case "showPlayers": return this.#showPlayers(combat);
      case "resolve": return queueBattleUpdate(() => this.#resolve(combat));
      case "previousPhase": return queueBattleUpdate(() => this.#movePhase(combat, -1));
      case "nextPhase": return queueBattleUpdate(() => this.#movePhase(combat, 1));
      case "jumpPhase": return queueBattleUpdate(() => this.#jumpPhase(combat, target.dataset.battlePhase));
      case "jumpCombatant": return queueBattleUpdate(() => {
        if (!getResolution(combat) || !combatant) return;
        return this.#setPhaseTurn(combat, combat.turns.findIndex(entry => entry.id === combatant.id));
      });
      case "nextRound":
        return queueBattleUpdate(() => getResolution(combat) && combat.nextRound());
      case "endBattle": return this.#endBattle(combat);
      case "hideCombatant": return combatant?.update({ hidden: !combatant.hidden });
      case "shareAction":
        return queueBattleUpdate(() => {
          if (!combatant || !isFriendlyNpc(combatant)) return;
          if (hasSharedAction(combatant)) return combatant.setFlag(MODULE_ID, SHARED_ACTION_FLAG, false);
          return combatant.update({ hidden: false, [`flags.${MODULE_ID}.${SHARED_ACTION_FLAG}`]: true });
        });
      case "defeatCombatant": {
        if (!combatant) return;
        const defeated = !combatant.isDefeated;
        await combatant.update({ defeated });
        return combatant.actor?.toggleStatusEffect(CONFIG.specialStatusEffects.DEFEATED, { overlay: true, active: defeated });
      }
      case "pingToken": {
        const token = combatant?.token?.object;
        if (token?.visible) return canvas.ping(token.center);
        break;
      }
      case "removeCombatant": return queueBattleUpdate(() => combat.combatants.get(combatant?.id)?.delete());
    }
  }

  async #createBattle() {
    if (this.combat) return this.combat;
    const Combat = foundry.utils.getDocumentClass("Combat");
    const combat = await Combat.create({
      active: true,
      scene: canvas.scene?.id ?? null,
      flags: { [MODULE_ID]: { [BATTLE_FLAG]: true } }
    });
    if (combat) this.combatId = combat.id;
    return combat;
  }

  async #joinCombat(combat) {
    if (!combat || ownsParticipant(combat, game.user)) return;
    const candidates = ownedCharacters(game.user);
    if (!candidates.length) return;
    let actorId = candidates[0].id;
    if (candidates.length > 1) {
      const content = document.createElement("fieldset");
      const legend = document.createElement("legend");
      legend.textContent = "Personnage à ajouter";
      const select = document.createElement("select");
      select.name = "actor";
      select.setAttribute("aria-label", legend.textContent);
      candidates.forEach(actor => select.add(new Option(actor.name, actor.id)));
      content.append(legend, select);
      actorId = await DialogV2.wait({
        classes: ["evil-twd-combat"],
        window: { title: "TWD - Choisir un personnage" },
        content: content.outerHTML,
        buttons: [
          { action: "add", label: "Valider", default: true, callback: (_event, button) => button.form.elements.actor.value },
          { action: "cancel", label: "Annuler", callback: () => null }
        ],
        modal: true
      });
    }
    if (!actorId || ownsParticipant(combat, game.user)) return;
    const gm = game.users.activeGM;
    if (!gm) throw new Error("Un MJ doit être connecté pour ajouter un personnage.");
    const added = await gm.query(JOIN_COMBAT_QUERY, { combatId: combat.id, actorId }, { timeout: 5000 });
    if (!added) throw new Error("Ce personnage ne peut plus être ajouté à la rencontre.");
  }

  async #activateBattle(combat) {
    if (!combat.getFlag(MODULE_ID, BATTLE_FLAG)) await combat.setFlag(MODULE_ID, BATTLE_FLAG, true);
    const updates = combat.combatants.filter(combatant => combatant.initiative == null)
      .map(combatant => ({ _id: combatant.id, initiative: INITIAL_INITIATIVE }));
    if (updates.length) await combat.updateEmbeddedDocuments("Combatant", updates);
  }

  async #resolve(combat) {
    if (getResolution(combat) || getRoundBlockReason(combat)) return;
    const actions = {};
    const updates = combat.combatants.map(combatant => {
      const index = ACTIONS.findIndex(action => action.id === combatant.getFlag(MODULE_ID, ACTION_FLAG));
      if (index >= 0) actions[combatant.id] = ACTIONS[index].id;
      const initiative = getBattleInitiative(combatant, index);
      return { _id: combatant.id, initiative };
    });
    const round = combat.round;
    await combat.updateEmbeddedDocuments("Combatant", updates);
    if (!game.combats.has(combat.id) || combat.round !== round || getResolution(combat)) return;
    if (!combat.started) await combat.startCombat();
    if (combat.round !== (round || 1)) return;
    const phaseIndex = getPhaseIndex(combat.turns[0], { actions });
    await combat.update({
      turn: 0,
      [`flags.${MODULE_ID}.${BATTLE_FLAG}`]: true,
      [`flags.${MODULE_ID}.${LOCK_FLAG}`]: { round: combat.round, actions, phaseIndex }
    });
  }

  async #endBattle(combat) {
    const confirmed = await DialogV2.confirm({
      classes: ["evil-twd-combat"],
      window: { title: "TWD — Terminer le combat", icon: "fa-solid fa-flag-checkered" },
      position: { width: 420 },
      content: `<div class="twdu"><section class="group" aria-labelledby="twd-battle-confirm-title">
        <h2 id="twd-battle-confirm-title" class="subheader m-0 p-1 border-bottom">Fin de la rencontre</h2>
        <p class="twd-battle-confirm p-2">Terminer le combat et retirer tous les combattants de la rencontre ?</p>
        </section></div>`,
      yes: { label: "Terminer le combat", icon: "fa-solid fa-flag-checkered" },
      no: { label: "Annuler" },
      modal: true
    });
    // Foundry appelle également Combat#delete après sa confirmation native.
    if (confirmed && game.combats.has(combat.id)) await combat.delete();
  }

  async #showPlayers(combat) {
    const players = game.users.filter(user => user.active && !user.isGM);
    if (!players.length) {
      ui.notifications.info("Aucun joueur connecté.");
      return;
    }

    const results = await Promise.allSettled(players.map(player =>
      player.query(OPEN_COMBAT_QUERY, { combatId: combat.id }, { timeout: 5000 })
    ));
    const unavailable = players.filter((_player, index) => {
      const result = results[index];
      return result.status !== "fulfilled" || result.value !== true;
    });
    if (unavailable.length) {
      ui.notifications.warn(`Fenêtre de combat indisponible pour ${unavailable.map(player => player.name).join(", ")}.`);
    }
  }

  async #movePhase(combat, direction) {
    const resolution = getResolution(combat);
    if (!resolution) return;
    const { previous, next } = getPhaseNavigation(combat, resolution);
    const turn = direction < 0 ? previous : next;
    return this.#setPhaseTurn(combat, turn, direction);
  }

  async #jumpPhase(combat, actionId) {
    const resolution = getResolution(combat);
    if (!resolution || !ACTIONS.some(action => action.id === actionId)) return;
    return this.#setPhaseTurn(combat, getFirstPhaseTurn(combat, resolution, actionId));
  }

  async #setPhaseTurn(combat, turn, direction = turn < (combat.turn ?? -1) ? -1 : 1) {
    if (!Number.isInteger(turn) || turn < 0 || turn === combat.turn) return;
    const updateData = { round: combat.round, turn };
    const updateOptions = {
      direction,
      worldTime: { delta: combat.getTimeDelta(combat.round, combat.turn, combat.round, turn) }
    };
    Hooks.callAll("combatTurn", combat, updateData, updateOptions);
    await combat.update(updateData, updateOptions);
  }

  async #addCombatant(data) {
    if (!data.uuid || !["Actor", "Token"].includes(data.type)) return;
    const dropped = await fromUuid(data.uuid);
    if (!dropped || dropped.pack) throw new Error("Utilise un personnage du monde ou un token de la scène.");

    const encounter = this.combat;
    const scene = encounter?.scene || canvas.scene;
    let token = dropped.documentName === "Token" ? dropped : null;
    const actor = token ? token.actor : dropped;
    if (!actor || actor.documentName !== "Actor") return;

    if (!token && scene) {
      const candidates = scene.tokens.filter(document => document.actorId === actor.id);
      if (candidates.length > 1) token = await this.#chooseToken(candidates);
      else token = candidates[0];
      if (token === null) return;
    }
    if (token && scene && token.parent.id !== scene.id) {
      throw new Error("Ce token ne se trouve pas sur la scène de la rencontre.");
    }

    const combat = encounter ?? await this.#createBattle();
    if (!combat || !game.combats.has(combat.id)) return;
    return queueBattleUpdate(async () => {
      if (!game.combats.has(combat.id)) return;
      const duplicate = combat.combatants.some(combatant => token
        ? combatant.tokenId === token.id && combatant.sceneId === token.parent.id
        : !combatant.tokenId && combatant.actorId === actor.id);
      if (duplicate) return;
      const dataToCreate = token
        ? { actorId: token.actorId, tokenId: token.id, sceneId: token.parent.id }
        : { actorId: actor.id };
      const combatantSource = { actor: token?.actor ?? actor, token };
      const shared = isFriendlyNpc(combatantSource);
      // The tracker can render as soon as the combatant is created.
      await this.#activateBattle(combat);
      await combat.createEmbeddedDocuments("Combatant", [{
        ...dataToCreate,
        hidden: !shared && Boolean(token?.hidden || isGmCombatant(combatantSource)),
        initiative: INITIAL_INITIATIVE,
        flags: { [MODULE_ID]: { [INITIAL_INITIATIVE_FLAG]: true, ...(shared ? { [SHARED_ACTION_FLAG]: true } : {}) } }
      }]);
    });
  }

  async #chooseToken(candidates) {
    const content = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = "Token à ajouter";
    const select = document.createElement("select");
    select.name = "token";
    select.setAttribute("aria-label", legend.textContent);
    candidates.forEach((token, index) => select.add(new Option(`${token.name} (${index + 1})`, token.id)));
    content.append(legend, select);
    const id = await DialogV2.wait({
      classes: ["evil-twd-combat"],
      window: { title: "TWD — Choisir un token" },
      content: content.outerHTML,
      buttons: [
        { action: "add", label: "Ajouter", default: true, callback: (_event, button) => button.form.elements.token.value },
        { action: "cancel", label: "Annuler", callback: () => null }
      ],
      modal: true
    });
    return candidates.find(token => token.id === id) ?? null;
  }
}
