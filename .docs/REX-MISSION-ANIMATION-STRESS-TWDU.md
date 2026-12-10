# REX de mission — Animation sur un 1 de stress dans TWDU

> Archive de mission du 5 décembre 2026. L’animation est intégrée à la version 1.7.2 dans `scripts/stress-animation.mjs`. Pour une reprise actuelle, consulter [REPRISE.md](REPRISE.md). Les décisions et questions de cette transmission décrivent le cadrage initial.

Transmission du 5 décembre 2026. La phase des macros MJ est terminée. Cette mission ouvre le chantier de l’animation des jets, avec **Foundry — Développement Foundry** comme plugin principal. **Pilote — Direction de projets IA** a cadré la passation.

## Déclencheur validé

Après le jet d’un **joueur**, lancer **une seule animation** si au moins un **dé de stress** de ce jet affiche **1**. Plusieurs dés de stress à 1 déclenchent une seule animation. Les dés normaux sont ignorés, même si le jet contient aussi des dés de stress.

Le déclenchement part du jet évalué par TWDU. Le dé a déjà été lancé lorsque l’effet intervient. La mission concerne l’affichage de l’animation. Les conséquences de jeu restent gérées par TWDU et le MJ.

## Base technique constatée

- Module `evil-twd-compendium`, affiché comme **Evilbram - Ressources The Walking Dead**, en version **1.1.1** dans le manifeste installé. Le manifeste cible **Foundry V14**, avec **14.371** comme version vérifiée. Le système local `twdu` est en **5.0.0**.
- Dépôt de travail `D:\Github\evil-twd-compendium`. Copie utilisée par Foundry `F:\Foundry Data\Data\modules\evil-twd-compendium`.
- Le manifeste installé déclare une feuille de style pour le contraste des tables et aucun point d’entrée JavaScript. L’intégration envisagée passe par le module de ressources, dont le prototype peut être testé séparément. Préserver les compendiums, les assets et les macros MJ finalisées.
- Système de référence `F:\Foundry Data\Data\systems\twdu`. Dans `module/util/yzur.js`, le dé de compétence est identifié par `s` et le dé de stress par `z`. `module/util/roll.js` construit et publie les jets. `module/util/chat.js` duplique le jet et ajoute un dé de stress lors d’un push. Vérifier comment ces informations se retrouvent dans le message et le jet évalué.
- L’animation et sa détection n’ont pas encore été implémentées ni essayées.

## Points à trancher dans la nouvelle discussion

- **Effet visuel.** Choisir le visuel ou l’asset, son emplacement et sa durée. Un son éventuel est une décision séparée.
- **Destinataires.** Le mot « joueur » décrit l’auteur du jet. Il reste à décider quels clients voient l’effet. Respecter les permissions et la visibilité du jet, notamment pour les jets privés et aveugles.
- **Moment.** Décider si l’effet part à l’affichage du résultat ou à la fin de l’animation des dés si un module de dés 3D est actif.
- **Push.** Vérifier les résultats que TWDU conserve lors du push et cadrer le cas d’un 1 de stress conservé d’un jet précédent.

## Première action

Dans un monde de test TWDU, comparer deux jets contenant chacun un dé de stress. Dans le premier, seul un dé normal affiche 1. Dans le second, un dé de stress affiche 1. Relever dans les données du jet évalué le type et la valeur des dés ainsi que l’identifiant du message. Choisir ensuite le point d’écoute et l’utiliser pour un prototype de détection avant de brancher l’animation. S’appuyer sur les données du jet, qui restent indépendantes de la langue et du rendu HTML.

## Critères de validation

| Cas | Animation attendue |
| --- | --- |
| Jet de joueur sans dé de stress | Aucune |
| Jet de joueur avec du stress et un 1 uniquement sur un dé normal | Aucune |
| Jet de joueur avec un seul dé de stress faisant 1 | Une |
| Jet de joueur avec plusieurs dés de stress faisant 1 | Une |
| Nouveau jet distinct qui satisfait la condition | Une pour ce nouveau jet |
| Réaffichage du même jet | Aucune animation supplémentaire |
| Jet lancé par le MJ | Aucune dans le périmètre validé |
| Jet privé ou aveugle | Aucun effet chez un client qui ne peut pas voir le résultat |

Prévoir un essai à résultat contrôlé pour ces cas. Vérifier l’affichage et la confidentialité avec deux clients, un MJ et un joueur.
