/** @fileoverview French messages for the code viewer. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'matrix.open': 'Entrer dans la Matrice',
  'matrix.back': 'Retour au jeu',
  'matrix.up': 'Remonter',
  'matrix.loading': 'Chargement du code…',
  'matrix.failed':
    'Impossible de télécharger la visionneuse du code. Vérifiez votre connexion, revenez au jeu et rouvrez-la. Si cela échoue encore, rechargez la page : votre partie est sauvegardée.',
  'matrix.trail.label': 'Où vous êtes',
  'matrix.trail.top': 'Code',
  'matrix.trail.source': 'Code source',
  'matrix.region.encounters.name': 'Rencontres',
  'matrix.region.people.name': 'Personnages et récits',
  'matrix.region.travel.name': 'Carte stellaire et voyages',
  'matrix.region.trade.name': 'Commerce et vaisseau',
  'matrix.region.language.name': 'Langue et son',
  'matrix.region.state.name': 'État du jeu et sauvegardes',
  'matrix.region.rules.name': 'Règles et outils',
  'matrix.region.screens.name': 'Écrans et commandes',
  'matrix.top.heading': 'Le code de ce jeu',
  'matrix.top.intro':
    'Tout ce à quoi vous jouez, sous forme de carte. Choisissez une région pour voir ses fichiers, puis un fichier pour voir ce qu’il fait, à quoi il est relié et s’il est bien testé.',
  'matrix.top.source':
    'Ce sont les chiffres du projet lui-même, mesurés à la compilation de cette version. Lancez « make cover » dans une copie du code pour reproduire la couverture et les résultats des tests.',
  'matrix.figures': 'Chiffres',
  'matrix.figure.files': 'Fichiers de code',
  'matrix.figure.testFiles': 'Fichiers de tests',
  'matrix.figure.coverage': 'Couverture des instructions',
  'matrix.figure.decisions': 'Décisions de conception consignées',
  'matrix.figure.untested': 'Fichiers qu’aucun test n’importe directement',
  'matrix.figure.untestedNote':
    'Cela ne veut pas dire non testés : beaucoup le sont à travers les fichiers qui les utilisent.',
  'matrix.figure.lines': 'Lignes',
  'matrix.figure.notMeasured': 'Non mesurée',
  'matrix.figure.notMeasuredBuild': 'Non mesurée dans cette version',
  'matrix.figure.unmeasured':
    '{count, plural, one {# fichier n’a pas été mesuré et n’est pas compté.} other {# fichiers n’ont pas été mesurés et ne sont pas comptés.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# ligne} other {# lignes}}',
  'matrix.fileCount': '{count, plural, one {# fichier} other {# fichiers}}',
  'matrix.weak.leastCovered': 'Fichiers les moins couverts',
  'matrix.weak.notMeasured':
    'La couverture n’a pas été mesurée dans cette version.',
  'matrix.weak.largest': 'Fichiers les plus longs',
  'matrix.regions': 'Régions',
  'matrix.decisions': 'Décisions de conception',
  'matrix.issues': 'Problèmes connus',
  'matrix.issues.backlog': 'Liste principale des tâches',
  'matrix.issues.reviews': 'Remarques issues des revues de code',
  'matrix.issues.reviewsNote':
    'Elles n’ont pas été vérifiées et peuvent être périmées.',
  'matrix.region.files': 'Fichiers',
  'matrix.file.uses': 'Utilise',
  'matrix.file.usedBy': 'Utilisé par',
  'matrix.file.noLinks': 'Aucun fichier du jeu.',
  'matrix.file.tests': 'Tests qui l’importent',
  'matrix.file.noTests':
    'Aucun test ne l’importe directement. Cela ne veut pas dire non testé : des tests peuvent l’atteindre à travers les fichiers qui l’utilisent.',
  'matrix.region.encounters.about':
    'Pirates, contrôles douaniers, pannes et appels de détresse : quand ils surviennent, ce que vous pouvez faire et ce qu’il en coûte.',
  'matrix.region.people.about':
    'Les gens que vous rencontrez, ce qu’ils disent et proposent, les missions que vous acceptez et les histoires qui traversent le jeu.',
  'matrix.region.travel.about':
    'Les étoiles, les trous de ver qui les relient, la carte en 3D et les sauts que vous y faites.',
  'matrix.region.trade.about':
    'Acheter et vendre, la cargaison, l’argent et les dettes, et tout ce qui touche à votre vaisseau : carburant, réparations et améliorations.',
  'matrix.region.language.about':
    'Afficher le jeu en anglais, en français ou en espagnol, et produire ses sons.',
  'matrix.region.state.about':
    'Ce que le jeu retient de vous, et comment il le sauvegarde, le charge et le répare.',
  'matrix.region.rules.about':
    'De petits outils et des règles que partage le reste du jeu, comme le hasard reproductible et le calendrier.',
  'matrix.region.screens.about':
    'L’écran-titre, les panneaux et les boutons, et le code qui vous présente le bon écran.',
  'matrix.source.open': 'Lire le code source',
  'matrix.source.loading': 'Chargement du fichier…',
  'matrix.source.failed':
    'Impossible de télécharger ce fichier. Vérifiez votre connexion, remontez d’un niveau et rouvrez-le.',
  'matrix.sphere.failed':
    'Ce navigateur ne peut pas dessiner la vue en 3D. Tout ce qu’elle montre se trouve aussi ici, dans le texte.',
};
export default FR;
