/** @fileoverview German lines that any NPC's dialogue can use. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'dialogue.tip': '„{tip}“',
  'dialogue.actionFailed':
    'Dabei ist etwas schiefgegangen. Möglicherweise wurde die Aktion nicht ausgeführt.',
  'dialogue.noTip':
    'Im Moment habe ich leider keinen Tipp für {register, select, tu {dich} other {Sie}}.',
  'dialogue.region.ask': 'Wie ist es hier in der Gegend so?',
  'dialogue.region.back': 'Gut zu wissen.',
};
export default DE;
