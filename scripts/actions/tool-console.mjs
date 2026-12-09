export async function openToolConsole({ id, title, alreadyOpen, groups, closeOnAction = false }) {
  if (document.getElementById(id)) {
    ui.notifications.info(alreadyOpen);
    return;
  }
  const moduleId = "evil-twd-compendium";
  const entries = groups.flatMap(group => group.entries);

  const panel = new foundry.applications.api.DialogV2({
    id,
    window: { title, minimizable: true, resizable: true },
    position: { width: Math.min(440, window.innerWidth - 24) },
    content: `
    <div class="twdu flexcol" data-twd-tool-console>
      ${groups.map(group => `
        <section class="group" aria-label="${group.label}">
          <h2 class="subheader m-0 p-1 border-bottom">${group.label}</h2>
          <div data-console-grid>
            ${group.entries.map(entry => `
              <div data-console-tile>
                <button type="button" data-console-shortcut="${entry.key}" aria-labelledby="${id}-${entry.key}"></button>
                <span id="${id}-${entry.key}">${entry.label}</span>
              </div>
            `).join("")}
          </div>
        </section>
      `).join("")}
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

  const content = panel.element.querySelector("[data-twd-tool-console]");
  const style = document.createElement("style");
  style.textContent = `
  [data-twd-tool-console] {
    gap: .4rem;
  }
  [data-twd-tool-console] [data-console-grid] {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 5.5rem));
    align-items: start;
    justify-content: center;
    gap: .75rem;
    padding: .35rem;
  }
  [data-twd-tool-console] [data-console-tile] {
    display: grid;
    gap: .35rem;
    justify-items: center;
    min-width: 0;
    text-align: center;
  }
  [data-twd-tool-console] [data-console-grid] > :last-child:nth-child(4n+1) {
    translate: calc(150% + 1.125rem);
  }
  [data-twd-tool-console] [data-console-grid]:has(> :last-child:nth-child(4n+2)) > :nth-last-child(-n+2) {
    translate: calc(100% + .75rem);
  }
  [data-twd-tool-console] [data-console-grid]:has(> :last-child:nth-child(4n+3)) > :nth-last-child(-n+3) {
    translate: calc(50% + .375rem);
  }
  [data-twd-tool-console] [data-console-shortcut] {
    width: 100%;
    max-width: 5.5rem;
    height: auto;
    aspect-ratio: 1;
    padding: 0;
    background-image: var(--twd-shortcut-image) !important;
    background-position: center;
    background-repeat: no-repeat;
    background-size: cover;
  }
`;
  content.prepend(style);
  const entriesByKey = new Map(entries.map(entry => [entry.key, entry]));
  for (const button of content.querySelectorAll("[data-console-shortcut]")) {
    const key = button.dataset.consoleShortcut;
    const entry = entriesByKey.get(key);
    const icon = `modules/${moduleId}/assets/icons/${entry.icon}`;
    button.style.setProperty("--twd-shortcut-image", `url("${icon}")`);
    button.dataset.tooltip = entry.tooltip;
    if (entry.drag) {
      button.draggable = true;
      button.style.cursor = "grab";
      button.addEventListener("dragstart", entry.drag);
    }
  }

  content.addEventListener("click", async event => {
    const button = event.target.closest("[data-console-shortcut]");
    if (!button || button.disabled) return;

    const entry = entriesByKey.get(button.dataset.consoleShortcut);
    if (!entry || !entry.run) return;
    button.disabled = true;
    try {
      await entry.run();
      if (closeOnAction) await panel.close();
    } catch (error) {
      console.error(title, error);
      ui.notifications.error(`Impossible de lancer « ${entry.label} ».`);
    } finally {
      button.disabled = false;
    }
  });
}
