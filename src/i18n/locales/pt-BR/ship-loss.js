/** @fileoverview Brazilian Portuguese messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'shipLoss.rescued.title': 'Resgate',
  'shipLoss.died.title': 'A nave se perdeu, e você com ela',
  'shipLoss.system':
    '{system, select, hull {O casco cedeu.} engine {O motor falhou.} other {O suporte de vida falhou.}}',
  'shipLoss.cause.jump': 'A nave se perdeu no salto (destino: {system}).',
  'shipLoss.cause.fleePirates':
    'A nave se perdeu na fuga dos piratas (sistema: {system}).',
  'shipLoss.cause.fightPirates':
    'A nave se perdeu na luta contra piratas (sistema: {system}).',
  'shipLoss.cause.fleeCustoms':
    'A nave se perdeu na fuga da alfândega (sistema: {system}).',
  'shipLoss.rescued.tow':
    'Uma equipe de resgate rebocou a nave. Marcus Cole pagou a conta e espera receber de volta.',
  'shipLoss.bill.title': 'O que custou',
  'shipLoss.bill.cargo': 'Carga perdida:',
  'shipLoss.bill.cargoItem': '{qty, number} × {good}',
  'shipLoss.bill.jobs': 'Trabalhos fracassados:',
  'shipLoss.bill.credits': 'Créditos perdidos:',
  'shipLoss.bill.fine': 'Multa somada à sua dívida:',
  'shipLoss.bill.time': 'Tempo perdido:',
  'shipLoss.bill.interest': 'Juros somados:',
  'shipLoss.bill.tow': 'Reboque:',
  'shipLoss.bill.stake': 'Emprestado para recomeçar:',
  'shipLoss.bill.debt': 'Você agora deve a Cole:',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': 'Reparado até {percent, number}%:',
  'shipLoss.bill.missedCheckIn': 'Você deixou passar uma cobrança de Cole.',
  'shipLoss.bill.favorLapsed': 'Você não respondeu ao favor que Cole pediu.',
  'shipLoss.bill.favorOffered': 'Cole quer pedir um favor a você.',
  'shipLoss.bill.defaulted':
    'Você não pagou seu empréstimo a tempo. Quem emprestou: {npc}.',
  'shipLoss.died.ship': 'Nave:',
  'shipLoss.died.captain': 'Comandante:',
  'shipLoss.died.system': 'Sistema:',
};
export default PT_BR;
