/** @fileoverview English messages for the trade panel. Keys are permanent. */

export default {
  'trade.panel.close': 'Close trade panel',
  'trade.panel.title': 'Trade - {system}',
  'trade.panel.eventName': '{name}: ',
  'trade.panel.eventDetail': '{description} ({timeLeft})',
  'trade.panel.marketGoods': 'Market Goods',
  'trade.panel.restricted': 'RESTRICTED',
  'trade.panel.restrictedLabel': 'Restricted: {tooltip}',
  'trade.panel.restrictedTooltip':
    'Regulated in this zone. Risk of fines and confiscation during customs inspections. Fences here pay more if outlaws know you, and the authorities notice.',
  'trade.panel.dismissHint': 'Dismiss restricted goods explanation',
  'trade.panel.gotIt': 'Got it',
  'trade.panel.buy': 'Buy {count}',
  'trade.panel.buyMax': 'Buy Max',
  'trade.panel.yourCargo': 'Your Cargo',
  'trade.panel.remaining': '({remaining} remaining)',
  'trade.panel.importBonus': '{npc} pays +{percent, number}% for imports',
  'trade.panel.jobCargo': 'Job Cargo',
  'trade.panel.sell': 'Sell {count}',
  'trade.panel.sellAll': 'Sell All ({count})',
  'trade.panel.fence': 'Fence {count}',
  'trade.panel.fenceAll': 'Fence All ({count})',
  'trade.panel.moveToHidden': 'Move to Hidden',
  'trade.panel.moveToRegular': 'Move to Regular',
  'trade.panel.hiddenCargo': 'Hidden Cargo',
  'trade.panel.show': 'Show',
  'trade.panel.hide': 'Hide',
  'trade.panel.hiddenCapacity': 'Hidden Capacity:',
  'trade.panel.noHiddenCargo': 'No hidden cargo',
  'trade.stack.details':
    'Qty: {qty} | Bought at: {price}/unit in {system} ({age})',
  'trade.stack.unknownSystem': 'Unknown System',
  'trade.profit.noMarket': 'No market for this good',
  'trade.profit.gain': 'Sell at: {price}/unit | Profit: +{margin}/unit',
  'trade.profit.gainPercent':
    'Sell at: {price}/unit | Profit: +{margin}/unit (+{percent, number}%)',
  'trade.profit.loss':
    'Sell at: {price}/unit | Loss: -{loss}/unit ({percent, number}%)',
  'trade.profit.breakEven': 'Sell at: {price}/unit | Break even',
  'trade.feedback.saleWithheld':
    "Revenue: {revenue} · Cole's cut: -{withheld} · You receive: {receives} (does not reduce your debt)",
  'trade.feedback.fenced':
    "Fenced for {revenue}{authority, plural, =0 {} other { · −# Authorities}}{cut, plural, =0 {} other { · Cole's cut: -{withheld} · You receive: {receives} (does not reduce your debt)}}",
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} other { · −# Authorities}}',
  'trade.fence.buttonLabel':
    '{label} to a fence for {credits}{authority, plural, =0 {} other {, losing # authority standing}}',
};
