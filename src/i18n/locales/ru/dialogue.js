/** @fileoverview Russian lines that any NPC's dialogue can use. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'dialogue.tip': '—\u00a0{tip}',
  'dialogue.actionFailed':
    'С этой просьбой что-то пошло не так. Возможно, она не выполнена.',
  'dialogue.noTip':
    'По правде говоря, советов {register, select, tu {для тебя} other {для вас}} сейчас нет.',
  'dialogue.region.ask': 'Как тут вообще живётся?',
  'dialogue.region.back': 'Буду знать.',
};
export default RU;
