/** @fileoverview Russian messages for the screen after a lost ship. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'shipLoss.rescued.title': 'Вас спасли',
  'shipLoss.died.title': 'Гибель вместе с кораблём',
  'shipLoss.system':
    '{system, select, hull {Корпус не выдержал.} engine {Двигатель отказал.} other {Жизнеобеспечение отказало.}}',
  'shipLoss.cause.jump': 'Корабль потерян при прыжке в систему {system}.',
  'shipLoss.cause.fleePirates':
    'Корабль потерян при бегстве от пиратов в системе {system}.',
  'shipLoss.cause.fightPirates':
    'Корабль потерян в бою с пиратами в системе {system}.',
  'shipLoss.cause.fleeCustoms':
    'Корабль потерян при бегстве от таможни в системе {system}.',
  'shipLoss.rescued.tow':
    'Вас отбуксировала бригада спасателей. Маркус Коул им заплатил и ждёт, что вы всё вернёте.',
  'shipLoss.bill.title': 'Чего это стоило',
  'shipLoss.bill.cargo': 'Потерян груз:',
  'shipLoss.bill.cargoItem': '{good}\u00a0× {qty, number}',
  'shipLoss.bill.jobs': 'Провалены заказы:',
  'shipLoss.bill.credits': 'Изъято кредитов:',
  'shipLoss.bill.fine': 'Штраф добавлен к долгу:',
  'shipLoss.bill.time': 'Потеряно времени:',
  'shipLoss.bill.interest': 'Начислены проценты:',
  'shipLoss.bill.tow': 'Буксир:',
  'shipLoss.bill.stake': 'Выдано вам в долг на новый старт:',
  'shipLoss.bill.debt': 'Теперь ваш долг Коулу:',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': 'Подлатано до {percent, number}\u00a0%:',
  'shipLoss.bill.missedCheckIn': 'Вы пропустили сверку с Коулом.',
  'shipLoss.bill.favorLapsed': 'Вы не ответили на просьбу Коула об услуге.',
  'shipLoss.bill.favorOffered': 'Коул хочет от вас услуги.',
  'shipLoss.bill.defaulted':
    'Вы не вернули заём вовремя. Кто давал в долг: {npc}.',
  'shipLoss.died.ship': 'Корабль:',
  'shipLoss.died.captain': 'Капитан:',
  'shipLoss.died.system': 'Система:',
};
export default RU;
