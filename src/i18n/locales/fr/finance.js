/** @fileoverview French messages for Cole's credit line. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'finance.panel.close': 'Fermer le panneau des finances',
  'finance.panel.title': 'Ligne de crédit de Cole',
  'finance.panel.debtOverview': 'Situation de la dette',
  'finance.panel.outstanding': 'Restant dû :',
  'finance.panel.withholding': 'Prélèvement :',
  'finance.panel.withholdingRate':
    '{percent, number} % des bénéfices de vente et de la paie des missions',
  'finance.panel.interest': 'Intérêts :',
  'finance.panel.interestRate':
    '{percent, number} % tous les {period, plural, one {jours} other {# jours}}',
  'finance.panel.interestRateWithGoodwill':
    '{percent, number} % tous les {period, plural, one {jours} other {# jours}} (−{discount, number} %, faveur de Cole)',
  'finance.panel.nextInterest': 'Prochains intérêts :',
  'finance.panel.notApplicable': 'Sans objet',
  'finance.panel.coleAttention': 'Attention de Cole :',
  'finance.panel.heatLow': 'Faible',
  'finance.panel.heatMedium': 'Moyenne',
  'finance.panel.heatHigh': 'Élevée',
  'finance.panel.heatCritical': 'Critique',
  'finance.panel.heat': '{tier} ({heat, number}/{max, number})',
  'finance.panel.nextCheckIn': 'Prochaine échéance :',
  'finance.panel.checkInPaid':
    '{days, plural, one {# jour} other {# jours}} · paiement effectué',
  'finance.panel.checkInUnpaid':
    '{days, plural, one {# jour} other {# jours}} · aucun paiement',
  'finance.panel.checkInAdvice':
    'Versez quelque chose avant chaque échéance. Manquer une échéance attire l’attention de Cole, ce qui augmente le prélèvement et les intérêts. Des versements plus élevés le calment plus vite.',
  'finance.panel.makePayment': 'Rembourser',
  'finance.panel.earlyRepaymentFee':
    'Remboursement anticipé : frais de dossier de {percent, number} %.',
  'finance.panel.pay': 'Payer {amount}',
  'finance.panel.payWithFee': 'Payer {amount} {fee}',
  'finance.panel.tierFee': '(+{fee} de frais)',
  'finance.panel.payAll': 'Tout payer ({amount})',
  'finance.panel.payAllWithFee': 'Tout payer ({amount} {fee})',
  'finance.panel.payAllFee': '+{fee} de frais',
  'finance.panel.emergencyCredit': 'Crédit d’urgence',
  'finance.panel.borrowWarning':
    'Emprunter augmente le prélèvement et attire l’attention de Cole.',
  'finance.panel.available': 'Disponible :',
  'finance.panel.upTo': 'jusqu’à {amount}',
  'finance.panel.borrow': 'Emprunter {amount}',
  'finance.panel.borrowed': '{amount} empruntés à Cole',
  'finance.panel.paidInFull': 'Dette entièrement remboursée !',
  'finance.panel.paid': '{amount} remboursés sur la dette',
  'finance.panel.paidWithFee':
    '{amount} remboursés sur la dette (+ {fee} de frais)',
};

export default FR;
