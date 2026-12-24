/** @fileoverview Spanish messages for the information broker. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'infoBroker.panel.close': 'Cerrar el panel de información',
  'infoBroker.panel.title': 'Traficante de información - {systemName}',
  'infoBroker.panel.sections': 'Secciones del traficante de información',
  'infoBroker.panel.purchaseTab': 'Comprar informes',
  'infoBroker.panel.marketDataTab': 'Datos de mercado',
  'infoBroker.panel.rumors': 'Rumores del mercado',
  'infoBroker.panel.rumorsDescription':
    'Compra un rumor para obtener pistas sobre el mercado y sus oportunidades.',
  'infoBroker.panel.buyRumor': 'Comprar rumor ({cost})',
  'infoBroker.panel.rumorPurchased': 'Rumor comprado',
  'infoBroker.panel.intelligence': 'Informes de sistemas',
  'infoBroker.panel.intelligenceDescription':
    'Compra los precios actuales de los sistemas conectados.',
  'infoBroker.panel.noIntelligence': 'No hay sistemas con informes a la venta.',
  'infoBroker.panel.intelligencePurchased': 'Informe comprado: {systemName}',
  'infoBroker.panel.unknownSystem': 'Sistema desconocido',
  'infoBroker.panel.wasCost': ' (antes {cost})',
  'infoBroker.panel.current': 'Al día',
  'infoBroker.panel.purchase': 'Comprar',
  'infoBroker.panel.discountApplied': 'Descuento de PNJ aplicado',
  'infoBroker.panel.discount':
    '{npcName} te hace un descuento del {percent} en los informes.',
  'infoBroker.panel.discountIncluded':
    'Todos los precios de arriba incluyen este descuento.',
  'infoBroker.panel.knownPrices': 'Precios de mercado conocidos',
  'infoBroker.panel.noMarketData':
    'No hay datos de mercado. Compra informes o visita sistemas para reunir información de precios.',
  'infoBroker.panel.back': 'Volver a la estación',
  'infoBroker.source.visited': 'Visitado',
  'infoBroker.source.broker': 'Traficante de información',
  'infoBroker.source.orbit': 'Solo en órbita',
  'infoBroker.source.unknown': 'Desconocido',
  'infoBroker.staleness':
    '{days, plural, =0 {Al día} one {De hace # día} other {De hace # días}}',
  'infoBroker.visit.neverDocked': 'Visitado, pero sin atracar',
  'infoBroker.visit.noData': 'Sin datos de precios',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {Precios al día} one {Última visita hace # día} other {Última visita hace # días}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {Precios al día} one {Informe comprado hace # día} other {Informe comprado hace # días}}',
};
export default ES;
