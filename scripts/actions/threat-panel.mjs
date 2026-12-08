const id = "twd-macro-gestion-menace";
let opening;
let active;

export async function openThreatPanel(step) {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Ce panneau est réservé au MJ dans un monde TWDU.");
    return;
  }

  if (!active?.panel.rendered || opening) {
    opening ??= createThreatPanel()
      .then(result => { active = result; })
      .finally(() => { opening = undefined; });
    await opening;
  }
  if (step === 1 || step === -1) {
    active.changeThreat(step);
  } else {
    await active.panel.maximize();
    active.panel.bringToFront();
  }
  return active.panel;
}

async function createThreatPanel() {
  const scenes = [
    "La zone est dégagée et sûre. Pour l’instant.",
    "Des rôdeurs sont aux alentours. Ils ne vous ont pas encore remarqués.",
    "Les rôdeurs sont proches. Ils n’ont pas conscience de votre présence.",
    "Les rôdeurs vous ont repérés et se dirigent vers vous.",
    "Les rôdeurs approchent. Ils ne sont pas encore à portée de main.",
    "Les rôdeurs sont à portée de bras.",
    "Les morts sont sur vous. Ils vous entourent."
  ];

  const positionKey = `evil-twd-compendium.threat-position.${game.world.id}.${game.user.id}`;
  const panelWidth = Math.min(300, window.innerWidth - 24);

  function restorePosition() {
    const position = { width: panelWidth };
    try {
      const saved = JSON.parse(localStorage.getItem(positionKey));
      if (Number.isFinite(saved?.left) && Number.isFinite(saved?.top)) {
        position.left = Math.max(0, Math.min(saved.left, window.innerWidth - panelWidth));
        position.top = Math.max(0, Math.min(saved.top, window.innerHeight - 40));
      }
    } catch (error) {
      console.debug("TWD — Position de la jauge indisponible", error);
    }
    return position;
  }

  class ThreatDialog extends foundry.applications.api.DialogV2 {
    async close(options) {
      if (this.rendered) {
        const { left, top } = this.position;
        if (Number.isFinite(left) && Number.isFinite(top)) {
          try {
            localStorage.setItem(positionKey, JSON.stringify({ left, top }));
          } catch (error) {
            console.debug("TWD — Position de la jauge non enregistrée", error);
          }
        }
      }
      return super.close(options);
    }
  }

  const panel = new ThreatDialog({
    id,
    window: { title: "TWD — Gestion de la menace", minimizable: true },
    position: restorePosition(),
    content: `
    <div class="twdu flexcol gap-med" data-threat-manager>
      <div data-threat-dial-row>
        <button type="button" class="icon" data-threat-step="-1" aria-label="Baisser la menace">−</button>
        <div data-threat-dial>
          <img data-threat-icon alt="" width="140" height="140" hidden>
          <strong data-threat-current aria-label="Niveau de menace" aria-live="polite"></strong>
        </div>
        <button type="button" class="icon" data-threat-step="1" aria-label="Augmenter la menace">+</button>
      </div>
      <p data-threat-scene style="margin:0;font-style:italic;text-align:center"></p>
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

  const content = panel.element.querySelector("[data-threat-manager]");
  const display = content.querySelector("[data-threat-current]");
  const scene = content.querySelector("[data-threat-scene]");
  const down = content.querySelector('[data-threat-step="-1"]');
  const up = content.querySelector('[data-threat-step="1"]');
  const icon = content.querySelector("[data-threat-icon]");
  const style = document.createElement("style");
  style.textContent = `
  [data-threat-manager] [data-threat-dial-row] {
    display: grid;
    grid-template-columns: 2.75rem minmax(0, 1fr) 2.75rem;
    gap: .45rem;
    place-items: center;
  }
  [data-threat-manager] [data-threat-step] {
    width: 2.75rem;
    height: 2.25rem;
    font-size: 1.5rem;
    background-color: #e9e3d5;
  }
  [data-threat-manager] [data-threat-step="-1"] { translate: 0 -8px; }
  [data-threat-manager] [data-threat-step="1"] { translate: 0 8px; }
  [data-threat-manager] [data-threat-dial] {
    position: relative;
    display: grid;
    place-items: center;
    width: min(100%, 140px);
    aspect-ratio: 1;
    isolation: isolate;
  }
  [data-threat-manager] [data-threat-icon] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    z-index: -1;
  }
  [data-threat-manager] [data-threat-icon][hidden] { display: none; }
  [data-threat-manager] [data-threat-current] {
    font-size: 2.6rem;
    line-height: 1;
    color: #fff;
    text-shadow: 0 1px 3px #000, 0 0 5px #000;
  }
`;
  content.prepend(style);

  icon.addEventListener("load", () => { icon.hidden = false; }, { once: true });
  icon.src = "modules/evil-twd-compendium/assets/icons/divers/menace_image.webp";

  let pending = null;
  let writing = null;
  let timeout = null;
  let displayed = null;

  function readThreat() {
    return Number(game.settings.get("twdu", "threatLevel"));
  }

  function refresh() {
    const level = pending ?? writing ?? readThreat();
    if (level === displayed) return;
    displayed = level;
    display.textContent = String(level);
    scene.textContent = scenes[level] ?? "";
    down.disabled = level <= 0;
    up.disabled = level >= 6;
  }

  async function commitThreat() {
    timeout = null;
    if (writing !== null || pending === null) return;

    writing = pending;
    pending = null;
    try {
      if (writing !== readThreat()) {
        const { setThreatLevel } = await import("/systems/twdu/module/util/threat.js");
        if (writing !== readThreat()) await setThreatLevel(writing);
      }
    } catch (error) {
      console.error("TWD — Gestion de la menace", error);
      ui.notifications.warn("Impossible de modifier la jauge de menace TWDU.");
    } finally {
      writing = null;
      refresh();
      if (timeout === null && pending !== null) void commitThreat();
    }
  }

  function changeThreat(step) {
    const current = pending ?? writing ?? readThreat();
    const next = Math.max(0, Math.min(6, current + step));
    if (next === current) return;

    pending = next;
    clearTimeout(timeout);
    timeout = setTimeout(commitThreat, 1500);
    refresh();
  }

  content.addEventListener("click", event => {
    const button = event.target.closest("[data-threat-step]");
    if (button && !button.disabled) changeThreat(Number(button.dataset.threatStep));
  });

  refresh();
  const sync = setInterval(() => {
    if (content.isConnected) refresh();
    else clearInterval(sync);
  }, 300);

  return { panel, changeThreat };
}
