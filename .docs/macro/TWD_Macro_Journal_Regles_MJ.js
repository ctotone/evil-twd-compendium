// Macro Foundry VTT de type Script. À exécuter en tant que MJ.
const title = "TWD — Règles du MJ";
const journalMarker = "evil-twd-compendium:regles-mj";
const flag = "evilTwdReference";
const pages = [
    ["personnages", "Les personnages joueurs", "Stress et Attaches", "26, 70", `
        <p>Un PJ commence à 0 Stress. Ajoutez un dé de stress par point de Stress à ses tests de compétence. Un événement inflige au plus 1 point de Stress. Forcer un test ajoute 1 point.</p>
        <p>Un PJ peut avoir une Attache PJ et une Attache PNJ. Une Attache peut être perdue en jeu. Lorsqu’une nouvelle relation de confiance est clairement établie, le PJ peut déclarer une nouvelle Attache du type correspondant.</p>
        <p>Pour les conditions de récupération, voir {{soins}}. Pour les dés de stress et leurs conséquences, voir {{tests}}.</p>`],
    ["inventaire", "Les personnages joueurs", "Équipement porté", "28, 73–75", `
        <p>Notez ce qui est transporté et ce qui est rangé ailleurs. Capacité portée : Vigueur + 2 cases. La plupart des objets prennent une case, un couteau ou une ration une demi-case. Les petits objets peuvent prendre zéro case mais figurent sur la fiche. Un sac ordinaire ne donne pas de cases supplémentaires. Pour les bonus, l’usure et les armes, voir {{equipement}}.</p>`],
    ["experience", "Les personnages joueurs", "Expérience et relations", "28–29", `
        <ul><li>En fin de séance, chaque réponse positive aux questions d’expérience rapporte 1 PX.</li>
        <li>Après la première séance, le monologue d’ouverture peut rapporter des PX à son auteur. Lancez 2D6 et gardez le plus bas.</li>
        <li>Hors séance, dépensez 10 PX pour un talent ou un point de compétence, jusqu’à 5 dans une compétence.</li>
        <li>Suivez les changements de relations issus de la partie. Lorsqu’une relation devient une Attache, appliquez les limites de la page {{personnages}}.</li></ul>`],
    ["tests", "Compétences et talents", "Utiliser les compétences", "48–53", `
        <ol><li>Fixez l’objectif et la compétence. Lancez les dés de base (attribut + compétence + modificateurs) et les dés de stress (1 par point de Stress). Chaque 6 vaut une réussite.</li>
        <li>Un test ordinaire demande une réussite. Fixez à l’avance un seuil supérieur pour une difficulté extrême. En opposition, comparez les réussites des deux camps. Une égalité produit un compromis ou des effets mutuels selon l’action.</li>
        <li>Appliquez le résultat et les réussites excédentaires. En opposition, le premier succès d’avance sert à gagner. Seuls les suivants sont excédentaires.</li></ol>
        <h3>Aide et test forcé</h3><p>Chaque aide concrète donne +1, jusqu’à +3. Un aide se consacre à cette action. Un PNJ doit être au moins formé dans la compétence.</p>
        <p>Un PJ peut forcer une fois, même sur une réussite, si la fiction le permet. Ajoutez 1 Stress, gardez les 6 et relancez les autres dés avec le dé de stress ajouté.</p>
        <h3>Merder</h3><p>Un 1 sur un dé de stress déclenche une complication même si le test réussit. Un test ainsi compromis ne peut plus être forcé. Choisissez la conséquence selon la situation, notamment une hausse de Menace ou une attaque de rôdeur. En combat de meute, appliquez plutôt {{meute}}.</p>`],
    ["competences", "Compétences et talents", "Liste des compétences", "53–55", `
        <ul><li><strong>Vigueur</strong> — Combat rapproché pour frapper, Endurance pour résister, Force pour soulever, retenir ou enfoncer.</li>
        <li><strong>Agilité</strong> — Combat à distance pour attaquer de loin, Mobilité pour se déplacer sous pression, Discrétion pour passer inaperçu.</li>
        <li><strong>Esprit</strong> — Reconnaissance pour repérer ou pister, Survie pour fouiller ou localiser des ressources, Technique pour réparer ou bricoler.</li>
        <li><strong>Empathie</strong> — Commandement pour coordonner, Manipulation pour infléchir une décision, Médecine pour traiter un blessé ou un malade.</li></ul>
        <p>Si plusieurs approches sont possibles, partez de l’action décrite puis choisissez la compétence correspondante. Voir {{tests}}.</p>`],
    ["talents", "Compétences et talents", "Talents", "55–59", `
        <p>Appliquez l’effet propre au talent lorsque sa condition d’utilisation est remplie. Pour l’acquisition, vérifiez l’événement ou le prérequis prévu et le coût de 10 PX hors séance. Le prérequis peut être établi par un événement déjà joué ou un élément du passé du personnage.</p>`],
    ["face", "Combat et soins", "Face-à-face", "62–64", `
        <ol><li>Chaque adversaire décrit son action. Déterminez les compétences selon l’approche et la portée. Ajoutez les bonus d’arme et l’aide applicable.</li>
        <li>Résolvez par opposition si les actions se contrent. Si les deux adversaires s’attaquent et obtiennent autant de réussites, les deux peuvent être touchés. Une cible sans défense se résout par un test classique.</li>
        <li>Appliquez les dégâts de l’arme et les réussites excédentaires. Si les adversaires poursuivent le combat, jouez un nouvel assaut.</li></ol>
        <p><strong>Portée</strong> — Courte jusqu’à 25 m, longue jusqu’à 100 m, extrême au-delà. Vérifiez la portée de l’arme. Un abri exige une réussite supplémentaire pour toucher à distance.</p>`],
    ["batailles", "Combat et soins", "Batailles", "64–67", `
        <p>Utilisez les rounds pour les combats impliquant plusieurs participants. Chacun dispose d’une action par round, en plus de gestes rapides. Annoncez les phases dans l’ordre. À chaque phase, faites déclarer les PNJ avant les PJ.</p>
        <ol><li><strong>Se mettre à l’abri.</strong> Mobilité réussie : couvert immédiat. En cas d’échec, le couvert prend effet en fin de round.</li>
        <li><strong>Combat à distance.</strong> Déclarez les cibles, résolvez les tirs mutuels en opposition, puis les autres tirs par tests classiques.</li>
        <li><strong>Combat rapproché.</strong> Résolvez les engagements et les ripostes selon {{face}}.</li>
        <li><strong>Déplacement.</strong> Résolvez les déplacements et la fuite.</li>
        <li><strong>Premiers soins.</strong> Un test de Médecine peut remettre sur pied un personnage Brisé. Voir {{soins}}.</li>
        <li><strong>Autre.</strong> Résolvez les actions restantes selon leur intention.</li></ol>
        <p>Un joueur qui continue à hésiter après un rappel peut prendre 1 Stress. Terminez la bataille quand la situation est tranchée.</p>`],
    ["soins", "Combat et soins", "Dégâts et soins", "67–70", `
        <ul><li><strong>Protection.</strong> Lancez autant de dés que son niveau. Retirez 1 dégât par réussite. Appliquez le malus de la protection à Mobilité.</li>
        <li><strong>Santé.</strong> 3 points au départ. Chaque dégât retire 1 Santé. Un point revient par jour si le personnage mange une ration.</li>
        <li><strong>Brisé.</strong> À 0 Santé, prenez 1 Stress, lancez sur la table Blessures critiques (p. 69) et ratez automatiquement les tests. Un nouveau dégât tue. Les dégâts excédentaires du coup qui a rendu Brisé ne tuent pas à eux seuls.</li>
        <li><strong>Premiers soins.</strong> Un test de Médecine réussi met fin à Brisé et rend 1 Santé, plus 1 par réussite excédentaire. Sans réussite, retour à 1 Santé après D6 minutes (jet secret du MJ). La blessure critique persiste.</li>
        <li><strong>Blessure fatale.</strong> Le MJ lance secrètement le délai d’agonie. Pour stabiliser, réussissez Médecine avant son terme avec le matériel adapté, dans un lieu sûr avec eau et nourriture. Le médecin peut faire une tentative par jour. Cumulez les malus des blessures critiques actives jusqu’à leur guérison.</li></ul>
        <p><strong>Stress.</strong> Hors danger immédiat, une interaction sociale retire 1 Stress. Il faut regagner du Stress avant de pouvoir utiliser de nouveau ce moyen. Une heure avec une Attache qui apprécie le PJ retire tout son Stress, une fois par séance. Une nuit en sécurité relative retire autant de Stress que le plus bas de 2D6. L’état de famine bloque la récupération selon {{perils}}.</p>`],
    ["perils", "Combat et soins", "Autres périls", "71–72", `
        <h3>Explosion et feu</h3><p><strong>Explosion.</strong> À portée courte du point d’impact, 1 dégât par réussite sur un jet de Puissance non forçable. Une Mobilité réussie annule les dégâts. Avec une arme explosive, testez d’abord Combat à distance. Les réussites excédentaires de l’attaque s’ajoutent aux dégâts infligés aux cibles.</p>
        <p><strong>Feu.</strong> Lancez l’Intensité, 1 dégât par réussite, sans Protection ni relance forcée. Répétez si l’exposition persiste. Survie en opposition à l’Intensité permet de contenir la propagation.</p>
        <h3>Poison et maladie</h3><p>Endurance contre Toxicité (toutes les heures) ou Virulence (chaque jour). Si le personnage gagne, il élimine le péril. À égalité, il reste affecté sans dégât. S’il perd, il subit la différence en dégâts. Brisé : blessure critique adaptée. Un dégât supplémentaire alors que le personnage est déjà Brisé est fatal.</p>
        <p>Avec le traitement adapté, les réussites de Médecine renforcent Endurance au rythme du péril. La maladie empêche de guérir et impose −1 aux tests, y compris au test d’Infection.</p>
        <h3>Chute et pièges</h3><p><strong>Chute sur surface dure.</strong> Dégâts = moitié de la hauteur en mètres, arrondie à l’inférieur. Si la chute est maîtrisée, chaque réussite de Mobilité réduit les dégâts de 1. La Protection ne s’applique pas.</p>
        <p><strong>Piège.</strong> Reconnaissance pour repérer si le personnage guette, Technique pour désarmer un mécanisme complexe, Mobilité pour éviter un piège déclenché. En cas d’échec, appliquez l’effet prévu. Pour un piège avec Attaque et Dégâts, ajoutez chaque réussite du jet d’Attaque aux Dégâts fixes.</p>
        <h3>Faim et épuisement</h3><p>En expédition, 1 ration par jour. Chaque jour de faim, testez Endurance. Un échec inflige 1 Stress, ou 1 dégât si le Stress est déjà à 5 ou plus. Manger deux rations par jour pendant autant de jours que la privation permet de récupérer. Un refuge avec vivres et eau fiables permet de soulager le Stress. Un effort démesuré entraîne aussi un test d’Endurance avec la même bascule du Stress vers la Santé.</p>`],
    ["equipement", "Combat et soins", "Équipement et armes", "73–75", `
        <p>Ajoutez le bonus de l’objet si son usage est pertinent pour le test. Pour une arme, relevez séparément son bonus, ses dégâts et sa portée. Pour une armure, relevez la Protection et le malus de Mobilité. Voir {{soins}}.</p>
        <p>Une casse peut découler d’une Épreuve ou d’un test où l’on merde. Un objet de mauvaise qualité reçoit un Problème qui peut déboucher sur une Épreuve. Traitez la réparation comme un projet du refuge. Une pénurie de munitions peut découler d’une Épreuve ou d’une complication. Profils et table de qualité aux p. 73–75.</p>`],
    ["vehicules", "Combat et soins", "Véhicules", "75–77", `
        <p>Relevez l’état et le carburant quand un véhicule entre en jeu. Pour les tests de conduite, utilisez le profil du véhicule : Maniabilité, Dégâts, Coque, Protection et Problème.</p>
        <p>En bataille, distinguez les dégâts à la Coque des attaques contre les passagers. Pour un choc ou une perte de contrôle, résolvez la percussion ou l’accident selon les profils impliqués. La table Dégâts critiques sur véhicule se trouve p. 77. Une réparation relève de Technique.</p>
        <p>Pour les distances parcourues par jour et la fouille en route, voir {{expedition}}.</p>`],
    ["menace", "Combat et soins", "Rôdeurs, taille de meute et Menace", "77–80", `
        <p><strong>Taille</strong> mesure les effectifs. <strong>Menace</strong> mesure la proximité et l’attention des morts. Suivez ces deux valeurs. Une zone peut avoir plusieurs niveaux de Menace selon la situation des groupes.</p>
        <ul><li><strong>0–2</strong> — Zone dégagée, rôdeurs alentour, puis rôdeurs proches. Ils ignorent encore le groupe. Un incident peut déclencher une {{isolee}}.</li>
        <li><strong>3</strong> — Les rôdeurs repèrent le groupe. Chaque PJ présent prend 1 Stress et le {{meute}} commence.</li>
        <li><strong>4–6</strong> — Ils approchent, sont à portée de main, puis cernent le groupe. Le niveau détermine les compétences possibles et le type d’attaque.</li></ul>
        <p>À Menace 1 ou 2, Discrétion ou Mobilité peuvent éviter les rôdeurs. En cas d’échec, +1 Menace ou attaque isolée au choix du MJ. Si le PJ merde, appliquez les deux. Se faire passer pour un mort exige Discrétion. Sur un échec, passez à Menace 5. À Menace 2 ou moins, attendre peut suffire à disperser les rôdeurs. À partir de 3, cherchez à détourner leur attention.</p>`],
    ["isolee", "Combat et soins", "Attaque de rôdeur isolée", "80–83", `
        <ol><li>La cible choisit une compétence adaptée avec l’accord du MJ. Les camarades peuvent aider. Pendant une bataille ou un face-à-face, ce test ne consomme pas l’action de la cible.</li>
        <li>Réussite : la cible échappe à l’attaque. Échec : lancez sur la table Attaque de rôdeur (D66, p. 81). Si la cible devient Brisée, déterminez également sa blessure critique.</li>
        <li>L’attaque isolée prend fin après la résolution. Vérifiez si des rôdeurs restent à proximité.</li></ol>
        <p><strong>Amputation.</strong> Si le résultat l’exige, le soignant teste Médecine. Le soignant et la victime prennent 1 Stress. La victime subit la blessure « membre tranché ». Une réussite rend cette blessure non fatale.</p>`],
    ["meute", "Combat et soins", "Combat de meute", "82–83", `
        <p><strong>Départ à Menace 3.</strong> Tous les PJ présents prennent 1 Stress. Résolvez ensuite la scène en rounds.</p>
        <ol><li><strong>Fixer le seuil.</strong> Additionnez la Taille de meute et le niveau de Menace actuels. Tenez compte des modificateurs et d’une éventuelle réussite reportée.</li>
        <li><strong>Choisir les tests.</strong> Le groupe répartit jusqu’à trois tests entre les présents. À deux, le deuxième test de la même personne prend −2. Seul, le deuxième prend −2 et le troisième −4. Les autres peuvent aider.</li>
        <li><strong>Commandement.</strong> Un PJ qui ne fait aucun des trois tests peut donner des instructions et tester Commandement. S’ils les suivent, distribuez un dé de bonus par réussite, au maximum trois dés à une même personne. Un seul test de Commandement par round.</li>
        <li><strong>Comparer le total au seuil.</strong> Si le total atteint le seuil, appliquez la victoire. Taille 1–3 : le combat prend fin et le MJ fixe la Menace entre 0 et 2. Taille 4 ou plus : baissez la Taille de 1. Tout PJ qui a merdé subit une attaque isolée sans hausse de Menace.</li>
        <li><strong>Si le total est sous le seuil.</strong> Le MJ choisit une conséquence : +1 au niveau de Menace, +1 à la Taille, ou une attaque. Si au moins un PJ a merdé, choisissez deux conséquences. Si le groupe a atteint au moins la moitié du seuil, il emporte une réussite gratuite au round suivant.</li></ol>
        <table><thead><tr><th>Menace</th><th>Compétences autorisées</th><th>Attaques possibles</th></tr></thead><tbody>
        <tr><td>3</td><td>Endurance, Force, Mobilité, Combat à distance, Discrétion</td><td>Isolée ou encerclement</td></tr>
        <tr><td>4</td><td>Force, Mobilité, Combat à distance</td><td>Isolée ou encerclement</td></tr>
        <tr><td>5</td><td>Force, Combat rapproché, Combat à distance</td><td>Isolée ou encerclement</td></tr>
        <tr><td>6</td><td>Force, Combat rapproché</td><td>Groupée</td></tr></tbody></table>
        <ul><li><strong>Isolée.</strong> Dé d’aléa pour la cible, puis {{isolee}}.</li>
        <li><strong>Encerclement.</strong> Jusqu’à la fin du combat, Mobilité et Discrétion exigent une réussite supplémentaire.</li>
        <li><strong>Groupée.</strong> Dé d’aléa pour la cible, puis directement la table Attaque de rôdeur p. 81.</li></ul>
        <p>Chaque attaque effectuée par la meute réduit la Menace de meute de 1. À 0, l’attaque s’arrête. En début de round, sacrifier quelqu’un se résout par Force en opposition et compte parmi les trois tests. Le gagnant de la tentative s’échappe s’il en est l’initiateur. Le perdant subit la table Attaque de rôdeur.</p>
        <h3>Nettoyer une zone</h3><p>À Menace 2 ou moins, les PJ peuvent engager une attaque préventive. Si la meute tient après le premier round, passez à Menace 3 pour des tirs ou 5 au corps à corps.</p>
        <p><em>Égalité au seuil : le texte p. 82 inclut l’égalité dans les deux issues. Cette fiche applique le seuil indiqué dans « Remporter le round ».</em></p>`],
    ["refuge", "Chez soi ou ailleurs", "Le refuge", "86–91", `
        <ul><li><strong>Capacité.</strong> Indique combien de personnes le refuge peut nourrir. À 0, seules restent les rations portées. Une chute brutale à 0 laisse à chacun un nombre de rations égal au plus bas de deux dés.</li>
        <li><strong>Défenses.</strong> En cas d’assaut, les défenseurs à l’intérieur ajoutent la valeur de Défenses à leurs tests. Si la Taille de la meute atteint ou dépasse les Défenses, lancez le délai d’invasion selon la table p. 87. Le groupe peut encore intervenir avant la brèche.</li>
        <li><strong>Problèmes et projets.</strong> Suivez les besoins du refuge, les moyens qui permettent d’y répondre et l’impact des changements de situation sur Capacité et Défenses.</li></ul>
        <p>Pour les effets sur les personnages si les vivres manquent, voir {{perils}}.</p>`],
    ["expedition", "Chez soi ou ailleurs", "Partir en expédition", "92–94", `
        <ol><li>Suivez la progression sur des secteurs de 10 km de côté. À pied, comptez un secteur par jour. En véhicule, utilisez sa vitesse en secteurs par jour. Les déplacements se font sans diagonale.</li>
        <li>À l’entrée d’un nouveau secteur, un éclaireur peut tester Reconnaissance. Une réussite détecte les dangers à l’avance. Un échec laisse les occupants ou les rôdeurs repérer le groupe en premier.</li>
        <li>Comptez une ration par jour. Si le groupe fouille ou recherche un objet précis, appliquez {{fouilles}}.</li></ol>`],
    ["epreuves", "Mener le jeu", "Épreuves", "110–111", `
        <p>Une Épreuve peut naître d’un besoin du refuge, d’un événement, des actions des PJ ou des conséquences d’une règle. Quand elle se déclenche, elle devient effective, même si les PJ l’ignorent encore. Notez son état et faites évoluer les Épreuves encore ouvertes pendant que les PJ traitent celles qui leur sont visibles.</p>`],
    ["voyage", "Mener le jeu", "Voyage", "112–117", `
        <p>Numérotez les secteurs et repérez sur la carte du MJ ceux qui abritent des lieux, des meutes ou des factions. Un secteur de 10 km de côté peut contenir plusieurs lieux. Une traversée et une fouille peuvent donc exposer le groupe à des situations différentes dans le même secteur.</p>
        <p>Les tables Ruines, Espaces naturels et Météo (p. 113–114) peuvent préciser le secteur. Pour les déplacements, les rations et Reconnaissance à l’arrivée, voir {{expedition}}.</p>`],
    ["pnj", "Mener le jeu", "PNJ et animaux", "118–119", `
        <p><strong>PNJ.</strong> 4 dés pour une compétence ordinaire, 5 s’il est formé et 8 s’il est expert. Un PNJ ne prend pas de Stress et ne force pas ses tests. Un personnage important peut recevoir une fiche complète.</p>
        <p><strong>Réaction initiale.</strong> Utilisez la table Réactions des PNJ si nécessaire. Pour un PNJ probablement amical, lancez deux dés et gardez le plus bas. Pour un PNJ probablement hostile, gardez le plus haut. La réaction évolue ensuite selon les actes des PJ.</p>
        <p><strong>Animaux.</strong> Consultez le profil de l’animal et résolvez l’action avec les règles de combat contre les vivants. Voir {{face}} et {{batailles}}.</p>`],
    ["fouilles", "Appendice", "Fouilles et recherche de ressources", "92–94, 151–153", `
        <ul><li><strong>Fouille générale.</strong> Dans un secteur propice, test de Survie, une fois par jour. Sur une réussite, lancez sur la table Fouilles (D666). Chaque réussite excédentaire donne une ration.</li>
        <li><strong>Plusieurs fouilleurs.</strong> Le MJ peut décider que le moindre échec fait monter la Menace de 1 et alerte aussi les vivants proches si trop de monde fouille à la fois.</li>
        <li><strong>En véhicule.</strong> La fouille divise par deux la distance parcourue dans la journée, arrondie au supérieur.</li>
        <li><strong>Objet précis.</strong> Un test de Survie par objet. Le MJ indique le secteur même en cas d’échec, mais l’accès comporte alors un problème à découvrir en jeu.</li></ul>`]
];

