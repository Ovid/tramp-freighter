/** @fileoverview Brazilian Portuguese messages for the job board and job completion. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'jobs.board.close': 'Fechar o mural de trabalhos',
  'jobs.board.title': 'Mural de trabalhos',
  'jobs.board.accepted': 'Trabalho aceito — {title}',
  'jobs.board.priority': 'PRIORIDADE',
  'jobs.board.passengerType':
    '{type, select, refugee {Pessoa refugiada} business {Negócios} wealthy {Pessoa rica} scientist {Cientista} family {Família} other {{type}}}',
  'jobs.board.passengerLine': '“{line}”',
  'jobs.board.spaceRequired':
    'Espaço necessário: {count, plural, one {# unidade} other {# unidades}}',
  'jobs.board.cargo': 'Carga: {quantity} × {good}',
  'jobs.board.deliver': 'Entregar: {quantity} × {good}',
  'jobs.board.discreet': 'Entrega discreta',
  'jobs.board.deadline': 'Prazo: {count, plural, one {# dia} other {# dias}}',
  'jobs.board.pays': 'Paga: {credits}',
  'jobs.board.saturatedTitle':
    'Há transportadores de sobra nesta rota — pagamento reduzido',
  'jobs.board.saturatedLabel':
    'Pagamento reduzido: há transportadores de sobra nesta rota',
  'jobs.board.onTimeBonus': '+{percent}% se chegar no prazo',
  'jobs.board.failureCost':
    'Se perder o prazo ou abandonar: multa de {fee} e nenhum trabalho aqui por {days, plural, one {# dia} other {# dias}}.',
  'jobs.board.accept': 'Aceitar',
  'jobs.board.banned':
    'A chefia da estação se lembra do contrato que você não cumpriu. Nenhum trabalho para você aqui por mais {days, plural, one {# dia} other {# dias}}.',
  'jobs.board.empty': 'Nenhum contrato disponível. Volte amanhã.',
  'jobs.board.back': 'Voltar à estação',
  'jobs.route.direct': '1 salto — direto',
  'jobs.route.multi':
    '{hops, plural, one {# salto} other {# saltos}} — ~{days} dias de viagem',
  'jobs.feasibility.impossible': 'Prazo provavelmente impossível',
  'jobs.feasibility.tight': 'Prazo apertado',
  'jobs.complete.title': 'Trabalho concluído!',
  'jobs.complete.disembarks': 'Desembarque: {name}.',
  'jobs.complete.satisfaction': 'Satisfação: {value}% ({label})',
  'jobs.complete.satisfaction.verySatisfied': 'Muito alta',
  'jobs.complete.satisfaction.satisfied': 'Alta',
  'jobs.complete.satisfaction.neutral': 'Neutra',
  'jobs.complete.satisfaction.dissatisfied': 'Baixa',
  'jobs.complete.satisfaction.veryDissatisfied': 'Muito baixa',
  'jobs.complete.payment': 'Pagamento:',
  'jobs.complete.unpaid': 'Sem pagamento. Reputação com Cole: +{rep}',
  'jobs.complete.fareCut': 'Tarifa reduzida por baixa satisfação',
  'jobs.complete.onTimeBonus': 'Inclui bônus por pontualidade',
  'jobs.complete.coleCut': 'Parte de Cole: -{amount} (não reduz sua dívida)',
  'jobs.complete.youReceive': 'Você recebe: {amount}',
  'jobs.complete.collect': 'Receber pagamento',
};
export default PT_BR;
