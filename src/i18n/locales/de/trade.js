/** @fileoverview German messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'trade.panel.close': 'Handel schließen',
  'trade.panel.title': 'Handel – {system}',
  'trade.panel.eventName': '{name}: ',
  'trade.panel.eventDetail': '{description} ({timeLeft})',
  'trade.panel.marketGoods': 'Marktangebot',
  'trade.panel.restricted': 'REGULIERT',
  'trade.panel.restrictedLabel': 'Reguliert: {tooltip}',
  'trade.panel.restrictedTooltip':
    'In dieser Zone reguliert. Bei einer Zollkontrolle drohen Strafen und Beschlagnahmung. Kennen dich die Gesetzlosen, zahlen Hehler hier mehr, aber die Behörden merken es.',
  'trade.panel.dismissHint': 'Hinweis zu regulierten Waren schließen',
  'trade.panel.gotIt': 'Verstanden',
  'trade.panel.buy': '{count} kaufen',
  'trade.panel.buyMax': 'Maximum kaufen',
  'trade.panel.yourCargo': 'Deine Fracht',
  'trade.panel.remaining': '(noch {remaining})',
  'trade.panel.importBonus':
    '{npc} zahlt +{percent, number}\u00a0% für Importe',
  'trade.panel.jobCargo': 'Auftragsfracht',
  'trade.panel.sell': '{count} verkaufen',
  'trade.panel.sellAll': 'Alles verkaufen ({count})',
  'trade.panel.fence': '{count} an Hehler',
  'trade.panel.fenceAll': 'Alles an Hehler ({count})',
  'trade.panel.moveToHidden': 'Verstecken',
  'trade.panel.moveToRegular': 'Aus dem Versteck holen',
  'trade.panel.hiddenCargo': 'Versteckte Fracht',
  'trade.panel.show': 'Anzeigen',
  'trade.panel.hide': 'Ausblenden',
  'trade.panel.hiddenCapacity': 'Platz im Geheimfach:',
  'trade.panel.noHiddenCargo': 'Keine versteckte Fracht',
  'trade.stack.details':
    'Menge: {qty} | Kaufpreis: {price}/Einheit, {system} ({age})',
  'trade.stack.unknownSystem': 'Unbekanntes System',
  'trade.profit.noMarket': 'Kein Markt für diese Ware',
  'trade.profit.gain':
    'Verkaufspreis: {price}/Einheit | Gewinn: +{margin}/Einheit',
  'trade.profit.gainPercent':
    'Verkaufspreis: {price}/Einheit | Gewinn: +{margin}/Einheit (+{percent, number}\u00a0%)',
  'trade.profit.loss':
    'Verkaufspreis: {price}/Einheit | Verlust: -{loss}/Einheit ({percent, number}\u00a0%)',
  'trade.profit.breakEven':
    'Verkaufspreis: {price}/Einheit | Kein Gewinn, kein Verlust',
  'trade.feedback.saleWithheld':
    'Einnahmen: {revenue} · Coles Anteil: -{withheld} · Du erhältst: {receives} (senkt deine Schulden nicht)',
  'trade.feedback.fenced':
    'An Hehler verkauft für {revenue}{authority, plural, =0 {} one { · −# bei den Behörden} other { · −# bei den Behörden}}{cut, plural, =0 {} one { · Coles Anteil: -{withheld} · Du erhältst: {receives} (senkt deine Schulden nicht)} other { · Coles Anteil: -{withheld} · Du erhältst: {receives} (senkt deine Schulden nicht)}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} one { · −# bei den Behörden} other { · −# bei den Behörden}}',
  'trade.fence.buttonLabel':
    '{label} für {credits}{authority, plural, =0 {} one {, Ansehen bei den Behörden −#} other {, Ansehen bei den Behörden −#}}',
};
export default DE;
