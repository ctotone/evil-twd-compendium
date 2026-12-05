const MACRO_PACK = "evil-twd-compendium.twd-macros";
const MACRO_ID = "ToOPySufY5ljFXkq"; // MJ - Niveau de menace
const PANEL_ID = "twd-macro-gestion-menace";

let openingPanel;

Hooks.once("init", () => {
  if (game.system.id !== "twdu") return;

  Hooks.on("getSceneControlButtons", controls => {
    if (!game.user.isGM) return;

    const tools = controls.tokens?.tools;
    if (!tools) return;

    if (tools.threatLevelVisibility) tools.threatLevelVisibility.onChange = () => useThreatPanel();
    if (tools.threatLevelIncrease) tools.threatLevelIncrease.onChange = () => useThreatPanel(1);
    if (tools.threatLevelDecrease) tools.threatLevelDecrease.onChange = () => useThreatPanel(-1);
  });
});

async function useThreatPanel(step) {
  try {
    const panel = await getThreatPanel();
    if (step === undefined) {
      await panel.maximize();
      panel.bringToFront();
      return;
    }

    const button = panel.element.querySelector(`[data-threat-manager] [data-threat-step="${step}"]`);
    if (!button) throw new Error(`Bouton de menace introuvable (${step})`);
    button.click();
  } catch (error) {
    console.warn("evil-twd-compendium | Contrôles de menace", error);
    ui.notifications.warn("Impossible d’utiliser le panneau de menace du module.");
  }
}

async function getThreatPanel() {
  if (openingPanel) return openingPanel;

  const existing = foundry.applications.instances.get(PANEL_ID);
  if (existing?.rendered) return existing;

  openingPanel = openThreatPanel();
  try {
    return await openingPanel;
  } finally {
    openingPanel = undefined;
  }
}

async function openThreatPanel() {
  const macro = await game.packs.get(MACRO_PACK)?.getDocument(MACRO_ID);
  if (!macro) throw new Error("Macro MJ - Niveau de menace introuvable.");

  await macro.execute();
  const panel = foundry.applications.instances.get(PANEL_ID);
  if (!panel?.rendered) throw new Error("Le panneau de menace ne s’est pas ouvert.");
  return panel;
}
