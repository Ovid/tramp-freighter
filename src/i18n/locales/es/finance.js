/** @fileoverview Spanish messages for Cole's credit line. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'finance.panel.close': 'Cerrar el panel de finanzas',
  'finance.panel.title': 'Línea de crédito de Cole',
  'finance.panel.debtOverview': 'Resumen de la deuda',
  'finance.panel.outstanding': 'Pendiente:',
  'finance.panel.withholding': 'Retención:',
  'finance.panel.withholdingRate':
    '{percent, number} % de las ganancias comerciales y de la paga por trabajos',
  'finance.panel.interest': 'Intereses:',
  'finance.panel.interestRate':
    '{percent, number} % cada {period, plural, one {día} other {# días}}',
  'finance.panel.interestRateWithGoodwill':
    '{percent, number} % cada {period, plural, one {día} other {# días}} (−{discount, number} %, buena voluntad de Cole)',
  'finance.panel.nextInterest': 'Próximos intereses:',
  'finance.panel.notApplicable': 'N/D',
  'finance.panel.coleAttention': 'Atención de Cole:',
  'finance.panel.heatLow': 'Baja',
  'finance.panel.heatMedium': 'Media',
  'finance.panel.heatHigh': 'Alta',
  'finance.panel.heatCritical': 'Crítica',
  'finance.panel.heat': '{tier} ({heat, number}/{max, number})',
  'finance.panel.nextCheckIn': 'Próximo control:',
  'finance.panel.checkInPaid':
    '{days, plural, one {# día} other {# días}} · pago realizado',
  'finance.panel.checkInUnpaid':
    '{days, plural, one {# día} other {# días}} · aún sin pago',
  'finance.panel.checkInAdvice':
    'Paga algo antes de cada control. Saltarte un control aumenta la atención de Cole, y con ella la retención y los intereses. Los pagos más grandes lo calman antes.',
  'finance.panel.makePayment': 'Hacer un pago',
  'finance.panel.earlyRepaymentFee':
    'Pago anticipado: se aplica un cargo de gestión del {percent, number} %.',
  'finance.panel.pay': 'Pagar {amount}',
  'finance.panel.payWithFee': 'Pagar {amount} {fee}',
  'finance.panel.tierFee': '(+{fee} de cargo)',
  'finance.panel.payAll': 'Pagar todo ({amount})',
  'finance.panel.payAllWithFee': 'Pagar todo ({amount} {fee})',
  'finance.panel.payAllFee': '+{fee} de cargo',
  'finance.panel.emergencyCredit': 'Crédito de emergencia',
  'finance.panel.borrowWarning':
    'Pedir prestado aumenta la retención y atrae la atención de Cole.',
  'finance.panel.available': 'Disponible:',
  'finance.panel.upTo': 'hasta {amount}',
  'finance.panel.borrow': 'Pedir {amount}',
  'finance.panel.borrowed': 'Cole te prestó {amount}',
  'finance.panel.paidInFull': '¡Deuda saldada por completo!',
  'finance.panel.paid': 'Pagaste {amount} de la deuda',
  'finance.panel.paidWithFee':
    'Pagaste {amount} (+ {fee} de cargo) de la deuda',
};
export default ES;
