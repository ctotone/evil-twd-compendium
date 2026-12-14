// TWDU #98. Only replace armor preparation. TWDU still creates the roll,
// handles the speaker, roll mode, dice and native chat card.
export function handleArmorClick(event, target, sheet, roll) {
  const actor = sheet.actor;
  if (!["character", "npc"].includes(actor.type)) return;
  const id = target.closest(".item.armor[data-item-id]")?.dataset.itemId;
  const armor = actor.items.get(id);
  if (armor?.type !== "armor") return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const localize = key => game.i18n.localize("twdu." + key);
  if (actor.system.health.value < 1) return ui.notifications.warn(localize("ui.cantRollWhenBroken"));
  if (!armor.system.isEquipped && actor.type === "character") {
    return ui.notifications.warn("Équipez cette armure avant de lancer sa protection.");
  }
  const base = Number(armor.system.protection);
  if (!Number.isSafeInteger(base)) return ui.notifications.warn("Valeur de protection invalide.");
  const name = foundry.utils.escapeHTML(armor.name);
  const dialog = new foundry.applications.api.DialogV2({
    window: { title: localize("ROLL.TEST") + ": " + armor.name },
    content: `<div class="twdu roll-dialog sidebar-dark"><div class="roll-fields pi-8 mb-1">
      <h2>${localize("ROLL.TEST")}: ${name}</h2>
      <div class="flex-row"><h4 class="subheader middle">${name}</h4>
        <p id="armor" class="grow pi-2 border-bottom">${base}</p></div>
      <label class="flex-row pi-1">${localize("ROLL.BONUS")}
        <input id="bonus" type="number" step="1" value="0" required></label>
    </div></div>`,
    buttons: [{
      action: "roll", label: localize("ROLL.ROLL"), icon: "fas fa-check", default: true,
      callback: (_event, _button, app) => {
        const bonus = app.element.querySelector("input#bonus").valueAsNumber;
        const current = actor.items.get(id);
        if (actor.system.health.value < 1) return ui.notifications.warn(localize("ui.cantRollWhenBroken"));
        if (current?.type !== "armor" || Number(current.system.protection) !== base ||
            (actor.type === "character" && !current.system.isEquipped)) {
          return ui.notifications.warn("L’armure a changé. Relancez le jet depuis la fiche.");
        }
        const pool = base + bonus;
        if (!Number.isSafeInteger(pool)) return ui.notifications.warn("Modificateur invalide.");
        // Stop before TWDU raises a non-positive pool to one die.
        if (pool <= 0) {
          return ui.notifications.warn("Protection insuffisante. Après application du modificateur, aucun dé de protection ne peut être lancé.");
        }
        roll("armor", sheet, current.name, 0, 0, 0, 0, 0, 0, undefined, 0, 0, 0, pool);
      }
    }, { action: "cancel", label: localize("ROLL.CANCEL"), icon: "fas fa-times" }]
  });
  dialog.render({ force: true });
}
