/** @fileoverview Russian messages for the job board. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'jobs.board.close': 'Закрыть доску заказов',
  'jobs.board.title': 'Доска заказов',
  'jobs.board.accepted': 'Заказ принят\u00a0— {title}',
  'jobs.board.priority': 'СРОЧНО',
  'jobs.board.passengerType':
    '{type, select, refugee {Беженцы} business {Деловые люди} wealthy {Богачи} scientist {Учёные} family {Семья} other {{type}}}',
  'jobs.board.passengerLine': '—\u00a0{line}',
  'jobs.board.spaceRequired':
    'Нужно места: {count, plural, one {# единица} few {# единицы} many {# единиц} other {# единицы}}',
  'jobs.board.cargo': 'Груз: {good} ({quantity})',
  'jobs.board.deliver': 'Доставить: {good} ({quantity})',
  'jobs.board.discreet': 'Тихая доставка',
  'jobs.board.deadline':
    'Срок: {count, plural, one {# день} few {# дня} many {# дней} other {# дня}}',
  'jobs.board.pays': 'Оплата: {credits}',
  'jobs.board.saturatedTitle':
    'На этом маршруте хватает перевозчиков\u00a0— оплата снижена',
  'jobs.board.saturatedLabel':
    'Оплата снижена: на этом маршруте хватает перевозчиков',
  'jobs.board.onTimeBonus': '+{percent}\u00a0% за прибытие в срок',
  'jobs.board.failureCost':
    'Опоздание или отказ: неустойка {fee}, и здесь не дадут работы {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.',
  'jobs.board.accept': 'Взяться',
  'jobs.board.banned':
    'Начальник станции помнит контракт, который вы не выполнили. Работы для вас здесь не будет ещё {days, plural, one {# день} few {# дня} many {# дней} other {# дня}}.',
  'jobs.board.empty': 'Контрактов нет. Загляните завтра.',
  'jobs.board.back': 'Назад на станцию',
  'jobs.route.direct': '1 прыжок\u00a0— напрямую',
  'jobs.route.multi':
    '{hops, plural, one {# прыжок} few {# прыжка} many {# прыжков} other {# прыжка}}\u00a0— примерно {days}\u00a0дн. пути',
  'jobs.feasibility.impossible': 'В срок, скорее всего, не успеть',
  'jobs.feasibility.tight': 'Срок поджимает',
  'jobs.complete.title': 'Заказ выполнен!',
  'jobs.complete.disembarks': 'Пассажир сходит на станции: {name}.',
  'jobs.complete.satisfaction': 'Настроение: {value}\u00a0% ({label})',
  'jobs.complete.satisfaction.verySatisfied': 'отличное',
  'jobs.complete.satisfaction.satisfied': 'хорошее',
  'jobs.complete.satisfaction.neutral': 'ровное',
  'jobs.complete.satisfaction.dissatisfied': 'плохое',
  'jobs.complete.satisfaction.veryDissatisfied': 'ужасное',
  'jobs.complete.payment': 'Оплата:',
  'jobs.complete.unpaid': 'Без оплаты. Репутация у Коула +{rep}',
  'jobs.complete.fareCut': 'Плата снижена из-за плохого настроения пассажира',
  'jobs.complete.onTimeBonus': 'С надбавкой за прибытие в срок',
  'jobs.complete.coleCut': 'Доля Коула: -{amount} (в счёт долга не идёт)',
  'jobs.complete.youReceive': 'Вы получаете: {amount}',
  'jobs.complete.collect': 'Получить оплату',
};
export default RU;
