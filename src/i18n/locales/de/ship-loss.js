/** @fileoverview German messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'shipLoss.rescued.title': 'Gerettet',
  'shipLoss.died.title': 'Mit dem Schiff untergegangen',
  'shipLoss.system':
    '{system, select, hull {Die Hülle hat nachgegeben.} engine {Das Triebwerk ist ausgefallen.} other {Die Lebenserhaltung ist ausgefallen.}}',
  'shipLoss.cause.jump':
    'Das Schiff ging beim Sprung verloren (Ziel: {system}).',
  'shipLoss.cause.fleePirates':
    'Das Schiff ging auf der Flucht vor Piraten verloren (System: {system}).',
  'shipLoss.cause.fightPirates':
    'Das Schiff ging im Kampf gegen Piraten verloren (System: {system}).',
  'shipLoss.cause.fleeCustoms':
    'Das Schiff ging auf der Flucht vor dem Zoll verloren (System: {system}).',
  'shipLoss.rescued.tow':
    'Ein Bergungstrupp hat dich abgeschleppt. Marcus Cole hat ihn bezahlt und will das Geld zurück.',
  'shipLoss.bill.title': 'Was es gekostet hat',
  'shipLoss.bill.cargo': 'Verlorene Fracht:',
  'shipLoss.bill.cargoItem': '{qty, number} × {good}',
  'shipLoss.bill.jobs': 'Gescheiterte Aufträge:',
  'shipLoss.bill.credits': 'Verlorene Credits:',
  'shipLoss.bill.fine': 'Strafe, auf deine Schulden aufgeschlagen:',
  'shipLoss.bill.time': 'Verlorene Zeit:',
  'shipLoss.bill.interest': 'Aufgelaufene Zinsen:',
  'shipLoss.bill.tow': 'Abschleppen:',
  'shipLoss.bill.stake': 'Geliehen für den Neuanfang:',
  'shipLoss.bill.debt': 'Deine Schulden bei Cole:',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': 'Notdürftig repariert auf {percent, number}\u00a0%:',
  'shipLoss.bill.missedCheckIn': 'Du hast einen Zahltermin bei Cole verpasst.',
  'shipLoss.bill.favorLapsed':
    'Cole hat dich um einen Gefallen gebeten, und du hast nicht geantwortet.',
  'shipLoss.bill.favorOffered': 'Cole will einen Gefallen von dir.',
  'shipLoss.bill.defaulted':
    'Du hast deinen Kredit nicht rechtzeitig zurückgezahlt. Geliehen von: {npc}.',
  'shipLoss.died.ship': 'Schiff:',
  'shipLoss.died.captain': 'Captain:',
  'shipLoss.died.system': 'System:',
};
export default DE;
