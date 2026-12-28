/** @fileoverview Japanese messages for the job board and job completion. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'jobs.board.close': '依頼掲示板を閉じる',
  'jobs.board.title': '依頼掲示板',
  'jobs.board.accepted': '受注しました――{title}',
  'jobs.board.priority': '優先',
  'jobs.board.passengerType':
    '{type, select, refugee {難民} business {ビジネス客} wealthy {富裕層} scientist {科学者} family {家族連れ} other {{type}}}',
  'jobs.board.passengerLine': '「{line}」',
  'jobs.board.spaceRequired': '必要な空き：{count, plural, other {#ユニット}}',
  'jobs.board.cargo': '貨物：{good}{quantity}ユニット',
  'jobs.board.deliver': '輸送品：{good}{quantity}ユニット',
  'jobs.board.discreet': '内密の輸送',
  'jobs.board.deadline': '期限：{count, plural, other {#日}}',
  'jobs.board.pays': '報酬：{credits}',
  'jobs.board.saturatedTitle': 'この航路は運び手が多く、報酬が下がっています',
  'jobs.board.saturatedLabel': '報酬減額：この航路は運び手が多すぎます',
  'jobs.board.onTimeBonus': '期限内の到着で+{percent}%',
  'jobs.board.failureCost':
    '期限切れや放棄の場合：違約金{fee}、ここで{days, plural, other {#日間}}依頼を受けられません。',
  'jobs.board.accept': '引き受ける',
  'jobs.board.banned':
    '所長は、果たされなかった契約を忘れていません。ここではあと{days, plural, other {#日間}}依頼を受けられません。',
  'jobs.board.empty': '今は依頼がありません。明日また確認してください。',
  'jobs.board.back': 'ステーションに戻る',
  'jobs.route.direct': '1ジャンプ――直行',
  'jobs.route.multi': '{hops, plural, other {#ジャンプ}}――約{days}日',
  'jobs.feasibility.impossible': '期限内はほぼ不可能',
  'jobs.feasibility.tight': '期限が厳しい',
  'jobs.complete.title': '依頼完了！',
  'jobs.complete.disembarks': '{name}が下船しました。',
  'jobs.complete.satisfaction': '満足度：{value}%（{label}）',
  'jobs.complete.satisfaction.verySatisfied': '大満足',
  'jobs.complete.satisfaction.satisfied': '満足',
  'jobs.complete.satisfaction.neutral': '普通',
  'jobs.complete.satisfaction.dissatisfied': '不満',
  'jobs.complete.satisfaction.veryDissatisfied': '非常に不満',
  'jobs.complete.payment': '報酬：',
  'jobs.complete.unpaid': '報酬なし。コールからの評判+{rep}',
  'jobs.complete.fareCut': '満足度が低いため運賃を減額',
  'jobs.complete.onTimeBonus': '期限内到着のボーナスを含む',
  'jobs.complete.coleCut': 'コールの取り分：-{amount}（借金は減りません）',
  'jobs.complete.youReceive': '受取額：{amount}',
  'jobs.complete.collect': '報酬を受け取る',
};
export default JA;
