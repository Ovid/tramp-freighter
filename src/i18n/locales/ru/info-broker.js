/** @fileoverview Russian messages for the information broker panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'infoBroker.panel.close': 'Закрыть панель инфоброкера',
  'infoBroker.panel.title': 'Инфоброкер\u00a0— {systemName}',
  'infoBroker.panel.sections': 'Разделы панели инфоброкера',
  'infoBroker.panel.purchaseTab': 'Купить сведения',
  'infoBroker.panel.marketDataTab': 'Рыночные данные',
  'infoBroker.panel.rumors': 'Рыночные слухи',
  'infoBroker.panel.rumorsDescription':
    'Купите слух, чтобы узнать, что творится на рынках и где можно заработать.',
  'infoBroker.panel.buyRumor': 'Купить слух ({cost})',
  'infoBroker.panel.rumorPurchased': 'Слух куплен',
  'infoBroker.panel.intelligence': 'Сведения о системах',
  'infoBroker.panel.intelligenceDescription':
    'Купите нынешние рыночные цены соседних систем.',
  'infoBroker.panel.noIntelligence':
    'Нет систем, о которых можно купить сведения.',
  'infoBroker.panel.intelligencePurchased': 'Сведения куплены: {systemName}',
  'infoBroker.panel.unknownSystem': 'Неизвестная система',
  'infoBroker.panel.wasCost': ' (было {cost})',
  'infoBroker.panel.current': 'Актуально',
  'infoBroker.panel.purchase': 'Купить',
  'infoBroker.panel.discountApplied': 'Скидка от NPC',
  'infoBroker.panel.discount':
    'Скидка на сведения: {percent}. Её даёт {npcName}.',
  'infoBroker.panel.discountIncluded': 'Скидка уже учтена во всех ценах выше.',
  'infoBroker.panel.knownPrices': 'Сегодняшние цены в известных системах',
  'infoBroker.panel.noMarketData':
    'Рыночных данных нет. Купите сведения или посетите другие системы, чтобы узнать цены.',
  'infoBroker.panel.back': 'Назад на станцию',
  'infoBroker.source.visited': 'Личный визит',
  'infoBroker.source.broker': 'Инфоброкер',
  'infoBroker.source.orbit': 'Только с орбиты',
  'infoBroker.source.unknown': 'Неизвестно',
  'infoBroker.visit.neverDocked': 'Вы были здесь, но без стыковки',
  'infoBroker.visit.noData': 'Нет данных о ценах',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {Цены на сегодня} one {Последний визит # день назад} few {Последний визит # дня назад} many {Последний визит # дней назад} other {Последний визит # дня назад}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {Цены на сегодня} one {Отчёт куплен # день назад} few {Отчёт куплен # дня назад} many {Отчёт куплен # дней назад} other {Отчёт куплен # дня назад}}',
};
export default RU;
