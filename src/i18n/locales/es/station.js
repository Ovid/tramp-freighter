/** @fileoverview Spanish messages for the station menu and arrival notices. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'station.menu.undock': 'Desatracar',
  'station.menu.services': 'Servicios',
  'station.menu.backToStation': 'Volver a la estación',
  'station.menu.title': 'Estación {system}',
  'station.menu.system': 'Sistema: ',
  'station.menu.distanceFromSol': 'Distancia a Sol: ',
  'station.menu.jobBoard': 'Tablón de trabajos',
  'station.menu.finance': 'Finanzas',
  'station.menu.trade': 'Comercio',
  'station.menu.refuel': 'Cargar combustible',
  'station.menu.repairs': 'Reparaciones',
  'station.menu.infoBroker': 'Información',
  'station.menu.upgrades': 'Mejoras',
  'station.menu.cargoManifest': 'Manifiesto de carga',
  'station.menu.shipStatus': 'Estado de la nave',
  'station.jobFailed.title': 'Trabajo fallido',
  'station.jobFailed.cargoLost': '{title} — se perdió su carga.',
  'station.jobFailed.kidnapped':
    '{title} — los piratas se llevaron a quien viajaba contigo.',
  'station.jobFailed.late':
    '{title} — la entrega en el sistema {destination} no se completó a tiempo.',
  'station.jobFailed.fee':
    'Pagaste una penalización de {fee} por romper el contrato.',
  'station.jobFailed.ban':
    'La estación {station} no te ofrecerá trabajo durante {days, plural, one {# día} other {# días}}.',
  'station.people.title': 'GENTE',
  'station.arrival.fee': 'Tarifa de atraque: {fee}.',
  'station.arrival.feeDiscount':
    'Tarifa de atraque: {fee} ({discount, number} % de descuento — {npc}).',
  'station.arrival.debt': '{amount} sumados a tu deuda.',
  'station.arrival.gift':
    'Recibes {qty, plural, one {# unidad} other {# unidades}} de medicamentos. Padre Okonkwo: {line}',
  'station.arrival.giftNoRoom': 'Padre Okonkwo: {line}',
};
export default ES;
