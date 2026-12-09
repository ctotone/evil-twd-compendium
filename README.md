# Evilbram - Ressources The Walking Dead

**Assistant de jeu et bibliothèque de ressources en français pour The Walking Dead Universe sur Foundry VTT.**

Le module rassemble les outils nécessaires pour préparer une partie, improviser une rencontre et gérer les situations de jeu sans multiplier les recherches dans les règles ou les compendiums. Il complète le système TWDU sans remplacer les fiches de personnage ni les mécaniques natives de jets.

**Documentation de référence : version 1.7.1** · Foundry VTT v14 · Système TWDU 5.0.0.

## Sommaire

- [Présentation et accès aux outils](#présentation-et-accès-aux-outils)
- [Console MJ](#console-mj)
- [Console joueur](#console-joueur)
- [Fenêtre de combat](#fenêtre-de-combat)
- [Intégration de Carousel Combat Tracker](#intégration-de-carousel-combat-tracker)
- [Combat de horde](#combat-de-horde)
- [Déploiement des rôdeurs](#déploiement-des-rôdeurs)
- [Rappels de règles et animations](#rappels-de-règles-et-animations)
- [Compendiums et ressources](#compendiums-et-ressources)
- [Paramètres et fonctionnement](#paramètres-et-fonctionnement)

## Présentation et accès aux outils

Le module propose deux consoles distinctes et des outils intégrés à l'interface de Foundry. Les fonctionnalités sont réparties selon le rôle de l'utilisateur : le MJ dispose des outils de gestion et de génération, tandis que les joueurs disposent de leurs propres raccourcis de jets et de participation au combat.

| Outil | MJ | Joueurs |
| --- | :---: | :---: |
| Console MJ | Oui | Non |
| Console joueur | — | Oui |
| Fenêtre de combat | Gestion | Participation |
| Combat de horde | Gestion | Informations dans le chat |
| Déploiement des rôdeurs | Oui | Non |
| Rappels automatiques de règles | Oui | Non |
| Animations de jeu | Déclenchement | Affichage |

Les consoles sont accessibles depuis la barre de macros. Lorsqu'un MJ actif se connecte, le module propose automatiquement le raccourci adapté à chaque compte dans une case libre de la première page de sa barre, si aucun raccourci correspondant n'est déjà présent. Il ne remplace pas les raccourcis existants.

Les outils restent également accessibles par les macros du compendium **Macros MJ**, notamment si la barre est pleine ou si un raccourci a été retiré.

## Console MJ

La console MJ centralise les outils en trois catégories. Un clic sur une vignette ouvre l'outil correspondant ; la vignette de déploiement des rôdeurs constitue une exception et se glisse sur la scène.

### Gestion partie

| Outil | Utilisation |
| --- | --- |
| **Gestion de la menace** | Affiche le niveau de menace de 0 à 6, son contexte narratif et les boutons permettant de le modifier. La valeur est synchronisée avec la jauge native du système TWDU. Les commandes de menace de la barre d'outils de scène ouvrent ou pilotent également ce panneau. |
| **Gestion de Horde** | Assistant de combat contre une horde : calcul du seuil, actions possibles, suivi des réussites, conséquences et communication du prochain round aux joueurs. Voir le [guide détaillé](#combat-de-horde). |
| **Autres périls** | Consulte les rappels de règles et résout les situations liées aux explosions, feux, poisons, maladies, chutes, pièges, faim et épuisement. Selon le péril, des valeurs et exemples sont proposés, ainsi que des jets ou calculs dans la fenêtre ou dans le chat. |
| **XP et fin de session** | Guide le bilan de fin de séance avec les questions d'expérience, le monologue ou flashback et le rappel Surmonter sa peur. Les boutons diffusent les animations associées ; l'attribution des PX reste à la charge de la table. |

### Demande de jet

Ces outils publient des cartes dans le chat permettant aux joueurs de lancer les dés demandés. Pour les tables, le résultat numérique est communiqué dans le chat et le MJ dispose d'un accès à la table correspondante.

| Outil | Jet |
| --- | --- |
| **Blessure critique** | D66 |
| **Fouille** | D666 |
| **Merder en combat** | D6 |
| **Attaque de rôdeur** | D66 |
| **Demander un jet** | Jet libre du MJ, demande de jet libre de compétence, D6 bruts, D66 ou D666 |

Dans **Demander un jet**, le MJ choisit notamment le nombre de dés pour les jets libres. Le jet de compétence libre utilise les dés de compétence du système, tandis que les D6 bruts permettent de lire les résultats numériques.

Les cartes ne remplacent pas les jets de compétence habituels réalisés depuis la fiche du personnage lorsqu'il est nécessaire de prendre en compte ses attributs, ses compétences, son équipement ou son stress.

### Générateur

#### Exploration et fouilles

Tire un lieu à explorer, son contenu et une trouvaille. Les différents éléments peuvent être relancés séparément, afin de conserver les résultats qui conviennent à la situation.

Le bouton de partage privé permet au MJ de conserver le résultat dans son chat sans le révéler aux joueurs.

#### Génération PNJ

Génère une rencontre improvisée avec un personnage, sa réaction, ses problèmes (dont un problème secret), un détail et son équipement. Chaque élément peut être relancé indépendamment.

Le personnage sélectionné peut être importé dans le monde et sa fiche ouverte. Lorsque l'équipement tiré est identifié dans les ressources, l'outil propose également de l'ajouter à la fiche.

#### Génération menace

Permet de tirer le niveau de menace d'un lieu et le délai d'arrivée des rôdeurs. Les deux tirages sont indépendants.

#### Déployer rôdeur

Glisse cette vignette directement sur la scène pour poser un rôdeur aléatoire. La console reste ouverte pour permettre de répéter rapidement l'opération.

Voir les [détails du déploiement](#déploiement-des-rôdeurs).

## Console joueur

La console joueur permet de lancer rapidement des dés sans devoir ouvrir la fiche d'un personnage ni connaître les formules de jet de Foundry.

### Lancer des dés

- **D6** : choisir le nombre de dés à lancer.
- **D66** : lancer deux D6 lus comme les dizaines et les unités.
- **D666** : lancer trois D6 lus comme les centaines, dizaines et unités.

Les jets sont publics.

### Lancer sur une table

| Table | Jet |
| --- | --- |
| Blessure critique | D66 |
| Fouille | D666 |
| Merder en combat | D6 |
| Attaque de rôdeur | D66 |

Le joueur effectue le jet et son résultat apparaît dans le chat. Le bouton **Ouvrir la table** est ajouté au message uniquement pour le MJ, qui peut consulter le résultat correspondant et en appliquer les effets.

La console joueur n'accorde pas de nouvelles permissions sur les compendiums ni sur les personnages.

## Fenêtre de combat

La fenêtre de combat est un assistant de résolution des combats entre personnages. Elle organise les participants, recueille leurs intentions et utilise le suivi de combat natif de Foundry pour gérer l'ordre des actions.

Elle ne résout pas automatiquement les attaques, déplacements ou jets : ceux-ci restent effectués sur la scène et depuis les fiches de personnage, selon les règles et les décisions de la table.

### 1. Ouvrir et peupler une rencontre

La fenêtre est accessible depuis les outils de tokens de la barre latérale de scène ou le bouton d'ouverture présent dans le suivi de combat de Foundry.

**Côté MJ :**

1. Ouvrir la fenêtre de combat.
2. Glisser un acteur du monde ou un token de la scène dans la fenêtre. Une rencontre peut être créée automatiquement au premier ajout, ou via **Créer une rencontre**.
3. Si un acteur correspond à plusieurs tokens de la scène, choisir le token souhaité dans la fenêtre de sélection.
4. Ajouter les autres participants.
5. Utiliser le bouton **Joueurs** pour ouvrir la fenêtre chez les joueurs connectés.

Si une rencontre native existe déjà, le MJ peut activer le **mode Bataille** depuis le suivi de combat.

**Côté joueur :**

- Ouvrir la fenêtre de combat ou attendre son ouverture par le MJ.
- Cliquer sur **Rejoindre** dans le bloc des personnages joueurs. Si un seul PJ est disponible parmi les personnages dont le joueur est propriétaire, il est ajouté directement ; s'il en possède plusieurs, choisir le personnage puis valider.
- Le bouton disparaît dès qu'un PJ appartenant au joueur figure dans la rencontre, y compris s'il a été ajouté par le MJ. Il réapparaît si aucun de ses PJ ne participe plus.
- Un MJ actif doit être connecté pour traiter la demande d'ajout.

Le module privilégie un token visible du personnage sur la scène de la rencontre ; si aucun token correspondant n'est disponible, le personnage peut rejoindre sans token associé.

### 2. Identifier les participants

Les noms sont affichés sous une forme courte : seul le premier groupement avant un espace est conservé. Le survol du portrait donne accès au nom complet, sans modifier la fiche.

| Couleur du nom | Catégorie |
| --- | --- |
| Bleu | Personnage joueur |
| Vert | PNJ amical |
| Rouge | PNJ hostile ou neutre |

La distinction repose sur les permissions de l'acteur et la disposition du token (ou du prototype en l'absence de token). Un PNJ amical reste vert même si le MJ conserve le contrôle de ses actions.

En préparation, les groupes de la fenêtre distinguent les personnages joueurs, les alliés dont le MJ a partagé le choix d'action et les autres adversaires/PNJ. La couleur verte signale une disposition amicale, même lorsque le PNJ figure encore parmi les participants gérés par le MJ.

### 3. Préparer le round : déclaration des actions

Chaque participant en jeu choisit son intention. Les icônes reprennent les six catégories d'action, dans leur ordre de résolution :

| Ordre | Action | Principe |
| ---: | --- | --- |
| 1 | Se mettre à couvert | Chercher un abri contre les attaques à distance. |
| 2 | Combat à distance | Attaquer un adversaire à distance. |
| 3 | Combat rapproché | Attaquer un adversaire à portée courte. |
| 4 | Déplacement | Se rapprocher d'un adversaire ou s'en éloigner. |
| 5 | Premiers soins | Porter secours à un personnage à portée courte. |
| 6 | Autres actions | Entreprendre une autre action, par exemple barricader une porte. |

Cliquer sur une icône pour choisir une action. Un second clic en préparation permet de retirer le choix. Le survol affiche une aide sur l'action.

Les joueurs choisissent pour leurs personnages et, si le MJ leur a donné la main, pour les PNJ amicaux concernés. Le MJ peut choisir pour l'ensemble des participants.

Le bloc **Ordre des actions** affiche un aperçu des intentions déjà sélectionnées. Lorsque tous les combattants en jeu disposent d'une action, le MJ peut cliquer sur **Lancer le round**.

### 4. Résoudre le round

Les participants sont regroupés par catégorie d'action. À l'intérieur de chaque catégorie, l'ordre est :

1. PJ ;
2. PNJ hostiles ou neutres ;
3. PNJ amicaux.

Cet ordre est utilisé par le suivi de combat natif, pas seulement par la fenêtre.

Le MJ peut naviguer entre les phases avec les flèches, ou cliquer sur le titre d'une catégorie pour rejoindre son premier combattant. Cette navigation complète les commandes natives de tour de Foundry.

Un participant dont la phase n'est pas passée peut changer pour une action de la phase en cours ou d'une phase ultérieure. Les phases déjà dépassées ne sont pas réouvertes en revenant visuellement en arrière. Le module recalcule alors le classement et conserve la cohérence entre la rencontre et son curseur de tour.

À chaque action, effectuer les déplacements, jets et autres opérations nécessaires avec les outils habituels du système.

### 5. Commandes MJ sur les participants

| Commande | Effet |
| --- | --- |
| Œil barré | Masquer ou révéler un combattant dans le suivi destiné aux joueurs. |
| Crâne | Marquer hors combat ou remettre en jeu ; le statut du personnage est synchronisé lorsque possible. |
| Cible | Pointer le token sur la scène s'il est visible. |
| Croix | Retirer le combattant de la rencontre. |
| Poignée de main | Partager le choix d'action d'un PNJ amical avec les joueurs ou reprendre la main. |

### 6. Round suivant et fin du combat

Après résolution des actions, cliquer sur **Round suivant** pour revenir en préparation. Les derniers choix d'action restent présélectionnés et peuvent être conservés ou modifiés.

Le drapeau permet de terminer la rencontre après confirmation. Les fenêtres associées sont fermées et les participants retirés du suivi de combat.

## Intégration de Carousel Combat Tracker

L'intégration avec **Carousel Combat Tracker** est facultative et ne nécessite aucune modification de ce module tiers. Elle est active lorsque celui-ci est installé et activé ; le fonctionnement décrit a été développé avec Carousel Combat Tracker 5.1.0.

Les portraits portent une bordure de deux pixels : bleue pour les PJ, verte pour les PNJ amicaux et rouge pour les autres PNJ.

| Préparation | Résolution |
| --- | --- |
| Classement visuel : PJ, PNJ amicaux, autres PNJ. | Ordre des actions, puis PJ, PNJ hostiles/neutres et PNJ amicaux au sein de chaque phase. |
| Portraits de même taille, sans clignotement du combattant actif. | Animation native du combattant actif rétablie. |
| Icônes des actions déjà choisies en bas à droite. | Icônes des actions en bas à droite, mises à jour lors d'un changement. |
| Séparateur de round masqué. | Portraits appartenant au round suivant masqués dans le défilement circulaire. |

L'affichage numérique de l'initiative et son icône de dé sont masqués dans les deux phases du mode Bataille : les valeurs restent utilisées techniquement en arrière-plan.

Le carrousel est reclassé lorsqu'un personnage change d'action pendant la résolution. Les fonctionnalités natives du module tiers, dont les interactions avec les portraits, sont conservées.

## Combat de horde

Le combat de horde dispose de son propre assistant MJ, indépendant de la fenêtre de combat entre personnages. Ouvrir **Gestion de Horde** depuis la console MJ.

Les joueurs n'ont pas besoin d'une seconde fenêtre : les informations utiles leur sont transmises sous forme de cartes de chat publiques.

### 1. Définir la menace et la taille de la horde

Le panneau **Menace et Horde** contient quatre éléments :

- **Seuil à atteindre** : nombre de réussites nécessaires pour remporter le round.
- **Attaques de la horde résolues** : nombre d'attaques déjà comptabilisées, chacune réduisant le seuil de 1.
- **Niveau de menace** : valeur synchronisée avec le système TWDU, modifiable avec les boutons + et −.
- **Taille de la horde** : choisir un niveau de 1 à 6, selon le nombre de rôdeurs.

| Taille | Nombre de rôdeurs |
| ---: | --- |
| 1 | 5–10 |
| 2 | 11–20 |
| 3 | 21–50 |
| 4 | 51–100 |
| 5 | 100+ |
| 6 | 1 000+ |

Le seuil est calculé automatiquement :

**Seuil = menace + taille − attaques de la horde résolues**, avec un minimum de 0.

Par exemple : menace 4 et taille 3, sans attaque résolue, donnent un seuil de 7.

Le panneau indique également le contexte narratif, les effets mécaniques et les actions possibles en fonction de la menace. Le combat de horde commence normalement à menace 3 ; une attaque préventive est possible à menace 2. Tant qu'aucune taille n'est choisie, le seuil n'est pas disponible.

### 2. Partager les informations avec les joueurs

Cliquer sur le bloc **Seuil à atteindre** ou sur le bloc **Actions possibles**. Les deux déclenchent la même carte publique :

> **Combat de horde**
>
> 7 réussites seront nécessaires pour remporter le round.
>
> **Niveau de menace 4**
>
> **Actions possibles :**
>
> - **Fuir ou se cacher** · Mobilité
> - **Combattre** · Combat à distance
> - **Se frayer un passage** · Force

Cet exemple est indicatif : le contenu s'adapte au seuil et à la menace au moment du partage. Les cartes précédemment publiées restent dans l'historique du chat.

Les actions disponibles évoluent selon la menace :

| Menace | Actions affichées dans l'assistant |
| ---: | --- |
| 1–2 | Fuir ou se cacher : Mobilité / Discrétion (hors round, selon la situation). |
| 3 | Fuir ou se cacher : Mobilité / Discrétion ; Combattre : Combat à distance ; Se frayer un passage : Force ; Tenir le coup : Endurance. |
| 4 | Fuir ou se cacher : Mobilité ; Combattre : Combat à distance ; Se frayer un passage : Force. |
| 5 | Combattre : Combat rapproché / Combat à distance ; Se frayer un passage : Force. |
| 6 | Combattre : Combat rapproché ; Se frayer un passage : Force. |

Pour une attaque préventive à menace 2, les modalités particulières sont rappelées dans le panneau MJ.

### 3. Résoudre les jets du round

Les personnages effectuent leurs jets normalement depuis leurs fiches. Le MJ reporte manuellement les réussites lues dans le chat dans le champ **Succès lus dans le chat**, en utilisant le champ numérique ou les boutons + et −.

Cocher si nécessaire :

- **Une action a merdé** : au moins un résultat de 1 sur un dé de stress ;
- **+1 succès acquis au round précédent** : ajoute la réussite de report.

Le total est comparé au seuil. La fenêtre affiche le résultat potentiel du round et les conséquences adaptées. Elle ne lit pas automatiquement les dés lancés et n'applique pas automatiquement les blessures aux personnages.

Le bloc **Rappel de règles** reste accessible pour les situations particulières, notamment les petits groupes, l'aide et le Commandement.

- Faire trois jets de compétence par round.
- À deux, l'un des personnages fait deux jets, avec −2 dés au deuxième.
- Seul, le personnage fait les trois jets, avec −2 dés au deuxième et −4 dés au troisième.

### 4. Appliquer les conséquences

**Round gagné :**

- Pour une horde de taille 1 à 3, le groupe se dégage. Le MJ fixe la menace restante à 0, 1 ou 2.
- Pour une horde de taille 4 à 6, réduire la taille de 1 ; le combat continue.
- Si une action a merdé, le panneau rappelle l'attaque isolée à résoudre pour les PJ concernés.

**Round perdu :**

- Le MJ choisit une conséquence (deux si une action a merdé), parmi la hausse de menace, l'augmentation de la taille ou l'attaque de la horde, dans les limites disponibles.
- Lorsque le total atteint au moins la moitié du seuil sans gagner le round, le panneau indique la réussite bonus à reporter au prochain round.
- Les conséquences sont suivies dans la fenêtre afin d'éviter de les appliquer plusieurs fois au même round.

**Attaque de la horde :**

Le bouton dédié ouvre le choix du type d'attaque : attaque isolée, encerclement ou attaque groupée, selon la situation et les instructions affichées.

Lorsque nécessaire, publier le jet D66 d'attaque de rôdeur dans le chat ; le MJ dispose d'un bouton pour ouvrir la table. Cliquer sur **Attaque résolue** seulement une fois ses effets traités : l'attaque est alors comptabilisée et le seuil réduit de 1.

Si les attaques ramènent le seuil à zéro, la horde se disperse.

### 5. Passer au round suivant

Après avoir traité les conséquences, cliquer sur **Réinitialiser les jets et passer au round suivant**.

L'assistant :

- efface les réussites saisies et l'indicateur de complication ;
- conserve le niveau de menace, la taille et les attaques déjà résolues ;
- reporte automatiquement la réussite bonus lorsqu'elle a été acquise ;
- recalcule le seuil ;
- publie automatiquement la nouvelle carte de chat avec le seuil et les actions possibles.

Si le seuil est nul ou invalide, aucune carte de préparation n'est publiée.

## Déploiement des rôdeurs

Depuis **Console MJ → Générateur**, maintenir la vignette **Déployer rôdeur**, puis la glisser à l'endroit souhaité sur la scène.

Chaque dépôt crée un token :

- de taille 1 × 1 ;
- de disposition hostile ;
- sans acteur ni fiche de personnage associés ;
- nommé Rôdeur, sans nom affiché ;
- aligné sur la grille (maintenir Maj pour un placement libre).

La console reste ouverte pour déployer plusieurs rôdeurs successivement. Ces tokens représentent la présence physique des rôdeurs ; ils ne sont pas automatiquement ajoutés à un combat et n'ont pas de statistiques individuelles.

### Bibliothèque évolutive

La version 1.7.0 dispose de **90 visuels** de rôdeurs. Le dossier utilisé est :

`assets/token/rodeurs/`

Le module consulte le dossier dynamiquement lors des dépôts. Les images ajoutées au dossier sont donc intégrées aux tirages sans modifier le code.

Le tirage aléatoire exclut les 39 derniers visuels déposés, ce qui empêche la réutilisation du même visuel à moins de 40 positions d'écart. L'historique est enregistré dans les paramètres du monde ; il reste disponible après un rechargement. Si la bibliothèque contient moins de visuels que nécessaire, l'exclusion est réduite au minimum permettant de continuer le déploiement.

## Rappels de règles et animations

### Rappels automatiques pour le MJ

Le module peut publier des cartes de rappel réservées aux MJ lors des événements suivants :

- un PJ passe à l'état Brisé ;
- une blessure critique est tirée ou ajoutée à un PJ ;
- la menace passe à 3 ou plus ;
- un PJ atteint ou dépasse 5 points de stress.

Ces rappels donnent accès aux informations utiles et aux outils associés selon l'événement. Pour les blessures critiques, les rappels tiennent notamment compte du caractère mortel, des délais, de la stabilisation et de la guérison ; les jets de durée sont proposés lorsque les unités de temps correspondantes sont renseignées.

Les rappels ne remplacent pas l'arbitrage du MJ.

### Animation « Tu as merdé »

Lorsqu'un joueur obtient au moins un 1 sur un dé de stress, le module peut proposer ou lancer une animation visuelle et sonore.

Trois modes sont configurables dans les paramètres du module :

- **Carte de chat** : déclenchement par le MJ depuis une carte ;
- **Lancement automatique** ;
- **Désactivé**.

Le volume audio peut être réglé indépendamment.

### Animations de fin de session

Depuis **XP et fin de session**, le MJ peut diffuser les animations associées aux questions du bilan de séance, au monologue ou flashback et à Surmonter sa peur lorsqu'elle est disponible. Le rappel de règle Surmonter sa peur peut également être publié.

Une nouvelle animation de fin de session remplace celle déjà affichée après un bref fondu de sortie ; les animations précédentes encore en attente sont annulées.

### Pause de jeu

L'écran de pause natif utilise un visuel de menace personnalisé avec une animation pulsante.

## Compendiums et ressources

Les ressources sont regroupées dans quatre dossiers thématiques. Les macros et le journal de règles restent accessibles à la racine des compendiums.

| Dossier | Compendiums |
| --- | --- |
| **TWD - 1. Personnages** | Modèles de personnages, talents, problèmes, survivants et PNJ, animaux. |
| **TWD - 2. Équipement et combat** | Armes et protections, équipement, véhicules, blessures critiques. |
| **TWD - 3. Monde et survie** | Refuges, projets, factions, défis. |
| **TWD - 4. Tables aléatoires** | Tables de tirage et table de fouille. |
| **À la racine** | Macros MJ, Livre de règles. |

Les ressources peuvent être consultées directement dans les compendiums ou importées dans le monde pour les modifier. Le journal de règles comprend 30 pages avec des renvois internes ; les visuels et liens associés sont fournis avec le module.

Les tables sont adaptées aux différents outils : blessures critiques, fouilles, complications, attaques de rôdeurs, exploration et rencontres notamment. Des ajustements de contraste facilitent la lecture des tables.

## Paramètres et fonctionnement

### Paramètres du module

Depuis les paramètres de Foundry, le MJ peut configurer individuellement les quatre catégories de rappels automatiques et le mode et le volume de l'animation de stress.

La position de certaines fenêtres est mémorisée pour retrouver une disposition de travail familière.

### Macros et maintenance

Depuis la version 1.6.0, la logique des outils est intégrée aux scripts et aux API du module. Les macros servent de raccourcis vers ces outils ; le module doit donc rester actif.

Au premier lancement avec un MJ actif, les anciennes copies de macros officielles reconnues sont migrées vers les raccourcis actuels sans déplacer les macros déjà présentes en barre. Les macros personnalisées ne sont pas remplacées arbitrairement.

Les évolutions de la logique interne ne nécessitent plus de reconstruire les compendiums de macros à chaque ajustement.

### Compatibilité

Le module est conçu pour **Foundry VTT v14** avec **The Walking Dead Universe 5.0.0**. Il n'est pas un système de jeu autonome.

Carousel Combat Tracker est une intégration optionnelle. Le module conserve son propre assistant de combat même si Carousel n'est pas actif. Les personnalisations de Carousel reposent sur la version testée et peuvent nécessiter une adaptation à une future évolution du module tiers.

Les ressources importées peuvent conserver des liens ou des visuels hébergés dans le module : il est recommandé de le garder installé et actif pour les utiliser.

---

**Evilbram — Ressources The Walking Dead**  
Module de ressources et d'assistance à la maîtrise pour un monde TWDU.
