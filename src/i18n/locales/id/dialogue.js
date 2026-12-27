/** @fileoverview Indonesian lines that any NPC's dialogue can use. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ID = {
  'dialogue.tip': '“{tip}”',
  'dialogue.actionFailed':
    'Ada masalah dengan permintaan itu. Mungkin tidak berhasil diproses.',
  'dialogue.noTip':
    'Sebenarnya, sekarang tidak ada kiat yang bisa {register, select, tu {kubagikan} other {saya bagikan}}.',
  'dialogue.region.ask': 'Daerah sini seperti apa?',
  'dialogue.region.back': 'Oh, begitu.',
};
export default ID;
