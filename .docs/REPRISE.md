# Reprise du module TWD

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
