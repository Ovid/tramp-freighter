/** @fileoverview Brazilian Portuguese messages for the cargo manifest and cargo storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'cargo.units': '{count, plural, one {# unidade} other {# unidades}}',
  'cargo.perUnit': '{price}/unidade',
  'cargo.capacity': 'Capacidade:',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity} unidades',
  'cargo.empty': 'Sem carga',
  'cargo.age': '{days, plural, =0 {hoje} one {há # dia} other {há # dias}}',
  'cargo.stack.qty': 'Qtd.: {qty}',
  'cargo.stack.qtyAndPrice': 'Qtd.: {qty} | Preço de compra: {price}/unidade',
  'cargo.manifest.close': 'Fechar o manifesto de carga',
  'cargo.manifest.title': 'MANIFESTO DE CARGA — {ship}',
  'cargo.manifest.capacitySplit':
    '({cargo} de carga + {passengers} de passageiros)',
  'cargo.manifest.passengers': 'Passageiros',
  'cargo.manifest.type': 'Tipo:',
  'cargo.manifest.passengerType':
    '{type, select, refugee {Pessoa refugiada} business {Negócios} wealthy {Pessoa rica} scientist {Cientista} family {Família} other {Desconhecido}}',
  'cargo.manifest.cargoSpace': 'Espaço de carga:',
  'cargo.manifest.destination': 'Destino:',
  'cargo.manifest.satisfaction': 'Satisfação:',
  'cargo.manifest.cargo': 'Carga',
  'cargo.manifest.hiddenCompartment': 'Compartimento oculto',
  'cargo.manifest.totalValue': 'Valor total:',
  'cargo.manifest.illegal': 'Ilegal: a alfândega apreende em qualquer sistema',
  'cargo.manifest.restricted':
    'Mercadoria restrita aqui: a alfândega pode apreender',
  'cargo.manifest.quantity': 'Quantidade:',
  'cargo.manifest.purchasedAt': 'Local da compra:',
  'cargo.manifest.purchasePrice': 'Preço de compra:',
  'cargo.manifest.purchased': 'Data da compra:',
  'cargo.manifest.currentValue': 'Valor atual:',
  'cargo.jettison.button': 'Descartar',
  'cargo.jettison.label': 'Descartar {good}',
  'cargo.jettison.labelHidden': 'Descartar {good} do compartimento oculto',
  'cargo.jettison.units': 'Unidades a descartar',
  'cargo.jettison.confirm': 'Confirmar descarte',
  'cargo.storage.emptyStore': 'Nenhuma carga que você possa guardar',
  'cargo.storage.emptyRetrieve': 'Não há espaço no porão',
  'cargo.storage.oneLess':
    '{mode, select, store {Guardar} other {Retirar}} uma unidade a menos de {good}, preço de compra: {price, number} créditos',
  'cargo.storage.oneMore':
    '{mode, select, store {Guardar} other {Retirar}} uma unidade a mais de {good}, preço de compra: {price, number} créditos',
  'cargo.storage.asManyAsFit':
    '{mode, select, store {Guardar} other {Retirar}} o máximo que couber de {good}, preço de compra: {price, number} créditos',
  'cargo.storage.max': 'Máx.',
  'cargo.storage.jobCargo': 'Carga de trabalho (não pode ser guardada)',
  'cargo.storage.selectedStore':
    'Seleção: {selected} / {limit} ({stored} já no depósito)',
  'cargo.storage.selectedRetrieve':
    'Seleção: {selected} / {limit} (espaço no porão)',
  'cargo.storage.favorWarning':
    'Guardar carga gasta o favor ({npc}): sem novos depósitos nem empréstimos dessa pessoa por {days, plural, one {# dia} other {# dias}}.',
  'cargo.storage.confirm':
    '{mode, select, store {Guardar} other {Retirar}} {count, plural, one {# unidade} other {# unidades}}',
};
export default PT_BR;
