/** @fileoverview Japanese messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'shipLoss.rescued.title': '救助',
  'shipLoss.died.title': '船と運命をともに',
  'shipLoss.system':
    '{system, select, hull {船体が持ちこたえられませんでした。} engine {エンジンが完全に停止しました。} other {生命維持が完全に停止しました。}}',
  'shipLoss.cause.jump': '{system}へのジャンプで船は失われました。',
  'shipLoss.cause.fleePirates':
    '{system}で海賊から逃げる途中、船は失われました。',
  'shipLoss.cause.fightPirates': '{system}で海賊と戦い、船は失われました。',
  'shipLoss.cause.fleeCustoms':
    '{system}で税関から逃げる途中、船は失われました。',
  'shipLoss.rescued.tow':
    '救助隊が船を曳航してくれました。費用を払ったのはマーカス・コールで、返してもらうつもりです。',
  'shipLoss.bill.title': '代償',
  'shipLoss.bill.cargo': '失った貨物：',
  'shipLoss.bill.cargoItem': '{good}×{qty, number}',
  'shipLoss.bill.jobs': '失敗した依頼：',
  'shipLoss.bill.credits': '失ったクレジット：',
  'shipLoss.bill.fine': '借金に加わった罰金：',
  'shipLoss.bill.time': '経過した日数：',
  'shipLoss.bill.interest': '増えた利息：',
  'shipLoss.bill.tow': '曳航費：',
  'shipLoss.bill.stake': '再出発のための借り入れ：',
  'shipLoss.bill.debt': 'コールへの借金：',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': '{percent, number}%まで応急修理：',
  'shipLoss.bill.missedCheckIn': 'コールの返済確認に間に合いませんでした。',
  'shipLoss.bill.favorLapsed': 'コールの頼みに返事をしませんでした。',
  'shipLoss.bill.favorOffered': 'コールがあなたに頼みたいことがあるそうです。',
  'shipLoss.bill.defaulted':
    '借りたお金を期限までに返せませんでした。貸し手：{npc}。',
  'shipLoss.died.ship': '船：',
  'shipLoss.died.captain': '船長：',
  'shipLoss.died.system': '星系：',
};
export default JA;
