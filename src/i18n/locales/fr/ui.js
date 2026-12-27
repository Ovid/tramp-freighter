/** @fileoverview French messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': 'Un vieux cargo, une lourde dette et un ciel à traverser',
  'view.shipNaming': 'Baptême du vaisseau',
  'view.orbit': 'Carte stellaire',
  'view.station': 'Station',
  'view.encounter': 'Rencontre',
  'view.pavonisRun': 'Saut vers Pavonis',
  'view.epilogue': 'Épilogue',
  'title.continueGame': 'Continuer la partie',
  'title.newGame': 'Nouvelle partie',
  'title.version': 'v{version}',
  'title.loadError':
    'Votre partie sauvegardée n’a pas pu être chargée. Une nouvelle partie la remplacera.',
  'title.loadError.corrupted':
    'Le fichier de sauvegarde est endommagé et illisible.',
  'title.loadError.incompatible':
    'Cette sauvegarde a été enregistrée par une version du jeu que celle-ci ne sait pas lire.',
  'title.loadError.invalid':
    'Cette sauvegarde contient des données que cette version du jeu n’accepte pas.',
  'title.loadError.unreadable':
    'Une erreur s’est produite pendant le chargement de la sauvegarde.',
  'title.loadError.copyKept':
    'Une copie de la sauvegarde qui n’a pas pu être chargée a été conservée. ',
  'title.loadError.download': 'Télécharger la partie sauvegardée',
  'title.rejectedSave.discard': 'Supprimer la copie',
  'title.rejectedSave.confirmDiscard':
    'La copie sera supprimée définitivement. Téléchargez-la d’abord si vous risquez d’en avoir besoin.',
  'title.rejectedSave.discardConfirm': 'Supprimer',
  'title.loadRepair.heading':
    'Votre partie sauvegardée contenait des données endommagées, réparées au chargement.',
  'title.loadRepair.credits':
    'Vos crédits étaient illisibles et ont été remis à zéro.',
  'title.loadRepair.stats':
    'Certaines statistiques de carrière étaient illisibles et ont été remises à zéro.',
  'title.loadRepair.quirks':
    'Une particularité du vaisseau inconnue de cette version du jeu a été retirée.',
  'title.loadRepair.upgrades':
    'Une amélioration inconnue de cette version du jeu a été retirée.',
  'title.confirmNewGame.title': 'Nouvelle partie',
  'title.confirmNewGame.message':
    'Une nouvelle partie écrasera votre sauvegarde existante. Continuer ?',
  'title.shipNaming.suggestion.serendipity': 'Sérendipité',
  'title.shipNaming.suggestion.lucky_break': 'Coup de chance',
  'title.shipNaming.suggestion.second_chance': 'Seconde Chance',
  'title.shipNaming.suggestion.wanderer': 'Vagabonde',
  'title.shipNaming.suggestion.free_spirit': 'Esprit libre',
  'title.shipNaming.suggestion.horizons_edge': 'Bord de l’Horizon',
  'title.shipNaming.suggestion.stardust_runner': 'Coureuse d’Étoiles',
  'title.shipNaming.suggestion.cosmic_drifter': 'Dérive cosmique',
  'title.shipNaming.title': 'Baptisez votre vaisseau',
  'title.shipNaming.story':
    'Voilà des années que vous transportez des marchandises, et vous êtes {captainForm, select, masculine {fatigué} feminine {fatiguée} other {à bout}}. Tout ce que vous voulez, c’est assez de crédits pour prendre votre retraite dans un coin tranquille. Mais votre vaisseau est vieux, et vous devez {debt} à Marcus Cole. Les intérêts courent.',
  'title.shipNaming.description':
    'Quel nom allez-vous donner à votre vaisseau ?',
  'title.shipNaming.placeholder': 'Nom du vaisseau…',
  'title.shipNaming.inputLabel': 'Nom du vaisseau',
  'title.shipNaming.blank':
    'Votre vaisseau a besoin d’un nom. Saisissez-en un ou choisissez une suggestion.',
  'title.shipNaming.suggestions': 'Suggestions :',
  'title.shipNaming.confirm': 'Valider',
  'common.ok': 'OK',
  'common.cancel': 'Annuler',
  'common.captain': 'Capitaine',
  'nav.distance': '{distance, number, ::.0} {unit}',
  'nav.distanceLy': '{distance, number, ::.0} al',
  'nav.lightYears': 'années-lumière',
  'nav.lightYearsAbbr': 'al',
  'nav.connection.summary':
    '{distance, number, ::.0} al • {fuel} de carburant • {days}',
  'nav.connection.details':
    '{distance, number, ::.0} années-lumière, {fuel} de carburant, {days}',
  'common.percent': '{value, number} %',
  'common.credits': '{amount, number} ₡',
  'common.creditRange': 'de {min, number} à {max, number} ₡',
  'common.days': '{count, plural, one {# jour} other {# jours}}',
  'cargo.salvaged': 'Récupéré',
  'cargo.unknownOrigin': 'Inconnu',
  'danger.distress.description':
    'Un vaisseau civil émet un signal de détresse. Ses moteurs sont en panne et il a besoin d’aide.',
  'danger.combat.fleeFailed':
    'Les manœuvres d’évitement ont échoué. Les pirates ont touché votre coque.',
};
export default FR;
