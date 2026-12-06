// Macro de type Script pour Foundry VTT V14. À lancer en tant que MJ.
if (!game.user.isGM) {
  ui.notifications.warn("Cette macro est réservée au MJ.");
  return;
}

const id = "twd-macro-soundboard";
if (document.getElementById(id)) return;

const positionKey = `${id}.position.${game.world.id}.${game.user.id}`;
const position = { width: 425 };
try {
  const saved = JSON.parse(localStorage.getItem(positionKey));
  if (Number.isFinite(saved?.left) && Number.isFinite(saved?.top)) {
    Object.assign(position, { left: saved.left, top: saved.top });
  }
} catch {
  // Le Soundboard reste utilisable si le stockage local est indisponible.
}

const playlist = "Playlist.22GRsT8M8UoVc5CS.PlaylistSound";
const groups = [
  {
    id: "rodeur",
    label: "Rôdeur",
    buttons: [
      {
        action: "solo",
        label: "Rôdeur SOLO",
        image: "divers/audio-rodeur.webp",
        sounds: ["4fsQFNumo70pe92p", "auTB8F1EA3w9XhLy"]
      },
      {
        action: "horde",
        label: "Rôdeur HORDE",
        image: "divers/audio-horde.webp",
        sounds: ["4S7hWIp2jVZErFYv"]
      }
    ]
  },
  {
    id: "armes",
    label: "Armes",
    buttons: [
      {
        action: "pistolet",
        label: "Pistolet",
        image: "armes/pistolet-revolver.webp",
        sounds: ["NlB3TuoHcwCwnvvw", "Q1hH5BqhCCiw66z2", "9mt42DH3CxgRvh9e"]
      },
      {
        action: "shootgun",
        label: "Shootgun",
        image: "armes/fusil-chasse.webp",
        sounds: ["sj5ZatoMtedPUChK"]
      },
      {
        action: "automatique",
        label: "Arme automatique",
        image: "armes/fusil-assaut.webp",
        sounds: ["inVaitoFDet5yil5"]
      },
      {
        action: "explosion",
        label: "Explosion",
        image: "armes/grenade.webp",
        sounds: ["qz8QxnZsZ25wkvWx", "s6TlkISEoRy3UB9N", "BRYHONdm83l8oAPO", "xui4fQnqIbbZZ109"]
      }
    ]
  }
];

const dialog = new foundry.applications.api.DialogV2({
  id,
  classes: ["twdu"],
  window: { title: "Soundboard" },
  form: { closeOnSubmit: false },
  position,
  content: groups.map(group => `
    <section class="group" aria-labelledby="${id}-${group.id}">
      <h2 class="subheader" id="${id}-${group.id}">${group.label}</h2>
      <div class="twd-soundboard-grid" data-sound-group="${group.id}"></div>
    </section>`).join(""),
  buttons: groups.flatMap(group => group.buttons).map(({ action, label, sounds }) => ({
    action,
    label,
    callback: async () => {
      const soundId = sounds[Math.floor(Math.random() * sounds.length)];
      try {
        const sound = await fromUuid(`${playlist}.${soundId}`);
        if (!sound) {
          ui.notifications.warn(`Son introuvable pour « ${label} » dans ce monde.`);
          return;
        }
        await sound.parent.playSound(sound);
      } catch (error) {
        console.error("Soundboard", error);
        ui.notifications.error(`Impossible de lancer le son « ${label} ».`);
      }
    }
  }))
});

dialog.addEventListener("close", () => {
  const { left, top } = dialog.position;
  if (!Number.isFinite(left) || !Number.isFinite(top)) return;
  try {
    localStorage.setItem(positionKey, JSON.stringify({ left, top }));
  } catch {
    // La fermeture ne dépend pas du stockage local.
  }
});

await dialog.render({ force: true });
const panel = dialog.element;
panel.classList.add(id);

// Les boutons restent dans le formulaire DialogV2, qui gère leur activation.
for (const group of groups) {
  const grid = panel.querySelector(`[data-sound-group="${group.id}"]`);
  for (const { action, image, label } of group.buttons) {
    const button = panel.querySelector(`button[data-action="${action}"]`);
    const icon = document.createElement("img");
    icon.src = `modules/evil-twd-compendium/assets/icons/${image}`;
    icon.alt = "";
    const caption = document.createElement("span");
    caption.textContent = label;
    button.replaceChildren(icon, caption);
    grid.append(button);
  }
}

const style = document.createElement("style");
style.textContent = `
  .${id} > .window-content {
    background-color: #e9e3d5;
    background-size: auto;
    background-position: left top;
  }

  .${id} .dialog-content { display: grid; gap: .55rem; }
  .${id} .form-footer:not(:has(button)) { display: none; }

  .${id} .group > .subheader {
    margin: 0;
    padding: .2rem .3rem;
    border-bottom: 1px solid hsl(355, 53%, 31%);
    color: hsl(57, 15%, 26%);
  }

  .${id} .twd-soundboard-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: .35rem;
    padding: .55rem .4rem .45rem;
  }

  .${id} .twd-soundboard-grid button[data-action] {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: .22rem;
    height: auto;
    min-width: 0;
    padding: 0;
    background: transparent !important;
    border: 0 !important;
    box-shadow: none !important;
    color: hsl(57, 15%, 26%) !important;
    font: inherit;
    font-size: .8rem;
    line-height: 1.15;
    text-align: center;
    white-space: normal;
  }

  .${id} .twd-soundboard-grid button img {
    display: block;
    width: 3.75rem;
    height: 3.75rem;
    object-fit: contain;
    background: #262322;
    border: 1px solid hsl(355, 53%, 31%);
    box-shadow: 2px 2px #7f7766;
  }

  .${id} .twd-soundboard-grid button:is(:hover, :focus-visible) img {
    outline: 2px solid hsl(355, 53%, 31%);
    outline-offset: 1px;
  }
`;
panel.prepend(style);
