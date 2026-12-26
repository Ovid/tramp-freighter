/** @fileoverview Brazilian Portuguese messages for Cole’s credit line. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'finance.panel.close': 'Fechar o painel de finanças',
  'finance.panel.title': 'Linha de crédito de Cole',
  'finance.panel.debtOverview': 'Resumo da dívida',
  'finance.panel.outstanding': 'Saldo devedor:',
  'finance.panel.withholding': 'Retenção:',
  'finance.panel.withholdingRate':
    '{percent, number}% do lucro no comércio e do pagamento por trabalhos',
  'finance.panel.interest': 'Juros:',
  'finance.panel.interestRate':
    '{percent, number}% a cada {period, plural, one {dia} other {# dias}}',
  'finance.panel.interestRateWithGoodwill':
    '{percent, number}% a cada {period, plural, one {dia} other {# dias}} (−{discount, number}%, boa vontade de Cole)',
  'finance.panel.nextInterest': 'Próximos juros:',
  'finance.panel.notApplicable': 'N/A',
  'finance.panel.coleAttention': 'Atenção de Cole:',
  'finance.panel.heatLow': 'Baixa',
  'finance.panel.heatMedium': 'Média',
  'finance.panel.heatHigh': 'Alta',
  'finance.panel.heatCritical': 'Crítica',
  'finance.panel.heat': '{tier} ({heat, number}/{max, number})',
  'finance.panel.nextCheckIn': 'Próxima cobrança:',
  'finance.panel.checkInPaid':
    '{days, plural, one {# dia} other {# dias}} · pagamento feito',
  'finance.panel.checkInUnpaid':
    '{days, plural, one {# dia} other {# dias}} · nenhum pagamento ainda',
  'finance.panel.checkInAdvice':
    'Pague alguma coisa antes de cada cobrança. Deixar uma cobrança passar aumenta a atenção de Cole, o que aumenta a retenção e os juros. Pagamentos maiores o acalmam mais depressa.',
  'finance.panel.makePayment': 'Fazer pagamento',
  'finance.panel.earlyRepaymentFee':
    'Pagamento antecipado: há uma taxa de processamento de {percent, number}%.',
  'finance.panel.pay': 'Pagar {amount}',
  'finance.panel.payWithFee': 'Pagar {amount} {fee}',
  'finance.panel.tierFee': '(+{fee} de taxa)',
  'finance.panel.payAll': 'Pagar tudo ({amount})',
  'finance.panel.payAllWithFee': 'Pagar tudo ({amount} {fee})',
  'finance.panel.payAllFee': '+{fee} de taxa',
  'finance.panel.emergencyCredit': 'Crédito de emergência',
  'finance.panel.borrowWarning':
    'Pedir emprestado aumenta a retenção e atrai a atenção de Cole.',
  'finance.panel.available': 'Disponível:',
  'finance.panel.upTo': 'até {amount}',
  'finance.panel.borrow': 'Pedir {amount}',
  'finance.panel.borrowed': 'Empréstimo de {amount} feito com Cole',
  'finance.panel.paidInFull': 'Dívida quitada!',
  'finance.panel.paid': '{amount} pagos da dívida',
  'finance.panel.paidWithFee': '{amount} pagos da dívida (+ {fee} de taxa)',
};
export default PT_BR;
