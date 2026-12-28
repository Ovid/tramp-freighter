/** @fileoverview Japanese messages for the information broker. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'infoBroker.panel.close': '情報屋の画面を閉じる',
  'infoBroker.panel.title': '情報屋――{systemName}',
  'infoBroker.panel.sections': '情報屋のメニュー',
  'infoBroker.panel.purchaseTab': '情報を買う',
  'infoBroker.panel.marketDataTab': '市場データ',
  'infoBroker.panel.rumors': '市場の噂',
  'infoBroker.panel.rumorsDescription':
    '噂を買うと、相場や儲け話の手がかりが手に入ります。',
  'infoBroker.panel.buyRumor': '噂を買う（{cost}）',
  'infoBroker.panel.rumorPurchased': '噂を買いました',
  'infoBroker.panel.intelligence': '星系の情報',
  'infoBroker.panel.intelligenceDescription':
    '接続先の星系の、現在の市場価格を買えます。',
  'infoBroker.panel.noIntelligence': '情報を買える星系がありません。',
  'infoBroker.panel.intelligencePurchased': '{systemName}の情報を買いました',
  'infoBroker.panel.unknownSystem': '不明な星系',
  'infoBroker.panel.wasCost': '（通常{cost}）',
  'infoBroker.panel.current': '最新',
  'infoBroker.panel.purchase': '購入',
  'infoBroker.panel.discountApplied': 'NPC割引を適用中',
  'infoBroker.panel.discount':
    '{npcName}の厚意で、情報料が{percent}引きになります。',
  'infoBroker.panel.discountIncluded': '上記の価格はすべて割引後の金額です。',
  'infoBroker.panel.knownPrices': '既知の星系の今日の価格',
  'infoBroker.panel.noMarketData':
    '市場データがありません。情報を買うか、星系を訪れて価格を集めてください。',
  'infoBroker.panel.back': 'ステーションに戻る',
  'infoBroker.source.visited': '訪問済み',
  'infoBroker.source.broker': '情報屋',
  'infoBroker.source.orbit': '軌道上のみ',
  'infoBroker.source.unknown': '不明',
  'infoBroker.visit.neverDocked': '訪問済み、ドッキングは未経験',
  'infoBroker.visit.noData': '価格データなし',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {現在の価格} other {最後の訪問：#日前}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {現在の価格} other {情報の購入：#日前}}',
};
export default JA;
