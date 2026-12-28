/** @fileoverview Spanish messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'shipLoss.rescued.title': 'Rescate',
  'shipLoss.died.title': 'La nave se perdió, y tú con ella',
  'shipLoss.system':
    '{system, select, hull {El casco cedió.} engine {El motor falló.} other {El soporte vital falló.}}',
  'shipLoss.cause.jump': 'La nave se perdió en el salto (destino: {system}).',
  'shipLoss.cause.fleePirates':
    'La nave se perdió al huir de los piratas (sistema: {system}).',
  'shipLoss.cause.fightPirates':
    'La nave se perdió luchando contra piratas (sistema: {system}).',
  'shipLoss.cause.fleeCustoms':
    'La nave se perdió al huir de la aduana (sistema: {system}).',
  'shipLoss.rescued.tow':
    'Un equipo de rescate te remolcó. Marcus Cole pagó la cuenta y espera que se la devuelvas.',
  'shipLoss.bill.title': 'Lo que costó',
  'shipLoss.bill.cargo': 'Carga perdida:',
  'shipLoss.bill.cargoItem': '{qty, number} × {good}',
  'shipLoss.bill.jobs': 'Trabajos fallidos:',
  'shipLoss.bill.credits': 'Créditos perdidos:',
  'shipLoss.bill.fine': 'Multa sumada a tu deuda:',
  'shipLoss.bill.time': 'Tiempo perdido:',
  'shipLoss.bill.interest': 'Intereses sumados:',
  'shipLoss.bill.tow': 'Remolque:',
  'shipLoss.bill.stake': 'Prestado para volver a empezar:',
  'shipLoss.bill.debt': 'Ahora le debes a Cole:',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': 'Reparado hasta el {percent, number}\u00a0%:',
  'shipLoss.bill.missedCheckIn': 'Te saltaste un control de Cole.',
  'shipLoss.bill.favorLapsed': 'No respondiste al favor que te pidió Cole.',
  'shipLoss.bill.favorOffered': 'Cole quiere pedirte un favor.',
  'shipLoss.bill.defaulted':
    'No devolviste a tiempo tu préstamo. Te lo hizo: {npc}.',
  'shipLoss.died.ship': 'Nave:',
  'shipLoss.died.captain': 'Comandante:',
  'shipLoss.died.system': 'Sistema:',
};
export default ES;
