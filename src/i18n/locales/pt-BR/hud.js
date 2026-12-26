/** @fileoverview Brazilian Portuguese messages for the HUD. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'hud.activeMissions.heading': 'Trabalhos ativos',
  'hud.activeMissions.destination': '→ {destination}',
  'hud.activeMissions.quest': 'Missão',
  'hud.activeMissions.ongoing': 'Em andamento',
  'hud.activeMissions.rumors': 'Boatos se espalhando',
  'hud.activeMissions.cargoProgress': '{held}/{needed} {good}',
  'hud.activeMissions.daysRemaining':
    '{days, plural, one {Falta # d} other {Faltam # d}}',
  'hud.activeMissions.dueToday': 'Vence hoje',
  'hud.activeMissions.expired': 'VENCIDO',
  'hud.activeMissions.abandon.title': 'Abandonar o trabalho?',
  'hud.activeMissions.abandon.confirm': 'Abandonar',
  'hud.activeMissions.abandon.keep': 'Manter o trabalho',
  'hud.activeMissions.abandon.question': 'Abandonar “{title}”?',
  'hud.activeMissions.abandon.message': '{question} {terms}.',
  'hud.activeMissions.abandon.nextTerm': '{first}, {second}',
  'hud.activeMissions.abandon.lastTerm': '{first}, e {second}',
  'hud.activeMissions.abandon.fee':
    'você pagará uma multa de {fee} por quebra de contrato',
  'hud.activeMissions.abandon.ban':
    'a estação {giver} não oferecerá trabalho a você por {days, plural, one {# dia} other {# dias}}',
  'hud.activeMissions.abandon.faction':
    'sua reputação com {faction, select, authorities {as autoridades} traders {os comerciantes} outlaws {os foras da lei} civilians {os civis} other {{faction}}} {direction, select, drops {cai} other {sobe}} {amount}',
  'hud.activeMissions.abandon.npc':
    'a opinião que {name} tem de você {direction, select, drops {cai} other {sobe}} {amount}',
  'hud.activeMissions.abandon.karma':
    'seu carma {direction, select, drops {cai} other {sobe}} {amount}',
  'hud.date.label': 'Data:',
  'hud.location.system': 'Sistema:',
  'hud.location.distanceFromSol': 'Distância de Sol:',
  'hud.resources.credits': 'Créditos:',
  'hud.resources.debt': 'Dívida:',
  'hud.rumorAlert.message':
    'A notícia da sua carga ilícita está se espalhando…',
  'hud.quickAccess.label': 'Acesso rápido:',
  'hud.quickAccess.dock': 'Atracar',
  'hud.quickAccess.systemInfo': 'Rotas',
  'hud.shipStatus.fuel': 'Combustível:',
  'hud.shipStatus.fuelMeter': 'Combustível',
  'hud.shipStatus.fuelValueText': '{fuel} de {capacity} de combustível',
  'hud.shipStatus.fuelAmount': '{fuel} / {capacity}',
  'hud.shipStatus.hull': 'Casco:',
  'hud.shipStatus.hullMeter': 'Casco',
  'hud.shipStatus.engine': 'Motor:',
  'hud.shipStatus.engineMeter': 'Motor',
  'hud.shipStatus.lifeSupport': 'Sup. vida:',
  'hud.shipStatus.lifeSupportMeter': 'Suporte de vida',
  'hud.shipStatus.cargo': 'Carga:',
  'hud.shipStatus.cargoAmount': '{used}/{capacity}',
  'hud.mobile.fuel': 'Comb. {value}',
  'hud.mobile.hull': 'Casco {value, number}%',
  'hud.mobile.engine': 'Motor {value, number}%',
  'hud.mobile.lifeSupport': 'Sup. vida {value, number}%',
  'hud.mobile.collapse': 'Recolher o painel',
  'hud.mobile.expand': 'Expandir o painel',
  'hud.mobile.details': 'Detalhes do estado da nave',
};
export default PT_BR;
