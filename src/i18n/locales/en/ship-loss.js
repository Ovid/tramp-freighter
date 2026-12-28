/** @fileoverview English messages for the screen shown when the ship is lost. */

export default {
  'shipLoss.rescued.title': 'Rescued',
  'shipLoss.died.title': 'Lost with the ship',
  'shipLoss.system':
    '{system, select, hull {The hull gave way.} engine {The engine failed.} other {Life support failed.}}',
  'shipLoss.cause.jump': 'The ship was lost on the jump to {system}.',
  'shipLoss.cause.fleePirates':
    'The ship was lost fleeing pirates at {system}.',
  'shipLoss.cause.fightPirates':
    'The ship was lost fighting pirates at {system}.',
  'shipLoss.cause.fleeCustoms':
    'The ship was lost fleeing customs at {system}.',
  'shipLoss.rescued.tow':
    'A salvage crew towed you in. Marcus Cole paid them, and he expects it back.',
  'shipLoss.bill.title': 'What it cost',
  'shipLoss.bill.cargo': 'Cargo lost:',
  'shipLoss.bill.cargoItem': '{qty, number} × {good}',
  'shipLoss.bill.jobs': 'Jobs failed:',
  'shipLoss.bill.credits': 'Credits taken:',
  'shipLoss.bill.fine': 'Fine added to your debt:',
  'shipLoss.bill.time': 'Time lost:',
  'shipLoss.bill.interest': 'Interest added:',
  'shipLoss.bill.tow': 'Tow:',
  'shipLoss.bill.stake': 'Lent to you to start again:',
  'shipLoss.bill.debt': 'You now owe Cole:',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': 'Patched up to {percent, number}%:',
  'shipLoss.bill.missedCheckIn': 'You missed a check-in with Cole.',
  'shipLoss.bill.favorLapsed':
    'You gave no answer to the favor Cole asked for.',
  'shipLoss.bill.favorOffered': 'Cole wants a favor from you.',
  'shipLoss.bill.defaulted':
    'You did not repay your loan in time. Lender: {npc}.',
  'shipLoss.died.ship': 'Ship:',
  'shipLoss.died.captain': 'Captain:',
  'shipLoss.died.system': 'System:',
};