if (!game.user.isGM) {
    ui.notifications.warn("Cette macro doit être exécutée en tant que MJ.");
    return;
}

const matches = game.journal.filter(entry => entry.getFlag("world", flag) === journalMarker);
if (matches.length > 1) {
    ui.notifications.error("Plusieurs journaux de référence ont été trouvés. Conserve un seul exemplaire avant de relancer la macro.");
    return;
}

const journal = matches[0] ?? await JournalEntry.create({
    name: title,
    flags: { world: { [flag]: journalMarker } }
});
const sections = new Map();
for (const page of pages) {
    const section = page[1];
    if (!sections.has(section)) sections.set(section, []);
    sections.get(section).push(page);
}
const sectionKeys = ["personnages", "competences", "combat", "refuge", "mj", "appendice"];
const definitions = [["sommaire", "", "Sommaire", "", ""]];
const categoryLinks = new Map();
for (const [index, [section, entries]] of Array.from(sections).entries()) {
    const key = "section-" + sectionKeys[index];
    definitions.push([key, section, section.toLocaleUpperCase("fr"), "", ""], ...entries);
    categoryLinks.set(section, key);
}
const pagesByKey = new Map();
for (const page of journal.pages) {
    const key = page.getFlag("world", flag);
    if (!key) continue;
    if (pagesByKey.has(key)) {
        ui.notifications.error("Deux pages générées portent le même identifiant dans ce journal.");
        return;
    }
    pagesByKey.set(key, page);
}

