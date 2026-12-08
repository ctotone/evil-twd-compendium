export async function openExploration() {
  if (!game.user.isGM) {
    ui.notifications.warn("Ce panneau est réservé au MJ.");
    return;
  }

  const moduleId = "evil-twd-compendium";
  const placesPack = game.packs.get(`${moduleId}.twd-tables`);
  const lootPack = game.packs.get(`${moduleId}.twd-fouilles`);
  if (!placesPack || !lootPack) {
    ui.notifications.warn("Active Evilbram - Ressources The Walking Dead dans ce monde.");
    return;
  }

  const [places, loot] = await Promise.all([
    placesPack.getDocument("TWDTableEX000005"),
    lootPack.getDocument("TWDTableEX000006")
  ]);
  if (!places || !loot) {
    ui.notifications.error("Les tables Lieux aléatoires et Fouilles sont introuvables dans le module.");
    return;
  }

  const panel = new foundry.applications.api.DialogV2({
    window: { title: "TWD — Exploration et fouilles" },
    position: { width: 540 },
    content: `
    <div class="twdu flexcol gap-med" data-exploration>
      <style>
        [data-exploration] [data-exploration-refresh] {
          flex: 0 0 1.8rem;
          width: 1.8rem;
          height: 1.8rem;
          padding: 0;
        }
      </style>
      <section class="group" aria-label="Exploration">
        <h2 class="subheader m-0 p-1 border-bottom">Exploration</h2>
        <div class="standard-form p-2">
          <button type="button" data-roll="all">Tirer une exploration et une fouille</button>
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-roll="place" data-exploration-refresh title="Relancer le lieu" aria-label="Relancer le lieu"><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Lieu (D66)</strong>
              <div data-result="place" aria-live="polite">—</div>
            </div>
          </div>
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-roll="content" data-exploration-refresh title="Relancer contenu du lieu" aria-label="Relancer contenu du lieu" disabled><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Contenu du lieu</strong>
              <div data-result="content" aria-live="polite">Tire d’abord un lieu.</div>
            </div>
          </div>
        </div>
      </section>
      <section class="group" aria-label="Fouilles">
        <h2 class="subheader m-0 p-1 border-bottom">Fouilles</h2>
        <div class="standard-form p-2">
          <div class="flexrow gap-sm" style="align-items:flex-start">
            <button type="button" class="icon" data-roll="loot" data-exploration-refresh title="Relancer la trouvaille" aria-label="Relancer la trouvaille"><i class="fa-solid fa-rotate" aria-hidden="true"></i></button>
            <div>
              <strong>Trouvaille (D666)</strong>
              <div data-result="loot" aria-live="polite">—</div>
            </div>
          </div>
        </div>
      </section>
      <button type="button" data-roll="share" disabled>Afficher en privé dans le chat</button>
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

  const form = panel.element.querySelector("[data-exploration]");
  const buttons = Array.from(form.querySelectorAll("button[data-roll]"));
  const output = Object.fromEntries(
    Array.from(form.querySelectorAll("[data-result]"), element => [element.dataset.result, element])
  );
  const contentButton = form.querySelector('[data-roll="content"]');
  const shareButton = form.querySelector('[data-roll="share"]');
  const shownResults = new Set();
  const resultTitles = { place: "Lieu", content: "Contenu du lieu", loot: "Trouvaille" };
  let contentTable = null;
  let rolling = false;

  async function rollEntry(action) {
    const table = { place: places, content: contentTable, loot }[action];
    if (!table) return false;

    try {
      // La table liée est résolue après le tirage du lieu.
      const { results } = await table.roll({ recursive: false, normalize: false });
      if (!results.length) throw new Error("La table n’a renvoyé aucun résultat.");

      const fragment = document.createDocumentFragment();
      for (const result of results) {
        const details = document.createElement("div");
        details.innerHTML = await result.getHTML();
        const uuid = result.documentUuid;
        if (uuid && /(?:^|\.)Item\./.test(uuid)) {
          const links = [...details.querySelectorAll("a.content-link")];
          if (!links.some(link => link.dataset.uuid === uuid)) {
            const editor = foundry.applications.ux.TextEditor.implementation;
            const link = document.createElement("div");
            link.innerHTML = await editor.enrichHTML(`@UUID[${uuid}]`);
            details.append(link);
          }
        }
        fragment.append(details);
      }

      if (action === "place") {
        const uuid = results.find(result => result.documentUuid)?.documentUuid;
        const linked = uuid ? await fromUuid(uuid) : null;
        contentTable = linked?.documentName === "RollTable" ? linked : null;
        shownResults.delete("content");
        output.content.textContent = contentTable ? "Prêt à tirer." : "Aucune table de contenu liée à ce lieu.";
      }

      const resultArea = output[action];
      resultArea.replaceChildren(fragment);
      shownResults.add(action);
      return true;
    } catch (error) {
      console.error("TWD — Exploration et fouilles", error);
      ui.notifications.error(`Impossible de terminer le tirage « ${table.name} ».`);
      return false;
    }
  }

  async function shareResults() {
    const card = document.createElement("section");
    card.className = "twdu chat-card";
    const title = document.createElement("h2");
    title.className = "center m-0 pi-1 header w-100 color-h0 text-center";
    title.textContent = "Exploration et fouilles";
    card.append(title);
    for (const [action, label] of Object.entries(resultTitles)) {
      if (!shownResults.has(action)) continue;
      const heading = document.createElement("h3");
      heading.className = "subheader m-0 p-1 border-bottom";
      heading.textContent = label;
      const section = document.createElement("div");
      section.innerHTML = output[action].innerHTML;
      card.append(heading, section);
    }
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker(),
      content: card.outerHTML,
      whisper: [game.user.id]
    });
  }

  form.addEventListener("click", async event => {
    const button = event.target.closest("button[data-roll]");
    if (!button || button.disabled || rolling) return;

    const action = button.dataset.roll;
    rolling = true;
    for (const control of buttons) control.disabled = true;

    try {
      if (action === "all") {
        const placeDrawn = await rollEntry("place");
        if (placeDrawn && contentTable) await rollEntry("content");
        await rollEntry("loot");
      } else if (action === "share") {
        await shareResults();
      } else {
        await rollEntry(action);
      }
    } catch (error) {
      console.error("TWD — Partage privé de l’exploration", error);
      ui.notifications.error("Impossible d’afficher les résultats dans le chat privé.");
    } finally {
      rolling = false;
      for (const control of buttons) control.disabled = false;
      contentButton.disabled = !contentTable;
      shareButton.disabled = !shownResults.size;
    }
  });

  form.querySelector('[data-roll="all"]').click();
}
