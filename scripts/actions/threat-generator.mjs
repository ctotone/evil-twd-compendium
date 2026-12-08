export async function openThreatGenerator() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Ce panneau est réservé au MJ dans un monde TWDU.");
    return;
  }

  const id = "twd-macro-rodeurs-approchent";
  if (document.getElementById(id)) {
    ui.notifications.info("Le panneau Les rôdeurs approchent est déjà ouvert.");
    return;
  }

  // Tables « Niveau de Menace aléatoire » et « Approche des rôdeurs », p. 118.
  const threatLevels = [0, 0, 1, 1, 2, 2];
  const threatScenes = [
    "La zone est dégagée.",
    "Des rôdeurs sont aux alentours. Ils n’ont pas remarqué les PJ.",
    "Des rôdeurs sont proches. Ils n’ont pas remarqué les PJ."
  ];
  const arrivalUnits = [
    { singular: "seconde", plural: "secondes" },
    { singular: "minute", plural: "minutes" },
    { fixed: "1 heure" },
    { singular: "heure", plural: "heures" },
    { singular: "jour", plural: "jours" },
    { fixed: "Trop éloignés pour arriver sur place" }
  ];

  const panel = new foundry.applications.api.DialogV2({
    id,
    window: { title: "TWD — Les rôdeurs approchent" },
    position: { width: Math.min(480, window.innerWidth - 24) },
    content: `
    <div class="twdu flexcol gap-med" data-walker-pressure>
      <section class="group" aria-labelledby="${id}-threat">
        <h2 id="${id}-threat" class="subheader m-0 p-1 border-bottom">Menace du lieu</h2>
        <div class="standard-form p-2">
          <button type="button" data-pressure-action="threat">Tirer le niveau de menace</button>
          <div aria-live="polite">
            <strong data-pressure-result="threat">—</strong>
            <p data-pressure-scene hidden></p>
          </div>
        </div>
      </section>
      <section class="group" aria-labelledby="${id}-arrival">
        <h2 id="${id}-arrival" class="subheader m-0 p-1 border-bottom">Arrivée des rôdeurs</h2>
        <div class="standard-form p-2">
          <button type="button" data-pressure-action="arrival">Tirer le délai d’arrivée</button>
          <strong data-pressure-result="arrival" aria-live="polite">—</strong>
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

  const content = panel.element.querySelector("[data-walker-pressure]");
  const scene = content.querySelector("[data-pressure-scene]");

  async function d6() {
    return (await new Roll("1d6").evaluate()).total;
  }

  async function drawArrival() {
    const unit = arrivalUnits[await d6() - 1];
    if (unit.fixed) return unit.fixed;

    const count = await d6();
    return `${count} ${count === 1 ? unit.singular : unit.plural}`;
  }

  content.addEventListener("click", async event => {
    const button = event.target.closest("button[data-pressure-action]");
    if (!button || button.disabled) return;

    const action = button.dataset.pressureAction;
    const output = content.querySelector(`[data-pressure-result="${action}"]`);
    button.disabled = true;
    try {
      if (action === "threat") {
        const threat = threatLevels[await d6() - 1];
        output.textContent = `Menace ${threat}`;
        scene.textContent = threatScenes[threat];
        scene.hidden = false;
      } else {
        output.textContent = await drawArrival();
      }
    } catch (error) {
      console.error("TWD — Les rôdeurs approchent", error);
      ui.notifications.error("Impossible de terminer le tirage.");
    } finally {
      button.disabled = false;
    }
  });

  content.querySelector('[data-pressure-action="threat"]').click();
  content.querySelector('[data-pressure-action="arrival"]').click();
}
