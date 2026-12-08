import { styleCriticalInjuryCard } from "./critical-injury-card.mjs";

export async function requestCriticalInjury() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Cette macro est réservée au MJ dans un monde TWDU.");
    return;
  }

  try {
    const editor = foundry.applications.ux.TextEditor.implementation;
    const content = await editor.enrichHTML(`
    <section class="twdu chat-card">
      <h2 class="center m-0 pi-1 header w-100 color-h0 text-center" style="font-size:20px">Blessure critique</h2>
      <p>Vous êtes grièvement blessé. Lancez un D66 pour découvrir la gravité de votre blessure…</p>
      <div class="card-buttons" data-twd-critical-injury-card>[[/pr 1d6 * 10 + 1d6 # Blessure critique]]{Lancer le D66}</div>
    </section>
  `);
    const template = document.createElement("template");
    template.innerHTML = content;
    const controls = template.content.querySelector("[data-twd-critical-injury-card]");
    if (controls) styleCriticalInjuryCard(controls);
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker(), content: template.innerHTML, whisper: [] });
  } catch (error) {
    console.error("TWD — Blessure critique", error);
    ui.notifications.error("Impossible de publier la demande de jet.");
  }
}
