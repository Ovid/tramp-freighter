/** @fileoverview French messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'trade.panel.close': 'Fermer le panneau de commerce',
  'trade.panel.title': 'Commerce – {system}',
  'trade.panel.eventName': '{name} : ',
  'trade.panel.eventDetail': '{description} ({timeLeft})',
  'trade.panel.marketGoods': 'Marchandises',
  'trade.panel.restricted': 'RÉGLEMENTÉ',
  'trade.panel.restrictedLabel': 'Réglementé : {tooltip}',
  'trade.panel.restrictedTooltip':
    'Marchandise réglementée dans cette zone. Risque d’amendes et de confiscation lors des contrôles douaniers. Les receleurs d’ici paient plus si les hors-la-loi vous connaissent, et les autorités le remarquent.',
  'trade.panel.dismissHint':
    'Masquer l’explication sur les marchandises réglementées',
  'trade.panel.gotIt': 'Compris',
  'trade.panel.buy': 'Acheter {count}',
  'trade.panel.buyMax': 'Acheter le max.',
  'trade.panel.yourCargo': 'Votre cargaison',
  'trade.panel.remaining': '(reste : {remaining})',
  'trade.panel.importBonus':
    '{npc} paie +{percent, number} % sur les importations',
  'trade.panel.jobCargo': 'Cargaison de mission',
  'trade.panel.sell': 'Vendre {count}',
  'trade.panel.sellAll': 'Tout vendre ({count})',
  'trade.panel.fence': 'Fourguer {count}',
  'trade.panel.fenceAll': 'Tout fourguer ({count})',
  'trade.panel.moveToHidden': 'Vers la soute cachée',
  'trade.panel.moveToRegular': 'Vers la soute',
  'trade.panel.hiddenCargo': 'Cargaison cachée',
  'trade.panel.show': 'Afficher',
  'trade.panel.hide': 'Masquer',
  'trade.panel.hiddenCapacity': 'Capacité cachée :',
  'trade.panel.noHiddenCargo': 'Aucune cargaison cachée',
  'trade.stack.details':
    'Qté : {qty} | Prix d’achat : {price}/unité | {system} ({age})',
  'trade.stack.unknownSystem': 'Système inconnu',
  'trade.profit.noMarket': 'Aucun marché pour cette marchandise',
  'trade.profit.gain': 'Vente : {price}/unité | Bénéfice : +{margin}/unité',
  'trade.profit.gainPercent':
    'Vente : {price}/unité | Bénéfice : +{margin}/unité (+{percent, number} %)',
  'trade.profit.loss':
    'Vente : {price}/unité | Perte : -{loss}/unité ({percent, number} %)',
  'trade.profit.breakEven': 'Vente : {price}/unité | À l’équilibre',
  'trade.feedback.saleWithheld':
    'Recette : {revenue} · Part de Cole : -{withheld} · Vous recevez : {receives} (ne réduit pas votre dette)',
  'trade.feedback.fenced':
    'Fourgué pour {revenue}{authority, plural, =0 {} other { · −# Autorités}}{cut, plural, =0 {} other { · Part de Cole : -{withheld} · Vous recevez : {receives} (ne réduit pas votre dette)}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} other { · −# Autorités}}',
  'trade.fence.buttonLabel':
    '{label} auprès d’un receleur pour {credits}{authority, plural, one {, en perdant # point de réputation auprès des Autorités} =0 {} other {, en perdant # points de réputation auprès des Autorités}}',
};
export default FR;
