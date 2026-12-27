/**
 * @fileoverview Spanish dialogue of the station NPCs Kim, Osman, Kowalski, and
 * Liu.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'dialogue.kim_tau_ceti.greeting.stationOperations':
    '{captainRegister, select, tu {Háblame del funcionamiento de la estación.} other {Hábleme del funcionamiento de la estación.}}',
  'dialogue.kim_tau_ceti.greeting.askTip':
    '{captainRegister, select, tu {¿Tienes algún consejo operativo para mí?} other {¿Tiene algún consejo operativo para mí?}}',
  'dialogue.kim_tau_ceti.greeting.requestLoan':
    'Necesito un préstamo de emergencia.',
  'dialogue.kim_tau_ceti.greeting.repayLoan': 'Quiero devolver mi préstamo.',
  'dialogue.kim_tau_ceti.greeting.leave': 'Nada por ahora. Gracias.',
  'dialogue.kim_tau_ceti.station_operations':
    'La estación Tau Ceti opera bajo estrictos protocolos de eficiencia, según el Reglamento 47-B. Mantenemos los más altos estándares en manejo de carga, trámites de aduana y mantenimiento de naves. La documentación correcta y el respeto a los procedimientos garantizan que todo funcione sin contratiempos.',
  'dialogue.kim_tau_ceti.station_operations.proceduresSafety':
    'Los procedimientos son importantes para la seguridad.',
  'dialogue.kim_tau_ceti.station_operations.efficiencyMatters':
    'La eficiencia importa en el comercio.',
  'dialogue.kim_tau_ceti.station_operations.regulationsSlow':
    'A veces las normas lo retrasan todo.',
  'dialogue.kim_tau_ceti.station_operations.understand': 'Entiendo. Gracias.',
  'dialogue.kim_tau_ceti.procedures_important':
    '{register, select, tu {¡Exacto! Entiendes la importancia de operar con método. El Reglamento 23-C establece claramente que los procedimientos correctos evitan el 94 % de los incidentes operativos. Los comerciantes profesionales como tú facilitan mucho mi trabajo.} other {¡Exacto! Entiende la importancia de operar con método. El Reglamento 23-C establece claramente que los procedimientos correctos evitan el 94 % de los incidentes operativos. Los comerciantes profesionales como usted facilitan mucho mi trabajo.}}',
  'dialogue.kim_tau_ceti.procedures_important.wellRun':
    'Aprecio las estaciones bien llevadas.',
  'dialogue.kim_tau_ceti.procedures_important.goodSystems':
    'Los buenos sistemas benefician a todos.',
  'dialogue.kim_tau_ceti.efficiency_matters':
    'Precisamente. Operar con eficiencia beneficia a todas las partes: menos tiempo de trámite, menores costos operativos, mejores márgenes de seguridad. Cuando los comerciantes siguen los protocolos establecidos, tramitamos las solicitudes un 40 % más rápido, según nuestras últimas métricas de eficiencia.',
  'dialogue.kim_tau_ceti.efficiency_matters.impressive':
    'Son cifras impresionantes.',
  'dialogue.kim_tau_ceti.efficiency_matters.keepInMind': 'Lo tendré en cuenta.',
  'dialogue.kim_tau_ceti.regulation_defense':
    '{register, select, tu {Entiendo ese punto de vista, pero ten en cuenta esto: el Reglamento 15-D existe porque los traslados de carga sin control causaron tres incidentes graves en 2387. Estos procedimientos protegen a todos: a los comerciantes, al personal de la estación y a la propia carga.} other {Entiendo ese punto de vista, pero tenga en cuenta esto: el Reglamento 15-D existe porque los traslados de carga sin control causaron tres incidentes graves en 2387. Estos procedimientos protegen a todos: a los comerciantes, al personal de la estación y a la propia carga.}}',
  'dialogue.kim_tau_ceti.regulation_defense.safetyAspect':
    'No había pensado en la seguridad.',
  'dialogue.kim_tau_ceti.regulation_defense.fairPoint':
    'Buen argumento, lo de los incidentes.',
  'dialogue.kim_tau_ceti.regulation_defense.excessive':
    'Me sigue pareciendo excesivo.',
  'dialogue.kim_tau_ceti.ask_tip':
    '{register, select, tu {Desde luego. La eficiencia operativa mejora con una planificación adecuada y el respeto a los protocolos establecidos. Aquí tienes algo que debería ayudarte a optimizar tus operaciones comerciales…} other {Desde luego. La eficiencia operativa mejora con una planificación adecuada y el respeto a los protocolos establecidos. Aquí tiene algo que debería ayudarle a optimizar sus operaciones comerciales…}}',
  'dialogue.kim_tau_ceti.ask_tip.useful': 'Esa información es muy útil.',
  'dialogue.kim_tau_ceti.ask_tip.thanks':
    'Gracias por la orientación operativa.',
  'dialogue.kim_tau_ceti.request_loan.accept': 'Acepto esas condiciones.',
  'dialogue.kim_tau_ceti.request_loan.review':
    'Primero quiero revisar las condiciones.',
  'dialogue.kim_tau_ceti.repay_loan.pay': 'Aquí están los créditos.',
  'dialogue.kim_tau_ceti.repay_loan.later':
    'Necesito más tiempo para reunir los créditos.',
  'dialogue.kim_tau_ceti.greeting.family':
    '¡Qué alegría verte de vuelta{captainNamed, select, yes {, {captainName}} other {}}! Siempre es un placer trabajar con alguien tan profesional. Tus estándares operativos son ejemplares. ¿En qué puedo ayudarte hoy?',
  'dialogue.kim_tau_ceti.greeting.trusted':
    'Me alegra {captainForm, select, masculine {verlo} feminine {verla} other {verle}} otra vez. Su respeto constante a los protocolos de la estación queda anotado, y se agradece. ¿En qué puedo ayudarle?',
  'dialogue.kim_tau_ceti.greeting.friendly':
    '¡Hola! Su actitud profesional ante el funcionamiento de la estación ha sido un soplo de aire fresco. ¿Cómo le va todo?',
  'dialogue.kim_tau_ceti.greeting.warm':
    '{captainForm, select, masculine {Bienvenido de nuevo} feminine {Bienvenida de nuevo} other {Le doy de nuevo la bienvenida}} a la estación Tau Ceti. He notado su atención a los procedimientos correctos. ¿Qué {captainForm, select, masculine {lo} feminine {la} other {le}} trae hoy por aquí?',
  'dialogue.kim_tau_ceti.greeting.neutral':
    '{captainForm, select, masculine {Bienvenido} feminine {Bienvenida} other {Le doy la bienvenida}} a la estación Tau Ceti. Asegúrese de tener toda la documentación en regla. ¿En qué puedo {captainForm, select, masculine {orientarlo} feminine {orientarla} other {orientarle}}?',
  'dialogue.kim_tau_ceti.greeting.loanDueToday':
    '{register, select, tu {*Según el Reglamento Financiero 12-A, tu préstamo de {amount} vence hoy. El pago debe realizarse antes de que acabe el día.*} other {*Según el Reglamento Financiero 12-A, su préstamo de {amount} vence hoy. El pago debe realizarse antes de que acabe el día.*}}',
  'dialogue.kim_tau_ceti.greeting.loanDueSoon':
    '{register, select, tu {*Recordatorio financiero: tu préstamo de {amount} vence en {days}, según las condiciones habituales.*} other {*Recordatorio financiero: su préstamo de {amount} vence en {days}, según las condiciones habituales.*}}',
  'dialogue.kim_tau_ceti.greeting.loanActive':
    '*Obligación financiera pendiente: {amount}. Plazo según el acuerdo: {days}.*',
  'dialogue.kim_tau_ceti.request_loan':
    'Una solicitud de préstamo de emergencia… Según el Reglamento Financiero 12-A, puedo autorizar un anticipo de emergencia de {amount, number} créditos a comerciantes de confianza con un historial operativo acreditado. Se aplica el plazo de devolución habitual: {days, number} días.',
  'dialogue.kim_tau_ceti.repay_loan':
    '{register, select, tu {Tramitando la devolución del préstamo… Según el Reglamento Financiero 12-A, confirmo la recepción de tu pago de {amount, number} créditos. La transacción queda registrada y tu cuenta está al día. Gracias por tu puntualidad con las obligaciones financieras.} other {Tramitando la devolución del préstamo… Según el Reglamento Financiero 12-A, confirmo la recepción de su pago de {amount, number} créditos. La transacción queda registrada y su cuenta está al día. Gracias por su puntualidad con las obligaciones financieras.}}',
  'dialogue.kim_tau_ceti.request_storage':
    'El servicio de depósito de carga está disponible, según el Protocolo de Estación 8-C, para comerciantes acreditados. Podemos alojar hasta {limit, number} unidades en nuestras instalaciones seguras. Todos los artículos se registran y controlan según los procedimientos habituales de inventario.',
  'dialogue.kim_tau_ceti.request_storage.confirm': 'Me sería de gran ayuda.',
  'dialogue.kim_tau_ceti.request_storage.decline':
    'Es bueno saber que existe ese servicio.',
  'dialogue.kim_tau_ceti.retrieve_cargo':
    '{register, select, tu {Solicitud de retiro de carga recibida. Según el Protocolo de Estación 8-C, puedo transferir a tu nave los artículos que tienes en depósito. Ten en cuenta que la transferencia está limitada por el espacio libre de tu bodega.} other {Solicitud de retiro de carga recibida. Según el Protocolo de Estación 8-C, puedo transferir a su nave los artículos que tiene en depósito. Tenga en cuenta que la transferencia está limitada por el espacio libre de su bodega.}}',
  'dialogue.kim_tau_ceti.retrieve_cargo.decline':
    'Primero necesito hacer espacio.',
  'dialogue.kim_tau_ceti.region_talk':
    'La estación Tau Ceti pertenece a la Federación Eridani y se rige por sus acuerdos con los astilleros sindicados. La industria de la Federación consume combustible a un ritmo considerable, y el precio del tritio lo refleja: es alto. El mineral, en cambio, es excedentario y se vende por debajo de la media del sector. Conviene tener ambos datos en cuenta en cualquier manifiesto de carga.',
  'dialogue.osman_luyten.greeting.tradingBusiness':
    'Háblame del negocio del comercio.',
  'dialogue.osman_luyten.greeting.askTip':
    '¿Tienes algún dato del mercado para mí?',
  'dialogue.osman_luyten.greeting.requestLoan':
    'Necesito un préstamo de emergencia.',
  'dialogue.osman_luyten.greeting.repayLoan': 'Quiero devolver mi préstamo.',
  'dialogue.osman_luyten.greeting.leave': 'Nada por ahora. Nos vemos.',
  'dialogue.osman_luyten.trading_business':
    'Comerciar es leer la corriente, ¿sabes? Los mercados respiran: se expanden, se contraen, cambian con la marea. El dinero inteligente sigue los patrones, pero el más inteligente se les adelanta. No es solo comprar barato y vender caro: es saber cuándo está por cambiar la marea.',
  'dialogue.osman_luyten.trading_business.readPatterns':
    '¿Cómo lees los patrones del mercado?',
  'dialogue.osman_luyten.trading_business.competition':
    'Parece que hay mucha competencia ahí fuera.',
  'dialogue.osman_luyten.trading_business.unpredictable':
    'Los mercados pueden ser impredecibles.',
  'dialogue.osman_luyten.trading_business.interesting':
    'Es un punto de vista interesante.',
  'dialogue.osman_luyten.market_knowledge':
    '¡Ahora sí haces las preguntas correctas! Todo es cuestión de contactos, información y ritmo. Fíjate en las estaciones mineras: cuando nadan en mineral, los sistemas de lujo son tu mina de oro. Los eventos económicos recorren el sector como olas. Toma bien la ola y te lleva directo a la ganancia.',
  'dialogue.osman_luyten.market_knowledge.askIntel':
    '¿De dónde sacas tu información del mercado?',
  'dialogue.osman_luyten.market_knowledge.makesSense': 'Tiene mucho sentido.',
  'dialogue.osman_luyten.competition_talk':
    'La competencia nos mantiene despiertos y al mercado, honesto. No me molesta que otros ganen créditos: el sector es grande y hay sitio para quien tenga maña. Lo que me molesta son los aficionados que hunden los precios vendiendo por pánico. Eso nos golpea a todos en el bolsillo.',
  'dialogue.osman_luyten.competition_talk.askCrashes':
    '¿Qué haces cuando se hunden los precios?',
  'dialogue.osman_luyten.competition_talk.fairCompetition':
    'La competencia limpia beneficia a todos.',
  'dialogue.osman_luyten.competition_talk.everyoneForThemselves':
    'Que cada quien mire por lo suyo, digo yo.',
  'dialogue.osman_luyten.market_intel.keepFresh': 'Mantendré mis datos al día.',
  'dialogue.osman_luyten.price_crashes.waitOrMove':
    'Esperar o vender en otro lado. Bien pensado.',
  'dialogue.osman_luyten.market_unpredictable':
    '¡Tal cual! Los mercados dan la vuelta más rápido que una nave en un pozo de gravedad. Por eso hay que jugar en varios frentes: carga variada, rutas flexibles, contactos sólidos. Nunca pongas todos tus créditos en una sola operación, por dulce que parezca. El vacío está lleno de comerciantes que aprendieron esa lección por las malas.',
  'dialogue.osman_luyten.market_unpredictable.diversify':
    'Diversificar es una estrategia inteligente.',
  'dialogue.osman_luyten.market_unpredictable.thanks': 'Buen consejo. Gracias.',
  'dialogue.osman_luyten.ask_tip':
    '¡Claro que sí! Siempre me gusta compartir lo que sé del mercado con alguien del oficio. La información va en ambos sentidos en este negocio: lo que das, vuelve. Aquí va algo recién salido de las redes comerciales…',
  'dialogue.osman_luyten.ask_tip.worthCredits':
    'Ese dato podría valer muchos créditos.',
  'dialogue.osman_luyten.ask_tip.thanks':
    'Gracias por el dato del mercado, Zara.',
  'dialogue.osman_luyten.request_loan.accept': 'Hecho. Te lo agradezco, Zara.',
  'dialogue.osman_luyten.request_loan.decline':
    'Déjame pensar en esas condiciones.',
  'dialogue.osman_luyten.repay_loan.pay':
    'Aquí están los créditos. Gracias por el empujón.',
  'dialogue.osman_luyten.repay_loan.later':
    'Necesito más tiempo para reunir los créditos.',
  'dialogue.osman_luyten.greeting.family':
    '¡Hola, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {socio} feminine {socia} other {colega del alma}}}}! Siempre es bueno ver a la familia del oficio. El negocio va firme. Y a ti, ¿cómo te va? ¿Vamos a ganar créditos de los buenos?',
  'dialogue.osman_luyten.greeting.trusted':
    '¡Vaya, vaya! Mira quién ha vuelto. Ya le agarraste el truco a esto del comercio, ¿verdad? ¿Cuál es la jugada de hoy{captainForm, select, masculine {, campeón} feminine {, campeona} other {}}?',
  'dialogue.osman_luyten.greeting.friendly':
    '¡Hola, qué bueno verte otra vez! Empiezas a tener olfato para el mercado. Eso me gusta. ¿Qué te trae por aquí?',
  'dialogue.osman_luyten.greeting.warm':
    '¿Vienes por más acción? Eso lo respeto. Los mercados han estado interesantes últimamente. ¿Por dónde vas a entrar?',
  'dialogue.osman_luyten.greeting.neutral':
    '{captainForm, select, masculine {Otro comerciante} feminine {Otra comerciante} other {Más gente}} en busca de fortuna. En el sector hay sitio para cualquiera… si sabe lo que hace. ¿Qué necesitas?',
  'dialogue.osman_luyten.greeting.loanDueToday':
    '*Oye, sobre ese préstamo: {amount, number} créditos, y vence hoy. Hora de saldar cuentas, {captainForm, select, masculine {socio} feminine {socia} other {colega}}.*',
  'dialogue.osman_luyten.greeting.loanDueSoon':
    '*Recordatorio rápido: me debes {amount, number} créditos, y vencen en {days}. Que no se te pase, ¿sí?*',
  'dialogue.osman_luyten.greeting.loanActive':
    '*Ah, y aún me debes {amount, number} créditos. Reloj en marcha: {days}.*',
  'dialogue.osman_luyten.market_intel':
    'Hay dos formas, {captainForm, select, masculine {amigo} feminine {amiga} other {colega}}. Vuelas hasta allá y lees el tablero de precios: nada le gana a tus propios ojos. O se lo compras a un traficante de información cuando no puedes estar en todas partes a la vez. En cualquier caso, mira la fecha. Los precios de más de {days, number} días no son información, son historia.',
  'dialogue.osman_luyten.price_crashes':
    'Fácil: ¡no vendo cuando se hunden! Suelta demasiada carga en un solo mercado y el precio se desploma. Pero los mercados se curan: cada día se absorbe cerca del {percent, number} % del exceso. Eso sí, si inundas uno de verdad, el precio se queda por los suelos un buen rato antes de empezar a subir. Así que aguanta la carga y deja que se recupere, o llévala adonde todavía haya hambre. Vender por pánico es de aficionados.',
  'dialogue.osman_luyten.request_loan':
    '¿Préstamo de emergencia? {amount, number} créditos… *se reclina en la silla* Mira, yo he estado en tu lugar: a veces el mercado te la juega y necesitas capital rápido. Puedo adelantarte los créditos, pero con las condiciones de siempre: {days, number} días, sin prórrogas. ¿Hecho?',
  'dialogue.osman_luyten.repay_loan':
    '¿Vienes a pagar el préstamo? *consulta su libro de cuentas* A ver, {amount, number} créditos. Me gusta ver que cumples tu palabra: eso es lo que separa a los profesionales de los aficionados en este negocio. La reputación lo es todo.',
  'dialogue.osman_luyten.request_storage':
    '¿Guardar carga? Sí, eso lo puedo arreglar. Tengo espacio seguro aquí en el puesto: hasta {limit, number} unidades, con clima controlado y todo. Tómalo como cortesía profesional entre comerciantes. Hay que cuidarse unos a otros en este negocio.',
  'dialogue.osman_luyten.request_storage.confirm': 'Me ayudaría mucho.',
  'dialogue.osman_luyten.request_storage.decline':
    'Se agradece la cortesía profesional.',
  'dialogue.osman_luyten.retrieve_cargo':
    '¿Recoger tu carga? Sin problema, {captainForm, select, masculine {campeón} feminine {campeona} other {colega}}. *va hacia el depósito* Tus cosas están bajo llave: clima controlado, vigilancia, el paquete completo. Deja que las transfiera a tu nave. Si te aprieta la bodega, lo arreglamos.',
  'dialogue.osman_luyten.retrieve_cargo.decline':
    'Primero déjame hacer espacio.',
  'dialogue.osman_luyten.region_talk':
    'Pacto de Sirio. Dinero por todas partes, ¿sabes? Aquí la gente compra años, no cosas: los medicamentos se mueven a precio alto. La electrónica va en sentido contrario, barata recién salida de fábrica. Lee la corriente: salen chips, entran medicamentos.',
  'dialogue.kowalski_alpha_centauri.greeting.stationBusiness':
    '{captainRegister, select, tu {Háblame de cómo se dirige esta estación.} other {Hábleme de cómo se dirige esta estación.}}',
  'dialogue.kowalski_alpha_centauri.greeting.askTip':
    '¿Algún consejo sobre el funcionamiento de la estación?',
  'dialogue.kowalski_alpha_centauri.greeting.requestLoan':
    'Necesito un préstamo de emergencia.',
  'dialogue.kowalski_alpha_centauri.greeting.repayLoan':
    'Quiero devolver mi préstamo.',
  'dialogue.kowalski_alpha_centauri.greeting.leave':
    'Nada por ahora. Gracias, jefe.',
  'dialogue.kowalski_alpha_centauri.station_business':
    'Dirigir una estación no tiene glamour, pero es un trabajo importante. Mantenemos las luces encendidas, el aire en circulación y los muelles despejados. Los comerciantes van y vienen, pero la estación perdura. Hace falta competencia, disciplina y respeto a los procedimientos. Aquí no hay sitio para temerarios ni fanfarrones.',
  'dialogue.kowalski_alpha_centauri.station_business.competence':
    'La competencia es lo que más importa.',
  'dialogue.kowalski_alpha_centauri.station_business.standardsSafety':
    'Las normas son importantes para la seguridad.',
  'dialogue.kowalski_alpha_centauri.station_business.bureaucracy':
    'Suena a mucha burocracia.',
  'dialogue.kowalski_alpha_centauri.station_business.understand':
    'Entiendo. Gracias.',
  'dialogue.kowalski_alpha_centauri.competence_matters':
    '{register, select, tu {Exacto. Me da igual tu edad, o de qué especie vengas. ¿Sabes atracar sin rozar el casco? ¿Sigues los protocolos de seguridad? ¿Pagas tus tarifas a tiempo? Eso es lo que importa. Aquí la competencia se gana el respeto.} other {Exacto. Me da igual su edad, o de qué especie venga. ¿Sabe atracar sin rozar el casco? ¿Sigue los protocolos de seguridad? ¿Paga sus tarifas a tiempo? Eso es lo que importa. Aquí la competencia se gana el respeto.}}',
  'dialogue.kowalski_alpha_centauri.competence_matters.professional':
    'Procuro actuar con profesionalismo en todo.',
  'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards':
    'Las buenas normas benefician a todos.',
  'dialogue.kowalski_alpha_centauri.standards_important':
    '{register, select, tu {Así es. Las normas no están para complicar la vida: están para conservarla. He visto demasiados accidentes por procedimientos descuidados, atraques con prisa y controles de seguridad ignorados. Cada norma de aquí está escrita con la sangre de alguien. Recuérdalo.} other {Así es. Las normas no están para complicar la vida: están para conservarla. He visto demasiados accidentes por procedimientos descuidados, atraques con prisa y controles de seguridad ignorados. Cada norma de aquí está escrita con la sangre de alguien. Recuérdelo.}}',
  'dialogue.kowalski_alpha_centauri.standards_important.neverThought':
    'Nunca lo había visto así.',
  'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst':
    'La seguridad siempre debería ser lo primero.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response':
    '{register, select, tu {¿Burocracia? *entrecierra los ojos* Así llaman los aficionados a los procedimientos correctos. Cuando falle el soporte vital de tu nave y necesites un atraque de emergencia, agradecerás nuestra “burocracia”. Es lo que mantiene en marcha esta estación cuando todo lo demás se va al infierno.} other {¿Burocracia? *entrecierra los ojos* Así llaman los aficionados a los procedimientos correctos. Cuando falle el soporte vital de su nave y necesite un atraque de emergencia, agradecerá nuestra “burocracia”. Es lo que mantiene en marcha esta estación cuando todo lo demás se va al infierno.}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize':
    '{captainRegister, select, tu {Tienes razón. Te pido disculpas por ese comentario.} other {Tiene razón. Le pido disculpas por ese comentario.}}',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive':
    'No quería restarle importancia.',
  'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape':
    'Me sigue pareciendo mucho papeleo.',
  'dialogue.kowalski_alpha_centauri.ask_tip':
    '¿Un consejo sobre la estación? Claro. Llevo veinte años dirigiendo estaciones y algo he aprendido sobre trabajar con eficiencia. Aquí va algo que puede servir para entenderse mejor con el personal…',
  'dialogue.kowalski_alpha_centauri.ask_tip.useful':
    'Esa información es muy útil.',
  'dialogue.kowalski_alpha_centauri.ask_tip.thanks': 'Gracias por el consejo.',
  'dialogue.kowalski_alpha_centauri.request_loan.accept':
    'Acepto esas condiciones.',
  'dialogue.kowalski_alpha_centauri.request_loan.consider':
    'Primero quiero pensar en las condiciones.',
  'dialogue.kowalski_alpha_centauri.repay_loan.pay':
    'Aquí están los créditos. Gracias por el préstamo.',
  'dialogue.kowalski_alpha_centauri.repay_loan.later':
    'Necesito más tiempo para reunir la cantidad completa.',
  'dialogue.kowalski_alpha_centauri.greeting.family':
    '¡Vaya, mira quién ha vuelto! Has demostrado {captainForm, select, masculine {ser todo un profesional} feminine {ser toda una profesional} other {verdadero profesionalismo}}, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. Esta estación funciona mejor con comerciantes como tú. ¿Qué necesitas?',
  'dialogue.kowalski_alpha_centauri.greeting.trusted':
    'Me alegra {captainForm, select, masculine {verlo} feminine {verla} other {verle}} otra vez, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}. Su actitud profesional con la estación no pasa inadvertida. ¿En qué puedo ayudarle hoy?',
  'dialogue.kowalski_alpha_centauri.greeting.friendly':
    'Ya es una cara habitual por aquí. Aprecio a los comerciantes que siguen los procedimientos y respetan la estación. ¿Qué {captainForm, select, masculine {lo} feminine {la} other {le}} trae por aquí?',
  'dialogue.kowalski_alpha_centauri.greeting.warm':
    'Otra vez por aquí, veo. Va aprendiendo cómo funcionan las cosas. Eso está bien. ¿Qué necesita?',
  'dialogue.kowalski_alpha_centauri.greeting.neutral':
    '{captainForm, select, masculine {Otro comerciante} feminine {Otra comerciante} other {Más comerciantes}}. ¿Tarifa de atraque pagada? Bien. Compórtese con profesionalismo y no tendremos problemas. ¿Qué {captainForm, select, masculine {lo} feminine {la} other {le}} trae?',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueToday':
    '{register, select, tu {*Tu préstamo de {amount, number} créditos vence hoy, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}. Las normas de la estación exigen el pago antes de que acabe el día.*} other {*Su préstamo de {amount, number} créditos vence hoy, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}. Las normas de la estación exigen el pago antes de que acabe el día.*}}',
  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon':
    '{register, select, tu {*Recordatorio: tu préstamo de {amount, number} créditos vence en {days}. Normas de la estación: sin prórrogas.*} other {*Recordatorio: su préstamo de {amount, number} créditos vence en {days}. Normas de la estación: sin prórrogas.*}}',
  'dialogue.kowalski_alpha_centauri.greeting.loanActive':
    '*Préstamo pendiente: {amount, number} créditos. Plazo según las normas de la estación: {days}.*',
  'dialogue.kowalski_alpha_centauri.request_loan':
    '{register, select, tu {¿Préstamo de emergencia? {amount, number} créditos… *consulta los registros* Tu historial demuestra competencia y seriedad. Puedo autorizar el anticipo, pero espero el pago en {days, number} días. Normas de la estación: sin excepciones.} other {¿Préstamo de emergencia? {amount, number} créditos… *consulta los registros* Su historial demuestra competencia y seriedad. Puedo autorizar el anticipo, pero espero el pago en {days, number} días. Normas de la estación: sin excepciones.}}',
  'dialogue.kowalski_alpha_centauri.repay_loan':
    '{register, select, tu {Devolución del préstamo recibida. *consulta los registros de la estación* {amount, number} créditos, según lo acordado. Tu puntualidad con las obligaciones financieras queda anotada. Una conducta así mantiene la estación en marcha.} other {Devolución del préstamo recibida. *consulta los registros de la estación* {amount, number} créditos, según lo acordado. Su puntualidad con las obligaciones financieras queda anotada. Una conducta así mantiene la estación en marcha.}}',
  'dialogue.kowalski_alpha_centauri.request_storage':
    '¿Guardar carga? Tenemos un depósito seguro para comerciantes acreditados. Hasta {limit, number} unidades en nuestro almacén aduanero. Servicio profesional para comerciantes profesionales. Se aplican los protocolos de seguridad habituales.',
  'dialogue.kowalski_alpha_centauri.request_storage.confirm':
    'Me sería de gran ayuda.',
  'dialogue.kowalski_alpha_centauri.request_storage.decline':
    'Agradezco el servicio profesional.',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo':
    '{register, select, tu {Solicitud de retiro de carga tramitada. *accede al inventario de la estación* Tus artículos están en depósito seguro, según los protocolos habituales. Inicio la transferencia a tu nave. Ten en cuenta que está limitada por el espacio libre de tu bodega.} other {Solicitud de retiro de carga tramitada. *accede al inventario de la estación* Sus artículos están en depósito seguro, según los protocolos habituales. Inicio la transferencia a su nave. Tenga en cuenta que está limitada por el espacio libre de su bodega.}}',
  'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline':
    'Primero necesito hacer sitio en mi bodega.',
  'dialogue.kowalski_alpha_centauri.region_talk':
    'Cúmulo de Centauri. Granjas de la frontera, sobre todo. Cultivamos más grano del que comemos, y eso le quita algo al precio. Con la electrónica pasa lo contrario. Todo lo que lleva un circuito viene de otra parte, y nos cobran el viaje.',
  'dialogue.liu_wolf359.greeting.gamblingTalk':
    'Háblame del negocio de las apuestas.',
  'dialogue.liu_wolf359.greeting.askTip':
    '¿Algún consejo sobre cómo arriesgarse?',
  'dialogue.liu_wolf359.greeting.requestLoan':
    'Necesito un préstamo de emergencia.',
  'dialogue.liu_wolf359.greeting.repayLoan': 'Quiero devolver mi préstamo.',
  'dialogue.liu_wolf359.greeting.leave': 'Nada por ahora. Nos vemos, Lucky.',
  'dialogue.liu_wolf359.gambling_talk':
    '¿Apuestas? Nah, así lo llaman los aficionados. Yo prefiero “evaluación calculada de riesgos con potencial de ganancia”. Mira, la mayoría va a lo seguro: apuestas pequeñas, cosas seguras, ganancias constantes. ¿Pero el dinero de verdad? Está en leer las probabilidades que nadie más se atreve a tocar. ¡Mucho riesgo, mucho premio!',
  'dialogue.liu_wolf359.gambling_talk.philosophy':
    '¿Cuál es tu filosofía sobre el riesgo?',
  'dialogue.liu_wolf359.gambling_talk.calculateOdds':
    '¿Cómo calculas las probabilidades?',
  'dialogue.liu_wolf359.gambling_talk.preferSafe':
    'Yo prefiero inversiones más seguras.',
  'dialogue.liu_wolf359.gambling_talk.interesting':
    'Es un punto de vista interesante.',
  'dialogue.liu_wolf359.risk_philosophy':
    '¿Mi filosofía? Simple: el dinero con miedo no gana dinero. Hay que atreverse a perderlo todo para ganar a lo grande. Pero aquí está el truco: no se trata de ser imprudente. Se trata de saber cuándo la baraja está a tu favor y tener agallas para apostarlo todo en el momento justo.',
  'dialogue.liu_wolf359.risk_philosophy.rightMoment':
    '¿Cómo sabes cuándo es el momento justo?',
  'dialogue.liu_wolf359.risk_philosophy.courage':
    'Para eso hace falta valor de verdad.',
  'dialogue.liu_wolf359.risk_philosophy.goBroke':
    'Suena a una buena manera de acabar en la ruina.',
  'dialogue.liu_wolf359.right_moment':
    '¡Ja! Nadie toca una campana, {captainForm, select, masculine {muchacho} feminine {muchacha} other {colega}}. Hay que leerlo. Cuenta lo que sabes, adivina lo que saben los demás y mira quién está sudando. Cuando las probabilidades son buenas y nadie más se ha dado cuenta… ese es tu momento. Si ya habla de ello todo el mundo, llegaste tarde a la mesa.',
  'dialogue.liu_wolf359.right_moment.earlyOrOut':
    'Llegar antes que nadie, o quedarse fuera.',
  'dialogue.liu_wolf359.odds_discussion':
    '¿Calcular probabilidades? Ahí se equivoca casi todo el mundo: solo miran los números. Pero las probabilidades reales incluyen cosas que no se pueden medir: desesperación, codicia, miedo, el momento. Un transporte que en el papel parece pérdida segura puede ser oro puro si sabes que la gente adecuada se está desesperando.',
  'dialogue.liu_wolf359.odds_discussion.information':
    'La información es parte de la ecuación.',
  'dialogue.liu_wolf359.odds_discussion.psychology':
    'La psicología importa tanto como las matemáticas.',
  'dialogue.liu_wolf359.odds_discussion.numbers':
    'Pero los números no mienten.',
  'dialogue.liu_wolf359.safe_investments':
    '¿Inversiones seguras? *suelta una risita* Claro, sacarás tu 3 %, dormirás bien por las noches y te retirarás con comodidad a los 70. Pero mientras tú vas a lo seguro, alguien más se lleva el premio gordo. La vida es una apuesta de todos modos; mejor que sea una interesante.',
  'dialogue.liu_wolf359.safe_investments.moreChances':
    'Quizá debería arriesgarme más.',
  'dialogue.liu_wolf359.safe_investments.bothApproaches':
    'Los dos enfoques tienen su sabiduría.',
  'dialogue.liu_wolf359.safe_investments.steadyReturns':
    'Me quedo con las ganancias constantes.',
  'dialogue.liu_wolf359.ask_tip':
    '¿Consejos para arriesgarse? ¡De eso me sobra! Mira, la mayoría de los comerciantes piensa en pequeño: les da miedo apostar fuerte cuando las cartas están calientes. Pero aquí va algo que puede cambiar tu forma de ver las oportunidades…',
  'dialogue.liu_wolf359.ask_tip.worthCredits':
    'Eso podría valer muchos créditos.',
  'dialogue.liu_wolf359.ask_tip.thanks':
    'Gracias por la sabiduría de jugador, Lucky.',
  'dialogue.liu_wolf359.request_loan.accept':
    'Hecho. Te agradezco las fichas, Lucky.',
  'dialogue.liu_wolf359.request_loan.thinkOdds':
    'Déjame pensar antes en esas probabilidades.',
  'dialogue.liu_wolf359.repay_loan.pay':
    'Aquí están los créditos. Gracias por las fichas.',
  'dialogue.liu_wolf359.repay_loan.later':
    'Necesito más tiempo para reunir la cantidad completa.',
  'dialogue.liu_wolf359.greeting.family':
    '¡Hola, leyenda de las apuestas! Qué bueno tenerte otra vez en mi mesa. Ya tienes agallas para jugar en las grandes ligas. ¿Qué acción hay hoy, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {socio} feminine {socia} other {colega}}}}?',
  'dialogue.liu_wolf359.greeting.trusted':
    '¡Vaya, vaya! Mira quién aprendió a jugar con las probabilidades. Le estás tomando el gusto al juego, ¿verdad? ¿Qué te trae al rincón de Lucky?',
  'dialogue.liu_wolf359.greeting.friendly':
    '¡Hola, {captainForm, select, masculine {campeón} feminine {campeona} other {colega}}! Qué bueno ver a alguien que no teme arriesgarse. La casa siempre gana, pero quien juega con cabeza sabe cuándo apostar fuerte. ¿Cuál es tu jugada?',
  'dialogue.liu_wolf359.greeting.warm':
    '¿Vienes por más acción? Eso me gusta. La fortuna favorece a los audaces, como dicen. ¿Qué puede hacer Lucky por ti?',
  'dialogue.liu_wolf359.greeting.neutral':
    '{captainForm, select, masculine {Otro jugador} feminine {Otra jugadora} other {Más gente}} en la mesa. La pregunta es: ¿vienes a jugar o solo a mirar? ¿Cuál es tu juego, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}?',
  'dialogue.liu_wolf359.greeting.loanDueToday':
    '*Sobre esas fichas que te adelanté: {amount, number} créditos, vencen hoy, y la casa siempre cobra. Hora de saldar cuentas, {captainForm, select, masculine {campeón} feminine {campeona} other {colega}}.*',
  'dialogue.liu_wolf359.greeting.loanDueSoon':
    '*Recordatorio rápido sobre tus fichas: {amount, number} créditos, vencen en {days}. No lo dejes correr demasiado, ¿sí?*',
  'dialogue.liu_wolf359.greeting.loanActive':
    '*Ah, y aún me debes {amount, number} créditos de aquellas fichas. Reloj en marcha: {days}.*',
  'dialogue.liu_wolf359.request_loan':
    '¿Préstamo de emergencia? *se reclina en la silla* {amount, number} créditos… Eso sí que es interesante. La mayoría viene a pedirme fichas, no préstamos. Pero me gusta tu estilo: a veces hay que doblar la apuesta cuando te quedan pocas fichas. {days, number} días para devolverlo, condiciones de siempre. ¿Entras?',
  'dialogue.liu_wolf359.repay_loan':
    '¿Vienes a pagar el préstamo? *sonríe y consulta su libro de cuentas* {amount, number} créditos, justo a tiempo. Me gusta la gente que sabe cuándo cobrar sus fichas y saldar sus deudas. Demuestra que entiendes el juego: no se trata solo de ganar a lo grande, se trata de seguir en la partida.',
  'dialogue.liu_wolf359.request_storage':
    '¿Guardar carga? Claro que sí, {captainForm, select, masculine {campeón} feminine {campeona} other {colega}}. Tengo espacio seguro en la trastienda: hasta {limit, number} unidades, a salvo de manos largas y de curiosos. Tómalo como un favor entre gente que juega. A veces hay que esconder las ganancias antes de la próxima gran partida, ¿no?',
  'dialogue.liu_wolf359.request_storage.confirm':
    'Eso ayudaría mucho a mi juego.',
  'dialogue.liu_wolf359.request_storage.decline':
    'Gracias por cuidar de {captainForm, select, masculine {otro jugador} feminine {otra jugadora} other {alguien que también juega}}.',
  'dialogue.liu_wolf359.retrieve_cargo':
    '¿Recoger tu botín? *va hacia la trastienda* Sin problema, {captainForm, select, masculine {campeón} feminine {campeona} other {colega}}. Tus cosas están bajo llave: mejor seguridad que en la mayoría de los bancos, y el doble de discreción. Deja que transfiera la carga a tu nave. Si te queda poco sitio en la bodega, vemos los detalles.',
  'dialogue.liu_wolf359.retrieve_cargo.decline': 'Primero déjame hacer sitio.',
  'dialogue.liu_wolf359.region_talk':
    '¡Pacto de Sirio, {captainForm, select, masculine {amigo} feminine {amiga} other {colega}}! Gente rica que quiere vivir para siempre y paga un extra por los medicamentos para intentarlo. ¿Electrónica? Rebajada, la fabrican a montones. Descuento en los chips, propina en la cura. Reglas de la casa.',
};
export default ES;
