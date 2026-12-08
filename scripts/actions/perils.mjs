import { styleCriticalInjuryCard } from "./critical-injury-card.mjs";

export async function openPerils() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Ce panneau est réservé au MJ dans un monde TWDU.");
    return;
  }

  const id = "twd-macro-autres-perils";
  if (document.getElementById(id)) return;

  const skill = (name, instructions, label = name) => ({ kind: "skill", name, label, instructions });
  const pool = (label, explain) => ({ kind: "pool", label, explain });
  const points = count => `${count} dégât${count > 1 ? "s" : ""}`;
  const successes = count => `${count} réussite${count > 1 ? "s" : ""}`;
  const critical = [
    { kind: "critical", label: "Blessure critique (D66)" },
    { kind: "table", label: "Ouvrir la table Blessures critiques" }
  ];

  const perils = {
    explosion: {
      title: "Explosions",
      note: "Toute cible à portée courte est exposée. Chaque réussite de Puissance inflige 1 dégât. Les réussites excédentaires d’une attaque réussie s’ajoutent aux dégâts contre toutes les victimes.",
      field: { label: "Puissance", value: 6 },
      presets: { "Cocktail Molotov": 6, Grenade: 8, "Lance-roquettes": 10, Mortier: 12, Obusier: 14 },
      actions: [
        pool("Lancer la Puissance", count => `${points(count)} de base par cible. Ajoute le bonus du tireur s’il y en a. Une Mobilité réussie annule les dégâts.`),
        skill("Combat à distance", "En cas d’échec, les cibles échappent à l’explosion. Si vous merdez, le MJ peut vous exposer à votre propre attaque."),
        skill("Mobilité", "Un test réussi annule les dégâts de l’explosion.", "Éviter l’explosion")
      ]
    },
    fire: {
      title: "Feux",
      note: "Chaque réussite d’Intensité inflige 1 dégât à la personne exposée. La Protection est inefficace. L’exposition continue à infliger des dégâts et l’Intensité peut augmenter si le feu se propage.",
      field: { label: "Intensité", value: 4 },
      presets: { Torche: 4, "Mobilier en feu": 6, "Pièce en feu": 8 },
      actions: [
        pool("Lancer l’Intensité", count => `Exposition : ${points(count)}, sans Protection. Pour la propagation, oppose ${successes(count)} à Survie.`),
        skill("Survie", "Opposez votre jet à l’Intensité du feu pour empêcher sa propagation.")
      ]
    },
    poison: {
      title: "Poisons",
      note: "Oppose la Toxicité à l’Endurance toutes les heures. Si la cible gagne, elle repousse le poison. À égalité, elle est affectée sans subir de dégâts. Sinon, l’écart donne les dégâts. Tant qu’elle est empoisonnée, ses tests subissent −1. Si le poison la Brise, elle subit une blessure critique. Des dégâts supplémentaires alors qu’elle est déjà Brisée la tuent.",
      field: { label: "Toxicité", value: 4 },
      actions: [
        pool("Lancer la Toxicité", count => `Le poison obtient ${successes(count)}. Seules ses réussites de plus que l’Endurance infligent des dégâts.`),
        skill("Endurance", "Opposez votre jet à la Toxicité. Si vous êtes déjà empoisonné, appliquez le malus de −1."),
        skill("Médecine", "Avec le matériel adapté et un contrepoison, une tentative par heure. Chaque réussite s’ajoute à l’Endurance.", "Traiter le poison"),
        ...critical
      ]
    },
    disease: {
      title: "Maladies",
      note: "Oppose la Virulence à l’Endurance chaque jour. Si la cible gagne, elle repousse la maladie. À égalité, elle est infectée sans subir de dégâts. Sinon, l’écart donne les dégâts. Tant qu’elle est malade, ses tests subissent −1 et elle ne guérit pas de ses blessures. Si la maladie la Brise, elle subit une blessure critique. Des dégâts supplémentaires alors qu’elle est déjà Brisée la tuent.",
      field: { label: "Virulence", value: 4 },
      presets: { Grippe: 4, Pneumonie: 6, SRAS: 8, SARM: 10 },
      actions: [
        pool("Lancer la Virulence", count => `La maladie obtient ${successes(count)}. Seules ses réussites de plus que l’Endurance infligent des dégâts.`),
        skill("Endurance", "Opposez votre jet à la Virulence. Si vous êtes déjà malade, appliquez le malus de −1.", "Demander un test d’infection"),
        skill("Médecine", "Avec le matériel et les médicaments adaptés, une tentative par jour. Chaque réussite s’ajoute à l’Endurance.", "Traiter la maladie"),
        { kind: "sickNpc", label: "PNJ malades · dé de stress", dangerous: false },
        { kind: "sickNpc", label: "Maladie dangereuse · plus bas de deux dés", dangerous: true },
        ...critical
      ]
    },
    fall: {
      title: "Chutes",
      note: "Sur une surface dure, les dégâts valent la hauteur divisée par deux, arrondie à l’inférieur. La Protection est inefficace.",
      field: { label: "Hauteur en mètres", value: 4, fractional: true },
      actions: [
        { kind: "fall", label: "Calculer les dégâts de chute" },
        skill("Mobilité", "Si vous maîtrisez votre chute, lancez Mobilité. Chaque réussite réduit les dégâts de 1.", "Amortir la chute")
      ]
    },
    trap: {
      title: "Pièges",
      note: "Un piège repéré peut souvent être contourné ou neutralisé. Une réussite de Mobilité permet d’éviter l’effet d’un piège déclenché. Pour un piège qui blesse, les réussites d’Attaque s’ajoutent à ses Dégâts fixes. Pour un poison, une maladie, une explosion ou une chute, choisis le péril correspondant.",
      field: { label: "Attaque", value: 4 },
      damage: true,
      actions: [
        skill("Reconnaissance", "Guettez les pièges et autres dangers dans la zone.", "Déceler un piège"),
        skill("Technique", "Effectuez un test si le piège est trop complexe pour être désamorcé autrement.", "Désarmer un piège complexe"),
        skill("Mobilité", "Une réussite vous permet d’éviter l’effet du piège déclenché.", "Éviter le piège"),
        pool("Lancer l’Attaque du piège", (count, baseDamage) => `Le piège inflige ${points(baseDamage + count)} si la cible ne l’évite pas.`)
      ]
    },
    hunger: {
      title: "Faim et épuisement",
      note: "En voyage, il faut une ration par jour. La faim bloque la réduction du stress jusqu’au rattrapage des rations (deux par jour pendant autant de jours que la privation) ou jusqu’à un refuge avec accès fiable à la nourriture et à l’eau. Les dégâts de faim guérissent après avoir consommé les rations manquées.",
      actions: [
        skill("Endurance", "Test quotidien si vous êtes affamé. Un échec inflige 1 stress. À partir de 5 stress, vous subissez plutôt 1 dégât par jour.", "Tester la faim"),
        skill("Endurance", "Testez votre Endurance si vous dépassez vos limites. En cas d’échec, gagnez 1 stress ou perdez 1 Santé si vous avez déjà au moins 5 stress.", "Tester l’épuisement")
      ]
    }
  };

  const panel = new foundry.applications.api.DialogV2({
    id,
    window: { title: "TWD — Autres périls", resizable: true },
    position: { width: Math.min(540, window.innerWidth - 24) },
    content: `
    <div class="twdu flexcol gap-med" data-perils>
      <div class="form-group">
        <label for="${id}-type">Type de péril</label>
        <select id="${id}-type" data-peril-type>
          <option value="">Choisir un péril</option>
          ${Object.entries(perils).map(([key, peril]) => `<option value="${key}">${peril.title}</option>`).join("")}
        </select>
      </div>
      <section class="group" data-peril-details hidden>
        <h2 class="subheader m-0 p-1 border-bottom" data-peril-title></h2>
        <div class="standard-form p-2" data-peril-body></div>
      </section>
    </div>
  `,
    buttons: [{ action: "close", label: "Fermer" }]
  });
  await panel.render({ force: true });

  const content = panel.element.querySelector("[data-perils]");
  const style = document.createElement("style");
  style.textContent = `
  [data-perils] {
    --peril-ink: #343326;
    --peril-field: #f7f2e7;
    color: var(--peril-ink);
  }

  [data-perils] :is(label, select, input[type="number"]) {
    color: var(--peril-ink) !important;
  }

  [data-perils] :is(select, input[type="number"]) {
    background-color: var(--peril-field) !important;
    border-color: #756a58;
    -webkit-text-fill-color: var(--peril-ink);
  }

  [data-perils] select option {
    color: var(--peril-ink);
    background-color: var(--peril-field);
  }
`;
  content.prepend(style);
  const picker = content.querySelector("[data-peril-type]");
  const details = content.querySelector("[data-peril-details]");
  const title = content.querySelector("[data-peril-title]");
  const body = content.querySelector("[data-peril-body]");

  function renderPeril() {
    const peril = perils[picker.value];
    details.hidden = !peril;
    if (!peril) {
      body.replaceChildren();
      return;
    }
    title.textContent = peril.title;
    body.innerHTML = `
    <p>${peril.note}</p>
    ${peril.presets ? `
      <div class="form-group">
        <label for="${id}-preset">Valeur de référence</label>
        <select id="${id}-preset" data-peril-preset>
          <option value="">Choisir un exemple</option>
          ${Object.entries(peril.presets).map(([label, amount]) => `<option value="${amount}">${label} · ${amount}</option>`).join("")}
        </select>
      </div>` : ""}
    ${peril.field ? `
      <div class="form-group">
        <label for="${id}-amount">${peril.field.label}</label>
        <input id="${id}-amount" data-peril-amount type="number" value="${peril.field.value}" min="${peril.field.fractional ? 0 : 1}" step="${peril.field.fractional ? "any" : 1}" required>
      </div>` : ""}
    ${peril.damage ? `
      <div class="form-group">
        <label for="${id}-damage">Dégâts fixes</label>
        <input id="${id}-damage" data-peril-damage type="number" value="2" min="0" step="1" required>
      </div>` : ""}
    ${peril.actions.map((action, index) => {
        if (!["pool", "sickNpc", "critical"].includes(action.kind)) {
          return `<button type="button" data-peril-action="${index}">${action.label}</button>`;
        }
        const chatLabel = action.kind === "critical" ? "Demander dans le chat" : "Lancer dans le chat";
        return `
        <div class="standard-form">
          <strong id="${id}-action-${index}">${action.label}</strong>
          <div class="flexrow gap-sm" role="group" aria-labelledby="${id}-action-${index}">
            <button type="button" data-peril-action="${index}" data-peril-output="panel">Lancer ici</button>
            <button type="button" data-peril-action="${index}" data-peril-output="chat">${chatLabel}</button>
          </div>
        </div>`;
      }).join("")}
    <p data-peril-result aria-live="polite" hidden></p>
  `;
  }

  function showResult(message) {
    const result = body.querySelector("[data-peril-result]");
    result.textContent = message;
    result.hidden = false;
  }

  function readNumber(selector) {
    const input = body.querySelector(selector);
    return input?.validity.valid ? input.valueAsNumber : NaN;
  }

  function gmSpeaker() {
    // Les champs à null retirent aussi le personnage du speaker par défaut de YearZeroRoll.
    return { alias: game.user.name, scene: null, actor: null, token: null };
  }

  async function requestRoll(title, instructions, criticalRoll = false) {
    const editor = foundry.applications.ux.TextEditor.implementation;
    const card = await editor.enrichHTML(`
    <section class="twdu chat-card">
      <h2 class="center m-0 pi-1 header w-100 color-h0 text-center"${criticalRoll ? ' style="font-size:20px"' : ""}>${title}</h2>
      <p>${instructions}</p>
      ${criticalRoll ? '<div class="card-buttons" data-twd-critical-injury-card>[[/pr 1d6 * 10 + 1d6 # Blessure critique]]{Lancer le D66}</div>' : ""}
    </section>
  `);
    const template = document.createElement("template");
    template.innerHTML = card;
    const controls = template.content.querySelector("[data-twd-critical-injury-card]");
    if (controls) styleCriticalInjuryCard(controls);
    await ChatMessage.create({ speaker: gmSpeaker(), content: template.innerHTML, whisper: [] });
  }

  async function presentRoll(roll, output, summary) {
    if (output === "chat") {
      await roll.toMessage({ speaker: gmSpeaker(), flavor: summary });
    } else {
      showResult(summary);
    }
  }

  async function runAction(peril, action, output) {
    switch (action.kind) {
      case "skill":
        await requestRoll(`${peril.title} · ${action.name}`, `Lancez ${action.name} depuis votre fiche. ${action.instructions}`);
        return;
      case "critical":
        if (output === "chat") {
          await requestRoll("Blessure critique", "Vous êtes grièvement blessé. Lancez un D66 pour découvrir la gravité de votre blessure…", true);
        } else {
          const roll = await new Roll("1d6 * 10 + 1d6").evaluate();
          showResult(`Blessure critique : ${roll.total}. Consulte la table et adapte le résultat au péril.`);
        }
        return;
      case "table":
        await openCriticalTable();
        return;
      case "sickNpc": {
        const { YearZeroRoll } = await import("/systems/twdu/module/util/yzur.js");
        const formula = action.dangerous ? "2dzkl1" : "1dz";
        const roll = new YearZeroRoll(formula, {}, {
          name: action.label,
          formula,
          maxPush: 0
        });
        await roll.evaluate();
        const effect = roll.panic > 0 ? "Un ou plusieurs PNJ meurent." : "Aucun décès indiqué par ce jet.";
        await presentRoll(roll, output, `Dé de stress : ${roll.total}. ${effect}`);
        return;
      }
    }

    const amount = readNumber("[data-peril-amount]");
    if (!Number.isFinite(amount)) throw new Error(`Renseigne une valeur valide pour « ${peril.field.label} ».`);
    if (action.kind === "fall") {
      showResult(`La chute inflige ${points(Math.floor(amount / 2))}. Si elle est maîtrisée, retire 1 dégât par réussite de Mobilité.`);
      return;
    }

    const baseDamage = peril.damage ? readNumber("[data-peril-damage]") : 0;
    if (!Number.isSafeInteger(amount) || !Number.isSafeInteger(baseDamage)) {
      throw new Error("Renseigne un nombre entier de dés et de dégâts.");
    }
    const { YearZeroRoll } = await import("/systems/twdu/module/util/yzur.js");
    if (!YearZeroRoll.validate(`${amount}ds`)) throw new Error("Ce nombre de dés n’est pas accepté par TWDU.");
    const roll = YearZeroRoll.forge({ term: "s", number: amount }, { maxPush: 0 }, {
      name: action.label,
      formula: `${amount}ds`
    });
    await roll.evaluate();
    await presentRoll(roll, output, action.explain(roll.successCount, baseDamage));
  }

  content.addEventListener("change", event => {
    if (event.target === picker) renderPeril();
    if (event.target.matches("[data-peril-preset]") && event.target.value) {
      body.querySelector("[data-peril-amount]").value = event.target.value;
    }
  });

  content.addEventListener("click", async event => {
    const button = event.target.closest("button[data-peril-action]");
    if (!button || button.disabled) return;
    const peril = perils[picker.value];
    const action = peril?.actions[Number(button.dataset.perilAction)];
    if (!action) return;

    const controls = [...content.querySelectorAll("button[data-peril-action], select, input")];
    for (const control of controls) control.disabled = true;
    try {
      await runAction(peril, action, button.dataset.perilOutput);
    } catch (error) {
      console.error("TWD — Autres périls", error);
      ui.notifications.warn(error.message || "Impossible de terminer cette action.");
    } finally {
      for (const control of controls) control.disabled = false;
    }
  });
}
