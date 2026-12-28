/** @fileoverview Japanese messages for Cole's credit line. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'finance.panel.close': '借金画面を閉じる',
  'finance.panel.title': 'コールの融資枠',
  'finance.panel.debtOverview': '借金の概要',
  'finance.panel.outstanding': '残高：',
  'finance.panel.withholding': '天引き：',
  'finance.panel.withholdingRate': '交易利益と依頼報酬の{percent, number}%',
  'finance.panel.interest': '利息：',
  'finance.panel.interestRate':
    '{period, plural, =1 {毎日} other {#日ごとに}}{percent, number}%',
  'finance.panel.interestRateWithGoodwill':
    '{period, plural, =1 {毎日} other {#日ごとに}}{percent, number}%（コールの厚意で−{discount, number}%）',
  'finance.panel.nextInterest': '次の利息：',
  'finance.panel.notApplicable': 'なし',
  'finance.panel.coleAttention': 'コールの警戒度：',
  'finance.panel.heatLow': '低',
  'finance.panel.heatMedium': '中',
  'finance.panel.heatHigh': '高',
  'finance.panel.heatCritical': '危険',
  'finance.panel.heat': '{tier}（{heat, number}/{max, number}）',
  'finance.panel.nextCheckIn': '次の返済確認：',
  'finance.panel.checkInPaid': '{days, plural, other {#日後}} · 返済済み',
  'finance.panel.checkInUnpaid': '{days, plural, other {#日後}} · 未返済',
  'finance.panel.checkInAdvice':
    '返済確認の前に、毎回いくらか返しましょう。返済がないとコールの警戒度が上がり、天引きと利息が増えます。返済額が大きいほど、早く機嫌が直ります。',
  'finance.panel.makePayment': '返済する',
  'finance.panel.earlyRepaymentFee':
    '早期返済には{percent, number}%の手数料がかかります。',
  'finance.panel.pay': '{amount}返済',
  'finance.panel.payWithFee': '{amount}返済{fee}',
  'finance.panel.tierFee': '（+手数料{fee}）',
  'finance.panel.payAll': '全額支払う（{amount}）',
  'finance.panel.payAllWithFee': '全額支払う（{amount} {fee}）',
  'finance.panel.payAllFee': '+手数料{fee}',
  'finance.panel.emergencyCredit': '緊急融資',
  'finance.panel.borrowWarning':
    '借り入れると天引きが増え、コールの警戒度が上がります。',
  'finance.panel.available': '借入可能：',
  'finance.panel.upTo': '{amount}まで',
  'finance.panel.borrow': '{amount}借りる',
  'finance.panel.borrowed': 'コールから{amount}借りました',
  'finance.panel.paidInFull': '借金を完済しました！',
  'finance.panel.paid': '{amount}を返済しました',
  'finance.panel.paidWithFee': '{amount}を返済しました（+手数料{fee}）',
};
export default JA;
