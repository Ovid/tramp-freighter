/** @fileoverview Simplified Chinese messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': '一艘旧船，一身重债，一片待你穿越的星空',
  'view.orbit': '星图',
  'view.station': '空间站',
  'view.encounter': '遭遇',
  'view.pavonisRun': '孔雀座之行',
  'view.epilogue': '尾声',
  'title.continueGame': '继续游戏',
  'title.newGame': '新游戏',
  'title.version': 'v{version}',
  'title.loadError': '无法读取你的存档。开始新游戏会将其覆盖。',
  'title.loadError.corrupted': '存档文件已损坏，无法读取。',
  'title.loadError.incompatible':
    '存档由另一版本的游戏保存，当前版本无法读取。',
  'title.loadError.invalid': '存档包含当前版本不接受的数据。',
  'title.loadError.unreadable': '读取时出了问题。',
  'title.loadError.copyKept': '无法读取的存档已保留一份副本。',
  'title.loadError.download': '下载存档',
  'title.rejectedSave.discard': '删除副本',
  'title.rejectedSave.confirmDiscard':
    '副本将被永久删除。如果以后可能还需要，请先下载。',
  'title.rejectedSave.discardConfirm': '删除',
  'title.loadRepair.heading': '你的存档中有损坏的数据，已在读取时修复。',
  'title.loadRepair.credits': '信用点数据无法读取，已重置为零。',
  'title.loadRepair.stats': '部分累计统计数据无法读取，已重置为零。',
  'title.loadRepair.quirks': '已移除一项当前版本无法识别的飞船怪癖。',
  'title.loadRepair.upgrades': '已移除一项当前版本无法识别的升级。',
  'title.confirmNewGame.title': '开始新游戏',
  'title.confirmNewGame.message': '开始新游戏会覆盖现有存档。要继续吗？',
  'title.shipNaming.story':
    '你跑了多年货运，已经累了。你只想攒够信用点，找个清静的地方退休。可你的船又老又旧，你还欠着马库斯·科尔{debt}，利息越滚越多。',
  'title.shipNaming.inputLabel': '飞船的名字',
  'title.shipNaming.hint':
    '选填，最多{max, number}个字符。留空则命名为“{name}”。',
  'title.shipNaming.confirm': '确认',
  'common.ok': '确定',
  'common.cancel': '取消',
  'common.captain': '船长',
  'nav.distance': '{distance, number, ::.0}{unit}',
  'nav.distanceLy': '{distance, number, ::.0}光年',
  'nav.lightYears': '光年',
  'nav.lightYearsAbbr': '光年',
  'nav.connection.summary':
    '{distance, number, ::.0}光年 • {fuel}燃料 • {days}',
  'nav.connection.details': '{distance, number, ::.0}光年，{fuel}燃料，{days}',
  'common.percent': '{value, number}%',
  'common.credits': '₡{amount, number}',
  'common.creditRange': '₡{min, number}～₡{max, number}',
  'common.days': '{count, plural, other {#天}}',
  'cargo.salvaged': '打捞所得',
  'cargo.unknownOrigin': '未知',
  'danger.distress.description':
    '一艘民用船正在发出求救信号。引擎已经失灵，船上的人需要援助。',
  'danger.combat.fleeFailed': '规避机动失败。海盗击中了你的船体。',
};
export default ZH_HANS;
