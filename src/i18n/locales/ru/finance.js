/** @fileoverview Russian messages for the finance panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'finance.panel.close': 'Закрыть финансовую панель',
  'finance.panel.title': 'Кредитная линия Коула',
  'finance.panel.debtOverview': 'О вашем долге',
  'finance.panel.outstanding': 'Остаток долга:',
  'finance.panel.withholding': 'Удержание:',
  'finance.panel.withholdingRate':
    '{percent, number}\u00a0% прибыли от торговли и оплаты заказов',
  'finance.panel.interest': 'Проценты:',
  'finance.panel.interestRate':
    '{percent, number}\u00a0% {period, plural, one {каждый # день} few {каждые # дня} many {каждые # дней} other {каждые # дня}}',
  'finance.panel.interestRateWithGoodwill':
    '{percent, number}\u00a0% {period, plural, one {каждый # день} few {каждые # дня} many {каждые # дней} other {каждые # дня}} (−{discount, number}\u00a0%, расположение Коула)',
  'finance.panel.nextInterest': 'След. начисление:',
  'finance.panel.notApplicable': 'Н/Д',
  'finance.panel.coleAttention': 'Внимание Коула:',
  'finance.panel.heatLow': 'Низкое',
  'finance.panel.heatMedium': 'Среднее',
  'finance.panel.heatHigh': 'Высокое',
  'finance.panel.heatCritical': 'Критическое',
  'finance.panel.heat': '{tier} ({heat, number}/{max, number})',
  'finance.panel.nextCheckIn': 'След. сверка:',
  'finance.panel.checkInPaid':
    '{days, plural, one {# день} few {# дня} many {# дней} other {# дня}} · платёж внесён',
  'finance.panel.checkInUnpaid':
    '{days, plural, one {# день} few {# дня} many {# дней} other {# дня}} · платежа ещё не было',
  'finance.panel.checkInAdvice':
    'Платите хоть что-нибудь перед каждой сверкой. Пропущенная сверка усиливает внимание Коула, а с ним растут удержание и проценты. Крупные платежи успокаивают его быстрее.',
  'finance.panel.makePayment': 'Внести платёж',
  'finance.panel.earlyRepaymentFee':
    'Досрочное погашение: взимается комиссия {percent, number}\u00a0%.',
  'finance.panel.pay': 'Внести {amount}',
  'finance.panel.payWithFee': 'Внести {amount} {fee}',
  'finance.panel.tierFee': '(+{fee} комиссии)',
  'finance.panel.payAll': 'Внести всё ({amount})',
  'finance.panel.payAllWithFee': 'Внести всё ({amount} {fee})',
  'finance.panel.payAllFee': '+{fee} комиссии',
  'finance.panel.emergencyCredit': 'Экстренный кредит',
  'finance.panel.borrowWarning':
    'Новый заём увеличивает удержание и привлекает внимание Коула.',
  'finance.panel.available': 'Доступно:',
  'finance.panel.upTo': 'до {amount}',
  'finance.panel.borrow': 'Занять {amount}',
  'finance.panel.borrowed': 'Вы заняли у Коула {amount}',
  'finance.panel.paidInFull': 'Долг полностью погашен!',
  'finance.panel.paid': 'Внесено в счёт долга: {amount}',
  'finance.panel.paidWithFee':
    'Внесено в счёт долга: {amount} (+ {fee} комиссии)',
};
export default RU;
