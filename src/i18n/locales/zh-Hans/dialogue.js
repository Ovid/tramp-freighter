/** @fileoverview Simplified Chinese lines that any NPC's dialogue can use. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'dialogue.tip': '“{tip}”',
  'dialogue.actionFailed': '这个请求出了点问题，可能没有生效。',
  'dialogue.noTip':
    '说实话，我现在没什么消息可以告诉{register, select, tu {你} other {您}}。',
  'dialogue.region.ask': '这一带是什么样的地方？',
  'dialogue.region.back': '知道了。',
};
export default ZH_HANS;
