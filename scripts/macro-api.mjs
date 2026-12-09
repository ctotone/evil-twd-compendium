import { requestLoot } from "./actions/loot.mjs";
import { requestCriticalInjury } from "./actions/critical-injury.mjs";
import { openExploration } from "./actions/exploration.mjs";
import { openThreatGenerator } from "./actions/threat-generator.mjs";
import { requestWalkerAttack } from "./actions/walker-attack.mjs";
import { openGMConsole } from "./actions/gm-console.mjs";
import { openThreatPanel } from "./actions/threat-panel.mjs";
import { openPlayerConsole } from "./actions/player-console.mjs";
import { openSessionEnd } from "./actions/session-end.mjs";
import { openNPCGenerator } from "./actions/npc-generator.mjs";
import { openPerils } from "./actions/perils.mjs";
import { openRollRequest } from "./actions/roll-request.mjs";
import { requestCombatMishap } from "./actions/combat-mishap.mjs";
import { openHorde } from "./actions/horde.mjs";
import { registerWalkerDeployment } from "./actions/walker-deployment.mjs";

Hooks.once("init", () => {
  if (game.system.id !== "twdu") return;
  registerWalkerDeployment();
  const module = game.modules.get("evil-twd-compendium");
  Object.assign(module.api ??= {}, {
    requestLoot,
    requestCriticalInjury,
    openExploration,
    openThreatGenerator,
    requestWalkerAttack,
    openGMConsole,
    openThreatPanel,
    openPlayerConsole,
    openDiceRoller: openPlayerConsole,
    openSessionEnd,
    openNPCGenerator,
    openPerils,
    openRollRequest,
    requestCombatMishap,
    openHorde
  });
});
