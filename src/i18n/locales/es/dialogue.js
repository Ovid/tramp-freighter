/** @fileoverview Spanish lines that any NPC's dialogue can use. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'dialogue.tip': '—{tip}',
  'dialogue.actionFailed':
    'Algo salió mal con esa petición. Puede que no se haya completado.',
  'dialogue.noTip':
    '{register, select, tu {La verdad, ahora mismo no tengo ningún consejo para ti.} other {La verdad, ahora mismo no tengo ningún consejo para usted.}}',
  'dialogue.region.ask': '¿Cómo son las cosas por aquí?',
  'dialogue.region.back': 'Bueno es saberlo.',
};
export default ES;
