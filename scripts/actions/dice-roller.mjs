export const diceFormulas = {
  d6: "1d6",
  d66: "1d6 * 10 + 1d6",
  d666: "1d6 * 100 + 1d6 * 10 + 1d6"
};

export async function rollPublicDice(formula, flavor, flags) {
  // La fabrique retient les dés TWDU. toMessage en V14 fixe le mode public.
  const Roll = foundry.dice.Roll;
  const roll = Roll.create(formula);
  return Roll.prototype.toMessage.call(roll, {
    speaker: ChatMessage.getSpeaker(),
    flavor,
    ...(flags ? { flags } : {})
  }, { messageMode: "public" });
}

export async function openD6Prompt() {
  const count = await foundry.applications.api.DialogV2.prompt({
    classes: ["evil-twd-d6-dialog"],
    window: { title: "TWD — Lancer D6" },
    content: `
      <div class="twdu form-group">
        <label for="twd-player-dice-count">Nombre de D6</label>
        <div class="form-fields">
          <input id="twd-player-dice-count" name="count" type="number" value="1" min="1" max="999" step="1" required>
        </div>
      </div>
    `,
    render: (_event, dialog) => {
      const field = dialog.element.querySelector("[name=count]");
      field.focus();
      field.select();
    },
    ok: {
      label: "Lancer",
      callback: (_event, button) => button.form.elements.count.valueAsNumber
    }
  });
  if (Number.isInteger(count) && count >= 1 && count <= 999) {
    await rollPublicDice(`${count}d6`, `Jet de ${count}D6`);
  }
}
