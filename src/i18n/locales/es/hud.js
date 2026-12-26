/** @fileoverview Spanish messages for the HUD. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'hud.activeMissions.heading': 'Trabajos activos',
  'hud.activeMissions.destination': '→ {destination}',
  'hud.activeMissions.quest': 'Misión',
  'hud.activeMissions.ongoing': 'En curso',
  'hud.activeMissions.rumors': 'Corren rumores',
  'hud.activeMissions.cargoProgress': '{held}/{needed} {good}',
  'hud.activeMissions.daysRemaining':
    '{days, plural, one {Queda # d} other {Quedan # d}}',
  'hud.activeMissions.dueToday': 'Vence hoy',
  'hud.activeMissions.expired': 'VENCIDO',
  'hud.activeMissions.abandon.title': '¿Abandonar el trabajo?',
  'hud.activeMissions.abandon.confirm': 'Abandonar',
  'hud.activeMissions.abandon.keep': 'Conservar el trabajo',
  'hud.activeMissions.abandon.question': '¿Abandonar “{title}”?',
  'hud.activeMissions.abandon.message': '{question} {terms}.',
  'hud.activeMissions.abandon.nextTerm': '{first}, {second}',
  'hud.activeMissions.abandon.lastTerm': '{first}, y {second}',
  'hud.activeMissions.abandon.fee':
    'pagarás una penalización de {fee} por romper el contrato',
  'hud.activeMissions.abandon.ban':
    'la estación {giver} no te ofrecerá trabajo durante {days, plural, one {# día} other {# días}}',
  'hud.activeMissions.abandon.faction':
    'tu reputación ante {faction, select, authorities {las autoridades} traders {los comerciantes} outlaws {los forajidos} civilians {los civiles} other {{faction}}} {direction, select, drops {baja} other {sube}} {amount}',
  'hud.activeMissions.abandon.npc':
    'la opinión que {name} tiene de ti {direction, select, drops {baja} other {sube}} {amount}',
  'hud.activeMissions.abandon.karma':
    'tu karma {direction, select, drops {baja} other {sube}} {amount}',
  'hud.date.label': 'Fecha:',
  'hud.location.system': 'Sistema:',
  'hud.location.distanceFromSol': 'Dist. a Sol:',
  'hud.resources.credits': 'Créditos:',
  'hud.resources.debt': 'Deuda:',
  'hud.rumorAlert.message': 'Se corre la voz sobre tu carga ilícita…',
  'hud.quickAccess.label': 'Acceso rápido:',
  'hud.quickAccess.dock': 'Atracar',
  'hud.quickAccess.systemInfo': 'Rutas',
  'hud.shipStatus.fuel': 'Combustible:',
  'hud.shipStatus.fuelMeter': 'Combustible',
  'hud.shipStatus.fuelValueText': '{fuel} de {capacity} de combustible',
  'hud.shipStatus.fuelAmount': '{fuel} / {capacity}',
  'hud.shipStatus.hull': 'Casco:',
  'hud.shipStatus.hullMeter': 'Casco',
  'hud.shipStatus.engine': 'Motor:',
  'hud.shipStatus.engineMeter': 'Motor',
  'hud.shipStatus.lifeSupport': 'Sop. vital:',
  'hud.shipStatus.lifeSupportMeter': 'Soporte vital',
  'hud.shipStatus.cargo': 'Carga:',
  'hud.shipStatus.cargoAmount': '{used}/{capacity}',
  'hud.mobile.fuel': 'Comb. {value}',
  'hud.mobile.hull': 'Casco {value, number} %',
  'hud.mobile.engine': 'Motor {value, number} %',
  'hud.mobile.lifeSupport': 'Sop. vital {value, number} %',
  'hud.mobile.collapse': 'Contraer la interfaz',
  'hud.mobile.expand': 'Expandir la interfaz',
  'hud.mobile.details': 'Detalles del estado de la nave',
};
export default ES;
