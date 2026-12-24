/**
 * @fileoverview French messages for encounter results, failed saves, and Father
 * Okonkwo's gifts.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'game.combat.nothingToJettison': 'Rien à larguer dans la soute',
  'game.combat.modifier.poorEngine': 'Moteur en mauvais état',
  'game.combat.modifier.goodKarma': 'Bon karma',
  'game.combat.modifier.badKarma': 'Mauvais karma',
  'game.combat.modifier.crew':
    '{tier, select, weak {Équipage de niveau faible} moderate {Équipage de niveau modéré} strong {Équipage de niveau fort} other {Équipage dangereux}}',
  'game.combat.modifier.source':
    '{name} ({kind, select, quirk {particularité} other {amélioration}})',
  'game.combat.evasive.success':
    'Vos manœuvres d’évitement ont semé les pirates.',
  'game.combat.evasive.lucky':
    'Les systèmes de votre vaisseau chanceux vous ont permis de semer les pirates au dernier moment.',
  'game.combat.evasive.failure':
    'Les manœuvres d’évitement ont échoué. Les pirates ont touché votre coque.',
  'game.combat.returnFire.success':
    'Vous avez repoussé les pirates, non sans encaisser quelques tirs. Votre coque porte des impacts tout frais.',
  'game.combat.returnFire.lucky':
    'Les systèmes de votre vaisseau chanceux ont renversé le cours du combat en votre faveur.',
  'game.combat.returnFire.failure':
    'La riposte a échoué. Les pirates ont abordé le vaisseau et vidé la soute.',
  'game.combat.dumpCargo':
    'La cargaison larguée a distrait les pirates, le temps de filer sans encombre.',
  'game.combat.distressCall.success':
    'Une patrouille a répondu à votre appel de détresse et chassé les pirates.',
  'game.combat.distressCall.lucky':
    'Les systèmes de votre vaisseau chanceux ont amplifié le signal de détresse au dernier moment.',
  'game.combat.distressCall.failure':
    'Aucune patrouille n’a répondu. Les pirates ont attaqué pendant que vous attendiez.',

  'game.danger.noEncounter': 'Aucune rencontre en cours',
  'game.danger.notAChoice': '« {choice} » n’est pas un choix possible ici',
  'game.danger.doneTalking': 'Ils n’ont plus envie de discuter.',

  'game.inspection.bribeUnaffordable':
    'Pas assez de crédits pour le pot-de-vin',
  'game.inspection.cooperate':
    '{finding, select, hidden {Ils ont trouvé le compartiment caché. Ça va coûter cher.} restricted {Le visage de l’inspectrice se durcit. Marchandises réglementées. Il y aura une amende.} other {Contrôle terminé. Tout est en ordre. L’inspectrice hoche la tête d’un air approbateur.}}',
  'game.inspection.bribeAccepted':
    'L’inspectrice empoche vos crédits et vous fait signe de passer. Vous doutez que cela reste hors des registres.',
  'game.inspection.bribeRefused':
    'L’inspectrice refuse vos crédits, vous inflige une amende pour la tentative et ordonne une fouille complète. {finding, select, hidden {Ils ont trouvé le compartiment caché. Ça va coûter cher.} restricted {Le visage de l’inspectrice se durcit. Marchandises réglementées. Il y aura une amende.} other {La fouille ne révèle rien d’autre.}}',
  'game.inspection.flee':
    'Vous poussez les gaz à fond et décrochez. La poussée d’urgence coûte du carburant et secoue la coque.',
  'game.inspection.fleeCaught':
    'Vous poussez les gaz à fond, mais la vedette des douanes suit votre accélération. Vous recevez une amende pour refus de contrôle et l’inspectrice ordonne une fouille complète. {finding, select, hidden {Ils ont trouvé le compartiment caché. Ça va coûter cher.} restricted {Le visage de l’inspectrice se durcit. Marchandises réglementées. Il y aura une amende.} other {La fouille ne révèle rien d’autre.}}',

  'game.distress.noFuel': 'Pas assez de carburant pour intervenir',
  'game.distress.noLifeSupport': 'Support vital insuffisant pour intervenir',
  'game.distress.respond':
    'Vous avez aidé le vaisseau en détresse à réparer ses moteurs. Reconnaissant, l’équipage vous a payé pour votre assistance.',
  'game.distress.ignore':
    'Vous avez ignoré l’appel de détresse et poursuivi votre route. Cette décision pèse sur votre conscience.',
  'game.distress.loot':
    'Vous avez dépouillé le vaisseau en détresse de ses pièces. L’équipage se souviendra de votre trahison.',

  'game.outcome.holdFull': 'Votre soute est pleine — rien n’a été récupéré.',
  'game.outcome.partialFit':
    '{fitted, plural, one {Seule # unité} other {Seules # unités}} sur {total, number} {fitted, plural, one {a pu être chargée} other {ont pu être chargées}}.',

  'game.save.suspended':
    'La sauvegarde a été modifiée dans un autre onglet : l’onglet actuel ne sauvegarde donc plus. Rechargez la page pour continuer ici.',
  'game.save.failed':
    'Échec de la sauvegarde — votre progression risque d’être perdue',

  'game.config.okonkwo.gave.0':
    '{register, select, tu {Ils appellent ça de l’accaparement. Moi, j’appelle ça de la miséricorde. Porte-le à qui en a besoin, et tiens-le à l’abri du regard des inspecteurs.} other {Ils appellent ça de l’accaparement. Moi, j’appelle ça de la miséricorde. Portez-le à qui en a besoin, et tenez-le à l’abri du regard des inspecteurs.}}',
  'game.config.okonkwo.gave.1':
    '{register, select, tu {Prends ceci. Les malades ne demandent pas dans quelle zone ils sont nés.} other {Prenez ceci. Les malades ne demandent pas dans quelle zone ils sont nés.}}',
  'game.config.okonkwo.gave.2':
    '{register, select, tu {Quelques médicaments pour la route. Va avec Dieu, et avec prudence.} other {Quelques médicaments pour la route. Allez avec Dieu, et avec prudence.}}',
  'game.config.okonkwo.gaveExtra.0':
    'Plus que d’habitude aujourd’hui. Le Seigneur pourvoit, et les donateurs aussi, semble-t-il.',
  'game.config.okonkwo.gaveExtra.1':
    '{register, select, tu {Prends ce dont nous pouvons nous passer. Quelqu’un, là-bas, en a plus besoin que nos étagères.} other {Prenez ce dont nous pouvons nous passer. Quelqu’un, là-bas, en a plus besoin que nos étagères.}}',
  'game.config.okonkwo.noRoom.0':
    '{register, select, tu {J’avais des médicaments pour toi, mais ta soute est pleine. La prochaine fois, garde un peu de place pour la miséricorde.} other {J’avais des médicaments pour vous, mais votre soute est pleine. La prochaine fois, gardez un peu de place pour la miséricorde.}}',
  'game.config.okonkwo.noRoom.1':
    'Pas de place ? Alors ces provisions restent ici, où elles feront tout autant de bien.',
};

export default FR;
