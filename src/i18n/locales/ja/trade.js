/** @fileoverview Japanese messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'trade.panel.close': '交易画面を閉じる',
  'trade.panel.title': '交易――{system}',
  'trade.panel.eventName': '{name}：',
  'trade.panel.eventDetail': '{description}（{timeLeft}）',
  'trade.panel.marketGoods': '市場の商品',
  'trade.panel.restricted': '規制品',
  'trade.panel.restrictedLabel': '規制品：{tooltip}',
  'trade.panel.restrictedTooltip':
    'この宙域では規制されています。税関検査で罰金や没収の恐れがあります。無法者に顔が利けば、ここの故買屋が高く買い取りますが、当局の目に留まります。',
  'trade.panel.dismissHint': '規制品の説明を閉じる',
  'trade.panel.gotIt': '了解',
  'trade.panel.buy': '買う（{count}）',
  'trade.panel.buyMax': '最大まで買う',
  'trade.panel.yourCargo': '積荷',
  'trade.panel.remaining': '（空き{remaining}）',
  'trade.panel.importBonus': '{npc}は輸入品を+{percent, number}%で買い取ります',
  'trade.panel.jobCargo': '依頼の貨物',
  'trade.panel.sell': '売る（{count}）',
  'trade.panel.sellAll': 'すべて売る（{count}）',
  'trade.panel.fence': '故買屋に売る（{count}）',
  'trade.panel.fenceAll': 'すべて故買屋に売る（{count}）',
  'trade.panel.moveToHidden': '隠し区画へ移す',
  'trade.panel.moveToRegular': '貨物室へ移す',
  'trade.panel.hiddenCargo': '隠し貨物',
  'trade.panel.show': '表示',
  'trade.panel.hide': '隠す',
  'trade.panel.hiddenCapacity': '隠し区画の容量：',
  'trade.panel.noHiddenCargo': '隠し貨物はありません',
  'trade.stack.details':
    '数量：{qty} | 仕入れ値：{price}/ユニット、{system}（{age}）',
  'trade.stack.unknownSystem': '不明な星系',
  'trade.profit.noMarket': 'この商品の市場はありません',
  'trade.profit.gain': '売値：{price}/ユニット | 利益：+{margin}/ユニット',
  'trade.profit.gainPercent':
    '売値：{price}/ユニット | 利益：+{margin}/ユニット（+{percent, number}%）',
  'trade.profit.loss':
    '売値：{price}/ユニット | 損失：-{loss}/ユニット（{percent, number}%）',
  'trade.profit.breakEven': '売値：{price}/ユニット | 損益なし',
  'trade.feedback.saleWithheld':
    '売上：{revenue} · コールの取り分：-{withheld} · 受取額：{receives}（借金は減りません）',
  'trade.feedback.fenced':
    '故買屋に{revenue}で売却{authority, plural, =0 {} other { · 当局の評判−#}}{cut, plural, =0 {} other { · コールの取り分：-{withheld} · 受取額：{receives}（借金は減りません）}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} other { · 当局の評判−#}}',
  'trade.fence.buttonLabel':
    '{label}、{credits}{authority, plural, =0 {} other {、当局からの評判が#下がる}}',
};
export default JA;
