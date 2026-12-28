/** @fileoverview French messages for the captain's briefing. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'instructions.modal.title':
    '{captainForm, select, masculine {Briefing du capitaine} feminine {Briefing de la capitaine} other {Briefing de commandement}}',
  'instructions.goal.heading': 'Votre objectif',
  'instructions.goal.retire':
    'Voilà des années que vous transportez des marchandises par les couloirs de trous de ver du secteur Sol. Les mauvaises affaires, les rencontres musclées et le coût implacable de l’entretien d’un vaisseau ont fini par peser. Vous êtes {captainForm, select, masculine {fatigué} feminine {fatiguée} other {à bout}}. Tout ce que vous voulez, c’est assez de crédits pour prendre votre retraite dans un coin tranquille et ne plus jamais voir un manifeste de cargaison.',
  'instructions.goal.debt':
    'Seul problème : vous devez cent mille crédits à Marcus Cole, et la patience n’est pas son fort. Les intérêts courent. Consultez le menu {finance} dans n’importe quelle station avant que les conditions ne vous prennent de court.',
  'instructions.goal.reputation':
    'Commercez avec habileté, remboursez la dette et bâtissez-vous une réputation. Les marchands qui tiennent le plus longtemps ici ne sont pas seulement riches : ils connaissent les bonnes personnes. On parle de routes au-delà des couloirs connus, mais personne ne les confiera à n’importe qui. Gagnez votre place.',
  'instructions.goal.clearDebt':
    'Réglez votre dette, et le secteur pourrait bien {more}.',
  'instructions.goal.clearDebtMore':
    'vous réserver plus que vous ne l’imaginez',
  'instructions.goal.cargo':
    'Votre soute contient 20 unités de céréales : de quoi démarrer, mais les matières premières comme les céréales et le minerai rapportent peu. Le vrai profit se fait sur les produits manufacturés : {electronics}, {parts}, {medicine}. Certaines marchandises sont réglementées dans certains systèmes, et la douane peut les saisir et vous infliger une amende supérieure à ce que vous possédez : repérez la marque {restricted} avant d’acheter, et consultez le panneau du système avant de sauter. Votre {manifest} vous indique ce que vous transportez.',
  'instructions.goal.electronics': 'électronique',
  'instructions.goal.parts': 'pièces détachées',
  'instructions.goal.medicine': 'médicaments',
  'instructions.navigation.heading': 'Navigation',
  'instructions.navigation.travel':
    'La carte stellaire montre 135 étoiles réelles réparties en 99 systèmes, reliés par des couloirs de trous de ver. Pour voyager, cliquez sur le bouton {systemInfo} du panneau Accès rapide : vous verrez les détails du système, ses trous de ver et la possibilité d’y sauter. Chaque saut consomme du carburant et fait avancer le temps.',
  'instructions.navigation.buttons':
    'Le bouton médaille affiche vos {achievements}. Le bouton en forme d’engrenage ouvre les {settings}.',
  'instructions.ship.heading': 'Votre vaisseau',
  'instructions.ship.defaultName': 'Votre vaisseau',
  'instructions.ship.quirks':
    '{shipName} est un cargo Tanaka Mark III d’occasion. Chaque vaisseau d’occasion a ses particularités : peut-être consomme-t-il peu, peut-être se pilote-t-il comme une brique. Consultez l’écran {shipStatus} pour découvrir les siennes.',
  'instructions.ship.wear':
    'Chaque saut use le vaisseau, et un système usé s’use plus vite. À 20 % ou moins, un système est dans un état critique : réparez-le avant de sauter à nouveau. Si la coque, le moteur ou le support vital tombe à 0 %, le vaisseau est perdu. Dans une partie normale, on vient à votre secours, mais vous perdez votre cargaison, vos missions et trois semaines, et Cole ajoute le remorquage à votre dette. Dans une partie difficile, vous mourez et la sauvegarde est supprimée.',
  'instructions.stations.heading': 'Stations',
  'instructions.stations.dock':
    'Dans un système doté d’une station, cliquez sur le bouton {dock} du panneau Accès rapide pour monter à bord. Vous pourrez y commercer, faire le plein et réparer votre vaisseau. Chaque système a ses propres prix : achetez bas, vendez haut.',
  'instructions.stations.infoBroker':
    'Le {infoBroker} vend des renseignements de marché : rumeurs et prix des systèmes voisins. Ça vaut les crédits si vous préférez commercer avec méthode plutôt qu’à l’aveugle.',
  'instructions.stations.jobBoard':
    'Le {jobBoard} propose des transports de marchandises et des contrats de passagers. Les missions sont payées à la livraison et ne coûtent rien d’avance : un bon complément au commerce.',
  'instructions.stations.people':
    'Parlez aux {people} dans les stations. Nouez des relations : elles vous donneront des tuyaux, vous rendront service et vous ouvriront des portes insoupçonnées.',
  'instructions.stations.peopleLabel': 'Personnes',
  'instructions.science.heading': 'La science',
  'instructions.science.realStars':
    'Les étoiles de ce jeu sont de vrais systèmes situés à moins de 20 années-lumière de Sol. Leurs couleurs et leurs tailles relatives sont aussi fidèles que possible, avec une taille minimale pour que les plus petites restent visibles. La plupart sont des naines rouges, trop faibles pour être vues à l’œil nu. Avant l’astronomie moderne, on ignorait même leur existence.',
  'instructions.science.catalogue':
    'Notre carte est partie d’un ancien catalogue d’étoiles, antérieur aux mesures de distance bien plus précises du télescope spatial Gaia. Nous avons depuis ajouté 18 voisines que des relevés plus récents situent à moins de 20 années-lumière, pour la plupart des naines brunes trop froides et trop faibles pour être repérées auparavant. Gaia a aussi repoussé trois de nos étoiles au-delà de la limite des 20 années-lumière : LP 944-20 se trouve en réalité à environ 21 années-lumière de Sol, Wolf 1481 à environ 20,4 et L 674-15 à environ 26,5. Nous les avons laissées là où les anciennes cartes les plaçaient. Les cartes se redessinent ; une bonne route commerciale, c’est plus rare.',
  'instructions.science.antimatter':
    'La vue antimatière du menu des réglages se contente d’inverser les couleurs. En réalité, un univers d’antimatière ressemblerait sans doute beaucoup au nôtre : la lumière est sa propre antiparticule, après tout. La différence, c’est que si vous y étiez vraiment, chaque atome de votre corps s’annihilerait au contact. Alors profitez de la vue de ce côté-ci.',
};

export default FR;
