/** @fileoverview Russian messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'trade.panel.close': 'Закрыть торговую панель',
  'trade.panel.title': 'Торговля\u00a0— {system}',
  'trade.panel.eventName': '{name}: ',
  'trade.panel.eventDetail': '{description} ({timeLeft})',
  'trade.panel.marketGoods': 'Товары на рынке',
  'trade.panel.restricted': 'ПОДКОНТРОЛЬНО',
  'trade.panel.restrictedLabel': 'Подконтрольно: {tooltip}',
  'trade.panel.restrictedTooltip':
    'В этой зоне товар подконтрольный. При таможенном досмотре возможны штраф и конфискация. Если преступники вас знают, скупщики здесь заплатят больше, но и власти это заметят.',
  'trade.panel.dismissHint': 'Скрыть пояснение о подконтрольных товарах',
  'trade.panel.gotIt': 'Понятно',
  'trade.panel.buy': 'Купить {count}',
  'trade.panel.buyMax': 'Купить максимум',
  'trade.panel.yourCargo': 'Ваш груз',
  'trade.panel.remaining': '(осталось {remaining})',
  'trade.panel.importBonus':
    '{npc} платит за привозное на {percent, number}\u00a0% больше',
  'trade.panel.jobCargo': 'Груз по заказу',
  'trade.panel.sell': 'Продать {count}',
  'trade.panel.sellAll': 'Продать всё ({count})',
  'trade.panel.fence': 'Сбыть {count}',
  'trade.panel.fenceAll': 'Сбыть всё ({count})',
  'trade.panel.moveToHidden': 'В тайник',
  'trade.panel.moveToRegular': 'В трюм',
  'trade.panel.hiddenCargo': 'Груз в тайнике',
  'trade.panel.show': 'Показать',
  'trade.panel.hide': 'Скрыть',
  'trade.panel.hiddenCapacity': 'Вместимость тайника:',
  'trade.panel.noHiddenCargo': 'Тайник пуст',
  'trade.stack.details':
    'Кол-во: {qty} | Куплено по {price}/ед., система {system} ({age})',
  'trade.stack.unknownSystem': 'Неизвестная система',
  'trade.profit.noMarket': 'На этот товар нет спроса',
  'trade.profit.gain': 'Цена продажи: {price}/ед. | Прибыль: +{margin}/ед.',
  'trade.profit.gainPercent':
    'Цена продажи: {price}/ед. | Прибыль: +{margin}/ед. (+{percent, number}\u00a0%)',
  'trade.profit.loss':
    'Цена продажи: {price}/ед. | Убыток: -{loss}/ед. ({percent, number}\u00a0%)',
  'trade.profit.breakEven': 'Цена продажи: {price}/ед. | По нулям',
  'trade.feedback.saleWithheld':
    'Выручка: {revenue} · Доля Коула: -{withheld} · Вы получаете: {receives} (в счёт долга не идёт)',
  'trade.feedback.fenced':
    'Сбыто за {revenue}{authority, plural, =0 {} one { · −# у властей} few { · −# у властей} many { · −# у властей} other { · −# у властей}}{cut, plural, =0 {} one { · Доля Коула: -{withheld} · Вы получаете: {receives} (в счёт долга не идёт)} few { · Доля Коула: -{withheld} · Вы получаете: {receives} (в счёт долга не идёт)} many { · Доля Коула: -{withheld} · Вы получаете: {receives} (в счёт долга не идёт)} other { · Доля Коула: -{withheld} · Вы получаете: {receives} (в счёт долга не идёт)}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} one { · −# у властей} few { · −# у властей} many { · −# у властей} other { · −# у властей}}',
  'trade.fence.buttonLabel':
    '{label} скупщику за {credits}{authority, plural, =0 {} one {, репутация у властей упадёт на #} few {, репутация у властей упадёт на #} many {, репутация у властей упадёт на #} other {, репутация у властей упадёт на #}}',
};
export default RU;
