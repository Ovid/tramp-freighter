/** @fileoverview French messages for achievements, quests, and the epilogue. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'achievement.exploration_1.name': 'Premiers pas',
  'achievement.exploration_1.description':
    'Visiter {target, number} systèmes stellaires',
  'achievement.exploration_2.name': 'Hors des sentiers battus',
  'achievement.exploration_2.description':
    'Visiter {target, number} systèmes stellaires',
  'achievement.exploration_3.name': 'Cartographie stellaire',
  'achievement.exploration_3.description':
    'Visiter {target, number} systèmes stellaires',
  'achievement.exploration_4.name': 'Errance galactique',
  'achievement.exploration_4.description':
    'Visiter tous les systèmes stellaires accessibles',
  'achievement.trading_1.name': 'Argent de poche',
  'achievement.trading_1.description':
    'Gagner {target, number} crédits grâce au commerce',
  'achievement.trading_2.name': 'Sens des affaires',
  'achievement.trading_2.description':
    'Gagner {target, number} crédits grâce au commerce',
  'achievement.trading_3.name': 'Fortune marchande',
  'achievement.trading_3.description':
    'Gagner {target, plural, one {# crédit} many {# de crédits} other {# crédits}} grâce au commerce',
  'achievement.trading_4.name': 'Empire commercial',
  'achievement.trading_4.description':
    'Gagner {target, plural, one {# crédit} many {# de crédits} other {# crédits}} grâce au commerce',
  'achievement.social_1.name': 'Première amitié',
  'achievement.social_1.description':
    'Obtenir le statut « De confiance » auprès de {target, plural, one {# PNJ} other {# PNJ}}',
  'achievement.social_2.name': 'Cercle intime',
  'achievement.social_2.description':
    'Obtenir le statut « De confiance » auprès de {target, plural, one {# PNJ} other {# PNJ}}',
  'achievement.social_3.name': 'Carnet d’adresses',
  'achievement.social_3.description':
    'Obtenir le statut « De confiance » auprès de {target, plural, one {# PNJ} other {# PNJ}}',
  'achievement.social_4.name': 'Coqueluche du secteur',
  'achievement.social_4.description':
    'Obtenir le statut « De confiance » auprès de {target, plural, one {# PNJ} other {# PNJ}}',
  'achievement.survival_1.name': 'Baptême du vide',
  'achievement.survival_1.description': 'Effectuer {target, number} sauts',
  'achievement.survival_2.name': 'Galons de capitaine',
  'achievement.survival_2.description': 'Effectuer {target, number} sauts',
  'achievement.survival_3.name': 'Trous de ver sans secret',
  'achievement.survival_3.description': 'Effectuer {target, number} sauts',
  'achievement.survival_4.name': 'Arpenter le vide',
  'achievement.survival_4.description': 'Effectuer {target, number} sauts',
  'achievement.danger_1.name': 'Toujours debout',
  'achievement.danger_1.description':
    'Résoudre {target, number} rencontres dangereuses',
  'achievement.danger_2.name': 'Cicatrices de guerre',
  'achievement.danger_2.description':
    'Résoudre {target, number} rencontres dangereuses',
  'achievement.danger_3.name': 'À toute épreuve',
  'achievement.danger_3.description':
    'Résoudre {target, number} rencontres dangereuses',
  'achievement.danger_4.name': 'Increvable',
  'achievement.danger_4.description':
    'Résoudre {target, number} rencontres dangereuses',
  'achievement.moral_1.name': 'Choisir son camp',
  'achievement.moral_1.description':
    'Atteindre une amplitude de karma de {target, number}',
  'achievement.moral_2.name': 'Engagement',
  'achievement.moral_2.description':
    'Atteindre une amplitude de karma de {target, number}',
  'achievement.moral_3.name': 'Conviction profonde',
  'achievement.moral_3.description':
    'Atteindre une amplitude de karma de {target, number}',
  'achievement.moral_4.name': 'Légende',
  'achievement.moral_4.description':
    'Atteindre une amplitude de karma de {target, number}',

  'quest.tanaka.stage.1': 'Essai en conditions réelles',
  'quest.tanaka.stage.2': 'Matériaux rares',
  'quest.tanaka.stage.3': 'Le prototype',
  'quest.tanaka.stage.4': 'Requête personnelle',
  'quest.tanaka.stage.5': 'Derniers préparatifs',

  'epilogue.arrival':
    'Delta du Paon emplit votre hublot — un soleil orange, plus chaud que Sol, étrangement accueillant malgré l’impossible distance. L’extenseur de portée crachote et s’éteint, son unique mission accomplie. Vingt années-lumière vous séparent de tout ce que vous connaissiez.',
  'epilogue.tanaka.family':
    'La voix de Tanaka passe dans la radio, toujours aussi posée. « On a réussi. » Un silence — le plus long que vous lui ayez jamais entendu. « Merci{captainNamed, select, yes {, {captainName}} other {}}. Pour tout. » Vous devinez le sourire qu’elle ne montrerait jamais.',
  'epilogue.tanaka.trusted':
    '« Saut réussi, confirmé », annonce Tanaka depuis la salle des machines. Professionnelle, comme toujours. Mais quand vous vous retournez, elle fixe le hublot, les larmes aux yeux. « Ma sœur est là, en bas. Quelque part. »',
  'epilogue.reputation.remembered':
    'Les nouvelles vont vite, même à 20 années-lumière de Sol. Dans le réseau, {captainNamed, select, yes {le nom {captainName} reste dans les mémoires} other {on se souvient de vous}} — {captainForm, select, masculine {le capitaine} feminine {la capitaine} other {quelqu’un du métier}} qui tenait parole, qui aidait quand ça comptait. On ne vous oubliera pas.',
  'epilogue.reputation.free':
    'Vous avez réussi. C’est tout ce qui compte. Le réseau continue sans vous. Les vaisseaux accostent et repartent. Les marchands vont et viennent. Votre nom s’efface. Mais vous êtes là. Libre. Ça suffit.',
  'epilogue.reputation.default':
    'Le réseau continue sans vous. Certains se souviendront de votre nom, d’autres non. Mais vous avez traversé le vide. Vous avez réussi le saut impossible. Et ça, personne ne pourra vous l’enlever.',
  'epilogue.reflection.good':
    'Le plus souvent, vous avez choisi la voie la plus difficile. Aidé quand vous auriez pu passer votre chemin. Donné quand vous auriez pu prendre. Delta du Paon a le goût d’une récompense, pas d’une simple destination.',
  'epilogue.reflection.bad':
    'Vous avez survécu. Dans le vide entre les étoiles, la survie est une morale en soi. Chacun de vos choix vous a permis de continuer à voler. Et vous avez volé plus loin que quiconque ne l’aurait cru possible.',
  'epilogue.reflection.neutral':
    'Ni ange ni démon — {captainForm, select, masculine {juste un capitaine de cargo qui} feminine {juste une capitaine de cargo qui} other {juste quelqu’un aux commandes d’un cargo, qui}} a fait ce qu’il fallait. Les étoiles ne se souviendront pas de vous. Les gens qui vivent entre elles, peut-être. Et désormais, une nouvelle étoile brille au-dessus de vous.',
};

export default FR;
