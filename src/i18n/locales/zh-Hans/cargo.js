/** @fileoverview Simplified Chinese messages for the cargo manifest and cargo storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ZH_HANS = {
  'cargo.units': '{count, plural, other {#单位}}',
  'cargo.perUnit': '{price}/单位',
  'cargo.capacity': '容量：',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity}单位',
  'cargo.empty': '没有货物',
  'cargo.age': '{days, plural, =0 {今天} other {#天前}}',
  'cargo.stack.qty': '数量：{qty}',
  'cargo.stack.qtyAndPrice': '数量：{qty} | 买入价：{price}/单位',
  'cargo.manifest.close': '关闭货物清单',
  'cargo.manifest.title': '货物清单——{ship}',
  'cargo.manifest.capacitySplit': '（货物{cargo} + 乘客{passengers}）',
  'cargo.manifest.passengers': '乘客',
  'cargo.manifest.type': '类型：',
  'cargo.manifest.passengerType':
    '{type, select, refugee {难民} business {商务人士} wealthy {富豪} scientist {科学家} family {家庭} other {未知}}',
  'cargo.manifest.cargoSpace': '占用货舱：',
  'cargo.manifest.destination': '目的地：',
  'cargo.manifest.satisfaction': '满意度：',
  'cargo.manifest.cargo': '货物',
  'cargo.manifest.hiddenCompartment': '暗舱',
  'cargo.manifest.totalValue': '总价值：',
  'cargo.manifest.illegal': '违法：在任何星系都会被海关没收',
  'cargo.manifest.restricted': '在此受管制：可能被海关没收',
  'cargo.manifest.quantity': '数量：',
  'cargo.manifest.purchasedAt': '买入地点：',
  'cargo.manifest.purchasePrice': '买入价：',
  'cargo.manifest.purchased': '买入时间：',
  'cargo.manifest.currentValue': '当前价值：',
  'cargo.jettison.button': '抛弃',
  'cargo.jettison.label': '抛弃{good}',
  'cargo.jettison.labelHidden': '从暗舱抛弃{good}',
  'cargo.jettison.units': '抛弃数量',
  'cargo.jettison.confirm': '确认抛弃',
  'cargo.storage.emptyStore': '没有可以寄存的货物',
  'cargo.storage.emptyRetrieve': '货舱没有空间',
  'cargo.storage.oneLess':
    '少{mode, select, store {寄存} other {取回}}一单位以{price, number}信用点买入的{good}',
  'cargo.storage.oneMore':
    '多{mode, select, store {寄存} other {取回}}一单位以{price, number}信用点买入的{good}',
  'cargo.storage.asManyAsFit':
    '尽量多{mode, select, store {寄存} other {取回}}以{price, number}信用点买入的{good}',
  'cargo.storage.max': '最多',
  'cargo.storage.jobCargo': '委托货物（无法寄存）',
  'cargo.storage.selectedStore': '已选：{selected} / {limit}（已寄存{stored}）',
  'cargo.storage.selectedRetrieve': '已选：{selected} / {limit}（货舱空间）',
  'cargo.storage.favorWarning':
    '寄存会用掉{npc}的人情：{days, plural, other {#天}}内无法再向其寄存货物或借款。',
  'cargo.storage.confirm':
    '{mode, select, store {寄存} other {取回}}{count, plural, other {#单位}}',
};
export default ZH_HANS;
