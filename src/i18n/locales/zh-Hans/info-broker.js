/** @fileoverview Simplified Chinese messages for the information broker. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'infoBroker.panel.close': '关闭情报商面板',
  'infoBroker.panel.title': '情报商 - {systemName}',
  'infoBroker.panel.sections': '情报商栏目',
  'infoBroker.panel.purchaseTab': '购买情报',
  'infoBroker.panel.marketDataTab': '市场数据',
  'infoBroker.panel.rumors': '市场传闻',
  'infoBroker.panel.rumorsDescription': '买一条传闻，了解行情和商机的线索。',
  'infoBroker.panel.buyRumor': '购买传闻（{cost}）',
  'infoBroker.panel.rumorPurchased': '已购买传闻',
  'infoBroker.panel.intelligence': '星系情报',
  'infoBroker.panel.intelligenceDescription': '购买相连星系的当前市场价格。',
  'infoBroker.panel.noIntelligence': '没有可购买情报的星系。',
  'infoBroker.panel.intelligencePurchased': '已购买{systemName}的情报',
  'infoBroker.panel.unknownSystem': '未知星系',
  'infoBroker.panel.wasCost': '（原价{cost}）',
  'infoBroker.panel.current': '已是最新',
  'infoBroker.panel.purchase': '购买',
  'infoBroker.panel.discountApplied': '已享受人物折扣',
  'infoBroker.panel.discount': '{npcName}为你的情报服务减免{percent}。',
  'infoBroker.panel.discountIncluded': '以上价格均已包含此折扣。',
  'infoBroker.panel.knownPrices': '已知星系今日价格',
  'infoBroker.panel.noMarketData':
    '没有市场数据。购买情报或造访星系即可获得价格信息。',
  'infoBroker.panel.back': '返回空间站',
  'infoBroker.source.visited': '亲自到访',
  'infoBroker.source.broker': '情报商',
  'infoBroker.source.orbit': '仅到过轨道',
  'infoBroker.source.unknown': '未知',
  'infoBroker.visit.neverDocked': '到访过但从未停靠',
  'infoBroker.visit.noData': '没有价格数据',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {当前价格} other {上次到访：#天前}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {当前价格} other {情报购于#天前}}',
};
export default ZH_HANS;
