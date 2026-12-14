// TWDU #96. The sheet opens DialogV2 synchronously but doesn't pass the actor
// into the dialog. Match only the native pre-render from this click's task.
const pending = new Set();
const dialogs = new WeakMap();
let warned = false;

function warnIncompatible() {
  if (warned) return;
  warned = true;
  const message = "Evilbram — Fenêtre de jet TWDU non reconnue. Vérifiez le bonus du talent de combat.";
  if (game.user.isGM) ui.notifications.warn(message, { permanent: true });
  else console.warn(message);
}

export function prepareCombatTalents(target, sheet) {
  const { key, skill, test } = target.dataset;
  if (!["skill", "weapon"].includes(key) || !["closeCombat", "rangedCombat"].includes(skill)) return;
  if (!test || sheet.actor.system.health.value < 1) return;
  const talents = sheet.actor.items.filter(({ type, system }) =>
    type === "talent" && system.hasBonus && system.bonusType === "twdu.skill" &&
    system.skill === skill && Number.isSafeInteger(Number(system.bonus))
  );
  if (!talents.length) return;
  const name = key === "skill" ? game.i18n.localize(test) : test;
  const request = { key, talents, title: game.i18n.localize("twdu.ROLL.TEST") + ": " + name };
  pending.add(request);
  setTimeout(() => {
    if (pending.delete(request)) warnIncompatible();
  }, 0);
}

export function matchTalentDialog(dialog, _context, options) {
  if (!pending.size || !options.isFirstRender) return;
  const { content, buttons, window } = dialog.options;
  const request = [...pending].find(entry => entry.title === window.title);
  if (!request || typeof buttons?.roll?.callback !== "function" || typeof content !== "string") return;
  if (!content.includes("roll-fields")) return;
  pending.delete(request);
  dialogs.set(dialog, request);
}

export function patchTalentDialog(dialog, html) {
  const request = dialogs.get(dialog);
  if (!request) return;
  const fields = html.querySelector(".twdu.roll-dialog .roll-fields");
  const bonus = fields?.querySelector("input#bonus");
  const weapon = request.key === "weapon";
  if (!bonus || !fields.querySelector("#skill") || Boolean(fields.querySelector("#weaponBonus")) !== weapon) {
    return warnIncompatible();
  }

  let select = fields.querySelector("select#talent");
  if (!select) {
    const group = document.createElement("div");
    const label = document.createElement("div");
    label.className = "subheader";
    label.textContent = game.i18n.localize("twdu.ROLL.TALENTSKILL");
    select = document.createElement("select");
    select.id = "talent";
    select.style.width = "100%";
    select.append(new Option(game.i18n.localize("twdu.none"), "0"));
    group.append(label, select);
    bonus.parentElement.before(group);
  }
  for (const talent of request.talents) {
    if ([...select.options].some(option => option.id === talent.id)) continue;
    const option = new Option(`${talent.name} : ${talent.system.bonus}`, String(talent.system.bonus));
    option.id = talent.id;
    select.append(option);
  }
  // Skill rolls already consume #talent. Only weapon rolls need the extra
  // dice folded into the manual modifier during the synchronous native callback.
  if (!weapon || request.wrapped) return;
  const { buttons } = dialog.options;
  const native = buttons.roll.callback;
  buttons.roll.callback = function (event, button, app) {
    const input = app.element.querySelector(".roll-fields input#bonus");
    const extra = Number(app.element.querySelector(".roll-fields select#talent")?.value);
    if (!input || !Number.isSafeInteger(extra) || !extra) return native.call(this, event, button, app);
    const previous = input.value;
    try {
      input.value = String((parseInt(previous, 10) || 0) + extra);
      return native.call(this, event, button, app);
    } finally {
      input.value = previous;
    }
  };
  request.wrapped = true;
}
