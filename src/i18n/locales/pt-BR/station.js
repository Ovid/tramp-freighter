/** @fileoverview Brazilian Portuguese messages for the station menu and arrival notices. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'station.menu.undock': 'Desatracar',
  'station.menu.services': 'Serviços',
  'station.menu.backToStation': 'Voltar à estação',
  'station.menu.title': 'Estação {system}',
  'station.menu.system': 'Sistema: ',
  'station.menu.distanceFromSol': 'Distância de Sol: ',
  'station.menu.jobBoard': 'Mural de trabalhos',
  'station.menu.finance': 'Finanças',
  'station.menu.trade': 'Comércio',
  'station.menu.refuel': 'Abastecer',
  'station.menu.repairs': 'Reparos',
  'station.menu.infoBroker': 'Informações',
  'station.menu.upgrades': 'Melhorias',
  'station.menu.cargoManifest': 'Manifesto de carga',
  'station.menu.shipStatus': 'Estado da nave',
  'station.jobFailed.title': 'Trabalho fracassado',
  'station.jobFailed.cargoLost': '{title} — a carga foi perdida.',
  'station.jobFailed.kidnapped':
    '{title} — piratas levaram a pessoa que você transportava.',
  'station.jobFailed.late':
    '{title} — a entrega não foi concluída a tempo (destino: {destination}).',
  'station.jobFailed.fee':
    'Você pagou uma multa de {fee} por quebra de contrato.',
  'station.jobFailed.ban':
    'A estação {station} não oferecerá trabalho a você por {days, plural, one {# dia} other {# dias}}.',
  'station.people.title': 'PESSOAS',
  'station.arrival.fee': 'Taxa de atracação: {fee}.',
  'station.arrival.feeDiscount':
    'Taxa de atracação: {fee} ({discount, number}% de desconto graças a este contato: {npc}).',
  'station.arrival.debt': '{amount} a mais na sua dívida.',
  'station.arrival.gift':
    'O Padre Okonkwo dá a você {qty, plural, one {# unidade} other {# unidades}} de medicamentos: “{line}”',
  'station.arrival.giftNoRoom': 'Padre Okonkwo: “{line}”',
};
export default PT_BR;
