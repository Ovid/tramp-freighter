/** @fileoverview Spanish messages for the job board and job completion. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'jobs.board.close': 'Cerrar el tablón de trabajos',
  'jobs.board.title': 'Tablón de trabajos',
  'jobs.board.accepted': 'Aceptado: {title}',
  'jobs.board.priority': 'PRIORITARIO',
  'jobs.board.passengerType':
    '{type, select, refugee {Persona refugiada} business {Negocios} wealthy {Persona adinerada} scientist {Ciencia} family {Familia} other {{type}}}',
  'jobs.board.passengerLine': '—{line}',
  'jobs.board.spaceRequired':
    'Espacio necesario: {count, plural, one {# unidad} other {# unidades}}',
  'jobs.board.cargo': 'Carga: {good} × {quantity}',
  'jobs.board.deliver': 'Entregar: {good} × {quantity}',
  'jobs.board.discreet': 'Entrega discreta',
  'jobs.board.deadline': 'Plazo: {count, plural, one {# día} other {# días}}',
  'jobs.board.pays': 'Paga: {credits}',
  'jobs.board.saturatedTitle':
    'Sobran transportistas en esta ruta — paga reducida',
  'jobs.board.saturatedLabel':
    'Paga reducida: sobran transportistas en esta ruta',
  'jobs.board.onTimeBonus': '+{percent} % si se entrega a tiempo',
  'jobs.board.failureCost':
    'Si no cumples el plazo o abandonas: penalización de {fee}, sin trabajo aquí durante {days, plural, one {# día} other {# días}}.',
  'jobs.board.accept': 'Aceptar',
  'jobs.board.banned':
    'El jefe de estación recuerda el contrato que no terminaste. Aquí no habrá trabajo para ti durante {days, plural, one {# día más} other {# días más}}.',
  'jobs.board.empty': 'No hay contratos disponibles. Vuelve mañana.',
  'jobs.board.back': 'Volver a la estación',
  'jobs.route.direct': '1 salto — directo',
  'jobs.route.multi':
    '{hops, plural, one {# salto} other {# saltos}} — ~{days} días de viaje',
  'jobs.feasibility.impossible': 'Plazo probablemente imposible',
  'jobs.feasibility.tight': 'Plazo ajustado',
  'jobs.complete.title': '¡Trabajo completado!',
  'jobs.complete.disembarks': 'Desembarco: {name}.',
  'jobs.complete.satisfaction': 'Satisfacción: {value} % ({label})',
  'jobs.complete.satisfaction.verySatisfied': 'Muy alta',
  'jobs.complete.satisfaction.satisfied': 'Alta',
  'jobs.complete.satisfaction.neutral': 'Neutral',
  'jobs.complete.satisfaction.dissatisfied': 'Baja',
  'jobs.complete.satisfaction.veryDissatisfied': 'Muy baja',
  'jobs.complete.payment': 'Pago:',
  'jobs.complete.unpaid': 'Sin pago. Reputación con Cole +{rep}',
  'jobs.complete.fareCut': 'Tarifa reducida por baja satisfacción',
  'jobs.complete.onTimeBonus': 'Incluye bonificación por puntualidad',
  'jobs.complete.coleCut': 'Parte de Cole: -{amount} (no reduce tu deuda)',
  'jobs.complete.youReceive': 'Recibes: {amount}',
  'jobs.complete.collect': 'Cobrar',
};
export default ES;
