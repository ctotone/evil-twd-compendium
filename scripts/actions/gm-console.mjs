import { openThreatPanel } from "./threat-panel.mjs";
import { openHorde } from "./horde.mjs";
import { openPerils } from "./perils.mjs";
import { openSessionEnd } from "./session-end.mjs";
import { requestCriticalInjury } from "./critical-injury.mjs";
import { requestLoot } from "./loot.mjs";
import { requestCombatMishap } from "./combat-mishap.mjs";
import { requestWalkerAttack } from "./walker-attack.mjs";
import { openRollRequest } from "./roll-request.mjs";
import { openExploration } from "./exploration.mjs";
import { openNPCGenerator } from "./npc-generator.mjs";
import { openThreatGenerator } from "./threat-generator.mjs";
import { openToolConsole } from "./tool-console.mjs";
import { startWalkerDrag } from "./walker-deployment.mjs";

export async function openGMConsole() {
  if (!game.user.isGM || game.system.id !== "twdu") {
    ui.notifications.warn("Cette console est réservée au MJ dans un monde TWDU.");
    return;
  }

  const groups = [
    {
      label: "Gestion partie",
      entries: [
        { key: "threatManager", run: openThreatPanel, tooltip: "Modifie le niveau de menace et le synchronise avec la jauge TWDU.", icon: "divers/menace_icone.webp", label: "Gestion de la menace" },
        { key: "horde", run: openHorde, tooltip: "Aide le MJ à gérer un combat contre une horde : seuil, succès et conséquences à chaque round.", icon: "divers/horde_icone.webp", label: "Gestion de Horde" },
        { key: "perils", run: openPerils, tooltip: "Consulte les règles et résous les jets des autres périls, comme les chutes, les feux et les poisons.", icon: "tables/submerge-par-la-peur.webp", label: "Autres périls" },
        { key: "sessionEnd", run: openSessionEnd, tooltip: "Accéder à l’outil de fin de session avec les animations d’XP et Surmonter sa peur", icon: "divers/icone_xp.webp", label: "XP et fin de session" }
      ]
    },
    {
      label: "Demande de jet",
      entries: [
        { key: "injury", run: requestCriticalInjury, tooltip: "Propose au joueur un D66 public pour sa blessure critique.", icon: "tables/stabilisation-ratee.webp", label: "Blessure critique" },
        { key: "loot", run: requestLoot, tooltip: "Propose au joueur un D666 public pour sa fouille.", icon: "tables/trouvaille-generique.webp", label: "Fouille" },
        { key: "mishap", run: requestCombatMishap, tooltip: "Propose au joueur un D6 public pour une complication en combat.", icon: "tables/merder-en-combat.webp", label: "Merder en combat" },
        { key: "walkerAttack", run: requestWalkerAttack, tooltip: "Propose au joueur un D66 sur la table Attaque de rôdeur.", icon: "divers/attaque_rodeur.png", label: "Attaque de rôdeur" },
        { key: "rollRequest", run: openRollRequest, tooltip: "Lance un jet libre pour le MJ ou demande aux joueurs un jet de compétence, des D6, un D66 ou un D666.", icon: "divers/demander-jet.webp", label: "Demander un jet" }
      ]
    },
    {
      label: "Générateur",
      entries: [
        { key: "exploration", run: openExploration, tooltip: "Tire un lieu, son contenu et une trouvaille pour le MJ.", icon: "tables/exploration-fouilles.webp", label: "Exploration et fouilles" },
        { key: "npc", run: openNPCGenerator, tooltip: "Génère un PNJ, sa réaction, ses problèmes et son équipement.", icon: "tables/survivants-rencontres.webp", label: "Génération PNJ" },
        { key: "threat", run: openThreatGenerator, tooltip: "Tire la menace du lieu et le délai d'arrivée des rôdeurs.", icon: "tables/rodeurs.webp", label: "Génération menace" },
        { key: "walker", drag: startWalkerDrag, tooltip: "Glisser sur la scène pour déployer un rôdeur aléatoire.", icon: "divers/icone_token.webp", label: "Déployer rôdeur" }
      ]
    }
  ];

  return openToolConsole({
    id: "twd-macro-console-mj",
    title: "TWD — Console MJ",
    alreadyOpen: "La console MJ est déjà ouverte.",
    groups,
    closeOnAction: true
  });
}
