/** @fileoverview German messages for the information broker. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'infoBroker.panel.close': 'Infobroker schließen',
  'infoBroker.panel.title': 'Infobroker – {systemName}',
  'infoBroker.panel.sections': 'Bereiche des Infobrokers',
  'infoBroker.panel.purchaseTab': 'Infos kaufen',
  'infoBroker.panel.marketDataTab': 'Marktdaten',
  'infoBroker.panel.rumors': 'Marktgerüchte',
  'infoBroker.panel.rumorsDescription':
    'Kauf ein Gerücht und erhalte Hinweise auf Marktlage und Chancen.',
  'infoBroker.panel.buyRumor': 'Gerücht kaufen ({cost})',
  'infoBroker.panel.rumorPurchased': 'Gerücht gekauft',
  'infoBroker.panel.intelligence': 'Marktberichte',
  'infoBroker.panel.intelligenceDescription':
    'Kauf die aktuellen Marktpreise verbundener Systeme.',
  'infoBroker.panel.noIntelligence':
    'Für kein System ist ein Marktbericht verfügbar.',
  'infoBroker.panel.intelligencePurchased':
    'Marktbericht gekauft: {systemName}',
  'infoBroker.panel.unknownSystem': 'Unbekanntes System',
  'infoBroker.panel.wasCost': ' (statt {cost})',
  'infoBroker.panel.current': 'Aktuell',
  'infoBroker.panel.purchase': 'Kaufen',
  'infoBroker.panel.discountApplied': 'NPC-Rabatt aktiv',
  'infoBroker.panel.discount':
    '{npcName} gibt dir {percent} Rabatt auf Informationen.',
  'infoBroker.panel.discountIncluded':
    'Der Rabatt ist in allen Preisen oben enthalten.',
  'infoBroker.panel.knownPrices': 'Heutige Preise in bekannten Systemen',
  'infoBroker.panel.noMarketData':
    'Keine Marktdaten vorhanden. Kauf Marktberichte oder besuch andere Systeme, um Preise zu erfahren.',
  'infoBroker.panel.back': 'Zurück zur Station',
  'infoBroker.source.visited': 'Besucht',
  'infoBroker.source.broker': 'Infobroker',
  'infoBroker.source.orbit': 'Nur Orbit',
  'infoBroker.source.unknown': 'Unbekannt',
  'infoBroker.visit.neverDocked': 'Besucht, aber nie angedockt',
  'infoBroker.visit.noData': 'Keine Preisdaten',
  'infoBroker.visit.lastVisited':
    '{days, plural, =0 {Aktuelle Preise} one {Letzter Besuch vor # Tag} other {Letzter Besuch vor # Tagen}}',
  'infoBroker.visit.reportBought':
    '{days, plural, =0 {Aktuelle Preise} one {Bericht vor # Tag gekauft} other {Bericht vor # Tagen gekauft}}',
};
export default DE;
