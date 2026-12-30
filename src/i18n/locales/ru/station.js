/** @fileoverview Russian messages for the station menu. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'station.menu.undock': 'Отстыковка',
  'station.menu.services': 'Услуги',
  'station.menu.backToStation': 'Назад на станцию',
  'station.menu.title': 'Станция «{system}»',
  'station.menu.system': 'Система: ',
  'station.menu.distanceFromSol': 'Расстояние от Солнца: ',
  'station.menu.jobBoard': 'Доска заказов',
  'station.menu.finance': 'Финансы',
  'station.menu.trade': 'Торговля',
  'station.menu.refuel': 'Заправка',
  'station.menu.repairs': 'Ремонт',
  'station.menu.infoBroker': 'Инфоброкер',
  'station.menu.upgrades': 'Улучшения',
  'station.menu.cargoManifest': 'Грузовой манифест',
  'station.menu.shipStatus': 'Состояние корабля',
  'station.jobFailed.title': 'Заказ провален',
  'station.jobFailed.cargoLost': '{title}\u00a0— груз потерян.',
  'station.jobFailed.kidnapped':
    '{title}\u00a0— пираты забрали вашего пассажира.',
  'station.jobFailed.late':
    '{title}\u00a0— срок истёк (пункт назначения: {destination}).',
  'station.jobFailed.fee': 'Вы заплатили неустойку {fee}.',
  'station.jobFailed.ban':
    'На станции «{station}» вам не дадут работы {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.',
  'station.people.title': 'ЛЮДИ',
  'station.arrival.fee': 'Сбор за стыковку {fee}.',
  'station.arrival.feeDiscount':
    'Сбор за стыковку {fee} (скидка {discount, number}\u00a0%, её даёт {npc}).',
  'station.arrival.debt': 'К вашему долгу добавлено {amount}.',
  'station.arrival.gift':
    'Отец Оконкво даёт вам {qty, plural, one {# единицу} few {# единицы} many {# единиц} other {# единицы}} лекарств и говорит: {line}',
  'station.arrival.giftNoRoom': 'Отец Оконкво: {line}',
};
export default RU;