const missing = definitions.filter(([key]) => !pagesByKey.has(key));
if (missing.length) {
    const created = await journal.createEmbeddedDocuments("JournalEntryPage", missing.map(([key, , name]) => ({
        name,
        type: "text",
        flags: { world: { [flag]: key } }
    })));
    for (const page of created) pagesByKey.set(page.getFlag("world", flag), page);
}

const names = new Map(definitions.map(([key, , name]) => [key, name]));
const link = key => "@UUID[" + pagesByKey.get(key).uuid + "]{" + names.get(key) + "}";
const entryList = entries => "<ul>" + entries.map(([key]) => "<li>" + link(key) + "</li>").join("") + "</ul>";
const contents = Array.from(sections, ([section, entries]) =>
    "<h2>" + section + "</h2>" + entryList(entries)
).join("");

const updates = definitions.map(([key, section, name, reference, body], index) => {
    let content = contents;
    if (categoryLinks.get(section) === key) {
        content = "<p>" + link("sommaire") + "</p>" + entryList(sections.get(section));
    } else if (key !== "sommaire") {
        content = "<p>" + link("sommaire") + "</p>" +
            body.trim().replace(/\{\{([a-z]+)\}\}/g, (_, target) => link(target)) +
            "<p><em>Livre de règles, p. " + reference + ".</em></p>";
    }
    const readableContent = content.replace(/<h([23])>/g, '<h$1 style="color: #24211e;">');
    return {
        _id: pagesByKey.get(key).id,
        name,
        sort: (index + 1) * 100000,
        "text.format": CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML,
        "text.content": '<div style="background-color: #f3efe3; color: #24211e; padding: 12px 16px;">' + readableContent + "</div>"
    };
});
await journal.updateEmbeddedDocuments("JournalEntryPage", updates);
journal.sheet.render(true);
ui.notifications.info(title + " — " + definitions.length + " pages prêtes.");
