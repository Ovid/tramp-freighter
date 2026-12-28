/** @fileoverview Japanese messages for the cargo manifest and cargo storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const JA = {
  'cargo.units': '{count, plural, other {#ユニット}}',
  'cargo.perUnit': '{price}/ユニット',
  'cargo.capacity': '容量：',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity}ユニット',
  'cargo.empty': '積荷はありません',
  'cargo.age': '{days, plural, =0 {今日} other {#日前}}',
  'cargo.stack.qty': '数量：{qty}',
  'cargo.stack.qtyAndPrice': '数量：{qty} | 仕入れ値：{price}/ユニット',
  'cargo.manifest.close': '積荷目録を閉じる',
  'cargo.manifest.title': '積荷目録――{ship}',
  'cargo.manifest.capacitySplit': '（貨物{cargo}+乗客用{passengers}）',
  'cargo.manifest.passengers': '乗客',
  'cargo.manifest.type': '種別：',
  'cargo.manifest.passengerType':
    '{type, select, refugee {難民} business {ビジネス客} wealthy {富裕層} scientist {科学者} family {家族連れ} other {不明}}',
  'cargo.manifest.cargoSpace': '使用スペース：',
  'cargo.manifest.destination': '目的地：',
  'cargo.manifest.satisfaction': '満足度：',
  'cargo.manifest.cargo': '貨物',
  'cargo.manifest.hiddenCompartment': '隠し区画',
  'cargo.manifest.totalValue': '総額：',
  'cargo.manifest.illegal': '違法：どの星系でも税関に没収されます',
  'cargo.manifest.restricted': '当地の規制品：税関に没収される恐れがあります',
  'cargo.manifest.quantity': '数量：',
  'cargo.manifest.purchasedAt': '仕入れ先：',
  'cargo.manifest.purchasePrice': '仕入れ値：',
  'cargo.manifest.purchased': '仕入れ日：',
  'cargo.manifest.currentValue': '現在の価値：',
  'cargo.jettison.button': '投棄',
  'cargo.jettison.label': '{good}を投棄',
  'cargo.jettison.labelHidden': '隠し区画の{good}を投棄',
  'cargo.jettison.units': '投棄するユニット数',
  'cargo.jettison.confirm': '投棄を確定',
  'cargo.storage.emptyStore': '預けられる積荷がありません',
  'cargo.storage.emptyRetrieve': '貨物室に空きがありません',
  'cargo.storage.oneLess':
    '{price, number}クレジットで仕入れた{good}を{mode, select, store {預ける} other {引き取る}}数を1減らす',
  'cargo.storage.oneMore':
    '{price, number}クレジットで仕入れた{good}を{mode, select, store {預ける} other {引き取る}}数を1増やす',
  'cargo.storage.asManyAsFit':
    '{price, number}クレジットで仕入れた{good}を入るだけ{mode, select, store {預ける} other {引き取る}}',
  'cargo.storage.max': '最大',
  'cargo.storage.jobCargo': '依頼の貨物（預けられません）',
  'cargo.storage.selectedStore':
    '選択中：{selected} / {limit}（預け済み{stored}）',
  'cargo.storage.selectedRetrieve':
    '選択中：{selected} / {limit}（貨物室の空き）',
  'cargo.storage.favorWarning':
    '預けると{npc}への頼み事を使います。{days, plural, other {#日間}}、新たに預けることも借りることもできません。',
  'cargo.storage.confirm':
    '{count, plural, other {#ユニット}}{mode, select, store {預ける} other {引き取る}}',
};
export default JA;
