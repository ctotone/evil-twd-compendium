# Evilbram - The Walking Dead

Les outils du MJ et des joueurs réunis pour préparer, improviser et mener vos parties de **The Walking Dead Universe** sur Foundry VTT.

**Version 1.7.8 · Foundry VTT v14 · TWDU 5.0.0**

## Pour commencer

Activez le module dans votre monde TWDU, puis ouvrez votre console depuis la barre de macros. Si le raccourci manque, récupérez-le dans le compendium **Macros MJ**.

Survolez les boutons pour retrouver leur aide pendant la partie.

## Console MJ

### Gestion partie

| Bouton | Ce qu’il permet |
| --- | --- |
| **Gestion de la menace** | Ajuster la menace et consulter les indications du niveau actuel. |
| **Gestion de Horde** | Suivre les succès et les conséquences d’un combat contre une horde. |
| **Autres périls** | Retrouver les aides et jets pour les chutes, feux, poisons et autres dangers. |
| **XP et fin de session** | Mener le bilan de séance et diffuser les animations d’XP et de peur. |

### Demande de jet

Les demandes apparaissent dans le chat pour que les joueurs lancent leurs dés.

| Bouton | Jet proposé |
| --- | --- |
| **Blessure critique** | D66 de blessure. |
| **Fouille** | D666 de trouvaille. |
| **Merder en combat** | D6 de complication. |
| **Attaque de rôdeur** | D66 d’attaque. |
| **Demander un jet** | Lancer un jet MJ ou demander aux joueurs un jet de compétence, des D6, un D66 ou un D666. |

Pour les jets de table, le MJ dispose d’un bouton **Ouvrir la table** sous le résultat.

### Générateur

| Bouton | Ce qu’il permet |
| --- | --- |
| **Exploration et fouilles** | Tirer un lieu, son contenu et une trouvaille. |
| **Génération PNJ** | Improviser un personnage, sa réaction, ses problèmes et son équipement. |
| **Génération menace** | Tirer la menace d’un lieu et le délai d’arrivée des rôdeurs. |
| **Déployer rôdeur** | **Glisser la vignette sur la scène** pour poser un rôdeur aléatoire. |

Les générateurs permettent de relancer séparément les éléments qui vous intéressent. Le déploiement puise dans 90 visuels et évite les répétitions récentes.

## Console joueur

| Bouton | Ce qu’il permet |
| --- | --- |
| **Lancer D6** | Choisir le nombre de dés à lancer. |
| **Lancer D66** | Obtenir un résultat de 11 à 66. |
| **Lancer D666** | Obtenir un résultat de 111 à 666. |
| **Blessure critique** | Lancer le D66 de blessure. |
| **Fouille** | Lancer le D666 de trouvaille. |
| **Merder en combat** | Lancer le D6 de complication. |
| **Attaque de rôdeur** | Lancer le D66 d’attaque. |

Les jets sont publics. Pour les tables, le MJ ouvre le résultat avec le bouton qui lui est réservé dans le chat.

## Fenêtre de combat

Ouvrez-la depuis les **outils de tokens** ou le **suivi de combat Foundry**. Le MJ y glisse les acteurs ou tokens à faire participer et peut utiliser **Joueurs** pour ouvrir la fenêtre chez les joueurs connectés. Ceux-ci peuvent aussi cliquer sur **Rejoindre** pour ajouter leur personnage.

Le round se déroule en deux temps.

### 1. Préparer les actions

Chaque joueur choisit l’action de son personnage. Le MJ choisit pour les PNJ et peut partager avec les joueurs le contrôle des intentions d’un allié.

Les six boutons proposent **Se mettre à couvert**, **Combat à distance**, **Combat rapproché**, **Déplacement**, **Premiers soins** et **Autres actions**.

Quand les intentions sont renseignées, le MJ clique sur **Lancer le round**.

### 2. Résoudre le round

La fenêtre regroupe les participants par action et suit la progression du combat. Le MJ passe d’une phase à l’autre avec les flèches ou les titres de groupe. Un clic sur un nom active directement son tour ; un clic sur le titre du groupe revient au premier combattant. Les joueurs effectuent leurs jets et déplacements avec les outils habituels.

Une intention peut encore être modifiée vers une action disponible. **Round suivant** ramène à la préparation avec les derniers choix présélectionnés.

Les commandes MJ permettent aussi de masquer un participant, le marquer hors combat, pointer son token, le retirer ou partager le choix d’action d’un allié. Le drapeau termine la rencontre après confirmation.

**Le carrousel en haut de l’écran** garde les participants sous les yeux et souligne en doré le groupe actif. Il se désactive dans les paramètres du module.

## Talents et armures

Le réglage **Correctifs de compatibilité TWDU** est activé par défaut pour TWDU 5.0.0. Sur une version non vérifiée, le module suspend les correctifs concernés et prévient le MJ.

- **Talents de combat** — Sélectionnez le talent correspondant au combat rapproché ou à distance. Lors d’un jet depuis une arme, les bonus de compétence et de dégâts se choisissent séparément.
- **Armures** — Cliquez sur l’armure équipée depuis la fiche ou l’inventaire. Le jet utilise la protection de l’armure choisie et le modificateur saisi. Si le total tombe à zéro ou moins, un avertissement remplace le jet.

## Cartes de chat

Les cartes de jets affichent le portrait du personnage lorsqu’il est disponible. Avec **Amélioration des cartes de chat**, les dégâts sont masqués à zéro succès et réapparaissent si le jet forcé réussit.

L'option **Amélioration des cartes de chat**, activée par défaut, compacte les jets de compétence et les jets libres. Les dés restent visibles, le total des succès est conservé et le survol des dés de compétence détaille la base et les bonus. Le MJ peut révéler un jet privé. Le bouton **Forcer le jet** est réservé au MJ et aux propriétaires du personnage, sauf le compte OBS.

## Combat de horde

Ouvrez **Gestion de Horde**, réglez la menace et la taille, puis partagez le seuil et les actions possibles dans le chat.

Reportez les succès des joueurs et cochez les complications éventuelles. Le panneau vous guide pour les conséquences, les attaques et le passage au round suivant.

## Ressources et rappels

Les compendiums rassemblent personnages, équipement, refuges, factions et tables aléatoires. Vous pouvez les consulter ou importer leurs entrées dans le monde. Le **Livre de règles** reste également accessible depuis les compendiums.

Les rappels privés du MJ signalent les situations importantes, comme un personnage Brisé ou une blessure critique. Dans les paramètres du module, vous pouvez régler ces rappels, le carrousel et l’animation déclenchée par un **1 sur un dé de stress**.

## Installation

Dans **Installer un module**, collez cette URL dans le champ du manifeste, puis activez le module dans votre monde TWDU.

```text
https://raw.githubusercontent.com/ctotone/evil-twd-compendium/main/module.json
```

Gardez le module installé et actif pour bénéficier de ses outils, de ses visuels et des liens entre ressources.
