/** @fileoverview Simplified Chinese messages for the job board and job completion. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'jobs.board.close': '关闭委托板',
  'jobs.board.title': '委托板',
  'jobs.board.accepted': '已接受——{title}',
  'jobs.board.priority': '优先',
  'jobs.board.passengerType':
    '{type, select, refugee {难民} business {商务人士} wealthy {富豪} scientist {科学家} family {家庭} other {{type}}}',
  'jobs.board.passengerLine': '“{line}”',
  'jobs.board.spaceRequired': '所需空间：{count, plural, other {#单位}}',
  'jobs.board.cargo': '货物：{quantity}单位{good}',
  'jobs.board.deliver': '送达：{quantity}单位{good}',
  'jobs.board.discreet': '低调运送',
  'jobs.board.deadline': '期限：{count, plural, other {#天}}',
  'jobs.board.pays': '报酬：{credits}',
  'jobs.board.saturatedTitle': '这条航线上货船太多——报酬降低',
  'jobs.board.saturatedLabel': '报酬降低：这条航线上货船太多',
  'jobs.board.onTimeBonus': '按时送达加{percent}%',
  'jobs.board.failureCost':
    '逾期或放弃：支付{fee}违约金，{days, plural, other {#天}}内无法在此接委托。',
  'jobs.board.accept': '接受',
  'jobs.board.banned':
    '站长还记得你没完成的那份合同。{days, plural, other {#天}}之内，这里没有你的活儿。',
  'jobs.board.empty': '暂无合同。明天再来看看。',
  'jobs.board.back': '返回空间站',
  'jobs.route.direct': '1次跃迁——直达',
  'jobs.route.multi': '{hops, plural, other {#次跃迁}}——约{days}天航程',
  'jobs.feasibility.impossible': '很可能无法按期完成',
  'jobs.feasibility.tight': '期限紧张',
  'jobs.complete.title': '委托完成！',
  'jobs.complete.disembarks': '{name}下船了。',
  'jobs.complete.satisfaction': '满意度：{value}%（{label}）',
  'jobs.complete.satisfaction.verySatisfied': '非常满意',
  'jobs.complete.satisfaction.satisfied': '满意',
  'jobs.complete.satisfaction.neutral': '一般',
  'jobs.complete.satisfaction.dissatisfied': '不满意',
  'jobs.complete.satisfaction.veryDissatisfied': '非常不满意',
  'jobs.complete.payment': '报酬：',
  'jobs.complete.unpaid': '无报酬。科尔好感度+{rep}',
  'jobs.complete.fareCut': '因满意度低，船费已扣减',
  'jobs.complete.onTimeBonus': '含按时送达奖金',
  'jobs.complete.coleCut': '科尔抽成：-{amount}（不抵扣债务）',
  'jobs.complete.youReceive': '你实得：{amount}',
  'jobs.complete.collect': '领取报酬',
};
export default ZH_HANS;
