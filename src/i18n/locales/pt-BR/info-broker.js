/** @fileoverview Brazilian Portuguese messages for the information broker. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'infoBroker.panel.close': 'Fechar o painel de informações',
  'infoBroker.panel.title': 'Informações - {systemName}',
  'infoBroker.panel.sections': 'Seções do painel de informações',
  'infoBroker.panel.purchaseTab': 'Comprar informações',
  'infoBroker.panel.marketDataTab': 'Dados de mercado',
  'infoBroker.panel.rumors': 'Boatos de mercado',
  'infoBroker.panel.rumorsDescription':
    'Compre um boato para ter pistas sobre o mercado e as oportunidades.',
  'infoBroker.panel.buyRumor': 'Comprar boato ({cost})',
  'infoBroker.panel.rumorPurchased': 'Boato comprado',
  'infoBroker.panel.intelligence': 'Informações sobre sistemas',
  'infoBroker.panel.intelligenceDescription':
    'Compre os preços atuais do mercado nos sistemas conectados.',
  'infoBroker.panel.noIntelligence':
    'Não há informações à venda sobre nenhum sistema.',
  'infoBroker.panel.intelligencePurchased':
    'Informações compradas: {systemName}',
  'infoBroker.panel.unknownSystem': 'Sistema desconhecido',
  'infoBroker.panel.wasCost': ' (antes {cost})',
  'infoBroker.panel.current': 'Em dia',
  'infoBroker.panel.purchase': 'Comprar',
  'infoBroker.panel.discountApplied': 'Desconto de contato aplicado',
  'infoBroker.panel.discount':
    'Desconto de {percent} nas informações, cortesia de um contato: {npcName}.',
  'infoBroker.panel.discountIncluded':
    'Todos os preços acima já incluem este desconto.',
  'infoBroker.panel.knownPrices': 'Preços de hoje nos sistemas conhecidos',
  'infoBroker.panel.noMarketData':
    'Não há dados de mercado. Compre informações ou visite sistemas para conhecer os preços.',
  'infoBroker.panel.back': 'Voltar à estação',
  'infoBroker.source.visited': 'Visitado',
  'infoBroker.source.broker': 'Negociante de informações',
  'infoBroker.source.orbit': 'Só em órbita',
  'infoBroker.source.unknown': 'Desconhecida',
  'infoBroker.visit.neverDocked': 'Visitado, mas sem atracar',
  'infoBroker.visit.noData': 'Sem dados de preços',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {Preços atuais} one {Última visita há # dia} other {Última visita há # dias}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {Preços atuais} one {Relatório comprado há # dia} other {Relatório comprado há # dias}}',
};
export default PT_BR;
