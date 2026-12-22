/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'danger.label': '{label}:',
  'danger.signedPercent': '{value, number, ::+?} %',
  'danger.threatLevel':
    '{level, select, weak {Débil} moderate {Moderada} strong {Fuerte} dangerous {Peligrosa} other {{level}}}',
  'danger.combat.fleeLabel': 'Huir del combate',
  'danger.combat.title': 'Resolución del combate',
  'danger.combat.fleeFailedTitle': 'EVASIÓN FALLIDA — NO PUDISTE HUIR',
  'danger.combat.fleeFailedDamage':
    'El casco recibió {damage} de daño en el intento de fuga fallido. El combate continúa: elige cómo responder.',
  'danger.combat.statusHeading': 'Estado del combate',
  'danger.combat.threatLabel': 'Nivel de amenaza:',
  'danger.combat.statusDescription':
    'Hay un combate en curso. Elige con cuidado tu respuesta táctica.',
  'danger.combat.conditionHeading': 'Estado de la nave',
  'danger.combat.hullLabel': 'Integridad del casco:',
  'danger.combat.hullReduced': 'Maniobrabilidad reducida',
  'danger.combat.hullNormal': 'Funcionamiento normal',
  'danger.combat.engineLabel': 'Estado del motor:',
  'danger.combat.engineReduced': 'Capacidad de evasión reducida',
  'danger.combat.engineNormal': 'Potencia máxima disponible',
  'danger.combat.fuelLabel': 'Reservas de combustible:',
  'danger.combat.fuelLow': 'Maniobras limitadas',
  'danger.combat.fuelNormal': 'Suficiente para el combate',
  'danger.combat.lifeSupportLabel': 'Soporte vital:',
  'danger.combat.lifeSupportLow': 'Protocolos de emergencia activos',
  'danger.combat.lifeSupportNormal': 'Entorno estable',
  'danger.combat.modifiersHeading': 'Modificadores de combate',
  'danger.combat.optionsHeading': 'Opciones de combate',
  'danger.combat.evasiveName': 'Maniobras evasivas',
  'danger.combat.evasiveType': 'Defensiva',
  'danger.combat.evasiveDescription':
    'Usa la agilidad de tu nave y la potencia del motor para esquivar el fuego enemigo y escapar.',
  'danger.combat.successLabel': 'Éxito:',
  'danger.combat.failureLabel': 'Fallo:',
  'danger.combat.evasiveSuccess':
    'Escapas del combate, -{fuel} de combustible, -{engine} % de estado del motor',
  'danger.combat.hullDamageOutcome': 'El casco recibe daño (-{damage} %)',
  'danger.combat.returnFireName': 'Contraatacar',
  'danger.combat.returnFireType': 'Ofensiva',
  'danger.combat.returnFireDescription':
    'Enfréntate al enemigo directamente con las armas de tu nave.',
  'danger.combat.returnFireSuccess':
    'Ahuyentas al enemigo, -{hull} % de casco, {rep} de reputación ante los forajidos',
  'danger.combat.returnFireFailure':
    'Daño grave (-{hull} % de casco), pierdes la carga de la bodega y {credits}',
  'danger.combat.returnFireFailureJobs':
    'Daño grave (-{hull} % de casco), pierdes la carga de la bodega y {credits}, trabajos fallidos: {jobs}',
  'danger.combat.dumpCargoName': 'Soltar carga',
  'danger.combat.dumpCargoType': 'Sacrificio',
  'danger.combat.dumpCargoDescription':
    'Suelta carga para distraer al enemigo y facilitar la fuga.',
  'danger.combat.successRateLabel': 'Probabilidad de éxito:',
  'danger.combat.cargoLostLabel': 'Carga perdida:',
  'danger.combat.cargoLostValue':
    '{percent} % de la carga, {fuel} de combustible',
  'danger.combat.guaranteedLabel': 'Garantizado:',
  'danger.combat.dumpCargoOutcome':
    'Escapas del combate, pierdes el {percent} % de la carga, sin daño en el casco',
  'danger.combat.jobsFailedLabel': 'Trabajos fallidos:',
  'danger.combat.distressName': 'Llamada de socorro',
  'danger.combat.distressType': 'Emergencia',
  'danger.combat.distressDescription':
    'Emite una señal de emergencia con la esperanza de que alguien acuda o intervenga.',
  'danger.combat.distressSuccess':
    'Llega ayuda, escapas del combate, {rep} de reputación ante las autoridades',
  'danger.combat.distressFailure':
    'Sin respuesta, el casco recibe daño (-{damage} %)',
  'danger.combat.execute':
    '{option, select, evasive {Iniciar evasión} return_fire {Contraatacar} dump_cargo {Soltar carga} distress_call {Pedir socorro} other {Ejecutar}}',
  'danger.combat.changeOption': 'Cambiar de opción',
  'danger.combat.selectPrompt': 'Elige una opción de combate para continuar',
  'danger.combat.baseRateLabel': 'Probabilidad de éxito base:',
  'danger.combat.finalRateLabel': 'Probabilidad de éxito final:',
  'danger.warning.closeLabel': 'Cerrar el aviso de salto',
  'danger.warning.title': 'Aviso de salto',
  'danger.warning.destinationHeading': 'Destino',
  'danger.warning.securityLabel': 'Nivel de seguridad:',
  'danger.warning.zoneName':
    '{zone, select, safe {Seguro} contested {Disputado} dangerous {Peligroso} other {Desconocido}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {Sistemas centrales con fuerte presencia policial y mínima actividad pirata.} contested {Sistemas de control dividido, con actividad pirata moderada y patrullas regulares.} dangerous {Sistemas de la frontera con mucha actividad pirata y poca presencia policial.} other {Clasificación del sistema desconocida.}}',
  'danger.warning.riskHeading': 'Evaluación de riesgos',
  'danger.warning.pirateLabel': 'Encuentros con piratas',
  'danger.warning.pirateDescription':
    'Probabilidad de encuentros hostiles con piratas durante el salto',
  'danger.warning.inspectionLabel': 'Inspecciones de aduana',
  'danger.warning.inspectionDescription':
    'Probabilidad de una inspección de aduana al llegar',
  'danger.warning.modifiersHeading': 'Modificadores de riesgo',
  'danger.warning.cargoFactor':
    'El valor de la carga influye en la probabilidad de encontrar piratas',
  'danger.warning.illegalCargoFactor':
    'La carga ilegal de un trabajo atrae a más piratas',
  'danger.warning.engineFactor':
    'Un motor en mal estado aumenta el riesgo de piratas',
  'danger.warning.shipFactor':
    'Tu nave reduce la probabilidad de encontrar piratas',
  'danger.warning.authorityGoodFactor':
    'Una buena reputación ante las autoridades reduce el riesgo de piratas e inspecciones',
  'danger.warning.authorityPoorFactor':
    'Una mala reputación ante las autoridades aumenta el riesgo de piratas e inspecciones',
  'danger.warning.outlawGoodFactor':
    'La reputación entre los forajidos puede disuadir a algunos piratas',
  'danger.warning.outlawPoorFactor':
    'Una mala reputación ante los forajidos vuelve más agresivos a los piratas',
  'danger.warning.restrictedHeading': 'Mercancía restringida en el destino',
  'danger.warning.restrictedGood':
    '{good}: riesgo de confiscación si hay una inspección',
  'danger.warning.recommendationsHeading': 'Recomendaciones de seguridad',
  'danger.warning.dangerousRec':
    'Zona peligrosa: se espera mucha actividad pirata',
  'danger.warning.conditionRec':
    'Asegúrate de que los sistemas de la nave estén en buen estado',
  'danger.warning.contestedRec':
    'Zona disputada: riesgo moderado de encuentros',
  'danger.warning.cargoRec': 'Valora si lo que llevas compensa el riesgo',
  'danger.warning.routeRec':
    'Para una ruta más segura, abre Info del sistema y compara tus conexiones por agujero de gusano',
  'danger.warning.acceptRisk': 'Aceptar el riesgo y continuar',
  'danger.warning.proceed': 'Continuar',
  'danger.warning.cancel': 'Cancelar el salto',
  'danger.distress.passengersLabel': 'Pasajeros:',
  'danger.distress.lowerFare': 'Tarifa más baja',
  'danger.distress.ignoreLabel': 'Ignorar la llamada de socorro',
  'danger.distress.title': 'Llamada de socorro',
  'danger.distress.signalHeading': 'Señal de emergencia',
  'danger.distress.signalStrengthLabel': 'Señal:',
  'danger.distress.severity':
    '{severity, select, routine {Rutinaria} moderate {Moderada} urgent {Urgente} critical {Crítica} other {Desconocida}}',
  'danger.distress.typeLabel': 'Tipo:',
  'danger.distress.callType':
    '{type, select, mechanical {Fallo mecánico} medical {Emergencia médica} pirate {Ataque pirata} navigation {Fallo de navegación} general {Socorro general} other {Emergencia desconocida}}',
  'danger.distress.transmissionLabel': 'Transmisión:',
  'danger.distress.vesselTypeLabel': 'Tipo de nave:',
  'danger.distress.vesselType': 'Transporte civil',
  'danger.distress.crewLabel': 'Tripulación estimada:',
  'danger.distress.crew': '3-5 personas',
  'danger.distress.signalAgeLabel': 'Tiempo desde la señal:',
  'danger.distress.signalAge': '2,3 horas',
  'danger.distress.resourcesHeading': 'Tus recursos',
  'danger.distress.fuelEnough': 'Suficiente para el rescate',
  'danger.distress.fuelShort': 'Reservas de combustible insuficientes',
  'danger.distress.lifeSupportEnough': 'Puede sostener a más tripulantes',
  'danger.distress.lifeSupportShort': 'Capacidad de soporte vital limitada',
  'danger.distress.creditsLabel': 'Créditos:',
  'danger.distress.potentialReward': 'Recompensa posible: {credits}',
  'danger.distress.karmaLabel': 'Karma actual:',
  'danger.distress.karmaDescription':
    '{tier, select, saint {Fama de actos heroicos} good {Fama de ayudar a los demás} neutral {Reputación moral neutra} selfish {Fama de actuar con egoísmo} other {Fama temible de crueldad implacable}}',
  'danger.distress.reputationHeading': 'Reputación',
  'danger.distress.civiliansLabel': 'Civiles:',
  'danger.distress.outlawsLabel': 'Forajidos:',
  'danger.distress.responseHeading': 'Tu respuesta',
  'danger.distress.respondName': 'Responder a la llamada',
  'danger.distress.respondType': 'Heroica',
  'danger.distress.respondQuote':
    '“Recibimos su llamada de socorro y vamos en camino. Aguanten, la ayuda está por llegar”.',
  'danger.distress.resourceCostsHeading': 'Costo en recursos:',
  'danger.distress.timeDelayLabel': 'Retraso:',
  'danger.distress.daysDelay': '+{days, plural, one {# día} other {# días}}',
  'danger.distress.fuelCostLabel': 'Consumo de combustible:',
  'danger.distress.fuelCost': '-{fuel} de combustible',
  'danger.distress.lifeSupportCostLabel': 'Desgaste del soporte vital:',
  'danger.distress.percentCost': '-{value} %',
  'danger.distress.rewardsHeading': 'Recompensas:',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'Karma:',
  'danger.distress.civilianRepLabel': 'Reputación ante los civiles:',
  'danger.distress.outlawRepLabel': 'Reputación ante los forajidos:',
  'danger.distress.ignoreName': 'Ignorar la llamada',
  'danger.distress.ignoreType': 'Pragmática',
  'danger.distress.ignoreQuote':
    '“No podemos permitirnos intervenir. Seguimos el rumbo previsto”.',
  'danger.distress.consequencesHeading': 'Consecuencias:',
  'danger.distress.benefitsHeading': 'Beneficios:',
  'danger.distress.resourcesLabel': 'Recursos:',
  'danger.distress.noCost': 'Sin costo',
  'danger.distress.timeLabel': 'Tiempo:',
  'danger.distress.noDelay': 'Sin retraso',
  'danger.distress.lootName': 'Saquear la nave',
  'danger.distress.lootType': 'Depredadora',
  'danger.distress.lootQuote':
    '“Parece que ya no van a necesitar su carga. Ya que estamos, saquémosle provecho al viaje”.',
  'danger.distress.moralCostsHeading': 'Costo moral:',
  'danger.distress.materialGainsHeading': 'Ganancias materiales:',
  'danger.distress.salvageLabel': 'Carga recuperada:',
  'danger.distress.salvageParts': '{qty} repuestos',
  'danger.distress.salvageOnePart': '1 repuesto',
  'danger.distress.salvageNone': 'Nada: la bodega está llena',
  'danger.distress.lootWarning': '⚠ El sector recordará esta acción',
  'danger.distress.confirm':
    '{choice, select, respond {Iniciar el rescate} ignore {Seguir el rumbo} loot {Saquear la nave} other {Confirmar la elección}}',
  'danger.distress.reconsider': 'Reconsiderar',
  'danger.distress.prompt':
    'La señal de socorro sigue emitiéndose. ¿Qué vas a hacer?',
  'danger.inspection.title': 'Inspección de aduana',
  'danger.inspection.statusHeading': 'Estado de la inspección',
  'danger.inspection.typeLabel': 'Inspección:',
  'danger.inspection.severity':
    '{severity, select, routine {Rutinaria} thorough {Minuciosa} intensive {Intensiva} other {Desconocida}}',
  'danger.inspection.description':
    'Agentes de aduana realizan una inspección de carga estándar. Se espera cooperación.',
  'danger.inspection.dialogue':
    '“Prepare su manifiesto de carga para la inspección. Debe declarar todo artículo restringido”.',
  'danger.inspection.manifestHeading': 'Manifiesto de carga',
  'danger.inspection.declaredHeading': 'Carga declarada',
  'danger.inspection.restricted': 'RESTRICCIÓN',
  'danger.inspection.legal': 'Legal',
  'danger.inspection.noCargo': 'Sin carga declarada',
  'danger.inspection.hiddenLabel': 'Compartimentos ocultos:',
  'danger.inspection.concealedItems':
    '{count, plural, one {# artículo escondido} other {# artículos escondidos}}',
  'danger.inspection.discoveryRiskLabel': 'Riesgo de descubrimiento:',
  'danger.inspection.restrictedItemsLabel': 'Artículos restringidos:',
  'danger.inspection.securityLevel':
    '{level, select, maximum {Máximo} high {Alto} standard {Estándar} minimal {Mínimo} other {Bajo}}',
  'danger.inspection.authorityStandingLabel':
    'Reputación ante las autoridades:',
  'danger.inspection.optionsHeading': 'Opciones de respuesta',
  'danger.inspection.cooperateName': 'Cooperar',
  'danger.inspection.cooperateType': 'Cumplimiento',
  'danger.inspection.cooperateDescription':
    'Acata la inspección y declara toda la carga con honestidad.',
  'danger.inspection.outcomeLabel': 'Resultado:',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {Cumplimiento — multas por la mercancía restringida} hidden {Cumplimiento — pueden encontrar la carga oculta} other {Éxito garantizado}}',
  'danger.inspection.detectedLabel': 'Mercancía restringida detectada:',
  'danger.inspection.hiddenDiscoveryLabel':
    'Descubrimiento de la carga oculta:',
  'danger.inspection.chance': '{value} % de probabilidad',
  'danger.inspection.baseResultLabel': 'Resultado base:',
  'danger.inspection.cooperateRep':
    '{rep} de reputación ante las autoridades por cooperar',
  'danger.inspection.restrictedGoodsLabel': 'Mercancía restringida:',
  'danger.inspection.restrictedPenalty':
    'Multa de {fine}, {rep} de reputación ante las autoridades, mercancía confiscada{hasDebt, select, yes { ({debt} sumados a la deuda)} other {}}',
  'danger.inspection.hiddenFoundLabel': 'Si encuentran la carga oculta:',
  'danger.inspection.hiddenPenalty':
    'Multa de {fine}, {authorityRep} de reputación ante las autoridades, {outlawRep} ante los forajidos, carga oculta confiscada{hasJobs, select, yes {, trabajos fallidos: {jobs}} other {}}{hasDebt, select, yes { ({debt} sumados a la deuda)} other {}}',
  'danger.inspection.bribeName': 'Intentar un soborno',
  'danger.inspection.bribeType': 'Corrupción',
  'danger.inspection.bribeDescription':
    'Ofrece créditos a la inspectora para evitar una inspección minuciosa.',
  'danger.inspection.successChanceLabel': 'Probabilidad de éxito:',
  'danger.inspection.attemptCostLabel': 'Costo del intento:',
  'danger.inspection.bribeSuccess':
    'Evitas la inspección, pagas {cost}, {rep} de reputación ante las autoridades',
  'danger.inspection.bribeFailure':
    'Pagas {cost} y hay una inspección completa, con las multas, la confiscación y las pérdidas de reputación de Cooperar, {rep} de reputación ante las autoridades{hasDebt, select, yes { ({debt} sumados a la deuda)} other {}}',
  'danger.inspection.fleeName': 'Huir',
  'danger.inspection.fleeType': 'Evasión',
  'danger.inspection.fleeDescription':
    'Intenta escapar de la inspección huyendo de la zona.',
  'danger.inspection.immediateLabel': 'Resultado inmediato:',
  'danger.inspection.fleeRep':
    '{rep} de reputación ante las autoridades por resistirte a la inspección',
  'danger.inspection.burnLabel': 'Maniobra de emergencia:',
  'danger.inspection.fleeCost': '-{fuel} de combustible, -{hull} % de casco',
  'danger.inspection.fleeSuccess': 'Evitas la inspección',
  'danger.inspection.fleeFailure':
    'Pagas {fine} y hay una inspección completa, con las multas, la confiscación y las pérdidas de reputación de Cooperar{hasDebt, select, yes { ({debt} sumados a la deuda)} other {}}',
  'danger.failure.title': 'Fallo mecánico',
  'danger.failure.systemHeading': 'Fallo del sistema',
  'danger.failure.typeLabel': 'Tipo de fallo:',
  'danger.failure.type':
    '{type, select, hull_breach {Brecha en el casco} engine_failure {Fallo del motor} life_support {Emergencia de soporte vital} other {Avería del sistema}}',
  'danger.failure.severityLabel': 'Gravedad:',
  'danger.failure.severity':
    '{severity, select, minor {Leve} moderate {Moderada} serious {Grave} critical {Crítica} emergency {Emergencia} other {Desconocida}}',
  'danger.failure.luckyDescription':
    'Nave con suerte. La avería se resuelve sola antes de causar daños.',
  'danger.failure.description':
    '{type, select, hull_breach {Se ha detectado una brecha en el casco. La integridad estructural está comprometida y la bodega está abierta al espacio.} engine_failure {El motor principal ha sufrido un fallo crítico y ya no funciona. La nave queda a la deriva hasta que se repare.} life_support {Los sistemas de soporte vital sufren fallos críticos. El procesamiento de la atmósfera y el control ambiental están fallando.} other {Se ha producido una avería del sistema sin especificar.}}',
  'danger.failure.alert':
    '{type, select, hull_breach {ALERTA: brecha en el casco. Mamparos de emergencia activados.} engine_failure {ALERTA: motor principal apagado. La propulsión de la nave no funciona.} life_support {ALERTA: soporte vital crítico. Reservas de oxígeno de emergencia activadas.} other {ALERTA: avería del sistema detectada.}}',
  'danger.failure.shipStatusHeading': 'Estado de la nave',
  'danger.failure.hullWeak': 'Debilidad estructural detectada',
  'danger.failure.hullStable': 'Casco estable',
  'danger.failure.engineCritical': 'Motor en estado crítico',
  'danger.failure.engineOperational': 'Motor operativo',
  'danger.failure.lifeSupportFailing': 'El soporte vital está fallando',
  'danger.failure.lifeSupportStable': 'Entorno estable',
  'danger.failure.creditsLabel': 'Créditos disponibles:',
  'danger.failure.optionsHeading': 'Opciones de reparación',
  'danger.failure.restartName': 'Reinicio de emergencia',
  'danger.failure.restartType': 'Solución rápida',
  'danger.failure.restartDescription':
    'Intenta reiniciar el motor con los protocolos de emergencia. Arriesgado, pero rápido.',
  'danger.failure.engineWearLabel': 'Desgaste del motor:',
  'danger.failure.restartSuccess':
    'Motor reiniciado, -{engine} % de estado del motor',
  'danger.failure.restartFailure':
    'El motor sigue averiado, -{engine} % de estado del motor',
  'danger.failure.helpName': 'Pedir ayuda',
  'danger.failure.helpType': 'Reparación profesional',
  'danger.failure.helpDescription':
    'Contacta a los servicios de emergencia para una reparación profesional.',
  'danger.failure.serviceCostLabel': 'Costo del servicio:',
  'danger.failure.helpOutcome':
    'Motor reparado por completo, +{days, plural, one {# día} other {# días}} de retraso, -{credits}',
  'danger.failure.juryRigName': 'Reparación improvisada',
  'danger.failure.juryRigType': 'Reparación sobre la marcha',
  'danger.failure.juryRigDescription':
    'Intenta un arreglo improvisado con las piezas y herramientas disponibles.',
  'danger.failure.juryRigSuccess':
    'Motor operativo, -{engine} % de estado del motor',
  'danger.failure.juryRigFailure':
    'Reparación fallida, -{engine} % de estado del motor',
  'danger.failure.breachName': 'Daños por la brecha en el casco',
  'danger.failure.breachType': 'Automático',
  'danger.failure.breachDescription':
    'La brecha en el casco ha causado daños inmediatos y ha vaciado la bodega en el espacio.',
  'danger.failure.immediateEffectsLabel': 'Efectos inmediatos:',
  'danger.failure.breachEffects':
    '-{hull} % de integridad del casco, la carga de la bodega se pierde en el espacio',
  'danger.failure.recommendationLabel': 'Recomendación:',
  'danger.failure.breachRecommendation':
    'Repara en la estación más cercana para evitar que empeore',
  'danger.failure.lifeSupportName': 'Emergencia de soporte vital',
  'danger.failure.lifeSupportType': 'Crítico',
  'danger.failure.lifeSupportDescription':
    'Los sistemas de soporte vital están fallando. Protocolos de emergencia activados.',
  'danger.failure.actionRequiredLabel': 'Acción inmediata necesaria:',
  'danger.failure.lifeSupportAction':
    'Ve de inmediato a la estación más cercana para reparar el soporte vital',
  'danger.failure.riskLabel': 'Riesgo:',
  'danger.failure.lifeSupportRisk':
    'Seguir operando sin reparar puede causar bajas en la tripulación',
  'danger.failure.continue': 'Continuar',
  'danger.failure.confirm':
    '{option, select, emergency_restart {Intentar el reinicio de emergencia} call_for_help {Pedir ayuda profesional} jury_rig {Intentar la reparación improvisada} other {Continuar}}',
  'danger.failure.prompt':
    'Elige una opción de reparación para el fallo del motor',
  'danger.failure.acknowledge': 'Entendido',
  'danger.negotiation.cargoDemand': '{percent} % de la carga',
  'danger.negotiation.cargoDescription':
    'Los piratas exigen el {percent} % de tu carga como tributo.',
  'danger.negotiation.creditsDescription':
    'Llevas muy poca mercancía, así que los piratas exigen créditos.',
  'danger.negotiation.counterCargo':
    'Pagas solo el {percent} % de la carga en vez del {demand} %',
  'danger.negotiation.counterCredits':
    'Exigencia de créditos reducida ({credits})',
  'danger.negotiation.fleeLabel': 'Huir de la negociación',
  'danger.negotiation.title': 'Negociación',
  'danger.negotiation.situationHeading': 'Situación',
  'danger.negotiation.demandLabel': 'Exigencia de los piratas:',
  'danger.negotiation.prompt': '“¿Y si llegamos a un acuerdo más… razonable?”',
  'danger.negotiation.positionHeading': 'Tu posición',
  'danger.negotiation.cargoValueLabel': 'Valor de la carga:',
  'danger.negotiation.outlawStandingLabel': 'Reputación ante los forajidos:',
  'danger.negotiation.optionsHeading': 'Opciones de diálogo',
  'danger.negotiation.counterName': 'Contrapropuesta',
  'danger.negotiation.counterType': 'Regateo',
  'danger.negotiation.counterQuote':
    '“Miren, entiendo que tienen que ganarse la vida, pero ese precio es muy alto. ¿Qué tal si lo dejamos en algo más razonable?”',
  'danger.negotiation.sympathyChanceLabel': 'Probabilidad de compasión:',
  'danger.negotiation.requiresLabel': 'Requiere:',
  'danger.negotiation.medicineName': 'Alegar medicamentos',
  'danger.negotiation.medicineType': 'Humanitario',
  'danger.negotiation.medicineQuote':
    '“¡Esperen! Llevo suministros médicos para los civiles de los sistemas exteriores. Si no llegan, morirá gente”.',
  'danger.negotiation.medicineRequirement': 'Medicamentos en la carga',
  'danger.negotiation.medicineSuccess':
    'Los piratas se compadecen y te dejan pasar',
  'danger.negotiation.medicineFailure':
    'Los piratas no te creen y exigen el tributo original',
  'danger.negotiation.acceptName': 'Aceptar la exigencia',
  'danger.negotiation.acceptCargoQuote':
    '“Está bien, ustedes ganan. Pagaré su tributo. Pero déjenme seguir con lo mío”.',
  'danger.negotiation.acceptCreditsQuote':
    '“No llevo nada a bordo que les interese, pero puedo pagar en créditos…”',
  'danger.negotiation.varies': 'Variable',
  'danger.negotiation.acceptOutcome':
    'Pagas el {percent} % de la carga y pasas sin peligro',
  'danger.negotiation.creditDemandLabel': 'Exigencia de créditos:',
  'danger.negotiation.cantPayLabel': 'Si no puedes pagar:',
  'danger.negotiation.cantPayOutcome':
    'Los piratas pueden secuestrar a un pasajero o dañar la nave',
  'danger.negotiation.say':
    'Decir: “{option, select, counter_proposal {¿Qué tal algo más razonable?} medicine_claim {Llevo suministros médicos…} accept_demand {Está bien, ustedes ganan} other {Seguir negociando}}”',
  'danger.negotiation.selectPrompt':
    'Elige bien tus palabras: puede que tu vida dependa de ellas',
  'danger.outcome.closeLabel': 'Cerrar el resultado del encuentro',
  'danger.outcome.title': 'Resultado del encuentro',
  'danger.outcome.resultHeading': 'Resultado',
  'danger.outcome.encounterType':
    '{type, select, pirate {Encuentro con piratas} inspection {Inspección de aduana} mechanical_failure {Fallo mecánico} distress_call {Llamada de socorro} other {Encuentro}}',
  'danger.outcome.success': 'Éxito',
  'danger.outcome.failure': 'Fallo',
  'danger.outcome.choiceLabel': 'Tu elección:',
  'danger.outcome.choice':
    '{choice, select, accept_demand {Aceptar la exigencia} acknowledge {Entendido} bribe {Sobornar} call_for_help {Pedir ayuda} cooperate {Cooperar} counter_proposal {Contrapropuesta} distress_call {Llamada de socorro} dump_cargo {Soltar carga} emergency_restart {Reinicio de emergencia} evasive {Maniobras evasivas} fight {Luchar} flee {Huir} ignore {Ignorar} jury_rig {Reparación improvisada} loot {Saquear} medicine_claim {Alegar medicamentos} negotiate {Negociar} respond {Responder} return_fire {Contraatacar} surrender {Rendirse} other {Desconocido}}',
  'danger.outcome.resolved': 'Encuentro resuelto.',
  'danger.outcome.consequencesHeading': 'Consecuencias',
  'danger.outcome.resourcesHeading': 'Nave y recursos',
  'danger.outcome.resource':
    '{resource, select, hull {Casco} engine {Estado del motor} fuel {Combustible} lifeSupport {Soporte vital} credits {Créditos} debt {Sumado a la deuda} cargo {Carga} days {Retraso} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, plural, one {# día} other {# días}}',
  'danger.outcome.holdEmptied': 'Bodega vaciada',
  'danger.outcome.cargoChange': '-{percent} % de la carga',
  'danger.outcome.fuelChange': '{change, number, ::+!} de combustible',
  'danger.outcome.percentChange': '{change, number, ::+!} %',
  'danger.outcome.moralHeading': 'Karma',
  'danger.outcome.factionHeading': 'Reputación',
  'danger.outcome.faction':
    '{faction, select, authorities {Autoridades} traders {Comerciantes} outlaws {Forajidos} civilians {Civiles} other {{faction}}}',
  'danger.outcome.currentStandingLabel': 'Reputación actual:',
  'danger.outcome.effectsHeading': 'Otros efectos',
  'danger.outcome.close': 'Cerrar',
  'danger.pirate.fleeLabel': 'Huir del encuentro',
  'danger.pirate.title': 'Encuentro con piratas',
  'danger.pirate.threatHeading': 'Evaluación de la amenaza',
  'danger.pirate.hullCause': 'Han visto tu casco dañado.',
  'danger.pirate.cargoDescription':
    'Los piratas exigen el {percent} % de tu carga como tributo.',
  'danger.pirate.hullLabel': 'Casco:',
  'danger.pirate.engineLabel': 'Motor:',
  'danger.pirate.fuelLabel': 'Combustible:',
  'danger.pirate.modifiersHeading': 'Modificadores activos',
  'danger.pirate.optionsHeading': 'Opciones tácticas',
  'danger.pirate.fightName': 'Luchar',
  'danger.pirate.fightType': 'Combate',
  'danger.pirate.fightDescription':
    'Enfréntate a los piratas en combate directo con las armas de tu nave.',
  'danger.pirate.returnFireChanceLabel': 'Éxito al contraatacar:',
  'danger.pirate.fightSuccess':
    'Éxito: daño leve en el casco (-{hull} %), ahuyentas a los piratas, {rep} de reputación ante los forajidos',
  'danger.pirate.fightFailure':
    'Fallo: daño grave en el casco (-{hull} %), pierdes la carga de la bodega y {credits}',
  'danger.pirate.fleeDescription':
    'Intenta escapar con maniobras evasivas y la potencia del motor.',
  'danger.pirate.evasiveChanceLabel': 'Éxito de la evasión:',
  'danger.pirate.fleeSuccess':
    'Éxito: escapas sin percances, -{fuel} de combustible, -{engine} % de estado del motor',
  'danger.pirate.fleeFailure':
    'Fallo: daño en el casco (-{hull} %), y el combate continúa',
  'danger.pirate.negotiateName': 'Negociar',
  'danger.pirate.negotiateType': 'Diálogo',
  'danger.pirate.negotiateDescription':
    'Intenta resolver la situación con palabras y regateo.',
  'danger.pirate.counterChanceLabel': 'Contrapropuesta:',
  'danger.pirate.medicineChanceLabel': 'Compasión por los medicamentos:',
  'danger.pirate.counterCargo':
    'Éxito: pago reducido ({percent} % de la carga en vez del {demand} %)',
  'danger.pirate.counterCredits':
    'Éxito: exigencia de créditos reducida ({credits})',
  'danger.pirate.failureLine': 'Fallo: {text}',
  'danger.pirate.doneTalking': 'Ya no quieren hablar más.',
  'danger.pirate.surrenderName': 'Rendirse',
  'danger.pirate.surrenderCargoDescription':
    'Acepta las exigencias de los piratas y paga su tributo para pasar sin peligro.',
  'danger.pirate.surrenderCreditsDescription':
    'Llevas muy poca mercancía. Los piratas exigirán créditos en su lugar.',
  'danger.pirate.surrenderOutcome':
    'Garantizado: pagas el {percent} % de la carga y pasas sin peligro',
  'danger.pirate.creditDemand': 'Exigencia de créditos: {range}',
  'danger.pirate.cantPay':
    'Si no puedes pagar: los piratas pueden secuestrar a un pasajero o dañar la nave',
  'danger.pirate.confirm':
    '{option, select, fight {Confirmar: luchar} flee {Confirmar: huir} negotiate {Confirmar: negociar} surrender {Confirmar: rendirse} other {Confirmar}}',
  'danger.pirate.selectPrompt': 'Elige una opción táctica para continuar',
};
export default ES;
