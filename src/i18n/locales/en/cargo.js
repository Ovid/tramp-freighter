/** English messages for the cargo manifest and cargo storage. Keys are permanent. */
export default {
  'cargo.units': '{count, plural, one {# unit} other {# units}}',
  'cargo.perUnit': '{price}/unit',
  'cargo.capacity': 'Capacity:',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity} units',
  'cargo.empty': 'No cargo',
  'cargo.age': '{days, plural, =0 {today} one {# day ago} other {# days ago}}',
  'cargo.stack.qty': 'Qty: {qty}',
  'cargo.stack.qtyAndPrice': 'Qty: {qty} | Bought at: {price}/unit',
  'cargo.manifest.close': 'Close cargo manifest',
  'cargo.manifest.title': 'CARGO MANIFEST — {ship}',
  'cargo.manifest.capacitySplit': '({cargo} cargo + {passengers} passengers)',
  'cargo.manifest.passengers': 'Passengers',
  'cargo.manifest.unknownPassenger': 'Unknown Passenger',
  'cargo.manifest.type': 'Type:',
  'cargo.manifest.passengerType':
    '{type, select, refugee {Refugee} business {Business} wealthy {Wealthy} scientist {Scientist} family {Family} other {Unknown}}',
  'cargo.manifest.cargoSpace': 'Cargo space:',
  'cargo.manifest.destination': 'Destination:',
  'cargo.manifest.satisfaction': 'Satisfaction:',
  'cargo.manifest.cargo': 'Cargo',
  'cargo.manifest.hiddenCompartment': 'Hidden compartment',
  'cargo.manifest.totalValue': 'Total Value:',
  'cargo.manifest.illegal': 'Illegal: customs seize it in every system',
  'cargo.manifest.restricted': 'Restricted here: customs may seize it',
  'cargo.manifest.quantity': 'Quantity:',
  'cargo.manifest.purchasedAt': 'Purchased at:',
  'cargo.manifest.purchasePrice': 'Purchase price:',
  'cargo.manifest.purchased': 'Purchased:',
  'cargo.manifest.currentValue': 'Current value:',
  'cargo.jettison.button': 'Jettison',
  'cargo.jettison.label': 'Jettison {good}',
  'cargo.jettison.labelHidden': 'Jettison {good} from hidden compartment',
  'cargo.jettison.units': 'Units to jettison',
  'cargo.jettison.confirm': 'Confirm jettison',
  'cargo.storage.emptyStore': 'No cargo you can store',
  'cargo.storage.emptyRetrieve': 'No room in your hold',
  'cargo.storage.oneLess':
    '{mode, select, store {Store} other {Retrieve}} one less {good} bought at {price, number} credits',
  'cargo.storage.oneMore':
    '{mode, select, store {Store} other {Retrieve}} one more {good} bought at {price, number} credits',
  'cargo.storage.asManyAsFit':
    '{mode, select, store {Store} other {Retrieve}} as many {good} bought at {price, number} credits as fit',
  'cargo.storage.max': 'Max',
  'cargo.storage.jobCargo': 'Job Cargo (cannot be stored)',
  'cargo.storage.selectedStore':
    'Selected: {selected} / {limit} ({stored} already stored)',
  'cargo.storage.selectedRetrieve':
    'Selected: {selected} / {limit} (hold space)',
  'cargo.storage.favorWarning':
    "Storing uses {npc}'s favor: no more storage or loans from them for {days, plural, one {# day} other {# days}}.",
  'cargo.storage.confirm':
    '{mode, select, store {Store} other {Retrieve}} {count, plural, one {# unit} other {# units}}',
};
