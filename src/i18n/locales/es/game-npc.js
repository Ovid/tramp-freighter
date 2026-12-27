/**
 * @fileoverview Spanish messages for missions, quests, NPCs, debt, and
 * negotiation.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'game.mission.maxActiveWithTanaka':
    'Tienes el número máximo de trabajos activos (la investigación de Yuki Tanaka cuenta como uno).',
  'game.mission.maxActive': 'Tienes el número máximo de trabajos activos.',
  'game.mission.alreadyActive': 'Ya tienes activo este trabajo.',
  'game.mission.notOnBoard': 'Ese trabajo ya no está en el tablón.',
  'game.mission.noRoomForPassenger':
    'No hay suficiente espacio de carga para llevar a esta persona: {need, plural, one {hace falta #} other {hacen falta #}}, hay {available}.',
  'game.mission.noRoomForCargo':
    'No hay suficiente espacio para la carga del trabajo: {need, plural, one {hace falta #} other {hacen falta #}}, hay {available}.',
  'game.mission.notAtPassengerDestination':
    'No estás en el destino de quien viaja contigo.',
  'game.mission.unknownType': 'Tipo de trabajo desconocido.',
  'game.mission.notAtDestination': 'No estás en el destino del trabajo.',
  'game.mission.cargoMissing': 'La carga del trabajo ya no está en tu bodega.',
  'game.mission.notEnoughCargo':
    'Falta carga: no llevas {good, select, grain {bastante grano} ore {bastante mineral} tritium {bastante tritio} parts {bastantes repuestos} medicine {bastantes medicamentos} electronics {bastante electrónica} other {bastante cantidad de {good}}}.',
  'game.mission.notFound': 'Ese trabajo no está entre los activos.',
  'game.mission.notAbandonable': 'Este trabajo no se puede abandonar.',
  'game.mission.cole.cole_courier.offer':
    '{register, select, tu {“Un paquete pequeño. Va adonde yo diga, llega sellado y tú nunca te preguntas qué hay dentro”.} other {“Un paquete pequeño{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Va adonde yo diga, llega sellado y usted nunca se pregunta qué hay dentro”.}}',
  'game.mission.cole.cole_passenger.offer':
    '“Un amigo mío necesita un viaje{register, select, tu {} other {{captainForm, select, masculine {, señor} feminine {, señora} other {}}}}. Le gusta el silencio, y a mí también”.',
  'game.mission.cole.cole_intimidation.offer':
    '{register, select, tu {“Nada que transportar. Solo atraca donde yo te diga. Sabrán quién te envía”.} other {“Nada que transportar. Solo atraque donde yo le diga. Sabrán quién {captainForm, select, masculine {lo} feminine {la} other {le}} envía”.}}',
  'game.mission.cole.accept': 'Aceptar el trabajo.',
  'game.mission.cole.decline': 'Esta vez no.',
  'game.mission.cole.declineCost':
    '+{heat} de atención de Cole · Reputación con Cole −{rep}',
  'game.mission.cole.destination':
    'Destino: {system}. {days, plural, one {# día} other {# días}}.',
  'game.mission.cole.mandatory': '“Esto no es una petición”.',
  'game.quest.notFound': 'Misión no encontrada',
  'game.quest.alreadyComplete': 'La misión ya está completada',
  'game.quest.cannotAdvance':
    '{quest}: aún no se puede avanzar desde la etapa {stage}',
  'game.quest.invalidStage': 'Etapa no válida',
  'game.quest.rewardsClaimed': 'Las recompensas ya se reclamaron',
  'game.quest.objectivesIncomplete': 'Objetivos sin completar',
  'game.quest.notEligible': 'No cumples los requisitos',
  'game.quest.tanaka.title': 'Tanaka: {stage}',
  'game.quest.tanaka.pavonisRun': 'Salto a Pavonis',
  'game.quest.tanaka.stageUnknown': 'Desconocido',
  'game.quest.tanaka.talkTo': 'Habla con Tanaka en el sistema {system}',
  'game.quest.tanaka.returnTo': 'Vuelve a ver a Tanaka en el sistema {system}',
  'game.quest.tanaka.jumps': '{done}/{needed} saltos',
  'game.quest.tanaka.samples': '{done}/{needed} muestras',
  'game.quest.tanaka.deliverTo': 'Entrega en el sistema {system}',
  'game.quest.tanaka.repairEngine':
    'Repara el motor hasta el {value, number} %',
  'game.quest.tanaka.repairHull': 'Repara el casco hasta el {value, number} %',
  'game.quest.tanaka.payDebt': 'Salda la deuda con Cole',
  'game.quest.tanaka.earn': 'Gana {amount}',
  'game.quest.tanaka.raiseTrust': 'Sube la confianza de Tanaka a {value}',
  'game.debt.aboveMaxDraw': 'La cantidad supera el préstamo máximo',
  'game.debt.belowMinDraw': 'La cantidad no llega al préstamo mínimo',
  'game.debt.invalidDraw': 'Cantidad de préstamo no válida',
  'game.debt.noDebt': 'No hay deuda pendiente',
  'game.debt.invalidPayment': 'Cantidad de pago no válida',
  'game.debt.insufficientCredits': 'Créditos insuficientes',
  'game.debt.cannotAffordFee':
    'No hay créditos suficientes para este pago y su cargo',
  'game.debt.noFavorPending': 'No hay ningún favor pendiente.',
  'game.debt.favorAtDestination':
    'El trabajo de Cole no puede empezar en su propio destino.',
  'game.broker.systemNotFound': 'Sistema no encontrado',
  'game.broker.pricesCurrent': 'Los precios de este sistema ya están al día',
  'game.broker.cannotAffordRumor': 'Créditos insuficientes para el rumor',
  'game.broker.cannotAffordIntelligence':
    'Créditos insuficientes para el informe',
  'game.broker.rumor.tanaka':
    'Hay una ingeniera en el sistema {system}: Tanaka. Trabaja en propulsores que podrían llevar las naves más allá de las rutas conocidas. Eso sí, no habla con cualquiera.',
  'game.broker.rumor.event':
    'Me dicen que en el sistema {system} hay {event, select, mining_strike {conflictos laborales} medical_emergency {una crisis sanitaria} festival {celebraciones} other {un mercado fuera de lo normal}}. Quizá valga la pena echar un vistazo.',
  'game.broker.rumor.price':
    'Se comenta que los precios {good, select, grain {del grano} ore {del mineral} tritium {del tritio} parts {de los repuestos} medicine {de los medicamentos} electronics {de la electrónica} other {de {good}}} están muy bien ahora mismo en el sistema {system}.',
  'game.broker.rumor.generic':
    'Los mercados cambian todo el tiempo. Conviene estar alerta por si surge una oportunidad.',
  'game.npc.tier.hostile': 'Hostil',
  'game.npc.tier.cold': 'Fría',
  'game.npc.tier.neutral': 'Neutral',
  'game.npc.tier.warm': 'Cálida',
  'game.npc.tier.friendly': 'Amistosa',
  'game.npc.tier.trusted': 'De confianza',
  'game.npc.tier.family': 'Familia',
  'game.npc.requiresWarm':
    'Requiere el nivel de relación Cálida (actual: {tier})',
  'game.npc.requiresFriendly':
    'Requiere el nivel de relación Amistosa (actual: {tier})',
  'game.npc.requiresTrusted':
    'Requiere el nivel de relación De confianza (actual: {tier})',
  'game.npc.noTips': 'El PNJ no tiene consejos',
  'game.npc.tipCooldown':
    'Aún no hay más consejos ({days, plural, one {falta # día} other {faltan # días}})',
  'game.npc.notHere': 'No está aquí: {name}',
  'game.npc.notMet': 'Aún no conoces a este PNJ',
  'game.npc.storageFull': 'Depósito lleno',
  'game.npc.unknownFavor': 'Tipo de favor desconocido: {favor}',
  'game.npc.favorCooldown':
    'Favor usado hace poco ({days, plural, one {espera # día} other {espera # días}})',
  'game.npc.loanOutstanding': 'Primero hay que devolver el préstamo pendiente',
  'game.npc.loanReceived': 'Recibiste un préstamo de emergencia de {amount}',
  'game.npc.noLoan': 'No hay ningún préstamo pendiente',
  'game.npc.insufficientCredits': 'Créditos insuficientes',
  'game.npc.loanRepaid': 'Devolviste un préstamo de {amount}',
  'game.npc.nothingSelected': 'Nada seleccionado',
  'game.npc.invalidStack': 'Lote de carga no válido',
  'game.npc.stackTwice': 'Lote de carga seleccionado dos veces',
  'game.npc.badQuantity': 'La cantidad debe ser un número entero positivo',
  'game.npc.jobCargo': 'La carga de trabajos no se puede guardar',
  'game.npc.notEnoughInStack': 'No hay cantidad suficiente en el lote',
  'game.npc.storageLeft':
    '{count, plural, one {Solo queda # unidad} other {Solo quedan # unidades}} de espacio en el depósito',
  'game.npc.stored':
    '{count, plural, one {Se guardó # unidad} other {Se guardaron # unidades}}: {name}',
  'game.npc.noCargoSpace': 'No hay suficiente espacio de carga',
  'game.npc.retrieved':
    '{count, plural, one {Se retiró # unidad} other {Se retiraron # unidades}}: {name}',
  'game.negotiation.counterCargo': 'Negociaste con los piratas un pago menor.',
  'game.negotiation.counterCredits':
    'Convenciste a los piratas de bajar a {amount} en créditos.',
  'game.negotiation.counterFailed':
    'A los piratas no les sienta bien tu oferta.',
  'game.negotiation.medicineLie':
    'Los piratas descubrieron que no llevas medicamentos. No se tragan la mentira.',
  'game.negotiation.medicineSympathy':
    'Los piratas se compadecieron de tu misión médica y te dejaron pasar.',
  'game.negotiation.medicineThenDemand':
    'Los piratas reconocieron que llevas medicamentos, pero exigieron el pago igualmente. {demand}',
  'game.negotiation.medicineDemand':
    'Los piratas reconocieron que llevas medicamentos, pero exigieron el pago igualmente.',
  'game.negotiation.tributePaid':
    'Pagaste a los piratas el tributo exigido y seguiste sin percances.',
  'game.negotiation.creditDemand':
    'A los piratas no les sirve tu carga. En su lugar exigieron {amount} en créditos.',
  'game.negotiation.passengerSeized':
    'No pudiste pagar. Los piratas se llevaron a quien viajaba contigo: {name}.',
  'game.negotiation.shipDamaged':
    'No pudiste pagar. Los piratas dañaron {system, select, hull {el casco} engine {el motor} lifeSupport {el soporte vital} other {{system}}} de tu nave antes de irse.',
};
export default ES;
