/** @fileoverview Simplified Chinese messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'shipLoss.rescued.title': '获救',
  'shipLoss.died.title': '与船同殒',
  'shipLoss.system':
    '{system, select, hull {船体撑不住了。} engine {引擎彻底失灵了。} other {维生系统彻底失灵了。}}',
  'shipLoss.cause.jump': '飞船在跃迁至{system}途中失事。',
  'shipLoss.cause.fleePirates': '飞船在{system}躲避海盗时失事。',
  'shipLoss.cause.fightPirates': '飞船在{system}与海盗交战时失事。',
  'shipLoss.cause.fleeCustoms': '飞船在{system}逃避海关时失事。',
  'shipLoss.rescued.tow':
    '救援队把你的飞船拖了回来。钱是马库斯·科尔付的，他等着你还。',
  'shipLoss.bill.title': '代价',
  'shipLoss.bill.cargo': '损失的货物：',
  'shipLoss.bill.cargoItem': '{good}×{qty, number}',
  'shipLoss.bill.jobs': '失败的委托：',
  'shipLoss.bill.credits': '损失的信用点：',
  'shipLoss.bill.fine': '加入债务的罚款：',
  'shipLoss.bill.time': '耽误的时间：',
  'shipLoss.bill.interest': '新增利息：',
  'shipLoss.bill.tow': '拖船费：',
  'shipLoss.bill.stake': '借给你重新起步：',
  'shipLoss.bill.debt': '你现在欠科尔：',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': '应急修复至{percent, number}%：',
  'shipLoss.bill.missedCheckIn': '你错过了科尔的一次核查。',
  'shipLoss.bill.favorLapsed': '科尔托付的差事，你没有答复。',
  'shipLoss.bill.favorOffered': '科尔有件差事要托付给你。',
  'shipLoss.bill.defaulted': '你没有按时还清借款。出借人：{npc}。',
  'shipLoss.died.ship': '飞船：',
  'shipLoss.died.captain': '船长：',
  'shipLoss.died.system': '星系：',
};
export default ZH_HANS;
