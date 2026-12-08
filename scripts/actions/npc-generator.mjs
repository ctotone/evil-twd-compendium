export async function openNPCGenerator() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Ce panneau est réservé au MJ dans un monde TWDU.");
    return;
  }

  const id = "twd-macro-rencontre-improvisee";
  if (document.getElementById(id)) {
    ui.notifications.info("Le panneau Rencontre improvisée est déjà ouvert.");
    return;
  }

  const moduleId = "evil-twd-compendium";
  const npcPack = game.packs.get(`${moduleId}.twd-pnj`);
  const issuePack = game.packs.get(`${moduleId}.twd-problemes`);
  const tablesPack = game.packs.get(`${moduleId}.twd-tables`);
  if (!npcPack) {
    ui.notifications.warn("Active le module Evilbram pour accéder au compendium Survivants et PNJ.");
    return;
  }

  const fallbackHooks = [
    "Le PNJ propose un échange, mais réclame un service immédiat.",
    "Le PNJ cherche un proche et croit que le groupe sait où il se trouve.",
    "Le PNJ veut quitter les lieux avant l’arrivée de quelqu’un.",
    "Le PNJ a besoin d’aide et refuse de dire ce qui l’a amené ici.",
    "Le PNJ connaît un passage sûr, mais hésite à le révéler.",
    "Le PNJ reconnaît un objet du groupe et demande d’où il vient."
  ];

  const dialog = new foundry.applications.api.DialogV2({
    id,
    window: { title: "TWD — Rencontre improvisée", resizable: true },
    position: { width: Math.min(540, window.innerWidth - 24) },
    content: `
    <div class="twdu flexcol gap-med" data-encounter>
      <style>
        #${id} [data-encounter-refresh] {
          flex: 0 0 1.8rem;
          width: 1.8rem;
          height: 1.8rem;
          padding: 0;
        }
      </style>
      <section class="group" aria-label="Personnage rencontré">
        <h2 class="subheader m-0 p-1 border-bottom">Personnage rencontré</h2>
        <div class="standard-form p-2">
          <button type="button" data-encounter-action="both">Tirer une rencontre</button>
          <div class="flexrow gap-sm" style="align-items:center">
            <img data-npc-image alt="" width="56" height="56" style="flex:0 0 56px;object-fit:contain" hidden>
            <button type="button" class="icon" data-encounter-refresh data-encounter-action="npc" title="Relancer le PNJ" aria-label="Relancer le PNJ" disabled><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <strong data-npc-name aria-live="polite">—</strong>
          </div>
        </div>
      </section>
      <section class="group" aria-label="Détails du PNJ">
        <h2 class="subheader m-0 p-1 border-bottom">Détails du PNJ</h2>
        <div class="standard-form p-2">
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-encounter-refresh data-encounter-action="issue" title="Tirer un problème PNJ" aria-label="Tirer un problème PNJ" disabled><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Problème</strong>
              <div data-issue="issue" aria-live="polite">—</div>
            </div>
          </div>
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-encounter-refresh data-encounter-action="secret" title="Tirer un problème PNJ secret" aria-label="Tirer un problème PNJ secret" disabled><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Problème secret</strong>
              <div data-issue="secret" aria-live="polite">—</div>
            </div>
          </div>
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-encounter-refresh data-encounter-action="detail" title="Tirer un détail du PNJ" aria-label="Tirer un détail du PNJ" disabled><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Détail</strong>
              <div data-encounter-result="detail" aria-live="polite">—</div>
            </div>
          </div>
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-encounter-refresh data-encounter-action="equipment" title="Tirer l’équipement du PNJ" aria-label="Tirer l’équipement du PNJ" disabled><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Équipement</strong>
              <div data-encounter-result="equipment" aria-live="polite">—</div>
              <button type="button" data-encounter-action="applyEquipment" hidden disabled>Ajouter l’équipement identifié à la fiche</button>
            </div>
          </div>
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-encounter-refresh data-encounter-action="hook" title="Tirer la réaction du PNJ" aria-label="Tirer la réaction du PNJ" disabled><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Réaction</strong>
              <div data-encounter-result="hook" aria-live="polite">—</div>
            </div>
          </div>
        </div>
      </section>
      <button type="button" data-encounter-action="sheet" disabled>Importer et ouvrir le PNJ</button>
    </div>
  `,
    buttons: [{ action: "close", label: "Fermer" }]
  });
  await dialog.render({ force: true });
  // DialogV2 conserve sa configuration de fermeture, mais seul le bouton de titre est visible.
  const footerClose = [...dialog.element.querySelectorAll("button")]
    .find(button => !button.closest(".window-header") && button.textContent.trim() === "Fermer");
  if (footerClose) {
    const footer = footerClose.closest("footer, .dialog-buttons");
    footerClose.remove();
    if (footer && !footer.querySelector("button")) footer.remove();
  }

  const content = dialog.element.querySelector("[data-encounter]");
  const buttons = [...content.querySelectorAll("[data-encounter-action]")];
  const npcName = content.querySelector("[data-npc-name]");
  const npcImage = content.querySelector("[data-npc-image]");
  const results = Object.fromEntries([...content.querySelectorAll("[data-encounter-result]")]
    .map(element => [element.dataset.encounterResult, element]));
  const applyEquipmentButton = content.querySelector('[data-encounter-action="applyEquipment"]');
  let npc = null;
  let importedNpc = null;
  const selectedIssues = new Map();
  const encounterTables = {
    hook: /^reactions? (?:des |de |du )?pnj\b/,
    detail: /^details? (?:des |de |du )?pnj\b/,
    equipment: /^equipements? (?:des |de |du )?pnj\b/
  };
  let equipmentOffer = [];
  const selectedEquipment = [];
  let lastFallback = null;
  let busy = false;

  function pick(entries, previous) {
    const candidates = entries.length > 1 ? entries.filter(entry => entry !== previous) : entries;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  async function drawNpc() {
    const entries = Array.from(await npcPack.getIndex());
    const entry = pick(entries.filter(entry => entry._id).map(entry => entry._id), npc?.id);
    if (!entry) throw new Error("Le compendium Survivants et PNJ est vide.");

    const actor = await npcPack.getDocument(entry);
    if (!actor) throw new Error("La fiche du PNJ tiré est introuvable.");
    return actor;
  }

  function matchesIssue(item, kind) {
    return item.type === "issue" && Boolean(item.system?.isSecret) === (kind === "secret");
  }

  function refreshIssues() {
    const actor = importedNpc ?? npc;
    for (const kind of ["issue", "secret"]) {
      const issue = selectedIssues.get(kind) ?? actor?.items.find(item => matchesIssue(item, kind));
      content.querySelector(`[data-issue="${kind}"]`).textContent = issue?.name ?? "—";
    }
    content.querySelector('[data-encounter-action="sheet"]').textContent = importedNpc ? "Ouvrir la fiche" : "Importer et ouvrir le PNJ";
  }

  async function pickIssue(kind) {
    // Les illustrations du compendium distinguent les problèmes PNJ des problèmes de refuge.
    const icon = kind === "secret" ? "pnj-secrets.webp" : "pnj.webp";
    const index = await issuePack.getIndex({ fields: ["type", "img", "system.isSecret"] });
    const entries = Array.from(index).filter(entry => matchesIssue(entry, kind) && entry.img?.endsWith(`/assets/icons/problemes/${icon}`));
    const previous = selectedIssues.get(kind)?.id;
    const itemId = pick(entries.map(entry => entry._id), previous);
    if (!itemId) throw new Error("Aucun problème de cette catégorie dans le compendium.");
    const issue = await issuePack.getDocument(itemId);
    if (!issue) throw new Error("Le problème tiré est introuvable.");
    return issue;
  }

  async function drawIssue(kind) {
    const issue = await pickIssue(kind);
    if (importedNpc) {
      const current = importedNpc.items.find(item => matchesIssue(item, kind));
      const { name, img, system } = issue.toObject();
      if (current) await importedNpc.updateEmbeddedDocuments("Item", [{ _id: current.id, name, img, system }]);
      else await importedNpc.createEmbeddedDocuments("Item", [{ type: "issue", name, img, system }]);
    }
    selectedIssues.set(kind, issue);
    refreshIssues();
  }

  async function openNpc() {
    if (!importedNpc || !game.actors.has(importedNpc.id)) {
      const items = [...npc.toObject().items, ...selectedEquipment];
      for (const [kind, issue] of selectedIssues) {
        const currentIndex = items.findIndex(item => matchesIssue(item, kind));
        const { name, img, system } = issue.toObject();
        const replacement = { type: "issue", name, img, system };
        if (currentIndex < 0) items.push(replacement);
        else items[currentIndex] = { ...replacement, _id: items[currentIndex]._id };
      }
      importedNpc = await game.actors.importFromCompendium(npcPack, npc.id, {
        name: `PNJ - ${npc.name}`,
        items
      }, { renderSheet: false });
      if (!importedNpc) throw new Error("Impossible d’importer le PNJ dans les Acteurs.");
      refreshIssues();
    }
    await importedNpc.sheet.render(true);
  }

  function normalizedName(name = "") {
    return name.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
  }

  async function drawEncounterTable(kind) {
    const index = await tablesPack?.getIndex();
    const entry = index?.find(table => encounterTables[kind].test(normalizedName(table.name)));
    const table = entry ? await tablesPack.getDocument(entry._id) : null;
    const fragment = document.createDocumentFragment();

    if (!table) {
      if (kind !== "hook") throw new Error("Cette table est introuvable dans le compendium Tables de tirage.");
      lastFallback = pick(fallbackHooks, lastFallback);
      fragment.append(lastFallback);
      return { fragment, rows: [] };
    }

    const { results: rows } = await table.roll({ recursive: false, normalize: false });
    if (!rows.length) throw new Error(`La table « ${table.name} » n’a renvoyé aucun résultat.`);
    for (const result of rows) {
      const row = document.createElement("div");
      row.innerHTML = await result.getHTML();
      fragment.append(row);
    }
    return { fragment, rows };
  }

  async function findEquipment(packName, match) {
    const pack = game.packs.get(`${moduleId}.${packName}`);
    const index = await pack?.getIndex();
    const entries = Array.from(index ?? []).filter(entry => match(normalizedName(entry.name)));
    return entries.length === 1 ? pack.getDocument(entries[0]._id) : null;
  }

  function copyEquipment(item) {
    const { name, type, img, system, effects } = item.toObject();
    return { name, type, img, system, effects };
  }

  async function resolveEquipment(rows) {
    const equipment = [];
    for (const row of rows) {
      const linked = row.documentUuid ? await fromUuid(row.documentUuid) : null;
      if (linked?.documentName === "Item") {
        equipment.push(copyEquipment(linked));
        continue;
      }

      const text = normalizedName(row.name);
      if (/\bcouteau\b/.test(text)) {
        const knife = await findEquipment("twd-armes-protections", name => /^couteau(?:$| de )/.test(name));
        if (knife) equipment.push(copyEquipment(knife));
      }
      const rations = text.match(/\b(d6|\d+)\s*rations?\b/);
      if (rations) {
        const ration = await findEquipment("twd-equipement", name => name === "ration de nourriture");
        if (ration) {
          const quantity = rations[1] === "d6" ? (await new Roll("1d6").evaluate()).total : Number(rations[1]);
          const data = copyEquipment(ration);
          data.system.quantity = String(quantity);
          equipment.push(data);
        }
      }
    }
    return equipment;
  }

  async function drawDetail() {
    results.detail.replaceChildren((await drawEncounterTable("detail")).fragment);
  }

  async function drawEquipment() {
    const { fragment, rows } = await drawEncounterTable("equipment");
    equipmentOffer = await resolveEquipment(rows);
    const note = document.createElement("small");
    note.textContent = equipmentOffer.length
      ? `Ajout possible : ${equipmentOffer.map(item => item.system.quantity ? `${item.name} × ${item.system.quantity}` : item.name).join(", ")}. Le reste est au choix du MJ.`
      : "Le MJ choisit les objets à partir de ce résultat.";
    fragment.append(note);
    results.equipment.replaceChildren(fragment);
    applyEquipmentButton.hidden = !equipmentOffer.length;
  }

  async function applyEquipment() {
    if (!equipmentOffer.length) return;
    if (importedNpc && game.actors.has(importedNpc.id)) {
      await importedNpc.createEmbeddedDocuments("Item", equipmentOffer);
    } else {
      selectedEquipment.push(...equipmentOffer);
    }
    equipmentOffer = [];
    applyEquipmentButton.hidden = true;
    const note = document.createElement("p");
    note.textContent = importedNpc && game.actors.has(importedNpc.id)
      ? "Équipement ajouté à la fiche."
      : "Équipement retenu pour l’import du PNJ.";
    results.equipment.append(note);
  }

  content.addEventListener("click", async event => {
    const button = event.target.closest("[data-encounter-action]");
    if (!button || button.disabled || busy) return;

    const action = button.dataset.encounterAction;
    busy = true;
    for (const control of buttons) control.disabled = true;

    try {
      if (action === "sheet") {
        await openNpc();
        return;
      }

      if (action === "issue" || action === "secret") {
        await drawIssue(action);
        return;
      }

      if (action === "equipment") {
        await drawEquipment();
        return;
      }
      if (action === "applyEquipment") {
        await applyEquipment();
        return;
      }
      if (action === "detail") {
        await drawDetail();
        return;
      }

      const secretDraw = action === "both" && issuePack
        ? pickIssue("secret").catch(error => {
          ui.notifications.warn(`Problème secret non tiré · ${error.message}`);
          return null;
        })
        : null;
      const [nextNpc, nextHook, nextSecret] = await Promise.all([
        action === "both" || action === "npc" ? drawNpc() : null,
        action === "both" || action === "hook" ? drawEncounterTable("hook") : null,
        secretDraw
      ]);
      if (nextNpc) {
        npc = nextNpc;
        importedNpc = null;
        selectedIssues.clear();
        selectedEquipment.length = 0;
        equipmentOffer = [];
        applyEquipmentButton.hidden = true;
        for (const result of Object.values(results)) result.textContent = "—";
        if (nextSecret) selectedIssues.set("secret", nextSecret);
        refreshIssues();
        const background = npc.system.background?.trim();
        npcName.textContent = background ? `${npc.name} (${background})` : npc.name;
        npcImage.hidden = !npc.img;
        if (npc.img) npcImage.src = npc.img;
      }
      if (nextHook) results.hook.replaceChildren(nextHook.fragment);
      if (action === "both") {
        const extras = await Promise.allSettled([drawDetail(), drawEquipment()]);
        for (const [index, result] of extras.entries()) {
          if (result.status === "rejected") {
            const label = index === 0 ? "Détail" : "Équipement";
            ui.notifications.warn(`${label} non tiré · ${result.reason.message}`);
          }
        }
      }
    } catch (error) {
      console.error("TWD — Rencontre improvisée", error);
      ui.notifications.error(`Rencontre improvisée · ${error.message}`);
    } finally {
      busy = false;
      for (const control of buttons) {
        const kind = control.dataset.encounterAction;
        control.disabled = kind !== "both" && (!npc || ((kind === "issue" || kind === "secret") && !issuePack));
      }
    }
  });

  content.querySelector('[data-encounter-action="both"]').click();
}
