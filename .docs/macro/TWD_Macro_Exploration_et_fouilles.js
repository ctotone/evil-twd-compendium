// Macro Script pour Foundry VTT V14. Le module evil-twd-compendium doit être actif.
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
    <div class="twdu flexcol gap-med">
      <section class="group" aria-label="Exploration">
        <h2 class="subheader m-0 p-1 border-bottom">Exploration</h2>
        <div class="standard-form p-2">
          <div class="flexrow gap-sm">
            <button type="button" data-roll="place">Tirer un lieu (D66)</button>
            <button type="button" data-roll="content" disabled>Tirer le contenu du lieu</button>
          </div>
          <div data-result="place" aria-live="polite" hidden></div>
          <div data-result="content" aria-live="polite" hidden></div>
        </div>
      </section>
      <section class="group" aria-label="Fouilles">
        <h2 class="subheader m-0 p-1 border-bottom">Fouilles</h2>
        <div class="standard-form p-2">
          <button type="button" data-roll="loot">Tirer une trouvaille (D666)</button>
          <div data-result="loot" aria-live="polite" hidden></div>
        </div>
      </section>
    </div>
  `,
  buttons: [{ action: "close", label: "Fermer" }]
});
await panel.render({ force: true });

const form = panel.element.querySelector(".dialog-content");
const buttons = Array.from(form.querySelectorAll("button[data-roll]"));
const output = Object.fromEntries(
  Array.from(form.querySelectorAll("[data-result]"), element => [element.dataset.result, element])
);
const contentButton = form.querySelector('[data-roll="content"]');
let contentTable = null;
let rolling = false;

form.addEventListener("click", async event => {
  const button = event.target.closest("button[data-roll]");
  if (!button || rolling) return;

  const action = button.dataset.roll;
  const table = { place: places, content: contentTable, loot }[action];
  if (!table) return;

  rolling = true;
  buttons.forEach(control => { control.disabled = true; });

  try {
    // Conserve un éventuel résultat « table liée » pour laisser le MJ choisir quand la lancer.
    const { roll, results } = await table.roll({ recursive: false, normalize: false });
    if (!results.length) return;

    const fragment = document.createDocumentFragment();
    const total = document.createElement("small");
    total.className = "subsubheader p-1";
    total.textContent = `Jet : ${roll.total}`;
    fragment.append(total);

    for (const result of results) {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:flex-start;gap:.5rem;margin-block:.35rem;";
      if (result.img) {
        const image = document.createElement("img");
        image.src = result.img;
        image.alt = "";
        image.width = image.height = 36;
        image.style.objectFit = "contain";
        row.append(image);
      }

      const details = document.createElement("div");
      details.innerHTML = await result.getHTML();
      row.append(details);
      fragment.append(row);
    }

    if (action === "place") {
      const uuid = results.find(result => result.documentUuid)?.documentUuid;
      const linked = uuid ? await fromUuid(uuid) : null;
      contentTable = linked?.documentName === "RollTable" ? linked : null;
      output.content.replaceChildren();
      output.content.hidden = true;
    }

    const resultArea = output[action];
    resultArea.replaceChildren(fragment);
    resultArea.hidden = false;
  } catch (error) {
    console.error("TWD — Exploration et fouilles", error);
    ui.notifications.error(`Impossible de terminer le tirage « ${table.name} ».`);
  } finally {
    rolling = false;
    buttons.forEach(control => { control.disabled = false; });
    contentButton.disabled = !contentTable;
  }
});
