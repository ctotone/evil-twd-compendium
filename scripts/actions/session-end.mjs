export async function openSessionEnd() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Cette macro est réservée au MJ dans un monde TWDU.");
    return;
  }

  const xp = [
    ["1", "Avez-vous participé à la séance de jeu ?"],
    ["2", "Avez-vous accompli quelque chose d’important ? Qu’est-ce ?"],
    ["3", "Avez-vous appris quelque chose ? Qu’est-ce ?"],
    ["4", "Avez-vous exploré au moins un nouveau secteur ?"],
    ["5", "Votre Motivation, l’une de vos relations ou votre Problème ont-ils influencé la séance de jeu ?"]
  ];
  const monologue = ["6", "Avez-vous tenu un monologue à nos chers disparus ou joué un flashback ?"];
  const fear = ["surmonter-peur", "Surmonter sa peur"];
  const button = ([key, label]) => `<button type="button" class="w-100" data-twd-session-animation="${key}" data-tooltip-text="Cliquer pour afficher l'animation"
  style="height: auto; min-height: 2rem; padding: .35rem .55rem; white-space: normal; text-align: left; justify-content: flex-start;">${label}</button>`;
  const withCaption = (entry, caption) => `<div>
  ${button(entry)}
  <p style="margin: .2rem 0 0; padding: 0 .65rem; color: #854747; font-size: .9em; font-style: italic;">${caption}</p>
</div>`;

  await foundry.applications.api.DialogV2.prompt({
    classes: ["evil-twd-rule-dialog"],
    window: { title: "MJ – Fin de séance", icon: "fa-solid fa-clipboard-list" },
    position: { width: 420 },
    content: `
    <fieldset class="flexcol">
      <legend>Bilan et XP</legend>
      ${xp.map(button).join("")}
      ${withCaption(monologue, "<strong>Lancez 2D6</strong> et conservez le plus bas des deux. C’est le nombre de PX gagnés.")}
    </fieldset>
    ${withCaption(fear, "Si un personnage a obtenu 5 points de stress ou plus durant la session.")}`,
    render: (_event, dialog) => {
      for (const control of dialog.element.querySelectorAll("[data-twd-session-animation]")) {
        control.addEventListener("click", async () => {
          const api = game.modules.get("evil-twd-compendium")?.api;
          const key = control.dataset.twdSessionAnimation;
          const isFear = key === fear[0];
          if (isFear ? !api?.postFearReminder : !api?.playSessionAnimation) {
            ui.notifications.warn("Recharge un monde TWDU avec Evilbram TWDU Assistant activé.");
            return;
          }
          control.disabled = true;
          try {
            if (isFear) {
              await api.postFearReminder();
              await api.playSessionAnimation?.(key, { optional: true });
            } else {
              await api.playSessionAnimation(key);
            }
          } catch (error) {
            ui.notifications.warn(error.message);
          } finally {
            control.disabled = false;
          }
        });
      }
    },
    ok: { label: "Fermer" }
  });
}
