/** @fileoverview Brazilian Portuguese messages for the trade panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'trade.panel.close': 'Fechar o painel de comércio',
  'trade.panel.title': 'Comércio - {system}',
  'trade.panel.eventName': '{name}: ',
  'trade.panel.eventDetail': '{description} ({timeLeft})',
  'trade.panel.marketGoods': 'Mercadorias à venda',
  'trade.panel.restricted': 'RESTRIÇÃO',
  'trade.panel.restrictedLabel': 'Mercadoria restrita: {tooltip}',
  'trade.panel.restrictedTooltip':
    'Comércio restrito nesta zona. Risco de multa e confisco nas inspeções da alfândega. Os receptadores daqui pagam mais se os foras da lei conhecem você, e as autoridades percebem.',
  'trade.panel.dismissHint': 'Fechar a explicação sobre mercadorias restritas',
  'trade.panel.gotIt': 'Entendi',
  'trade.panel.buy': 'Comprar {count}',
  'trade.panel.buyMax': 'Comprar máx.',
  'trade.panel.yourCargo': 'Sua carga',
  'trade.panel.remaining': '(espaço livre: {remaining})',
  'trade.panel.importBonus':
    '{npc}: +{percent, number}% no preço de importações',
  'trade.panel.jobCargo': 'Carga de trabalho',
  'trade.panel.sell': 'Vender {count}',
  'trade.panel.sellAll': 'Vender tudo ({count})',
  'trade.panel.fence': 'Passar {count}',
  'trade.panel.fenceAll': 'Passar tudo ({count})',
  'trade.panel.moveToHidden': 'Mover para a carga oculta',
  'trade.panel.moveToRegular': 'Mover para o porão',
  'trade.panel.hiddenCargo': 'Carga oculta',
  'trade.panel.show': 'Mostrar',
  'trade.panel.hide': 'Ocultar',
  'trade.panel.hiddenCapacity': 'Capacidade oculta:',
  'trade.panel.noHiddenCargo': 'Nenhuma carga oculta',
  'trade.stack.details':
    'Qtd.: {qty} | Preço de compra: {price}/unidade, sistema {system} ({age})',
  'trade.stack.unknownSystem': 'desconhecido',
  'trade.profit.noMarket': 'Não há mercado para esta mercadoria',
  'trade.profit.gain': 'Venda: {price}/unidade | Lucro: +{margin}/unidade',
  'trade.profit.gainPercent':
    'Venda: {price}/unidade | Lucro: +{margin}/unidade (+{percent, number}%)',
  'trade.profit.loss':
    'Venda: {price}/unidade | Prejuízo: -{loss}/unidade ({percent, number}%)',
  'trade.profit.breakEven': 'Venda: {price}/unidade | Sem lucro nem prejuízo',
  'trade.feedback.saleWithheld':
    'Receita: {revenue} · Parte de Cole: -{withheld} · Você recebe: {receives} (não reduz sua dívida)',
  'trade.feedback.fenced':
    'Venda ao receptador: {revenue}{authority, plural, =0 {} one { · −# com as autoridades} other { · −# com as autoridades}}{cut, plural, =0 {} one { · Parte de Cole: -{withheld} · Você recebe: {receives} (não reduz sua dívida)} other { · Parte de Cole: -{withheld} · Você recebe: {receives} (não reduz sua dívida)}}',
  'trade.fence.button':
    '{label} · {credits}{authority, plural, =0 {} one { · −# Autoridades} other { · −# Autoridades}}',
  'trade.fence.buttonLabel':
    '{label} a um receptador por {credits}{authority, plural, =0 {} one {, com perda de # ponto de reputação com as autoridades} other {, com perda de # pontos de reputação com as autoridades}}',
};
export default PT_BR;
