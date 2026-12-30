/** @fileoverview Russian messages for cargo, the manifest, jettison, and storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'cargo.units':
    '{count, plural, one {# единица} few {# единицы} many {# единиц} other {# единицы}}',
  'cargo.perUnit': '{price}/ед.',
  'cargo.capacity': 'Вместимость:',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity}\u00a0ед.',
  'cargo.empty': 'Груза нет',
  'cargo.age':
    '{days, plural, =0 {сегодня} one {# день назад} few {# дня назад} many {# дней назад} other {# дня назад}}',
  'cargo.stack.qty': 'Кол-во: {qty}',
  'cargo.stack.qtyAndPrice': 'Кол-во: {qty} | Куплено по {price}/ед.',
  'cargo.manifest.close': 'Закрыть грузовой манифест',
  'cargo.manifest.title': 'ГРУЗОВОЙ МАНИФЕСТ\u00a0— {ship}',
  'cargo.manifest.capacitySplit':
    '(груз: {cargo} + места для людей: {passengers})',
  'cargo.manifest.passengers': 'Пассажиры',
  'cargo.manifest.type': 'Тип:',
  'cargo.manifest.passengerType':
    '{type, select, refugee {Беженцы} business {Деловые люди} wealthy {Богачи} scientist {Учёные} family {Семья} other {Неизвестно}}',
  'cargo.manifest.cargoSpace': 'Место в трюме:',
  'cargo.manifest.destination': 'Пункт назначения:',
  'cargo.manifest.satisfaction': 'Настроение:',
  'cargo.manifest.cargo': 'Груз',
  'cargo.manifest.hiddenCompartment': 'Тайник',
  'cargo.manifest.totalValue': 'Общая стоимость:',
  'cargo.manifest.illegal': 'Незаконно: таможня изымает в любой системе',
  'cargo.manifest.restricted': 'Подконтрольно здесь: таможня может изъять',
  'cargo.manifest.quantity': 'Количество:',
  'cargo.manifest.purchasedAt': 'Где куплено:',
  'cargo.manifest.purchasePrice': 'Цена покупки:',
  'cargo.manifest.purchased': 'Когда куплено:',
  'cargo.manifest.currentValue': 'Стоимость сейчас:',
  'cargo.jettison.button': 'Сбросить',
  'cargo.jettison.label': 'Сбросить груз: {good}',
  'cargo.jettison.labelHidden': 'Сбросить груз из тайника: {good}',
  'cargo.jettison.units': 'Сколько единиц сбросить',
  'cargo.jettison.confirm': 'Подтвердить сброс',
  'cargo.storage.emptyStore': 'Нет груза, который можно сдать',
  'cargo.storage.emptyRetrieve': 'В трюме нет места',
  'cargo.storage.oneLess':
    '{mode, select, store {Сдать} other {Забрать}} на единицу меньше: {good}, куплено по {price, plural, one {# кредиту} few {# кредита} many {# кредитов} other {# кредита}}',
  'cargo.storage.oneMore':
    '{mode, select, store {Сдать} other {Забрать}} на единицу больше: {good}, куплено по {price, plural, one {# кредиту} few {# кредита} many {# кредитов} other {# кредита}}',
  'cargo.storage.asManyAsFit':
    '{mode, select, store {Сдать} other {Забрать}}, сколько поместится: {good}, куплено по {price, plural, one {# кредиту} few {# кредита} many {# кредитов} other {# кредита}}',
  'cargo.storage.max': 'Макс.',
  'cargo.storage.jobCargo': 'Груз по заказу (сдать нельзя)',
  'cargo.storage.selectedStore':
    'Выбрано: {selected} / {limit} (уже на хранении: {stored})',
  'cargo.storage.selectedRetrieve':
    'Выбрано: {selected} / {limit} (место в трюме)',
  'cargo.storage.favorWarning':
    'Хранение считается услугой. Больше ни хранения, ни займов здесь не будет ещё {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}. Услугу оказывает {npc}.',
  'cargo.storage.confirm':
    '{mode, select, store {Сдать} other {Забрать}} {count, plural, one {# единицу} few {# единицы} many {# единиц} other {# единицы}}',
};
export default RU;
