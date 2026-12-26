/** @fileoverview Simplified Chinese messages for Cole's credit line. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'finance.panel.close': '关闭财务面板',
  'finance.panel.title': '科尔信贷',
  'finance.panel.debtOverview': '债务概况',
  'finance.panel.outstanding': '未偿还：',
  'finance.panel.withholding': '抽成：',
  'finance.panel.withholdingRate': '交易利润和委托报酬的{percent, number}%',
  'finance.panel.interest': '利息：',
  'finance.panel.interestRate':
    '每{period, plural, =1 {天} other {#天}}{percent, number}%',
  'finance.panel.interestRateWithGoodwill':
    '每{period, plural, =1 {天} other {#天}}{percent, number}%（科尔赏识，−{discount, number}%）',
  'finance.panel.nextInterest': '下次计息：',
  'finance.panel.notApplicable': '无',
  'finance.panel.coleAttention': '科尔的关注度：',
  'finance.panel.heatLow': '低',
  'finance.panel.heatMedium': '中',
  'finance.panel.heatHigh': '高',
  'finance.panel.heatCritical': '极高',
  'finance.panel.heat': '{tier}（{heat, number}/{max, number}）',
  'finance.panel.nextCheckIn': '下次核查：',
  'finance.panel.checkInPaid': '{days, plural, other {#天}} · 已还款',
  'finance.panel.checkInUnpaid': '{days, plural, other {#天}} · 尚未还款',
  'finance.panel.checkInAdvice':
    '每次核查前都要还一些。错过核查会提高科尔的关注度，抽成和利息也会随之上涨。还得越多，他消气越快。',
  'finance.panel.makePayment': '还款',
  'finance.panel.earlyRepaymentFee': '提前还款：收取{percent, number}%手续费。',
  'finance.panel.pay': '还{amount}',
  'finance.panel.payWithFee': '还{amount}{fee}',
  'finance.panel.tierFee': '（+{fee}手续费）',
  'finance.panel.payAll': '全部还款（{amount}）',
  'finance.panel.payAllWithFee': '全部还款（{amount} {fee}）',
  'finance.panel.payAllFee': '+{fee}手续费',
  'finance.panel.emergencyCredit': '紧急贷款',
  'finance.panel.borrowWarning': '借款会提高抽成，并引起科尔的关注。',
  'finance.panel.available': '可借：',
  'finance.panel.upTo': '最多{amount}',
  'finance.panel.borrow': '借{amount}',
  'finance.panel.borrowed': '已向科尔借款{amount}',
  'finance.panel.paidInFull': '债务已全部还清！',
  'finance.panel.paid': '已还款{amount}',
  'finance.panel.paidWithFee': '已还款{amount}（+{fee}手续费）',
};
export default ZH_HANS;
