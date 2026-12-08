# Reprise du module TWD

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
