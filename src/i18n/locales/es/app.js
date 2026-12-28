/**
 * @fileoverview Spanish messages for the app shell, hooks, narrative, and
 * dialogue chrome.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} - Tramp Freighter Blues',
  'app.loading': 'Cargando la partida…',
  'app.skipToMain': 'Ir al contenido principal',
  'app.hudLabel': 'Interfaz de juego',
  'app.devAdminLabel': 'Panel de administración para desarrolladores',
  'app.otherTab.title': 'Partida abierta en otra pestaña',
  'app.otherTab.reload': 'Recargar',
  'app.boot.title': 'No se pudo cargar el juego',
  'app.boot.message':
    'El juego encontró un error al iniciarse. Reintentar puede ayudar; si sigue ocurriendo, reporta el error que aparece abajo.',
  'app.boot.errorLabel': 'Error: ',
  'app.boot.retry': 'Reintentar',
  'app.scanner.collected':
    'Escáner: materia exótica detectada. Muestra recogida. [{count}/{total}]',
  'app.scanner.alreadyScanned': 'Escáner: esta estación ya fue escaneada.',
  'app.scanner.notFound': 'Escáner: aquí no hay materia exótica.',
  'app.passengerMood.delay': 'El retraso molesta a tus pasajeros.',
  'app.passengerMood.combat': 'El combate asustó a tus pasajeros.',
  'app.passengerMood.lowLifeSupport':
    'Tus pasajeros están incómodos. Queda poco soporte vital.',
  'app.passengerMood.happier': 'Tus pasajeros están más contentos.',
  'app.passengerMood.lessHappy': 'Tus pasajeros están menos contentos.',
  'app.narrative.label': 'Evento narrativo',
  'app.narrative.fuelCost': '{fuel} de combustible',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed':
    'Algo salió mal en esta conversación, así que se cerró.',
  'app.dialogue.pickerFailed': 'Algo salió mal. Inténtalo de nuevo.',
  'app.dialogue.close': 'Cerrar el diálogo',
  'app.dialogue.trust': 'Confianza: {rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready { (¡Es el momento!)} tier { ({tier})} other { (Siguiente: {stage} con {threshold})}}',
  'app.dialogue.questProgress': 'Progreso de la misión',
  'app.dialogue.yourResponse': 'Tu respuesta:',
  'app.dialogue.storeCargo': 'Guardar carga: {npc}',
  'app.dialogue.retrieveCargo': 'Retirar carga: {npc}',
  'app.encounterOrchestration.failed':
    'Algo salió mal en este encuentro, así que se descartó.',
  'app.encounterOutcome.noChangeInOdds':
    'combate, sin cambios en las probabilidades',
  'app.encounterOutcome.crewEscalates':
    'la tripulación sube a nivel {tier, select, weak {Débil} moderate {Moderado} strong {Fuerte} other {Peligroso}} (−{percent} % de probabilidad en combate)',
  'app.encounterOutcome.restrictedConfiscated':
    'La aduana confiscó la mercancía restringida',
  'app.encounterOutcome.hiddenConfiscated':
    'Carga oculta descubierta y confiscada',
  'app.encounterOutcome.jobFailed':
    'Trabajo fallido, su carga se perdió — {job}',
  'app.encounterOutcome.jobKidnapped':
    'Trabajo fallido, los piratas se llevaron a quien viajaba contigo — {job}',
};
export default ES;
