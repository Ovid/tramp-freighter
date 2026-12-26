/** @fileoverview Spanish messages for the repair panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'repair.system.hull': 'Casco',
  'repair.system.engine': 'Motor',
  'repair.system.lifeSupport': 'Soporte vital',
  'repair.panel.close': 'Cerrar el panel de reparaciones',
  'repair.panel.title': 'Reparaciones - {system}',
  'repair.panel.errorTitle': 'Reparaciones - Error',
  'repair.panel.loadError':
    'Error en los datos del sistema: no se pudo cargar el panel de reparaciones. Reinicia el juego.',
  'repair.panel.back': 'Volver a la estación',
  'repair.panel.repairFailed': 'Reparación fallida: {reason}',
  'repair.panel.freeRepairCompleted':
    'Reparación gratuita completada: {message}',
  'repair.panel.freeRepairFailed': 'Reparación gratuita fallida: {reason}',
  'repair.panel.patchApplied':
    'Parche de emergencia aplicado: {system}. +{days, plural, one {# día} other {# días}}.',
  'repair.panel.patchFailed': 'Parche de emergencia fallido: {reason}',
  'repair.panel.cannibalized': 'Sistemas canibalizados para parchar: {system}.',
  'repair.panel.cannibalizeFailed': 'Canibalización fallida: {reason}',
  'repair.panel.shipCondition': 'Estado de la nave',
  'repair.panel.hullIntegrity': 'Integridad del casco',
  'repair.panel.conditionLabel': '{label}:',
  'repair.panel.fullyRepaired': 'En estado óptimo',
  'repair.panel.repairFull': 'Completa ({cost})',
  'repair.panel.repairAmount': '+{amount} % ({cost})',
  'repair.panel.repairOptions': 'Opciones de reparación',
  'repair.panel.repairAll': 'Reparar todo ({cost})',
  'repair.panel.emergencyPatch': 'Parche de emergencia',
  'repair.panel.emergencyWarning':
    'Reparaciones improvisadas hasta el estado mínimo de vuelo. Lleva {days, plural, one {# día} other {# días}} por sistema.{passengers, select, yes { El retraso molestará a tus pasajeros (tarifa más baja).} other {}}',
  'repair.panel.patchButton':
    'Parche de emergencia: {system} (+{days, plural, one {# día} other {# días}})',
  'repair.panel.cannibalizeHeading': 'Canibalizar sistemas',
  'repair.panel.cannibalizeWarning':
    'Sacrifica piezas de otros sistemas. Se desperdicia un 50 % (costo ×1,5).',
  'repair.panel.cannibalizeTarget':
    'Reparar: {system} ({current} % → {target} %)',
  'repair.panel.cannibalizeNeed':
    'Hace falta un {required} %, tomado de los donantes:',
  'repair.panel.donor': '{system} ({condition} %, máx. {max} %)',
  'repair.panel.donorLabel': 'Canibalizar: {system}',
  'repair.panel.cannibalizeButton': 'Canibalizar ({allocated}/{required} %)',
  'repair.panel.npcDiscountHeading': 'Descuento de PNJ aplicado',
  'repair.panel.npcDiscount':
    '{npc} te hace un descuento del {percent} en las reparaciones.',
  'repair.panel.discountIncluded':
    'Todos los precios de reparación de arriba incluyen este descuento.',
  'repair.panel.freeRepair': 'Reparación gratuita',
  'repair.panel.tier.family': 'Nivel Familia: ',
  'repair.panel.tier.trusted': 'Nivel De confianza: ',
  'repair.panel.tierLimit':
    'Reparación de hasta un {percent} % de daño en el casco',
  'repair.panel.tierLimitPerVisit':
    'Reparación de hasta un {percent} % de daño en el casco (una vez por visita)',
  'repair.panel.oncePerVisit': 'Límite de una vez por visita',
  'repair.panel.willRepair': 'Se reparará: {percent} de daño en el casco',
  'repair.panel.noDamage': 'El casco no tiene daños que reparar',
  'repair.panel.getFreeRepair': 'Obtener la reparación gratuita',
  'repair.panel.requirementsHeading': 'Requisitos de la reparación gratuita',
  'repair.panel.requirementsNotMet': 'Requisitos no cumplidos',
  'repair.panel.tierRequirements': 'Requisitos por nivel:',
  'repair.panel.noNpcs':
    'Ningún PNJ de esta estación ofrece reparaciones gratuitas.',
};
export default ES;
