/** @fileoverview French messages for the information broker. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'infoBroker.panel.close': 'Fermer le panneau du courtier',
  'infoBroker.panel.title': 'Courtier en informations - {systemName}',
  'infoBroker.panel.sections': 'Rubriques du courtier en informations',
  'infoBroker.panel.purchaseTab': 'Acheter des renseignements',
  'infoBroker.panel.marketDataTab': 'Données de marché',
  'infoBroker.panel.rumors': 'Rumeurs du marché',
  'infoBroker.panel.rumorsDescription':
    'Achetez une rumeur pour obtenir des indices sur les marchés et les bonnes affaires.',
  'infoBroker.panel.buyRumor': 'Acheter une rumeur ({cost})',
  'infoBroker.panel.rumorPurchased': 'Rumeur achetée',
  'infoBroker.panel.intelligence': 'Renseignements sur les systèmes',
  'infoBroker.panel.intelligenceDescription':
    'Achetez les prix actuels des systèmes reliés.',
  'infoBroker.panel.noIntelligence':
    'Aucun système disponible pour l’achat de renseignements.',
  'infoBroker.panel.intelligencePurchased':
    'Renseignements achetés : {systemName}',
  'infoBroker.panel.unknownSystem': 'Système inconnu',
  'infoBroker.panel.wasCost': ' (au lieu de {cost})',
  'infoBroker.panel.current': 'À jour',
  'infoBroker.panel.purchase': 'Acheter',
  'infoBroker.panel.discountApplied': 'Remise accordée',
  'infoBroker.panel.discount':
    '{npcName} vous accorde une remise de {percent} sur les renseignements.',
  'infoBroker.panel.discountIncluded':
    'Tous les prix ci-dessus tiennent compte de cette remise.',
  'infoBroker.panel.knownPrices': 'Prix connus',
  'infoBroker.panel.noMarketData':
    'Aucune donnée de marché. Achetez des renseignements ou visitez des systèmes pour connaître les prix.',
  'infoBroker.panel.back': 'Retour à la station',
  'infoBroker.source.visited': 'Visité',
  'infoBroker.source.broker': 'Courtier en informations',
  'infoBroker.source.orbit': 'Orbite seulement',
  'infoBroker.source.unknown': 'Inconnue',
  'infoBroker.staleness':
    '{days, plural, =0 {À jour} one {Il y a # jour} other {Il y a # jours}}',
  'infoBroker.visit.neverDocked': 'Visité sans amarrage',
  'infoBroker.visit.noData': 'Aucun prix connu',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {Prix actuels} one {Dernière visite il y a # jour} other {Dernière visite il y a # jours}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {Prix actuels} one {Renseignements achetés il y a # jour} other {Renseignements achetés il y a # jours}}',
};

export default FR;
