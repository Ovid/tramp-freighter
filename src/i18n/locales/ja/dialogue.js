/** @fileoverview Japanese lines that any NPC's dialogue can use. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'dialogue.tip': '「{tip}」',
  'dialogue.actionFailed':
    '{register, select, tu {その頼みで問題が起きた。通っていないかもしれない。} other {そのお頼みで問題が起きました。通っていないかもしれません。}}',
  'dialogue.noTip':
    '{register, select, tu {実は、今は教えられることがない。} other {実は、今はお教えできることがありません。}}',
  'dialogue.region.ask':
    '{captainRegister, select, tu {このあたりはどんなところ？} other {このあたりはどんなところですか？}}',
  'dialogue.region.back':
    '{captainRegister, select, tu {覚えておく。} other {覚えておきます。}}',
};
export default JA;
