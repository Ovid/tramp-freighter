/** @fileoverview Simplified Chinese messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'trade.panel.close': '关闭交易面板',
  'trade.panel.title': '交易 - {system}',
  'trade.panel.eventName': '{name}：',
  'trade.panel.eventDetail': '{description}（{timeLeft}）',
  'trade.panel.marketGoods': '市场商品',
  'trade.panel.restricted': '管制',
  'trade.panel.restrictedLabel': '管制：{tooltip}',
  'trade.panel.restrictedTooltip':
    '在该区域受管制。海关检查时可能被罚款和没收。如果法外之徒认识你，这里的销赃人会出更高的价，但当局也会注意到。',
  'trade.panel.dismissHint': '关闭管制货物说明',
  'trade.panel.gotIt': '知道了',
  'trade.panel.buy': '买入{count}',
  'trade.panel.buyMax': '买入最多',
  'trade.panel.yourCargo': '你的货物',
  'trade.panel.remaining': '（剩余{remaining}）',
  'trade.panel.importBonus': '{npc}收购进口货物加价{percent, number}%',
  'trade.panel.jobCargo': '委托货物',
  'trade.panel.sell': '卖出{count}',
  'trade.panel.sellAll': '全部卖出（{count}）',
  'trade.panel.fence': '销赃{count}',
  'trade.panel.fenceAll': '全部销赃（{count}）',
  'trade.panel.moveToHidden': '移入暗舱',
  'trade.panel.moveToRegular': '移回货舱',
  'trade.panel.hiddenCargo': '暗舱货物',
  'trade.panel.show': '显示',
  'trade.panel.hide': '隐藏',
  'trade.panel.hiddenCapacity': '暗舱容量：',
  'trade.panel.noHiddenCargo': '暗舱内没有货物',
  'trade.stack.details':
    '数量：{qty} | 买入价：{price}/单位，{system}（{age}）',
  'trade.stack.unknownSystem': '未知星系',
  'trade.profit.noMarket': '此货物没有市场',
  'trade.profit.gain': '卖出价：{price}/单位 | 利润：+{margin}/单位',
  'trade.profit.gainPercent':
    '卖出价：{price}/单位 | 利润：+{margin}/单位（+{percent, number}%）',
  'trade.profit.loss':
    '卖出价：{price}/单位 | 亏损：-{loss}/单位（{percent, number}%）',
  'trade.profit.breakEven': '卖出价：{price}/单位 | 盈亏平衡',
  'trade.feedback.saleWithheld':
    '收入：{revenue} · 科尔抽成：-{withheld} · 你实得：{receives}（不抵扣债务）',
  'trade.feedback.fenced':
    '销赃所得{revenue}{authority, plural, =0 {} other { · 当局声望−#}}{cut, plural, =0 {} other { · 科尔抽成：-{withheld} · 你实得：{receives}（不抵扣债务）}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} other { · 当局声望−#}}',
  'trade.fence.buttonLabel':
    '{label}，得{credits}{authority, plural, =0 {} other {，当局声望降低#}}',
};
export default ZH_HANS;
