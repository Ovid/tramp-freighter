/**
 * @fileoverview Spanish messages for trading, ship, repair, and navigation
 * results.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'game.trade.invalidQuantity':
    'La cantidad debe ser un número entero positivo',
  'game.trade.noMarketPrice': 'Este artículo no tiene precio de mercado',
  'game.trade.insufficientCredits': 'Créditos insuficientes',
  'game.trade.noCargoSpace': 'No hay suficiente espacio de carga',
  'game.trade.invalidStack': 'Lote de carga no válido',
  'game.trade.jobCargo': 'La carga de trabajos no se puede vender',
  'game.trade.notEnoughInStack': 'No hay cantidad suficiente en el lote',
  'game.trade.noFence': 'Aquí ningún traficante comprará esto',
  'game.ship.refuel.notPositive':
    'La cantidad de combustible debe ser positiva',
  'game.ship.refuel.beyondCapacity':
    'No se puede superar la capacidad de {max} de combustible',
  'game.ship.refuel.insufficientCredits':
    'Créditos insuficientes para cargar combustible',
  'game.ship.repair.invalidSystem': 'Tipo de sistema no válido',
  'game.ship.repair.notPositive': 'La cantidad a reparar debe ser positiva',
  'game.ship.repair.atMax': 'El sistema ya está en su estado máximo',
  'game.ship.repair.insufficientCredits': 'Créditos insuficientes para reparar',
  'game.ship.repair.exceedsMax': 'La reparación superaría el estado máximo',
  'game.ship.repair.allAtMax':
    'Todos los sistemas están ya en su estado máximo',
  'game.ship.repair.insufficientCreditsAll':
    'Créditos insuficientes para la reparación completa',
  'game.ship.repair.notCritical':
    '{system, select, hull {El casco} engine {El motor} other {El soporte vital}} no tiene daños críticos',
  'game.ship.repair.canAffordStandard': 'Puedes pagar la reparación normal',
  'game.ship.repair.donateOnce': 'Cada sistema solo puede donar una vez',
  'game.ship.repair.invalidDonor': 'Tipo de sistema donante no válido',
  'game.ship.repair.donateToItself':
    '{system, select, hull {El casco} engine {El motor} other {El soporte vital}} no puede donarse a sí mismo',
  'game.ship.repair.donationNotPositive':
    'La cantidad donada debe ser positiva',
  'game.ship.repair.donorCritical':
    '{system, select, hull {El casco} engine {El motor} other {El soporte vital}} tiene daños críticos y no puede donar',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {El casco} engine {El motor} other {El soporte vital}} quedaría por debajo del estado mínimo seguro',
  'game.ship.repair.donationShort':
    'La donación total ({donated}) no basta: hace falta al menos {required}',
  'game.ship.repair.requiresTrusted':
    'Requiere el nivel de relación De confianza (actual: {tier})',
  'game.ship.repair.freeUsed':
    'La reparación gratuita ya se usó en esta visita',
  'game.ship.repair.invalidHullPercent':
    'Porcentaje de daño en el casco no válido',
  'game.ship.repair.noHullDamage': 'El casco no tiene daños que reparar',
  'game.ship.repair.freeRepaired':
    'Se reparó un {percent} % de daño en el casco',
  'game.ship.quirk.unknown': 'Peculiaridad desconocida',
  'game.ship.quirk.alreadyInstalled': 'La peculiaridad ya está instalada',
  'game.ship.quirk.notInstalled': 'La peculiaridad no está instalada',
  'game.ship.upgrade.unknown': 'Mejora desconocida',
  'game.ship.upgrade.alreadyInstalled': 'La mejora ya está instalada',
  'game.ship.upgrade.notInstalled': 'La mejora no está instalada',
  'game.ship.upgrade.installed': 'Ya instalada',
  'game.ship.warning.hull': 'Riesgo de perder carga durante los saltos',
  'game.ship.warning.engine':
    'Riesgo de fallo en los saltos - se recomienda reparar de inmediato',
  'game.ship.warning.lifeSupport':
    'Estado crítico - se requieren reparaciones urgentes',
  'game.ship.cargo.notEnoughInCargo': 'No hay cantidad suficiente en la carga',
  'game.ship.cargo.noHiddenSpace': 'No hay suficiente espacio de carga oculta',
  'game.ship.cargo.notEnoughInHidden':
    'No hay cantidad suficiente en la carga oculta',
  'game.ship.cargo.noRegularSpace': 'No hay suficiente espacio de carga normal',
  'game.ship.cargo.abandonMission': 'Para eso, abandona el trabajo',
  'game.ship.cargo.notEnoughGood': 'Cantidad insuficiente: {good}.',
  'game.nav.alreadyJumping': 'Ya hay un salto en curso',
  'game.unexpectedError':
    'Algo salió mal. Si el juego se comporta de forma extraña, recarga la página.',
  'game.nav.encounterBeforeJump': 'Termina el encuentro antes de saltar',
  'game.nav.encounterBeforeDock': 'Termina el encuentro antes de atracar',
  'game.nav.notDocked': 'Primero atraca en una estación',
  'game.nav.noStation': 'Aquí no hay ninguna estación',
  'game.nav.noConnection':
    'No hay conexión por agujero de gusano con este sistema. Salta primero a un sistema conectado.',
  'game.nav.invalidSystem': 'ID de sistema no válido',
  'game.nav.insufficientFuel':
    'Combustible insuficiente para este salto. Carga combustible en una estación.',
  'game.nav.criticalSystem':
    '{system, select, hull {Casco} engine {Motor} other {Soporte vital}} ({value} %)',
  'game.nav.criticalDamage':
    'Daños críticos: {systems}. Hay que reparar antes de partir.',
  'game.nav.starKind':
    '{kind, select, mainSequence {estrella de la secuencia principal} redDwarf {enana roja} whiteDwarf {enana blanca} brownDwarf {enana marrón} other {estrella}}',
  'game.ship.failure.notAChoice': '“{choice}” no es una opción aquí',
  'game.ship.failure.luckDidNotUndo': 'La suerte no deshizo este fallo',
  'game.ship.failure.callForHelpCredits':
    'No hay créditos suficientes para pedir ayuda',
  'game.ship.failure.hullBreach':
    '¡Brecha en el casco! Los mamparos de emergencia se sellaron, pero la bodega se vació en el espacio.',
  'game.ship.failure.restartSuccess':
    '¡Reinicio de emergencia logrado! El motor vuelve a funcionar, pero su estado ha empeorado.',
  'game.ship.failure.restartFailed':
    'El reinicio de emergencia falló. El motor empeoró y tu nave sigue a la deriva.',
  'game.ship.failure.callForHelp':
    'Llegó un remolcador de rescate y reparó tu motor. Se cobró el servicio y se perdió tiempo.',
  'game.ship.failure.juryRigSuccess':
    '¡Reparación improvisada lograda! El arreglo puso el motor en marcha otra vez.',
  'game.ship.failure.juryRigFailed':
    'La reparación improvisada falló. El motor empeoró y tu nave sigue a la deriva.',
  'game.ship.failure.lifeSupport':
    '¡Emergencia de soporte vital! Los sistemas de respaldo se activaron, pero el estado general ha empeorado.',
  'game.ship.effect.fuelConsumption':
    'Consumo de combustible: {value, number, ::sign-except-zero} %',
  'game.ship.effect.hullDegradation':
    'Desgaste del casco: {value, number, ::sign-except-zero} %',
  'game.ship.effect.lifeSupportDrain':
    'Desgaste del soporte vital: {value, number, ::sign-except-zero} %',
  'game.ship.effect.npcRepGain':
    'Ganancias de reputación: {value, number, ::sign-except-zero} %',
  'game.ship.effect.fuelCapacity':
    'Capacidad de combustible: {value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    'Capacidad de carga: {value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    'Capacidad de carga oculta: {value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility':
    'Ver los eventos económicos de los sistemas conectados',
  'game.ship.effect.evasiveChance':
    'Probabilidad de escapar de los piratas o la aduana: {value, number, ::sign-except-zero} %',
  'game.ship.effect.distressChance':
    'Probabilidad de llamadas de socorro: {value, number, ::sign-except-zero} %',
  'game.ship.effect.combatHullDamage':
    'Daño al casco en combate: {value, number, ::sign-except-zero} %',
  'game.ship.effect.luckyNegate':
    'Probabilidad de deshacer una tirada de combate fallida o un fallo mecánico: {value, number, ::sign-except-zero} %, modificada por el karma',
  'game.ship.effect.pirateEncounterChance':
    'Probabilidad de encuentros con piratas: {value, number, ::sign-except-zero} %',
  'game.ship.effect.salvageChance':
    'Probabilidad de hallar restos: {value, number, ::sign-except-zero} %',
  'game.ship.effect.hiddenCargoDiscovery':
    'Probabilidad de que descubran la carga oculta: {value, number, ::sign-except-zero} %',
  'game.ship.effect.dumpCargoFuel':
    'Costo de combustible al soltar carga: {value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title} ({costs})',
  'game.ship.failedJob.factionRep':
    '{change, number, ::sign-except-zero} de reputación ante {faction, select, authorities {las autoridades} traders {los comerciantes} outlaws {los forajidos} civilians {los civiles} other {{faction}}}',
  'game.ship.failedJob.coleRep':
    '{change, number, ::sign-except-zero} de reputación con Cole',
  'game.ship.failedJob.heat':
    '{change, number, ::sign-except-zero} de atención de Cole',
  'game.ship.eventTimeLeft':
    '{days, plural, =0 {Último día} one {Queda # día} other {Quedan # días}}',
  'game.ship.date': '{day}/{month}/{year}',
};
export default ES;
