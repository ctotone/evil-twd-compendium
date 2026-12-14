import { prepareCombatTalents, matchTalentDialog, patchTalentDialog } from "./fix-combat-talents.mjs";
import { handleArmorClick } from "./fix-armor-rolls.mjs";

const ID = "evil-twd-compendium";
const ENABLED = "twduRollFixes";
const NOTICE = "twduCompatibilityNotice";
// Recheck each path independently on system upgrades. Never assume a patch release is safe.
const verified = { talents: ["5.0.0"], armor: ["5.0.0"] };

Hooks.once("init", () => {
  if (game.system.id !== "twdu") return;
  game.settings.register(ID, ENABLED, {
    name: "Correctifs de compatibilité TWDU",
    hint: "Corrige les jets de talents de combat et d’armure sur les versions vérifiées.",
    scope: "world", config: true, type: Boolean, default: true, requiresReload: true
  });
  game.settings.register(ID, NOTICE, {
    scope: "client", config: false, type: String, default: ""
  });
});

function warn(message) {
  if (game.user.isGM) ui.notifications.warn(message, { permanent: true });
  else console.warn(ID, message);
}

Hooks.once("ready", async () => {
  if (game.system.id !== "twdu" || !game.settings.get(ID, ENABLED)) return;
  const version = game.system.version;
  const talents = verified.talents.includes(version);
  const armor = verified.armor.includes(version);
  const suspended = [];
  if (!talents) suspended.push("talents de combat");
  if (!armor) suspended.push("armures");
  if (suspended.length && game.user.isGM && game.settings.get(ID, NOTICE) !== version) {
    warn(`Evilbram — TWDU ${version} non vérifié. Correctifs suspendus pour les ${suspended.join(" et les ")}.`);
    void game.settings.set(ID, NOTICE, version);
  }
  if (!talents && !armor) return;

  const bound = new WeakSet();
  let roll;
  function bind(sheet, element) {
    if (bound.has(element)) return;
    bound.add(element);
    element.addEventListener("click", event => {
      const target = event.target.closest?.(".rollable");
      if (!target || !element.contains(target)) return;
      if (roll && target.closest(".item.armor")) {
        handleArmorClick(event, target, sheet, roll);
      } else if (talents && sheet.actor.type === "character") {
        prepareCombatTalents(target, sheet);
      }
    }, true);
  }
  if (talents) {
    Hooks.on("preRenderDialogV2", matchTalentDialog);
    Hooks.on("renderDialogV2", patchTalentDialog);
  }
  Hooks.on("renderTWDUActorSheet", bind);
  if (!armor) return;
  try {
    const api = await import("../../../../systems/twdu/module/util/roll.js");
    if (typeof api.roll !== "function" || api.roll.length !== 14) throw new Error("Signature roll incompatible");
    roll = api.roll;
  } catch (error) {
    console.error(ID, error);
    warn("Evilbram — Correctif des armures suspendu. Fonction de jet TWDU indisponible.");
  }
});
