export async function openRollRequest() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Ce panneau de demandes de jets est réservé au MJ dans un monde TWDU.");
    return;
  }

  const id = "twd-macro-jet-libre-d6";
  if (document.getElementById(id)) return;

  const { YearZeroRoll } = await import("/systems/twdu/module/util/yzur.js");
  const resultHookKey = Symbol.for("evil-twd-compendium.free-d6-result");
  const resultPrefix = `TWD · ${game.user.id} · `;
  const skillTitle = "Jet libre de compétence";
  const rollRequests = {
    skill: {
      title: skillTitle,
      formula: count => `${count}ds`
    },
    raw: {
      title: "Lancer de D6",
      formula: count => `${count}d6`
    },
    d66: { title: "Jet de D66", formula: () => "1d6 * 10 + 1d6" },
    d666: { title: "Jet de D666", formula: () => "1d6 * 100 + 1d6 * 10 + 1d6" }
  };

  function gmSpeaker() {
    return { alias: game.user.name, actor: null, token: null, scene: null };
  }

  async function rollSkillDice(count) {
    const formula = `${count}ds`;
    const roll = YearZeroRoll.forge({ term: "s", number: count }, { maxPush: 0 }, {
      name: skillTitle,
      formula
    });
    await roll.toMessage({ speaker: gmSpeaker() });
  }

  async function requestRoll(mode, count) {
    const request = rollRequests[mode];
    const formula = request.formula(count);
    const marker = mode === "skill" || mode === "raw" ? `${resultPrefix}${mode}` : request.title;
    const label = { skill: `Lancer ${count}D6`, raw: `Lancer ${count}D6`, d66: "Lancer le D66", d666: "Lancer le D666" }[mode];
    const editor = foundry.applications.ux.TextEditor.implementation;
    const card = await editor.enrichHTML(`
    <section class="twdu chat-card">
      <h2 class="center m-0 pi-1 header w-100 color-h0 text-center" style="font-size:20px">${request.title}</h2>
      <div class="card-buttons">[[/pr ${formula} # ${marker}]]{${label}}</div>
    </section>
  `);
    const template = document.createElement("template");
    template.innerHTML = card;
    const link = template.content.querySelector("a.inline-roll");
    if (!link) throw new Error("Foundry n’a pas créé le bouton de jet.");
    Object.assign(link.style, {
      boxSizing: "border-box",
      display: "flex",
      width: "100%",
      minHeight: "2em",
      alignItems: "center",
      justifyContent: "center",
      gap: ".35em",
      padding: ".35em .6em",
      font: "inherit",
      background: "var(--button-background-color, var(--color-bg-option, #d9d4c8))",
      color: "var(--button-text-color, var(--color-h0, #343326))",
      border: "1px solid var(--button-border-color, #89544f)",
      borderRadius: "var(--button-border-radius, 0)",
      textDecoration: "none"
    });
    await ChatMessage.create({ speaker: gmSpeaker(), content: template.innerHTML, whisper: [] });
  }

  function rawDiceContent(values) {
    const container = document.createElement("section");
    container.className = "twdu chat-card";
    const title = document.createElement("h3");
    title.className = "center m-0 pi-1 header border-bottom";
    title.textContent = `${values.length} D6`;
    const dice = document.createElement("ol");
    dice.className = "dice-rolls";
    dice.style.cssText = "display:flex;flex-wrap:wrap;gap:.25rem;list-style:none;padding:.25rem;margin:0;";
    for (const value of values) {
      const die = document.createElement("li");
      die.className = value === 6 ? "roll skilldie d6 max" : "roll d6";
      die.style.cssText = "min-width:1.55rem;padding:.1rem;text-align:center;border-radius:3px;background:#d9d4c8;color:#343326;";
      die.textContent = String(value);
      if (value === 6) {
        die.textContent = CONFIG.YZUR?.Icons?.getLabel("skill", value) ?? "6";
        die.style.backgroundColor = "#b5d394";
        die.setAttribute("aria-label", "6");
        die.title = "6";
      }
      dice.append(die);
    }
    container.append(title, dice);
    return container.outerHTML;
  }

  // Les joueurs utilisent le lien natif. Le MJ habille le message produit, avec les mêmes dés.
  async function stylePlayerRoll(message) {
    if (message.blind || message.whisper?.length || message.rolls?.length !== 1) return;
    const skill = message.flavor === `${resultPrefix}skill`;
    if (!skill && message.flavor !== `${resultPrefix}raw`) return;

    const roll = message.rolls[0];
    const expected = skill ? /^\d+ds$/i : /^\d+d6$/i;
    if (!expected.test(roll.formula) || roll.dice.length !== 1) return;
    const values = roll.dice[0].results.map(result => result.result);
    if (!values.length || values.some(value => !Number.isInteger(value) || value < 1 || value > 6)) return;

    let content;
    if (skill) {
      const data = roll.toJSON();
      const nativeRoll = YearZeroRoll.fromData({
        ...data,
        class: YearZeroRoll.name,
        options: { ...data.options, name: skillTitle, formula: roll.formula, maxPush: 0 }
      });
      nativeRoll.maxPush = 0;
      content = await nativeRoll.render({ flavor: skillTitle });
    } else {
      content = rawDiceContent(values);
    }
    await message.update({ content, flavor: "" });
  }

  if (globalThis[resultHookKey] != null) Hooks.off("createChatMessage", globalThis[resultHookKey]);
  globalThis[resultHookKey] = Hooks.on("createChatMessage", message => {
    void stylePlayerRoll(message).catch(error => console.error("TWD — Présentation du jet libre", error));
  });

  const panel = new foundry.applications.api.DialogV2({
    id,
    window: { title: "TWD — Demandes de jets" },
    position: { width: Math.min(420, window.innerWidth - 24) },
    content: `
    <div class="twdu flexcol gap-med" data-free-dice>
      <section class="group" aria-labelledby="${id}-heading">
        <h2 id="${id}-heading" class="subheader m-0 p-1 border-bottom">Jet libre</h2>
        <div class="standard-form p-2">
          <div class="form-group">
            <label for="${id}-count" style="color:#343326 !important">Nombre de D6</label>
            <div class="form-fields">
              <input id="${id}-count" name="diceCount" type="number" value="1" min="1" step="1" required
                style="color:#343326 !important;background:#f7f2e7 !important;border:1px solid #756a58;-webkit-text-fill-color:#343326">
            </div>
          </div>
          <button type="button" data-free-roll="gm">Lancer un jet libre (MJ)</button>
          <button type="button" data-free-roll="skill">Demander un jet libre</button>
          <button type="button" data-free-roll="raw">Demander un lancer de D6 bruts</button>
        </div>
      </section>
      <section class="group" aria-labelledby="${id}-tables">
        <h2 id="${id}-tables" class="subheader m-0 p-1 border-bottom">Jets de table</h2>
        <div class="standard-form p-2">
          <button type="button" data-free-roll="d66">Demander un D66</button>
          <button type="button" data-free-roll="d666">Demander un D666</button>
        </div>
      </section>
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

  const content = panel.element.querySelector("[data-free-dice]");
  const diceCount = content.querySelector('[name="diceCount"]');
  content.addEventListener("click", async event => {
    const button = event.target.closest("button[data-free-roll]");
    if (!button || button.disabled) return;
    const mode = button.dataset.freeRoll;
    const count = diceCount.valueAsNumber;
    const usesCount = mode === "gm" || mode === "skill" || mode === "raw";
    if (usesCount && (!Number.isSafeInteger(count) || count < 1)) {
      diceCount.reportValidity();
      return;
    }

    button.disabled = true;
    try {
      const formula = mode === "gm" ? `${count}ds` : rollRequests[mode].formula(count);
      if (!YearZeroRoll.validate(formula)) throw new Error("Ce nombre de dés n’est pas accepté par TWDU.");
      if (mode === "gm") await rollSkillDice(count);
      else await requestRoll(mode, count);
    } catch (error) {
      console.error("TWD — Demandes de jets", error);
      ui.notifications.error(error.message || "Impossible de lancer ou de demander le jet.");
    } finally {
      button.disabled = false;
    }
  });
}
