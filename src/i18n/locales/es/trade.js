/** @fileoverview Spanish messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'trade.panel.close': 'Cerrar el panel de comercio',
  'trade.panel.title': 'Comercio - {system}',
  'trade.panel.eventName': '{name}: ',
  'trade.panel.eventDetail': '{description} ({timeLeft})',
  'trade.panel.marketGoods': 'Mercancías del mercado',
  'trade.panel.restricted': 'RESTRICCIÓN',
  'trade.panel.restrictedLabel': 'Restricción: {tooltip}',
  'trade.panel.restrictedTooltip':
    'Mercancía restringida en esta zona. Riesgo de multas y confiscación en las inspecciones de aduana. Aquí los traficantes pagan más si los forajidos te conocen, y las autoridades se enteran.',
  'trade.panel.dismissHint':
    'Cerrar la explicación sobre mercancía restringida',
  'trade.panel.gotIt': 'Entendido',
  'trade.panel.buy': 'Comprar {count}',
  'trade.panel.buyMax': 'Comprar máx.',
  'trade.panel.yourCargo': 'Tu carga',
  'trade.panel.remaining': '(espacio: {remaining})',
  'trade.panel.importBonus':
    '{npc} paga un +{percent, number} % por importaciones',
  'trade.panel.jobCargo': 'Carga de trabajos',
  'trade.panel.sell': 'Vender {count}',
  'trade.panel.sellAll': 'Vender todo ({count})',
  'trade.panel.fence': 'Vender {count} al traficante',
  'trade.panel.fenceAll': 'Vender todo al traficante ({count})',
  'trade.panel.moveToHidden': 'Pasar a oculta',
  'trade.panel.moveToRegular': 'Pasar a normal',
  'trade.panel.hiddenCargo': 'Carga oculta',
  'trade.panel.show': 'Mostrar',
  'trade.panel.hide': 'Ocultar',
  'trade.panel.hiddenCapacity': 'Capacidad oculta:',
  'trade.panel.noHiddenCargo': 'No hay carga oculta',
  'trade.stack.details':
    'Cant.: {qty} | Precio de compra: {price}/unidad, sistema {system} ({age})',
  'trade.stack.unknownSystem': 'Sistema desconocido',
  'trade.profit.noMarket': 'No hay mercado para este artículo',
  'trade.profit.gain': 'Vender a: {price}/unidad | Ganancia: +{margin}/unidad',
  'trade.profit.gainPercent':
    'Vender a: {price}/unidad | Ganancia: +{margin}/unidad (+{percent, number} %)',
  'trade.profit.loss':
    'Vender a: {price}/unidad | Pérdida: -{loss}/unidad ({percent, number} %)',
  'trade.profit.breakEven':
    'Vender a: {price}/unidad | Sin ganancia ni pérdida',
  'trade.feedback.saleWithheld':
    'Ingresos: {revenue} · Parte de Cole: -{withheld} · Recibes: {receives} (no reduce tu deuda)',
  'trade.feedback.fenced':
    'Vendido al traficante por {revenue}{authority, plural, =0 {} other { · −# Autoridades}}{cut, plural, =0 {} other { · Parte de Cole: -{withheld} · Recibes: {receives} (no reduce tu deuda)}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} other { · −# Autoridades}}',
  'trade.fence.buttonLabel':
    '{label} por {credits}{authority, plural, =0 {} other {, con # menos de reputación ante las autoridades}}',
};
export default ES;
