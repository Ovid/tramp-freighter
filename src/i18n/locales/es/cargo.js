/** @fileoverview Spanish messages for the cargo manifest and cargo storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'cargo.units': '{count, plural, one {# unidad} other {# unidades}}',
  'cargo.perUnit': '{price}/unidad',
  'cargo.capacity': 'Capacidad:',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity} unidades',
  'cargo.empty': 'Sin carga',
  'cargo.age': '{days, plural, =0 {hoy} one {hace # día} other {hace # días}}',
  'cargo.stack.qty': 'Cant.: {qty}',
  'cargo.stack.qtyAndPrice': 'Cant.: {qty} | Precio de compra: {price}/unidad',
  'cargo.manifest.close': 'Cerrar el manifiesto de carga',
  'cargo.manifest.title': 'MANIFIESTO DE CARGA — {ship}',
  'cargo.manifest.capacitySplit':
    '({cargo} de carga + {passengers} de pasajeros)',
  'cargo.manifest.passengers': 'Pasajeros',
  'cargo.manifest.type': 'Tipo:',
  'cargo.manifest.passengerType':
    '{type, select, refugee {Persona refugiada} business {Negocios} wealthy {Persona adinerada} scientist {Ciencia} family {Familia} other {Desconocido}}',
  'cargo.manifest.cargoSpace': 'Espacio de carga:',
  'cargo.manifest.destination': 'Destino:',
  'cargo.manifest.satisfaction': 'Satisfacción:',
  'cargo.manifest.cargo': 'Carga',
  'cargo.manifest.hiddenCompartment': 'Compartimento oculto',
  'cargo.manifest.totalValue': 'Valor total:',
  'cargo.manifest.illegal':
    'Mercancía ilegal: la aduana la confisca en todos los sistemas',
  'cargo.manifest.restricted':
    'Mercancía restringida aquí: la aduana puede confiscarla',
  'cargo.manifest.quantity': 'Cantidad:',
  'cargo.manifest.purchasedAt': 'Lugar de compra:',
  'cargo.manifest.purchasePrice': 'Precio de compra:',
  'cargo.manifest.purchased': 'Fecha de compra:',
  'cargo.manifest.currentValue': 'Valor actual:',
  'cargo.jettison.button': 'Soltar',
  'cargo.jettison.label': 'Soltar carga: {good}',
  'cargo.jettison.labelHidden': 'Soltar carga del compartimento oculto: {good}',
  'cargo.jettison.units': 'Unidades que soltar',
  'cargo.jettison.confirm': 'Confirmar y soltar',
  'cargo.storage.emptyStore': 'No tienes carga que puedas guardar',
  'cargo.storage.emptyRetrieve': 'No queda espacio en tu bodega',
  'cargo.storage.oneLess':
    '{mode, select, store {Guardar} other {Retirar}} una unidad menos: {good}, precio de compra: {price, number} créditos',
  'cargo.storage.oneMore':
    '{mode, select, store {Guardar} other {Retirar}} una unidad más: {good}, precio de compra: {price, number} créditos',
  'cargo.storage.asManyAsFit':
    '{mode, select, store {Guardar} other {Retirar}} todo lo que quepa: {good}, precio de compra: {price, number} créditos',
  'cargo.storage.max': 'Máx.',
  'cargo.storage.jobCargo': 'Carga de trabajos (no se puede guardar)',
  'cargo.storage.selectedStore':
    'Seleccionado: {selected} / {limit} (ya hay {stored} en depósito)',
  'cargo.storage.selectedRetrieve':
    'Seleccionado: {selected} / {limit} (espacio en la bodega)',
  'cargo.storage.favorWarning':
    'Guardar carga gasta un favor ({npc}): no te dará más depósito ni préstamos durante {days, plural, one {# día} other {# días}}.',
  'cargo.storage.confirm':
    '{mode, select, store {Guardar} other {Retirar}} {count, plural, one {# unidad} other {# unidades}}',
};
export default ES;
