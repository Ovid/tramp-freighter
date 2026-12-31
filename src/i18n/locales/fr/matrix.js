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
    'Voici le code du jeu auquel vous jouez. Chaque étoile est un fichier, et plus le fichier est long, plus l’étoile est grosse. Choisissez une région pour voir ses fichiers, puis un fichier pour voir ce qu’il fait, de quoi il dépend et s’il est bien testé. Ou mal.',
  'matrix.top.beams':
    'Les faisceaux ne sont pas des trous de ver. Ils montrent quelles régions dépendent l’une de l’autre : plus le faisceau est épais, plus il y a de liens entre leurs fichiers.',
  'matrix.top.source':
    'Ce sont les chiffres du projet lui-même, et vous ne devriez pas avoir à les croire sur parole. Ils ont été mesurés à la compilation de cette version. Lancez « make cover » dans une copie du code pour vérifier vous-même la couverture et les résultats des tests.',
  'matrix.figures': 'Chiffres',
  'matrix.figure.files': 'Fichiers de code',
  'matrix.figure.testFiles': 'Fichiers de tests',
  'matrix.figure.coverage': 'Couverture des instructions',
  'matrix.figure.decisions': 'Décisions de conception consignées',
  'matrix.figure.untested': 'Fichiers qu’aucun test n’importe directement',
  'matrix.figure.untestedNote':
    'Cela ne veut pas dire qu’ils ne sont pas testés. Beaucoup le sont à travers les fichiers qui les utilisent.',
  'matrix.figure.lines': 'Lignes',
  'matrix.figure.notMeasured': 'Pas de mesure',
  'matrix.figure.notMeasuredBuild': 'Non mesurée dans cette version',
  'matrix.figure.unmeasured':
    '{count, plural, one {# fichier n’a pas été mesuré et n’est pas compté.} other {# fichiers n’ont pas été mesurés et ne sont pas comptés.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# ligne} other {# lignes}}',
  'matrix.fileCount': '{count, plural, one {# fichier} other {# fichiers}}',
  'matrix.linkCount': '{count, plural, one {# lien} other {# liens}}',
  'matrix.weak.leastCovered': 'Fichiers les moins couverts',
  'matrix.weak.notMeasured':
    'La couverture n’a pas été mesurée dans cette version : il n’y a donc rien d’honnête à montrer ici.',
  'matrix.weak.largest': 'Fichiers les plus longs',
  'matrix.regions': 'Régions',
  'matrix.decisions': 'Décisions de conception',
  'matrix.issues': 'Problèmes connus',
  'matrix.issues.backlog': 'Liste principale des tâches',
  'matrix.issues.reviews': 'Remarques issues des revues de code',
  'matrix.issues.reviewsNote':
    'Personne ne les a vérifiées. Certaines sont peut-être fausses, d’autres périmées.',
  'matrix.region.files': 'Fichiers',
  'matrix.region.links': 'Régions liées',
  'matrix.region.noLinks': 'Aucune autre région.',
  'matrix.file.uses': 'Utilise',
  'matrix.file.usedBy': 'Utilisé par',
  'matrix.file.noLinks': 'Aucun fichier sur cette carte.',
  'matrix.file.tests': 'Tests qui l’importent',
  'matrix.file.noTests':
    'Aucun test n’importe ce fichier directement. Cela ne veut pas dire qu’il n’est pas testé, car des tests peuvent l’atteindre à travers les fichiers qui l’utilisent.',
  'matrix.region.encounters.about':
    'Pirates, contrôles douaniers, pannes et appels de détresse. Ce code décide quand ils surviennent, ce que vous pouvez y faire et ce qu’il vous en coûte.',
  'matrix.region.people.about':
    'Les gens que vous rencontrez, ce qu’ils disent et proposent, et les missions que vous acceptez. Les histoires qui traversent le jeu sont ici aussi.',
  'matrix.region.travel.about':
    'Les étoiles, les trous de ver qui les relient, la carte en 3D et ce qui se passe quand vous sautez.',
  'matrix.region.trade.about':
    'Les achats, les ventes, la cargaison et cette dette que vous essayez de rembourser. Votre vaisseau est ici aussi : carburant, réparations et améliorations.',
  'matrix.region.language.about':
    'C’est ainsi que le jeu parle anglais, français, allemand, espagnol, portugais, indonésien, chinois, japonais et russe. C’est aussi d’ici que viennent tous les sons.',
  'matrix.region.state.about':
    'Tout ce que le jeu retient de vous, avec le code qui le sauvegarde, le charge et le répare quand quelque chose tourne mal.',
  'matrix.region.rules.about':
    'De petits outils et des règles sur lesquels s’appuie le reste du jeu, comme le calendrier et un hasard que l’on peut reproduire à l’identique.',
  'matrix.region.screens.about':
    'L’écran-titre, les panneaux et les boutons, avec le code qui décide quel écran vous devez avoir sous les yeux.',
  'matrix.source.open': 'Lire le code source',
  'matrix.source.loading': 'Chargement du fichier…',
  'matrix.source.failed':
    'Impossible de télécharger ce fichier. Vérifiez votre connexion, remontez d’un niveau et rouvrez-le. Si cela échoue encore, rechargez la page : votre partie est sauvegardée.',
  'matrix.source.width': 'Largeur du code source',
  'matrix.sphere.failed':
    'Ce navigateur ne peut pas dessiner la vue en 3D. Tout ce qu’elle montre se trouve aussi ici, dans le texte.',
};
export default FR;
