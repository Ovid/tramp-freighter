/** @fileoverview Brazilian Portuguese messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'shipLoss.rescued.title': 'Resgate',
  'shipLoss.died.title': 'Você morreu com a nave',
  'shipLoss.system':
    '{system, select, hull {O casco cedeu.} engine {O motor falhou.} other {O suporte de vida falhou.}}',
  'shipLoss.cause.jump': 'Você perdeu a nave no salto (destino: {system}).',
  'shipLoss.cause.fleePirates':
    'Você perdeu a nave ao fugir de piratas (sistema: {system}).',
  'shipLoss.cause.fightPirates':
    'Você perdeu a nave na luta contra piratas (sistema: {system}).',
  'shipLoss.cause.fleeCustoms':
    'Você perdeu a nave ao fugir da alfândega (sistema: {system}).',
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
  'shipLoss.bill.raised': 'Reparos até {percent, number}%:',
  'shipLoss.bill.missedCheckIn': 'Você deixou passar uma cobrança de Cole.',
  'shipLoss.bill.favorLapsed': 'Você não respondeu ao pedido de favor de Cole.',
  'shipLoss.bill.favorOffered': 'Cole quer pedir um favor a você.',
  'shipLoss.bill.defaulted':
    'Você não pagou seu empréstimo a tempo. Quem emprestou: {npc}.',
  'shipLoss.died.ship': 'Nave:',
  'shipLoss.died.captain': 'Comandante:',
  'shipLoss.died.system': 'Sistema:',
};
export default PT_BR;
