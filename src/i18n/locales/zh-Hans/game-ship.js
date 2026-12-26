/**
 * @fileoverview Simplified Chinese messages for trading, ship, repair, and navigation
 * results.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'game.trade.invalidQuantity': '数量必须为正整数',
  'game.trade.noMarketPrice': '此货物没有市场价格',
  'game.trade.insufficientCredits': '信用点不足',
  'game.trade.noCargoSpace': '货舱空间不足',
  'game.trade.invalidStack': '无效的货物批次',
  'game.trade.jobCargo': '委托货物不能出售',
  'game.trade.notEnoughInStack': '该批货物数量不足',
  'game.trade.noFence': '这里没有销赃人愿意收购',
  'game.ship.refuel.notPositive': '加注量必须大于零',
  'game.ship.refuel.beyondCapacity': '加注量不能超过燃料上限{max}',
  'game.ship.refuel.insufficientCredits': '信用点不足，无法加注燃料',
  'game.ship.repair.invalidSystem': '无效的系统类型',
  'game.ship.repair.notPositive': '维修量必须大于零',
  'game.ship.repair.atMax': '该系统状况已达最佳',
  'game.ship.repair.insufficientCredits': '信用点不足，无法维修',
  'game.ship.repair.exceedsMax': '维修量超过状况上限',
  'game.ship.repair.allAtMax': '所有系统状况均已达最佳',
  'game.ship.repair.insufficientCreditsAll': '信用点不足，无法全面维修',
  'game.ship.repair.notCritical':
    '{system, select, hull {船体} engine {引擎} other {维生系统}}并未严重受损',
  'game.ship.repair.canAffordStandard': '你付得起常规维修的费用',
  'game.ship.repair.donateOnce': '每个系统只能拆用一次',
  'game.ship.repair.invalidDonor': '无效的拆用系统类型',
  'game.ship.repair.donateToItself':
    '{system, select, hull {船体} engine {引擎} other {维生系统}}不能拆自己来修自己',
  'game.ship.repair.donationNotPositive': '拆用量必须大于零',
  'game.ship.repair.donorCritical':
    '{system, select, hull {船体} engine {引擎} other {维生系统}}严重受损，不能拆用',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {船体} engine {引擎} other {维生系统}}会低于最低安全状况',
  'game.ship.repair.donationShort':
    '拆用总量（{donated}）不足——至少需要{required}',
  'game.ship.repair.requiresTrusted': '需要达到“信赖”关系（当前：{tier}）',
  'game.ship.repair.freeUsed': '本次到访已经使用过免费维修',
  'game.ship.repair.invalidHullPercent': '无效的船体损伤百分比',
  'game.ship.repair.noHullDamage': '船体没有需要修复的损伤',
  'game.ship.repair.freeRepaired': '已修复{percent}%船体损伤',
  'game.ship.quirk.unknown': '未知的怪癖',
  'game.ship.quirk.alreadyInstalled': '已有此怪癖',
  'game.ship.quirk.notInstalled': '没有此怪癖',
  'game.ship.upgrade.unknown': '未知的升级',
  'game.ship.upgrade.alreadyInstalled': '此升级已安装',
  'game.ship.upgrade.notInstalled': '此升级未安装',
  'game.ship.upgrade.installed': '已安装',
  'game.ship.warning.hull': '跃迁时可能丢失货物',
  'game.ship.warning.engine': '跃迁可能失败——建议立即维修',
  'game.ship.warning.lifeSupport': '状况危急——需要紧急维修',
  'game.ship.cargo.notEnoughInCargo': '货舱中数量不足',
  'game.ship.cargo.noHiddenSpace': '暗舱空间不足',
  'game.ship.cargo.notEnoughInHidden': '暗舱中数量不足',
  'game.ship.cargo.noRegularSpace': '普通货舱空间不足',
  'game.ship.cargo.abandonMission': '请改为放弃委托',
  'game.ship.cargo.notEnoughGood': '{good}不足。',
  'game.nav.alreadyJumping': '正在跃迁',
  'game.unexpectedError': '出了点问题。如果游戏运行异常，请重新加载页面。',
  'game.nav.encounterBeforeJump': '请先处理完遭遇，再进行跃迁',
  'game.nav.encounterBeforeDock': '请先处理完遭遇，再停靠',
  'game.nav.notDocked': '请先停靠空间站',
  'game.nav.noStation': '这里没有空间站',
  'game.nav.noConnection': '没有通往该星系的虫洞连接。请先跃迁到相连的星系。',
  'game.nav.invalidSystem': '无效的星系编号',
  'game.nav.insufficientFuel':
    '燃料不足，无法进行此次跃迁。请到空间站加注燃料。',
  'game.nav.criticalSystem':
    '{system, select, hull {船体} engine {引擎} other {维生系统}}（{value}%）',
  'game.nav.criticalDamage': '{systems}严重受损。出发前必须维修。',
  'game.nav.starKind':
    '{kind, select, mainSequence {主序星} redDwarf {红矮星} whiteDwarf {白矮星} brownDwarf {褐矮星} other {恒星}}',
  'game.ship.failure.notAChoice': '此处不能选择“{choice}”',
  'game.ship.failure.luckDidNotUndo': '运气没能化解这次故障',
  'game.ship.failure.callForHelpCredits': '信用点不足，无法呼叫救援',
  'game.ship.failure.hullBreach':
    '检测到船体破裂！应急舱壁已关闭，但货舱的东西全被抽进了太空。',
  'game.ship.failure.restartSuccess':
    '紧急重启成功！引擎恢复运转，但状况有所恶化。',
  'game.ship.failure.restartFailed': '紧急重启失败。引擎状况恶化，你仍然被困。',
  'game.ship.failure.callForHelp':
    '救援拖船赶到，修好了你的引擎。你付了服务费，也耽误了时间。',
  'game.ship.failure.juryRigSuccess':
    '临时抢修成功！凑合的办法让引擎重新转了起来。',
  'game.ship.failure.juryRigFailed': '临时抢修失败。引擎状况恶化，你仍然被困。',
  'game.ship.failure.lifeSupport':
    '维生系统告急！备用系统已启动，但整体状况有所恶化。',
  'game.ship.effect.fuelConsumption':
    '燃料消耗：{value, number, ::sign-except-zero}%',
  'game.ship.effect.hullDegradation':
    '船体损耗：{value, number, ::sign-except-zero}%',
  'game.ship.effect.lifeSupportDrain':
    '维生系统损耗：{value, number, ::sign-except-zero}%',
  'game.ship.effect.npcRepGain':
    '好感度提升：{value, number, ::sign-except-zero}%',
  'game.ship.effect.fuelCapacity':
    '燃料上限：{value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    '货舱容量：{value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    '暗舱容量：{value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility': '可查看相连星系的经济事件',
  'game.ship.effect.evasiveChance':
    '甩掉海盗或海关的几率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.distressChance':
    '遇到求救信号的几率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.combatHullDamage':
    '战斗船体损伤：{value, number, ::sign-except-zero}%',
  'game.ship.effect.luckyNegate':
    '化解战斗失利或机械故障的几率：{value, number, ::sign-except-zero}%，受善恶值影响',
  'game.ship.effect.pirateEncounterChance':
    '遭遇海盗的几率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.salvageChance':
    '发现残骸的几率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.hiddenCargoDiscovery':
    '暗舱货物被发现的几率：{value, number, ::sign-except-zero}%',
  'game.ship.effect.dumpCargoFuel':
    '抛货燃料消耗：{value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title}（{costs}）',
  'game.ship.failedJob.factionRep':
    '{faction, select, authorities {当局} traders {商人} outlaws {法外之徒} civilians {平民} other {{faction}}}声望{change, number, ::sign-except-zero}',
  'game.ship.failedJob.coleRep':
    '科尔好感度{change, number, ::sign-except-zero}',
  'game.ship.failedJob.heat': '关注度{change, number, ::sign-except-zero}',
  'game.ship.eventTimeLeft': '{days, plural, =0 {最后一天} other {剩余#天}}',
  'game.ship.date': '{year}-{month}-{day}',
};
export default ZH_HANS;
