/**
 * @fileoverview Simplified Chinese messages for encounter results, failed saves, and Father
 * Okonkwo's gifts.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'game.combat.nothingToJettison': '货舱里没有可抛弃的货物',
  'game.combat.modifier.poorEngine': '引擎状况不佳',
  'game.combat.modifier.goodKarma': '善名在外',
  'game.combat.modifier.badKarma': '恶名在外',
  'game.combat.modifier.crew':
    '{tier, select, weak {弱小海盗} moderate {普通海盗} strong {强悍海盗} other {危险海盗}}',
  'game.combat.modifier.source':
    '{name}（{kind, select, quirk {怪癖} other {升级}}）',
  'game.combat.evasive.success': '你以规避机动成功甩掉了海盗。',
  'game.combat.evasive.lucky': '幸运之船在最后关头显灵，帮你甩掉了海盗。',
  'game.combat.evasive.failure': '规避机动失败。海盗击中了你的船体。',
  'game.combat.returnFire.success':
    '你击退了海盗，但也挨了几炮。船体上添了新的弹痕。',
  'game.combat.returnFire.lucky': '幸运之船显灵，战局转向对你有利。',
  'game.combat.returnFire.failure': '还击失败。海盗登船，把货舱洗劫一空。',
  'game.combat.dumpCargo': '你抛下货物引开海盗，安全脱身。',
  'game.combat.distressCall.success': '巡逻队响应呼救，赶走了海盗。',
  'game.combat.distressCall.lucky': '幸运之船在最后关头显灵，增强了求救信号。',
  'game.combat.distressCall.failure':
    '巡逻队没有回应。海盗趁你等待时发动了攻击。',
  'game.danger.noEncounter': '当前没有遭遇',
  'game.danger.notAChoice': '此处不能选择“{choice}”',
  'game.danger.doneTalking': '对方不想再谈了。',
  'game.inspection.bribeUnaffordable': '信用点不足，无法行贿',
  'game.inspection.cooperate':
    '{finding, select, hidden {他们发现了暗舱。这下要破费了。} restricted {检查员的脸色沉了下来。管制货物。罚款是免不了了。} other {检查完毕。一切正常。检查员赞许地点了点头。}}',
  'game.inspection.bribeAccepted':
    '检查员收下你的信用点，挥手放行。你怀疑这事不会真的不留记录。',
  'game.inspection.bribeRefused':
    '检查员拒绝了你的信用点，以企图行贿对你处以罚款，并下令全面检查。{finding, select, hidden {他们发现了暗舱。这下要破费了。} restricted {检查员的脸色沉了下来。管制货物。罚款是免不了了。} other {没有查出别的问题。}}',
  'game.inspection.flee':
    '你猛推油门，冲了出去。紧急加速消耗了燃料，震得船体嘎吱作响。',
  'game.inspection.fleeCaught':
    '你猛推油门，但巡逻艇紧追不舍。你因抗拒检查被罚款，检查员下令全面检查。{finding, select, hidden {他们发现了暗舱。这下要破费了。} restricted {检查员的脸色沉了下来。管制货物。罚款是免不了了。} other {没有查出别的问题。}}',
  'game.distress.noFuel': '燃料不足，无法前往救援',
  'game.distress.noLifeSupport': '维生系统余量不足，无法前往救援',
  'game.distress.respond':
    '你帮助遇险船只修好了引擎。对方十分感激，并为你的援助支付了报酬。',
  'game.distress.ignore':
    '你无视了求救信号，继续赶路。这个决定压在你的良心上。',
  'game.distress.loot': '你把遇险船只的零件拆了个精光。船员们会记住你的背叛。',
  'game.outcome.holdFull': '货舱已满——没能打捞到任何东西。',
  'game.outcome.partialFit':
    '{total, plural, other {共{total, number}单位}}，只装下了{fitted, number}单位。',
  'game.save.suspended':
    '存档已在另一个标签页中更改，此标签页已停止保存。重新加载即可在此继续。',
  'game.save.failed': '保存失败——游戏进度可能丢失',
  'game.config.okonkwo.gave.0':
    '他们说这是囤积。我说这是慈悲。带给需要它的人吧，别让检查员瞧见。',
  'game.config.okonkwo.gave.1': '拿去吧。病人不会问自己生在哪个区域。',
  'game.config.okonkwo.gave.2':
    '带点药品上路吧。愿上帝与{register, select, tu {你} other {您}}同行，路上小心。',
  'game.config.okonkwo.gaveExtra.0':
    '今天比平时多一些。上帝自会供给，看来捐助者也是。',
  'game.config.okonkwo.gaveExtra.1':
    '我们能匀出来的，都拿去吧。外面有人比我们的货架更需要它。',
  'game.config.okonkwo.noRoom.0':
    '我给{register, select, tu {你} other {您}}备了药品，可{register, select, tu {你} other {您}}的货舱满了。下次，给慈悲留点地方吧。',
  'game.config.okonkwo.noRoom.1':
    '没有空位？那药品就留在这里吧，一样能派上用场。',
};
export default ZH_HANS;
