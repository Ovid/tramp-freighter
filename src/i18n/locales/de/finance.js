/** @fileoverview German messages for Cole's credit line. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'finance.panel.close': 'Finanzen schließen',
  'finance.panel.title': 'Coles Kreditlinie',
  'finance.panel.debtOverview': 'Schulden',
  'finance.panel.outstanding': 'Offen:',
  'finance.panel.withholding': 'Einbehalt:',
  'finance.panel.withholdingRate':
    '{percent, number}\u00a0% von Handelsgewinn und Auftragslohn',
  'finance.panel.interest': 'Zinsen:',
  'finance.panel.interestRate':
    '{percent, number}\u00a0% {period, plural, one {jeden Tag} other {alle # Tage}}',
  'finance.panel.interestRateWithGoodwill':
    '{percent, number}\u00a0% {period, plural, one {jeden Tag} other {alle # Tage}} (−{discount, number}\u00a0%, Coles Wohlwollen)',
  'finance.panel.nextInterest': 'Nächste Zinsen:',
  'finance.panel.notApplicable': '–',
  'finance.panel.coleAttention': 'Coles Interesse an dir:',
  'finance.panel.heatLow': 'Gering',
  'finance.panel.heatMedium': 'Mittel',
  'finance.panel.heatHigh': 'Hoch',
  'finance.panel.heatCritical': 'Kritisch',
  'finance.panel.heat': '{tier} ({heat, number}/{max, number})',
  'finance.panel.nextCheckIn': 'Nächster Zahltermin:',
  'finance.panel.checkInPaid':
    '{days, plural, one {# Tag} other {# Tage}} · Zahlung geleistet',
  'finance.panel.checkInUnpaid':
    '{days, plural, one {# Tag} other {# Tage}} · noch nichts gezahlt',
  'finance.panel.checkInAdvice':
    'Zahl vor jedem Zahltermin etwas. Verpasst du einen, wächst Coles Interesse an dir, und damit steigen Einbehalt und Zinsen. Größere Zahlungen beruhigen ihn schneller.',
  'finance.panel.makePayment': 'Zahlung leisten',
  'finance.panel.earlyRepaymentFee':
    'Vorzeitige Rückzahlung: {percent, number}\u00a0% Bearbeitungsgebühr.',
  'finance.panel.pay': '{amount} zahlen',
  'finance.panel.payWithFee': '{amount} zahlen {fee}',
  'finance.panel.tierFee': '(+{fee} Gebühr)',
  'finance.panel.payAll': 'Alles zahlen ({amount})',
  'finance.panel.payAllWithFee': 'Alles zahlen ({amount} {fee})',
  'finance.panel.payAllFee': '+{fee} Gebühr',
  'finance.panel.emergencyCredit': 'Notkredit',
  'finance.panel.borrowWarning':
    'Neue Schulden erhöhen den Einbehalt und wecken Coles Interesse.',
  'finance.panel.available': 'Verfügbar:',
  'finance.panel.upTo': 'bis zu {amount}',
  'finance.panel.borrow': '{amount} leihen',
  'finance.panel.borrowed': '{amount} von Cole geliehen',
  'finance.panel.paidInFull': 'Schulden vollständig abbezahlt!',
  'finance.panel.paid': '{amount} Schulden abbezahlt',
  'finance.panel.paidWithFee': '{amount} Schulden abbezahlt (+ {fee} Gebühr)',
};
export default DE;
