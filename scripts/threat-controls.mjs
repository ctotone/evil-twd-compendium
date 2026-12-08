import { openThreatPanel } from "./actions/threat-panel.mjs";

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
    await openThreatPanel(step);
  } catch (error) {
    console.warn("evil-twd-compendium | Contrôles de menace", error);
    ui.notifications.warn("Impossible d’utiliser le panneau de menace du module.");
  }
}
