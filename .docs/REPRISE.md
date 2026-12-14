# Reprise du module TWD

## Candidate 1.7.8 — 14 décembre 2026

Préparation locale sur main, base e6967714287ae12b95e1fae62239a8b2114ee819. Dernière publication vérifiée sur GitHub en 1.7.7. Aucun commit, tag, push ni publication de la candidate. La suite de ce document conserve l’historique.

- DEV actif dans F:\Foundry Data\Data\modules\evil-twd-compendium. Manifeste, README, scripts, styles, templates et ressources alignés sur le dépôt. Les 90 visuels de rôdeurs mis à jour depuis le tag 1.7.7 sont inclus. Packs du dépôt inchangés.
- Validé par Evilbram dans Foundry 14.371 / TWDU 5.0.0 avant emballage — talents de combat et de dégâts (#96), armures PJ et PNJ (#98), champs numériques, portraits et masquage des dégâts à zéro succès, y compris après un jet forcé. Décision de table pour les armures à zéro ou moins, avertissement sans jet. Le correctif #85 a été retiré à sa demande.
- Pour chaque nouvelle version TWDU, vérifier séparément les deux correctifs avant d’élargir les versions dans scripts/compatibility/compatibility.mjs. Suspension testée en simulation.
- Livrables locaux dans .docs/livraisons/1.7.8/ avec notes, evil-twd-compendium.zip et module.json. Les deux pièces jointes sont ignorées par Git. Le ZIP contient 584 fichiers sous evil-twd-compendium/, dont 472 assets et 33 scripts MJS contrôlés. Les 17 packs rouverts sur extraction contiennent 1 813 enregistrements LevelDB. Contrôle de 338 références internes et 363 chemins de ressources sans cible manquante. Impact toolkit nul.
- Prochaine étape possible, essai d’installation du ZIP dans un environnement distinct. Aucun essai de réinstallation de cette archive ni test multijoueur de la candidate complète à ce stade. Publication uniquement sur demande.

## Clôture 1.7.3 — 10 décembre 2026

Phase clôturée par Evilbram. Candidate 1.7.3, Foundry 14.371 / TWDU 5.0.0. La dernière release publiée demeure 1.7.2 jusqu'à publication manuelle. Base DEV : main, 9dc21441a103c1ad5bed54319e047b87ac4c95fd. Copie active : C:\Users\PC\AppData\Local\FoundryVTT\Data\modules\evil-twd-compendium.

- Fenêtre de combat : en résolution, le MJ clique sur un nom pour activer directement le tour natif (focus carrousel / OBS Utils), ou sur le titre du groupe pour revenir au premier combattant.
- Cartes de chat : nouveau réglage mondial compactRollCards, activé par défaut ; scripts/compact-roll-cards.mjs et styles/compact-roll-cards.css. Portrait et titre natifs conservés ; compétence avant stress, séparateur conditionnel, total global, formule et sous-totaux masqués. Valeur de base et infobulle de bonus nets enregistrées au jet via skillPoolBreakdown. Jets D6 multiples, D66 et D666 : dés individuels agrandis, sans total redondant.
- Jets privés : masquage des dés pour les utilisateurs non autorisés, carte compacte avec ?, révélation par le MJ. Ce correctif de rendu ne change pas la confidentialité serveur. Pas de modification du mode « seulement pour moi ».
- Forcer le jet : bouton 75 % / 24 px, uniquement MJ et propriétaires ; compte nommé exactement OBS exclu même s'il est propriétaire/MJ. Conditions natives du push conservées. La tentative de masquer les dés discarded a été annulée.
- Assets : dice_classique.webp ajouté, dice_jet.webp actualisé. Remplacement de l'icône générique TWDU par dice_classique.webp. 472 assets, aucun asset propre au DEV absent de la copie active.
- Contrôles : syntaxe de tous les scripts MJS vérifiée ; comparaison des assets et fichiers runtime. Les tests en jeu et OBS de la candidate complète et de l'installation ZIP restent à confirmer. Impact toolkit : aucun.

## Base actuelle (historique 1.7.2)

- Module `evil-twd-compendium`, titre de manifeste **Evilbram - Ressources The Walking Dead**, auteur **Evilbram**.
- Dernière release publiée **Evilbram - TWDU Assistant 1.7.2**, tag `1.7.2`, publiée le 9 décembre 2026 à 23 h 09 UTC, soit le 10 décembre à 0 h 09 à Paris.
- Dépôt `D:\Github\evil-twd-compendium`, branche `main`. Dernier commit de cette phase, `74b407e2bb909eee937ee21053ae0e9368c225fe`, README allégé et poussé sur GitHub. Le tag de release `1.7.2` reste sur `a85c38c56b414572587049deac13f9f9a2e4e71c`.
- Copie Foundry `F:\Foundry Data\Data\modules\evil-twd-compendium`. Le code, les styles, les templates, les assets, le manifeste, le README et la licence concordent avec le dépôt, en tenant compte des seules différences de fins de ligne.
- Cible du manifeste **Foundry V14**, vérifiée **14.371**, système **TWDU 5.0.0**. Cette cible déclarée sert de référence pour la prochaine intervention.
- Le README à la racine contient le guide rapide destiné au MJ et aux joueurs. La transmission technique est dans `.docs`.

[Release actuelle](https://github.com/ctotone/evil-twd-compendium/releases/tag/1.7.2)

## Clôture de la phase README — 10 décembre 2026

Phase clôturée par Evilbram après validation du guide allégé. Le README est passé d’environ 4 100 à 890 mots. Chaque bouton des consoles MJ et joueur est présenté en une ligne. La horde tient en deux courts paragraphes. La fenêtre de combat est expliquée par ses deux temps, préparation des actions puis résolution du round, avec les commandes utiles au MJ et aux joueurs.

Le README a été actualisé dans le dépôt et dans le module installé, puis poussé sur main au commit `74b407e2bb909eee937ee21053ae0e9368c225fe` (**Allège le guide MJ et joueur du README**). Le contenu distant a été comparé au fichier local après le push. La release 1.7.2 reste la base de distribution publiée. Le README de main intègre désormais cette révision documentaire.

Pour la prochaine reprise, utiliser ce guide court comme référence éditoriale. Les explications détaillées des règles restent accessibles dans les outils et le Livre de règles. Relever l’état Git avant de commencer la prochaine demande.

## Fonctionnalités présentes

- **Console MJ** et **Console joueur**, demandes de jets, jets libres D6/D66/D666 et accès aux tables. Les tables sont importées à la demande dans le monde, puis leur copie locale est réutilisée.
- **Exploration et fouilles**, générateurs de lieux, PNJ et menace, jets de blessures critiques et d’attaque de rôdeur, autres périls et niveau de menace.
- **Fenêtre de combat** avec déclaration et partage des actions, préparation et résolution du round, participants PJ/PNJ et utilisation du combat natif Foundry.
- **Carrousel de combat TWDU**, introduit en 1.7.2, activé par défaut et désactivable par le MJ. Portraits et noms courts, taille compacte et défilement horizontal. En résolution, regroupement par action, icône de groupe et contour doré du groupe actif.
- **Combat de horde**, assistant MJ et cartes de chat partagées. Le README en présente le déroulement en quelques lignes. Les commandes et rappels utiles restent dans le panneau.
- **Déploiement de rôdeurs** par glisser-déposer depuis la Console MJ. Bibliothèque actuelle de **90 visuels** dans `assets/token/rodeurs/`, actualisés en 1.7.2. Consultation dynamique du dossier et exclusion des 39 derniers visuels. Tokens hostiles sans acteur associé.
- **Rappels MJ** configurables, animation sur un 1 de stress, animations XP et fin de session et pause de jeu. La 1.7.1 a remplacé les visuels XP de fin de session.
- **17 compendiums**, dont **Macros MJ** et **Livre de règles**. Lecture des copies de packs faite pendant cette revue. Comptes actuels des documents principaux, **107 Actors**, **409 Items**, **81 RollTables**, **14 Macros**, **1 JournalEntry de 30 pages**. Les bases contiennent aussi 41 dossiers, 116 items embarqués et 1 014 résultats de table.
- **471 assets** dans le module, dont les 90 rôdeurs. Les ajouts non encore cités dans le code peuvent être utilisés par des dossiers dynamiques, des packs, des macros du monde ou du contenu utilisateur.

## Où intervenir

| Sujet | Source actuelle |
| --- | --- |
| API publique des outils | `scripts/macro-api.mjs` |
| Fonctions métier | `scripts/actions/` |
| Consoles | `actions/gm-console.mjs`, `player-console.mjs`, `tool-console.mjs` et `styles/player-console.css` |
| Jets et ouverture des tables | `actions/player-table-rolls.mjs`, `dice-roller.mjs`, `world-roll-table.mjs` |
| Fenêtre de combat et carrousel | `scripts/combat-window.mjs`, `templates/combat-window.hbs`, `styles/combat-window.css` |
| Horde et déploiement des rôdeurs | `actions/horde.mjs`, `actions/walker-deployment.mjs` |
| Rappels et animations | `scripts/broken-reminder.mjs`, `stress-animation.mjs`, `game-pause.mjs` et styles associés |
| Raccourcis, compatibilité anciennes macros | `scripts/macro-hotbar.mjs`, `macro-migration.mjs`, `legacy-macro-commands.mjs` |
| Contenu et images | `packs/`, `assets/` |

Les chemins abrégés `actions/…` du tableau sont relatifs à `scripts/`.

Les macros du pack sont des lanceurs de l’API du module. Pour changer le comportement d’un outil, commencer par sa fonction dans `scripts/actions/`. Préserver l’alias public `openDiceRoller`, qui ouvre la Console joueur, ainsi que l’API `openCombatWindow()` déclarée par la fenêtre de combat. Les APIs d’animation sont initialisées dans `stress-animation.mjs`.

## Invariants et données persistantes

- Conserver les identifiants des packs, documents et sous-documents, ainsi que les doublons intentionnels d’équipement, les probabilités et les classements validés. Les UUID internes doivent rester portables entre mondes.
- Les compendiums thématiques restent dans les quatre dossiers TWD existants, tri manuel et couleur `#4b0606`. Macros MJ et Livre de règles restent à la racine. Bannière commune `assets/banners/banner_compendium.webp`.
- Les copies de tables déjà importées dans le monde peuvent avoir été personnalisées. `world-roll-table.mjs` les retrouve par leur UUID de provenance et les réutilise.
- Préserver les migrations de macros officielles reconnues et les emplacements des raccourcis. Les fichiers `macro-migration.mjs` et `legacy-macro-commands.mjs` restent actifs pour les mondes plus anciens.
- Préserver les flags du combat `battleEnabled`, `battleResolution`, `battleAction`, `battleActionShared`, `battleInitialInitiative`, le réglage `combatCarousel` et la position `combatWindowPosition`.
- L’historique `walkerDeploymentHistory` est enregistré par monde. Le flag de token `walker` identifie les rôdeurs déployés. Les noms de réglages et de flags participent à la compatibilité des données.
- Pour toute évolution multijoueur, vérifier l’autorité du MJ actif, les droits du demandeur, la visibilité des résultats et les événements pouvant se répéter. Pour les animations, contrôler aussi le retour après rechargement et le push du jet de stress.
- Utiliser les classes du thème TWDU pour les nouvelles interfaces. Préserver les surcharges CSS possibles et le contraste des tables.
- `.docs` conserve le contexte interne du projet et reste exclu des ZIP installables.

## Packaging et publication

La distribution actuelle contient `module.json`, `README.md`, `LICENSE`, `assets/`, `packs/`, `scripts/`, `styles/` et `templates/`, sous une racine `evil-twd-compendium/`.

- Manifeste stable sur `https://raw.githubusercontent.com/ctotone/evil-twd-compendium/main/module.json`.
- Téléchargement courant sur `https://github.com/ctotone/evil-twd-compendium/releases/download/1.7.2/evil-twd-compendium-1.7.2.zip`.
- Convention de release **Evilbram - TWDU Assistant X.Y.Z**, tag **X.Y.Z**. Joindre le ZIP et `module.json` à la release.
- Pour une nouvelle version, aligner manifeste local, manifeste dans le ZIP, lien download et lien d’installation du README. Comparer les inventaires dans les deux sens pour repérer les assets ajoutés seulement au DEV. Un oubli précédent concernait `audio-horde.webp`, `audio-rodeur.webp` et `icone-son.png`.
- Travailler sur des copies des LevelDB pour leur lecture et leur préparation. Les fichiers `CURRENT`, `MANIFEST-…`, les `.ldb` et les journaux numériques peuvent être nécessaires à la base. Garder leur cohérence. Les traces `LOCK`, `LOG`, `LOG.old`, les dossiers de staging, `.git` et `.docs` sont exclus du ZIP.
- Après préparation, rouvrir les packs depuis le ZIP réel, contrôler IDs, comptes, références internes et assets, puis vérifier les téléchargements après publication.
- La demande de publication 1.6.0 autorisait le push et la release de cette version. Pour une future intervention, suivre la demande active et son périmètre.

## État des vérifications et première reprise

Au 10 décembre, la release 1.7.2, ses pièces jointes, le tag et le commit ont été vérifiés via GitHub. Les fichiers du dépôt et du module installé ont été comparés. Les 17 packs du dépôt ont été ouverts sur copies pour relever les comptes ci-dessus. Cette revue documentaire n’a pas lancé de session Foundry ni retesté le multijoueur.

Les validations en jeu de la phase 1.6.0 sont rapportées dans l’historique. La publication 1.7.2 est confirmée par Evilbram et par GitHub. Pour la prochaine fonctionnalité, partir du code actuel, lire la section du README correspondante, puis définir les contrôles ciblés selon le changement demandé. Vérifier d’abord la version et l’état Git pour tenir compte d’éventuels travaux intervenus depuis cette transmission.

Le Foundry Validation Toolkit local **0.1.0** a servi aux contrôles de la release 1.6.0. Son analyse statique signale le chemin `horde_icone` sans extension, alors que le code essaie les extensions et trouve `horde_icone.webp`. La casse historique `Merder.png` est utilisée par le code. Ces deux éléments doivent être interprétés en lisant les références réelles. Impact de cette revue documentaire sur le toolkit, **aucun**.

## Revue des fichiers de travail du 10 décembre

| Élément examiné | Décision et motif |
| --- | --- |
| Anciens ZIP 1.1.1 à 1.6.0, dossiers de staging, caches et fichiers temporaires | Absents des deux racines du projet lors de la revue. Les précédents nettoyages ont déjà été faits. |
| `.docs/macro/` | Conserver comme archives de conception et de provenance. Les outils exécutés aujourd’hui sont dans le module et les lanceurs sont dans le pack. |
| `TWD_Macro_Journal_Regles_Originales_Essai.js` | Prototype ancien de génération de journal, identifié par son titre « essai ». Il n’est référencé par aucun script du module. Conservé avec les autres sources historiques du livre pour garder la trace de sa préparation. |
| Autres générateurs de journaux | Conserver comme sources éditoriales historiques. Les packs présents restent la base du contenu installé. Une relance pourrait agir sur les journaux d’un monde. |
| `.docs/REX-MISSION-ANIMATION-STRESS-TWDU.md` | Conserver et marquer comme mission historique, l’animation étant intégrée au module depuis. |
| `legacy-macro-commands.mjs`, migrations et alias | Conserver. Importés par le code actuel pour la compatibilité des anciennes macros. |
| Bibliothèque de rôdeurs et animations de session | Conserver. Utilisées par le déploiement dynamique et les outils de la version actuelle. |

Aucun fichier temporaire supprimable avec certitude n’a été trouvé. Les anciennes sources ont été conservées pour leur valeur de provenance. L’actualisation porte sur la documentation de continuité.

## Archives historiques

Les sections ci-dessous décrivent leurs versions et leurs dates respectives. Pour reprendre le développement, utiliser l’état 1.7.2 en tête de ce document.

## Publication 1.6.0 — 8 décembre 2026

Paquet préparé pour la release **Evilbram - TWDU Assistant 1.6.0**, tag **1.6.0**. Le manifeste stable reste sur main et son téléchargement pointe vers le ZIP de la release. Le README utilise cette même version.

Le ZIP a été rouvert et comparé aux sources de la phase clôturée. Les 17 compendiums, les 14 macros, les 30 pages du Livre de règles, les 361 références internes distinctes et les 380 assets ont été contrôlés. Les scripts et leur graphe d’imports ont passé le contrôle de syntaxe du Foundry Validation Toolkit 0.1.0. Son signalement du chemin horde_icone sans extension correspond à une résolution dynamique, dont le WebP a été vérifié. Le nom historique Merder.png génère un avertissement de casse. Les données de jeu des packs concordent entre DEV et dépôt. Une macro comporte seulement une différence de métadonnées de provenance, et la version du dépôt a été retenue.

Les essais en jeu sont ceux rapportés par Evilbram à la clôture ci-dessous. L’installation de l’archive publiée reste à vérifier dans Foundry. Impact toolkit — candidate d’évolution pour les chemins d’assets dont l’extension est ajoutée dynamiquement.

## Clôture de la phase de développement — 8 décembre 2026

Phase clôturée par Evilbram. Base locale **1.5.0**, Foundry **14.371** et TWDU **5.0.0**. Cette phase est installée dans le DEV sur F: et présente dans les modifications locales de `main` sur D:. La version de distribution et le paquet de release seront traités lors d’une demande de publication.

- Les 14 macros du pack **Macros MJ** appellent l’API du module. La Console MJ, les contrôles de menace et les rappels appellent directement les fonctions communes. Les commandes historiques reconnues peuvent être converties en conservant la macro du monde et sa case de raccourci.
- La **Console joueur** remplace le raccourci D6 / 66 / 666 avec le même identifiant et la même icône. Elle propose trois jets libres et quatre jets de table. Le chat affiche le résultat numérique, avec un bouton réservé au MJ sous le résultat. La blessure critique conserve le point de règle existant.
- Les boutons joueur et MJ ouvrent la copie de la table déjà importée dans le monde, ou l’importent à la demande. Les modifications d’une copie locale sont conservées.
- **Merder en combat**, **Fouilles (D666)** et **Attaque de rôdeur (D66)** totalisent 258 titres de résultats débarrassés de leur préfixe numérique. Les plages, descriptions, liens et identifiants sont conservés. Une table importée avant ce changement conserve ses titres d’origine.

Validations en jeu rapportées par Evilbram pour la Console MJ, la menace, les jets joueur, le rappel Brisé, les textes des tables et le parcours final d’ouverture des tables. La conversion automatique des anciens raccourcis a été simulée, et un ancien raccourci de test a été remplacé manuellement avec succès. Les 39 fichiers de code, de style, de template, de manifeste, de README et d’icônes comparés à la clôture concordent entre le dépôt et le DEV. La syntaxe JavaScript et les enregistrements des packs modifiés ont été contrôlés. Impact sur le Foundry Validation Toolkit : aucun.

## Historique — état au 3 décembre 2026

État au 3 décembre 2026. Le dépôt `D:\Github\evil-twd-compendium` contient le module `evil-twd-compendium` en version `1.0.0`. Le titre dans Foundry est **Evilbram - Ressources The Walking Dead**. Cible actuelle : Foundry V14 avec TWDU 5.0.0.

## Module et installation

- `module.json`, `assets/`, `packs/` et `styles/` constituent le module. Les 15 packs et les ressources viennent du ZIP `1.0.0` qui était déjà dans le dépôt. La copie utilisée par Foundry comporte des fichiers de travail LevelDB et reste distincte.
- Le manifeste à installer depuis Foundry pointe vers `main/module.json` sur GitHub. Son champ `download` pointe vers le ZIP `evil-twd-compendium-1.0.0.zip`, également sur `main`. Le manifeste et le ZIP doivent monter ensemble dans le même push pour que l’installation directe soit disponible.
- Le ZIP distribuable contient les fichiers du module, le README et la licence. `.docs/` sert à la reprise et au stockage des macros à copier dans Foundry en type **Script**.
- Pour une nouvelle version, conserver l’URL stable de `manifest`, actualiser la version et le nom du ZIP dans `download`, puis reconstruire l’archive à partir du manifeste, des dossiers du module, du README et de la licence.
- Contrôles locaux faits : les 15 dossiers de packs et leurs pointeurs LevelDB sont présents, les fichiers de l’archive correspondent à ceux du dépôt et les deux scripts de macro passent le contrôle de syntaxe. Les URL GitHub renvoyaient encore HTTP 404 avant le push.

## Macros

- [Exploration et fouilles](macro/TWD_Macro_Exploration_et_fouilles.js) — panneau MJ privé. Il enchaîne le tirage d’un lieu D66, l’accès à sa table de contenu liée et la fouille D666. Les tables viennent des compendiums du module actif.
- [Horde](macro/TWD_Macro_Horde.js) — pense-bête MJ. La menace TWDU et la taille de la horde se règlent avec `−` et `+` en haut du panneau. La jauge de menace reste synchronisée avec TWDU. Le panneau réagit immédiatement et transmet la valeur à TWDU 1,5 seconde après le dernier clic. Les actions possibles s’affichent selon la menace. Les succès sont saisis depuis le chat et la macro affiche le seuil, les conséquences possibles et les reports à garder en tête. Les joueurs lancent leurs jets normalement et le MJ applique les conséquences.
- Le retour en jeu a confirmé que le contraste du panneau était lisible. Les ajouts suivants comprennent le fond à taille fixe, les coches rouges et le réglage de la taille avec `−` et `+`. Le fonctionnement du compteur et de la temporisation a été contrôlé en JavaScript avec des données simulées.

## Première reprise

Après le push, faire une installation propre avec l’URL du manifeste depuis Foundry, activer le module dans un monde TWDU, puis ouvrir les compendiums **Tables de tirage** et **Table de fouille**. Reprendre ensuite la macro Horde en jeu. Avec une taille de 3 et une menace de 3, saisir 3 succès et cocher **Un dé de stress a fait 1**. Le panneau doit indiquer 3 sur 6, deux conséquences et un succès reportable. Enchaîner plusieurs clics sur la menace et vérifier qu’un seul message apparaît après 1,5 seconde.
