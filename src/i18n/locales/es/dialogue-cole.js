/**
 * @fileoverview Spanish dialogue of Marcus Cole, Father Okonkwo, and Captain
 * Vasquez.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'dialogue.cole_sol.greeting.debtCleared':
    '{register, select, tu {Me has sorprendido. La mayoría no llega tan lejos. Tu cuenta marca cero. No sabía si serías capaz.} other {Me ha sorprendido{captainForm, select, masculine {, señor} feminine {, señora} other {}}. La mayoría no llega tan lejos. Su cuenta marca cero. No sabía si sería capaz.}}',
  'dialogue.cole_sol.greeting.heatCritical':
    '{register, select, tu {Sabes por qué estoy aquí. Se acabaron los juegos. Se acabaron las excusas. Harás exactamente lo que yo diga, o recuperaré mi inversión por otros medios. Siéntate.} other {Sabe por qué estoy aquí{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Se acabaron los juegos. Se acabaron las excusas. Hará exactamente lo que yo diga, o recuperaré mi inversión por otros medios. Siéntese.}}',
  'dialogue.cole_sol.greeting.heatHighNeutral':
    '{register, select, tu {Se te acaba el tiempo. He tenido paciencia. Más que paciencia. Pero la paciencia tiene un precio, y el tuyo está por vencer. Tengo un trabajo para ti.} other {Se le acaba el tiempo{captainForm, select, masculine {, señor} feminine {, señora} other {}}. He tenido paciencia. Más que paciencia. Pero la paciencia tiene un precio, y el suyo está por vencer. Tengo un trabajo para usted.}}',
  'dialogue.cole_sol.greeting.heatHigh':
    '{register, select, tu {Te lo advertí. Te lo advertí y no escuchaste. Ahora se hará a mi manera. Tengo un trabajo para ti, y lo vas a aceptar.} other {Se lo advertí. Se lo advertí y no escuchó{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Ahora se hará a mi manera. Tengo un trabajo para usted, y lo va a aceptar.}}',
  'dialogue.cole_sol.greeting.heatMediumWarm':
    '{register, select, tu {He estado observando tus números. Prometes, pero la trayectoria de tu deuda me preocupa. No me obligues a ajustar las condiciones.} other {He estado observando sus números{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Promete, pero la trayectoria de su deuda me preocupa. No me obligue a ajustar las condiciones.}}',
  'dialogue.cole_sol.greeting.heatMediumNeutral':
    '{register, select, tu {Veo que se forma un patrón en tu cuenta. No me gusta. Tenemos que hablar de tu calendario de pagos.} other {Veo que se forma un patrón en su cuenta{captainForm, select, masculine {, señor} feminine {, señora} other {}}. No me gusta. Tenemos que hablar de su calendario de pagos.}}',
  'dialogue.cole_sol.greeting.heatMedium':
    '{register, select, tu {Tu cuenta va en la dirección equivocada. Me fijo en esas cosas. Me fijo en todo. Deberíamos hablar de tus obligaciones.} other {Su cuenta va en la dirección equivocada{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Me fijo en esas cosas. Me fijo en todo. Deberíamos hablar de sus obligaciones.}}',
  'dialogue.cole_sol.greeting.heatLowWarm':
    '{register, select, tu {Ah, mi cliente más fiable. Tu cuenta está en orden. ¿En qué puedo ayudarte hoy?} other {Ah, mi cliente más fiable{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Su cuenta está en orden. ¿En qué puedo ayudarle hoy?}}',
  'dialogue.cole_sol.greeting.heatLowNeutral':
    '{register, select, tu {Cumples con puntualidad. Lo aprecio {captainForm, select, masculine {en un deudor} feminine {en una deudora} other {en quien me debe dinero}}. ¿Qué te trae a mi oficina?} other {Cumple con puntualidad. Lo aprecio {captainForm, select, masculine {en un deudor} feminine {en una deudora} other {en quien me debe dinero}}. ¿Qué {captainForm, select, masculine {lo} feminine {la} other {le}} trae a mi oficina?}}',
  'dialogue.cole_sol.greeting.heatLowCold':
    '{register, select, tu {Tu deuda sigue pendiente. Confío en que me traigas buenas noticias.} other {Su deuda sigue pendiente{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Confío en que me traiga buenas noticias.}}',
  'dialogue.cole_sol.greeting.heatLow':
    '{register, select, tu {Hace falta descaro para aparecerte por aquí. Más te vale que se trate de un pago.} other {Hace falta descaro para aparecerse por aquí{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Más le vale que se trate de un pago.}}',
  'dialogue.cole_sol.greeting.askOpportunity':
    '{captainRegister, select, tu {¿Mencionaste algo que podría interesarme?} other {¿Mencionó algo que podría interesarme?}}',
  'dialogue.cole_sol.greeting.aboutDebt': 'Sobre mi deuda…',
  'dialogue.cole_sol.greeting.askTip': '¿Algún consejo financiero para mí?',
  'dialogue.cole_sol.greeting.discussBusiness':
    'Quería hablar de oportunidades de negocio.',
  'dialogue.cole_sol.greeting.whatJob': '¿Qué clase de trabajo?',
  'dialogue.cole_sol.greeting.listening':
    '{captainRegister, select, tu {Te escucho.} other {Le escucho.}}',
  'dialogue.cole_sol.greeting.leave': 'Solo pasaba a saludar. Ya me voy.',
  'dialogue.cole_sol.debt_talk.critical':
    '{register, select, tu {Tu deuda ya no es un tema de negociación. Es un hecho. Y los hechos tienen consecuencias. La única pregunta es si esas consecuencias te favorecen o te perjudican.} other {Su deuda ya no es un tema de negociación. Es un hecho. Y los hechos tienen consecuencias. La única pregunta es si esas consecuencias {captainForm, select, masculine {lo favorecen o lo perjudican} feminine {la favorecen o la perjudican} other {le favorecen o le perjudican}}.}}',
  'dialogue.cole_sol.debt_talk.highNeutral':
    '{register, select, tu {Tu saldo crece y tus pagos se estancan. He sido más que justo. No confundas mi compostura con debilidad.} other {Su saldo crece y sus pagos se estancan. He sido más que justo. No confunda mi compostura con debilidad.}}',
  'dialogue.cole_sol.debt_talk.high':
    '{register, select, tu {Tu saldo crece. Tus pagos, no. He sido más que justo. No confundas mi compostura con debilidad.} other {Su saldo crece. Sus pagos, no. He sido más que justo. No confunda mi compostura con debilidad.}}',
  'dialogue.cole_sol.debt_talk.medium':
    '{register, select, tu {Las condiciones estaban claras cuando firmaste. Los intereses se acumulan. Se esperan pagos. Te sugiero que ordenes tus prioridades.} other {Las condiciones estaban claras cuando firmó. Los intereses se acumulan. Se esperan pagos. Le sugiero que ordene sus prioridades.}}',
  'dialogue.cole_sol.debt_talk.lowWarm':
    '{register, select, tu {Tu cuenta está al día. Las condiciones siguen siendo las acordadas. Continúa pagando con regularidad y no tendremos dificultades.} other {Su cuenta está al día. Las condiciones siguen siendo las acordadas. Continúe pagando con regularidad y no tendremos dificultades.}}',
  'dialogue.cole_sol.debt_talk.lowNeutral':
    '{register, select, tu {Cien mil créditos. Más intereses. Las condiciones estaban claras cuando firmaste. Espero pagos regulares. Dejar de pagar sería… desaconsejable.} other {Cien mil créditos. Más intereses. Las condiciones estaban claras cuando firmó. Espero pagos regulares. Dejar de pagar sería… desaconsejable.}}',
  'dialogue.cole_sol.debt_talk.low':
    '{register, select, tu {Tu deuda es considerable y tu historial de pagos, deficiente. Te aconsejo que le des prioridad. No soy un hombre paciente.} other {Su deuda es considerable y su historial de pagos, deficiente. Le aconsejo que le dé prioridad. No soy un hombre paciente.}}',
  'dialogue.cole_sol.debt_talk.moreTime': 'Necesito más tiempo para pagar.',
  'dialogue.cole_sol.debt_talk.defiant':
    '{captainRegister, select, tu {Pagaré cuando pueda. No me amenaces.} other {Pagaré cuando pueda. No me amenace.}}',
  'dialogue.cole_sol.debt_talk.working': 'Entiendo. Estoy en ello.',
  'dialogue.cole_sol.payment_plan':
    '{register, select, tu {El tiempo es dinero. Mi dinero. Sin embargo, no soy irrazonable. Sigue comerciando. Paga con regularidad. Muestra avances. Puedo ser paciente con quien demuestra buena fe.} other {El tiempo es dinero. Mi dinero. Sin embargo, no soy irrazonable. Siga comerciando. Pague con regularidad. Muestre avances. Puedo ser paciente con quien demuestra buena fe.}}',
  'dialogue.cole_sol.payment_plan.thanks':
    '{captainRegister, select, tu {Gracias por tu comprensión.} other {Gracias por su comprensión.}}',
  'dialogue.cole_sol.payment_plan.doBest': 'Haré lo que pueda.',
  'dialogue.cole_sol.defiant_response.heated':
    '{register, select, tu {Desafío. Qué refrescante. Y qué insensato. Pareces olvidar quién lleva el libro de cuentas. Con una llamada, todas las estaciones del sector congelarían tus cuentas. Elige tus próximas palabras con mucho cuidado.} other {Desafío. Qué refrescante. Y qué insensato. Parece olvidar quién lleva el libro de cuentas. Con una llamada, todas las estaciones del sector congelarían sus cuentas. Elija sus próximas palabras con mucho cuidado.}}',
  'dialogue.cole_sol.defiant_response.neutral':
    '{register, select, tu {¿Amenazas? Yo trato con hechos. Hecho: me debes dinero. Hecho: tengo recursos que a ti te faltan. Hecho: cooperar nos conviene más que enfrentarnos. Piensa bien en tu posición.} other {¿Amenazas? Yo trato con hechos. Hecho: me debe dinero. Hecho: tengo recursos que a usted le faltan. Hecho: cooperar nos conviene más que enfrentarnos. Piense bien en su posición.}}',
  'dialogue.cole_sol.defiant_response.cold':
    '{register, select, tu {¿Amenazas? ¿Tú? He arruinado a gente con más créditos y más contactos de los que tendrás jamás. Cooperar es tu única opción viable. Piénsalo bien.} other {¿Amenazas? ¿Usted? He arruinado a gente con más créditos y más contactos de los que tendrá jamás. Cooperar es su única opción viable. Piénselo bien.}}',
  'dialogue.cole_sol.defiant_response.apologize':
    '{captainRegister, select, tu {Tienes razón. Te pido disculpas.} other {Tiene razón. Le pido disculpas.}}',
  'dialogue.cole_sol.defiant_response.remember': 'Lo recordaré.',
  'dialogue.cole_sol.business':
    'Negocios. Sí. Aprecio la franqueza. Tengo contactos en todo el sector. Información. Oportunidades. Al cliente adecuado puedo ofrecerle… orientación.',
  'dialogue.cole_sol.business.whatOpportunities':
    '¿Qué clase de oportunidades?',
  'dialogue.cole_sol.business.anotherTime': 'Quizá en otro momento.',
  'dialogue.cole_sol.business_details':
    'Informes de mercado. Manifiestos de carga. Horarios de envío. El conocimiento es ganancia, bien aplicado. Por supuesto, esos servicios exigen confianza. Y la confianza se gana.',
  'dialogue.cole_sol.business_details.earnTrust':
    '¿Cómo me gano esa confianza?',
  'dialogue.cole_sol.business_details.keepInMind': 'Lo tendré en cuenta.',
  'dialogue.cole_sol.earning_trust':
    '{register, select, tu {Es simple. Cumple en cada control. Paga lo que debes: me fijo en cada crédito, y me fijo más cuando el saldo llega a cero. Falta a un control, o niégame un favor cuando te lo pida, y también me fijaré. La confianza es un libro de cuentas, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}. Mantén el tuyo sin números rojos.} other {Es simple. Cumpla en cada control. Pague lo que debe: me fijo en cada crédito, y me fijo más cuando el saldo llega a cero. Falte a un control, o niégueme un favor cuando se lo pida, y también me fijaré. La confianza es un libro de cuentas, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}. Mantenga el suyo sin números rojos.}}',
  'dialogue.cole_sol.earning_trust.understood':
    'Entendido. Pagar a tiempo y cumplir mi palabra.',
  'dialogue.cole_sol.ask_tip':
    '{register, select, tu {¿Consejo financiero? Muy bien. Manejar el crédito es una habilidad que pocos comerciantes dominan. La deuda es una herramienta: peligrosa en malas manos, poderosa si se aplica bien. Aquí tienes algo que podría mejorar tu situación financiera…} other {¿Consejo financiero? Muy bien. Manejar el crédito es una habilidad que pocos comerciantes dominan. La deuda es una herramienta: peligrosa en malas manos, poderosa si se aplica bien. Aquí tiene algo que podría mejorar su situación financiera…}}',
  'dialogue.cole_sol.ask_tip.valuable': 'Es un consejo valioso. Gracias.',
  'dialogue.cole_sol.ask_tip.consider': 'Lo pensaré. Gracias.',
  'dialogue.cole_sol.cole_threat':
    '{register, select, tu {Una entrega. Bastante sencilla para alguien de tus… capacidades. Un paquete debe llegar a un destino concreto en un plazo concreto. Cumple, y reduzco tu deuda. Niégate, y tu situación se volverá bastante menos cómoda.} other {Una entrega. Bastante sencilla para alguien de sus… capacidades. Un paquete debe llegar a un destino concreto en un plazo concreto. Cumpla, y reduzco su deuda. Niéguese, y su situación se volverá bastante menos cómoda.}}',
  'dialogue.cole_sol.cole_threat.take': 'Acepto el trabajo.',
  'dialogue.cole_sol.cole_threat.refuse': 'No le hago mandados a nadie.',
  'dialogue.cole_sol.cole_threat.details': '¿Cuáles son los detalles?',
  'dialogue.cole_sol.comply':
    '{register, select, tu {Bien. El pragmatismo te sienta bien. Consulta los detalles en tus trabajos activos. Entrega a tiempo y completo. Sin preguntas sobre el contenido. Sin desvíos. Nos entendemos.} other {Bien. El pragmatismo le sienta bien. Consulte los detalles en sus trabajos activos. Entregue a tiempo y completo. Sin preguntas sobre el contenido. Sin desvíos. Nos entendemos.}}',
  'dialogue.cole_sol.comply.understood': 'Entendido.',
  'dialogue.cole_sol.comply.willDeliver':
    '{captainRegister, select, tu {Tendrás tu entrega.} other {Tendrá su entrega.}}',
  'dialogue.cole_sol.refuse_job':
    '{register, select, tu {Rechazar un trabajo de tu acreedor. Audaz. Estúpido, pero audaz. La oferta sigue en pie. No mejorará con el tiempo. Tu saldo tampoco. Piénsalo bien antes de que pierda la poca paciencia que me queda.} other {Rechazar un trabajo de su acreedor. Audaz. Estúpido, pero audaz. La oferta sigue en pie. No mejorará con el tiempo. Su saldo tampoco. Piénselo bien antes de que pierda la poca paciencia que me queda.}}',
  'dialogue.cole_sol.refuse_job.willDo': 'Está bien. Lo haré.',
  'dialogue.cole_sol.refuse_job.saidNo': 'He dicho que no.',
  'dialogue.cole_sol.cole_demand':
    '{register, select, tu {Esto no es una petición. Esto no es una negociación. Tienes un paquete que entregar. Lo entregarás. El destino y el plazo no se negocian. Falla, y empezaré a liquidar tus bienes. Empezando por tu nave.} other {Esto no es una petición. Esto no es una negociación. Tiene un paquete que entregar. Lo entregará. El destino y el plazo no se negocian. Falle, y empezaré a liquidar sus bienes. Empezando por su nave.}}',
  'dialogue.cole_sol.cole_demand.willHandle': 'Entiendo. Me encargaré.',
  'dialogue.cole_sol.cole_demand.cannotTakeShip':
    '{captainRegister, select, tu {No puedes quitarme mi nave.} other {No puede quitarme mi nave.}}',
  'dialogue.cole_sol.comply_demand.neutral':
    '{register, select, tu {Tenemos una historia, tú y yo. Esa historia es la única razón por la que aún tienes opciones. No desperdicies esta oportunidad. Consulta tus trabajos activos. Ve.} other {Tenemos una historia, usted y yo. Esa historia es la única razón por la que aún tiene opciones. No desperdicie esta oportunidad. Consulte sus trabajos activos. Vaya.}}',
  'dialogue.cole_sol.comply_demand.cold':
    '{register, select, tu {Tu deuda es mía. Tu agenda es mía. Hasta que ese saldo marque cero, tus prioridades son mías. Consulta tus trabajos activos. Ahora sal de mi oficina y cumple.} other {Su deuda es mía. Su agenda es mía. Hasta que ese saldo marque cero, sus prioridades son mías. Consulte sus trabajos activos. Ahora salga de mi oficina y cumpla.}}',
  'dialogue.cole_sol.comply_demand.done':
    '{captainRegister, select, tu {Dalo por hecho.} other {Delo por hecho.}}',
  'dialogue.cole_sol.debt_cleared':
    '{register, select, tu {Ahora que no debes nada, te contaré algo. Hay una ingeniera que trabaja en la Estrella de Barnard. Tecnología de salto experimental. Puede que te interese, ahora que tienes las manos libres.} other {Ahora que no debe nada, le contaré algo. Hay una ingeniera que trabaja en la Estrella de Barnard. Tecnología de salto experimental. Puede que le interese, ahora que tiene las manos libres.}}',
  'dialogue.cole_sol.debt_cleared.aboutEngineer':
    '{captainRegister, select, tu {Cuéntame más sobre esa ingeniera.} other {Cuénteme más sobre esa ingeniera.}}',
  'dialogue.cole_sol.debt_cleared.futureBusiness':
    '¿Habrá más negocios entre nosotros?',
  'dialogue.cole_sol.debt_cleared.done': 'Bien. Hemos terminado.',
  'dialogue.cole_sol.tanaka_detail':
    '{register, select, tu {Se llama Tanaka. Trabaja en la Estrella de Barnard. Obsesionada con un proyecto de propulsor de salto experimental. Siempre busca pilotos para las pruebas de campo. Quizá te convenga presentarte.} other {Se llama Tanaka. Trabaja en la Estrella de Barnard. Obsesionada con un proyecto de propulsor de salto experimental. Siempre busca pilotos para las pruebas de campo. Quizá le convenga presentarse.}}',
  'dialogue.cole_sol.tanaka_detail.lookInto': 'Le echaré un vistazo.',
  'dialogue.cole_sol.tanaka_detail.why':
    '{captainRegister, select, tu {¿Por qué me cuentas esto?} other {¿Por qué me cuenta esto?}}',
  'dialogue.cole_sol.tanaka_motive':
    '{register, select, tu {Llámalo cortesía profesional. Pagaste tu deuda. Eso merece cierta… consideración. Además, si su proyecto sale bien, hay dinero que ganar. Yo siempre tengo un interés.} other {Llámelo cortesía profesional. Pagó su deuda. Eso merece cierta… consideración. Además, si su proyecto sale bien, hay dinero que ganar. Yo siempre tengo un interés.}}',
  'dialogue.cole_sol.tanaka_motive.ofCourse': 'Cómo no. Gracias por el dato.',
  'dialogue.cole_sol.future_business':
    '{register, select, tu {Tal vez. Has demostrado que cumples. Eso tiene valor en mi oficio. Cuando surjan oportunidades, sabré dónde encontrarte.} other {Tal vez. Ha demostrado que cumple. Eso tiene valor en mi oficio. Cuando surjan oportunidades, sabré dónde {captainForm, select, masculine {encontrarlo} feminine {encontrarla} other {encontrarle}}.}}',
  'dialogue.cole_sol.future_business.keepInMind': 'Lo tendré en cuenta.',
  'dialogue.cole_sol.future_business.ratherNot': 'Preferiría que no.',
  'dialogue.cole_sol.region_talk':
    'La Esfera de Sol. Abarrotada, regulada y muy bien financiada. Los grandes laboratorios de aquí producen medicamentos a cajas, así que se venden baratos. El grano es otra cosa: a cada boca del núcleo tiene que alimentarla alguien de fuera, y los mercados hambrientos pagan. Vale la pena anotarlo. Yo lo anoté.',
  'dialogue.okonkwo_ross154.greeting.friendly':
    '{register, select, tu {¡{captainNamed, select, yes {{captainName}, {captainForm, select, masculine {mi querido amigo} feminine {mi querida amiga} other {alma querida}}} other {{captainForm, select, masculine {Mi querido amigo} feminine {Mi querida amiga} other {Alma querida}}}}! Tu presencia trae luz a esta estación. ¿En qué puedo servirte hoy? ¿Estás bien de cuerpo y espíritu?} other {¡{captainNamed, select, yes {{captainName}, {captainForm, select, masculine {mi querido amigo} feminine {mi querida amiga} other {alma querida}}} other {{captainForm, select, masculine {Mi querido amigo} feminine {Mi querida amiga} other {Alma querida}}}}! Su presencia trae luz a esta estación. ¿En qué puedo servirle hoy? ¿Está bien de cuerpo y espíritu?}}',
  'dialogue.okonkwo_ross154.greeting.warm':
    '{register, select, tu {Qué alegría que hayas vuelto, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Me reconforta el corazón verte a salvo. El vacío entre las estrellas puede ser solitario; aquí siempre tendrás las puertas abiertas.} other {Qué alegría que haya vuelto, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Me reconforta el corazón {captainForm, select, masculine {verlo} feminine {verla} other {verle}} a salvo. El vacío entre las estrellas puede ser solitario; aquí siempre tendrá las puertas abiertas.}}',
  'dialogue.okonkwo_ross154.greeting.neutral':
    '{register, select, tu {La paz sea contigo, {captainForm, select, masculine {viajero} feminine {viajera} other {alma viajera}}. Se te nota el cansancio del viaje. Por favor, descansa un momento. ¿En qué puedo ayudarte?} other {La paz sea con usted, {captainForm, select, masculine {viajero} feminine {viajera} other {alma viajera}}. Se le nota el cansancio del viaje. Por favor, descanse un momento. ¿En qué puedo ayudarle?}}',
  'dialogue.okonkwo_ross154.greeting.cold':
    '{register, select, tu {Hasta las almas perdidas tienen su sitio en este lugar. Sean cuales sean las cargas que llevas, siempre hay esperanza de redención.} other {Hasta las almas perdidas tienen su sitio en este lugar. Sean cuales sean las cargas que lleva, siempre hay esperanza de redención.}}',
  'dialogue.okonkwo_ross154.greeting.hostile':
    '{register, select, tu {Veo dolor en tus ojos, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Este es un lugar de curación. Sea cual sea la oscuridad que te sigue, aquí no puede entrar.} other {Veo dolor en sus ojos, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Este es un lugar de curación. Sea cual sea la oscuridad que {captainForm, select, masculine {lo} feminine {la} other {le}} sigue, aquí no puede entrar.}}',
  'dialogue.okonkwo_ross154.greeting.askFaith':
    '{captainRegister, select, tu {Háblame de tu fe.} other {Hábleme de su fe.}}',
  'dialogue.okonkwo_ross154.greeting.askHelp': 'Me vendría bien algo de ayuda.',
  'dialogue.okonkwo_ross154.greeting.leave': 'Solo estoy de paso. Gracias.',
  'dialogue.okonkwo_ross154.faith_talk':
    '{register, select, tu {La fe es como la navegación, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Cuando te pierdes en la oscuridad entre las estrellas, necesitas algo que te guíe a casa. Para unos, son los instrumentos y los mapas. Para otros, la luz interior. Ambos pueden llevarte a buen puerto.} other {La fe es como la navegación, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Cuando se pierde en la oscuridad entre las estrellas, necesita algo que {captainForm, select, masculine {lo} feminine {la} other {le}} guíe a casa. Para unos, son los instrumentos y los mapas. Para otros, la luz interior. Ambos pueden {captainForm, select, masculine {llevarlo} feminine {llevarla} other {llevarle}} a buen puerto.}}',
  'dialogue.okonkwo_ross154.faith_talk.beautiful':
    'Es una forma hermosa de decirlo.',
  'dialogue.okonkwo_ross154.faith_talk.instruments':
    'Yo prefiero confiar en los instrumentos.',
  'dialogue.okonkwo_ross154.faith_talk.think': 'Pensaré en ello.',
  'dialogue.okonkwo_ross154.agree':
    '{register, select, tu {Hay sabiduría en ti, {captainForm, select, masculine {amigo mío} feminine {amiga mía} other {alma querida}}. El universo es inmenso y está lleno de maravillas. Hallemos sentido en la danza de los planetas o en la bondad de un extraño, lo que importa es que lo hallemos. Vínculo. Propósito. Amor.} other {Hay sabiduría en usted, {captainForm, select, masculine {amigo mío} feminine {amiga mía} other {alma querida}}. El universo es inmenso y está lleno de maravillas. Hallemos sentido en la danza de los planetas o en la bondad de un extraño, lo que importa es que lo hallemos. Vínculo. Propósito. Amor.}}',
  'dialogue.okonkwo_ross154.agree.thanks': 'Gracias por esa perspectiva.',
  'dialogue.okonkwo_ross154.agree.gift':
    '{captainRegister, select, tu {Tienes un don para las palabras, padre.} other {Tiene un don para las palabras, padre.}}',
  'dialogue.okonkwo_ross154.skeptical':
    '{register, select, tu {Y en eso también hay sabiduría, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Los buenos instrumentos salvan vidas. Pero ni la mejor computadora de navegación puede decirte por qué importa el viaje. Eso debe descubrirlo cada alma por sí misma.} other {Y en eso también hay sabiduría, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Los buenos instrumentos salvan vidas. Pero ni la mejor computadora de navegación puede decirle por qué importa el viaje. Eso debe descubrirlo cada alma por sí misma.}}',
  'dialogue.okonkwo_ross154.skeptical.maybeRight':
    '{captainRegister, select, tu {Quizá tengas razón en eso.} other {Quizá tenga razón en eso.}}',
  'dialogue.okonkwo_ross154.skeptical.ownWay':
    'Supongo que cada quien encuentra su camino.',
  'dialogue.okonkwo_ross154.help':
    '{register, select, tu {Por supuesto, {captainForm, select, masculine {hijo mío} feminine {hija mía} other {alma querida}}. Esta estación sirve a todos los que cruzan el vacío. Suministros médicos, consejo espiritual, un puerto seguro en la tormenta. ¿Qué te pesa en el corazón?} other {Por supuesto, {captainForm, select, masculine {hijo mío} feminine {hija mía} other {alma querida}}. Esta estación sirve a todos los que cruzan el vacío. Suministros médicos, consejo espiritual, un puerto seguro en la tormenta. ¿Qué le pesa en el corazón?}}',
  'dialogue.okonkwo_ross154.help.whatHelp':
    '{captainRegister, select, tu {¿Qué clase de ayuda ofreces?} other {¿Qué clase de ayuda ofrece?}}',
  'dialogue.okonkwo_ross154.help.knowing':
    '{captainRegister, select, tu {Ya ayuda saber que estás aquí.} other {Ya ayuda saber que está aquí.}}',
  'dialogue.okonkwo_ross154.help_details':
    '{register, select, tu {Cuidados para el cuerpo, guía para el espíritu y, a veces, solo un oído atento. El vacío entre las estrellas es frío, pero la bondad humana puede dar calor hasta al viaje más oscuro. Nunca tienes que afrontar tus penas en soledad.} other {Cuidados para el cuerpo, guía para el espíritu y, a veces, solo un oído atento. El vacío entre las estrellas es frío, pero la bondad humana puede dar calor hasta al viaje más oscuro. Nunca tiene que afrontar sus penas en soledad.}}',
  'dialogue.okonkwo_ross154.help_details.meansMore':
    '{captainRegister, select, tu {Eso significa más de lo que imaginas.} other {Eso significa más de lo que imagina.}}',
  'dialogue.okonkwo_ross154.help_details.remember':
    'Gracias, padre. Lo recordaré.',
  'dialogue.okonkwo_ross154.region_talk':
    'El Cúmulo de Centauri es tierra de granjas, {captainForm, select, masculine {hijo} feminine {hija} other {criatura}}. Su gente siembra y cosecha bajo luz prestada, y la cosecha es generosa, así que al grano se le quita un poco del precio. Pero los campos no dan circuitos, así que a la electrónica se le añade un poco. A cada lugar se le concede una bendición y se le pide que se arregle sin otra.',
  'dialogue.vasquez_epsilon.greeting.family':
    '¡Pero si es alguien de la familia! Ven, siéntate conmigo{captainNamed, select, yes {, {captainName}} other {}}. Justo pensaba en los viejos tiempos, cuando los comerciantes nos cuidábamos unos a otros. ¿Qué tal te trata tu nave?',
  'dialogue.vasquez_epsilon.greeting.trusted':
    '{captainNamed, select, yes {{captainForm, select, masculine {¡{captainName}, mi buen amigo!} feminine {¡{captainName}, mi buena amiga!} other {¡{captainName}! ¡Una cara amiga y de confianza!}}} other {{captainForm, select, masculine {¡Mi buen amigo!} feminine {¡Mi buena amiga!} other {¡Una cara amiga y de confianza!}}}} Qué bueno verte otra vez. Llevo décadas en estas rutas y sé reconocer a la buena gente cuando la veo. ¿Qué te trae por aquí?',
  'dialogue.vasquez_epsilon.greeting.friendly':
    '¡Hola, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {amigo} feminine {amiga} other {colega}}}}! Siempre es un placer ver a alguien del oficio. Cada vez que te veo se te nota más confianza. ¿La nave va bien?',
  'dialogue.vasquez_epsilon.greeting.warm':
    '¡Ah, tú otra vez! Me alegra ver que sigues ahí fuera haciendo viajes. ¿Qué tal te trata la vida del comercio?',
  'dialogue.vasquez_epsilon.greeting.letterDelivered':
    'Qué bueno verte de vuelta, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. La carta de Yuki está a salvo conmigo. ¿Qué puedo hacer por ti?',
  'dialogue.vasquez_epsilon.greeting.metBefore':
    'Qué bueno verte de vuelta, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. ¿Qué puedo hacer por ti?',
  'dialogue.vasquez_epsilon.greeting.firstMeeting':
    '{captainForm, select, masculine {Bienvenido, capitán} feminine {Bienvenida, capitana} other {Saludos, comandante}}. Soy Vasquez; yo también movía carga por estos sistemas. ¿Qué puedo hacer por ti?',
  'dialogue.vasquez_epsilon.greeting.goodKarma':
    'Veo que eres buena gente. El sector necesita más comerciantes como tú.',
  'dialogue.vasquez_epsilon.greeting.badKarma':
    'Se te ha endurecido la mirada. El sector puede hacerle eso a la gente.',
  'dialogue.vasquez_epsilon.greeting.civilianFriend':
    'Dicen que has estado ayudando a la gente ahí fuera. Ese es el espíritu del oficio que yo recuerdo.',
  'dialogue.vasquez_epsilon.greeting.loanDueToday':
    '*{captainForm, select, masculine {Capitán} feminine {Capitana} other {Comandante}}, tu préstamo de {amount} vence hoy. Confío en que no se te haya olvidado.*',
  'dialogue.vasquez_epsilon.greeting.loanDueSoon':
    '*Solo un recordatorio amistoso: tu préstamo de {amount} vence en {days}.*',
  'dialogue.vasquez_epsilon.greeting.loanOwed':
    '*Por cierto, aún me debes {amount}. Plazo para devolverlo: {days}.*',
  'dialogue.vasquez_epsilon.greeting.tradingTalk':
    '{captainRegister, select, tu {Háblame del comercio en este sector.} other {Hábleme del comercio en este sector.}}',
  'dialogue.vasquez_epsilon.greeting.askTip':
    '¿Algún consejo comercial para mí?',
  'dialogue.vasquez_epsilon.greeting.backstory':
    '{captainRegister, select, tu {Háblame de tus días en el comercio.} other {Hábleme de sus días en el comercio.}}',
  'dialogue.vasquez_epsilon.greeting.askLoan':
    'Necesito un préstamo de emergencia.',
  'dialogue.vasquez_epsilon.greeting.repayLoan': 'Quiero devolver mi préstamo.',
  'dialogue.vasquez_epsilon.greeting.yukiMessage':
    '“Traigo un mensaje de Yuki Tanaka”.',
  'dialogue.vasquez_epsilon.greeting.debtCleared':
    '“Saldé mi deuda. ¿Y ahora qué?”',
  'dialogue.vasquez_epsilon.greeting.stillGreen':
    '“Aún estoy bastante verde en esto”.',
  'dialogue.vasquez_epsilon.greeting.askBarnards':
    '{captainRegister, select, tu {“¿Conoces a alguien interesante en la Estrella de Barnard?”} other {“¿Conoce a alguien interesante en la Estrella de Barnard?”}}',
  'dialogue.vasquez_epsilon.greeting.metEngineer':
    '“Conocí a esa ingeniera de la Estrella de Barnard. Apenas me habló”.',
  'dialogue.vasquez_epsilon.greeting.tanakaTrust':
    '“¿Algún consejo para ganarme la confianza de Tanaka?”',
  'dialogue.vasquez_epsilon.greeting.tanakaReady':
    '“Tanaka dice que estará lista cuando yo lo esté”.',
  'dialogue.vasquez_epsilon.greeting.leave':
    '{captainRegister, select, tu {Solo pasaba a saludar. Cuídate, comandante.} other {Solo pasaba a saludar. Cuídese, comandante.}}',
  'dialogue.vasquez_epsilon.greeting.goodKarmaTalk':
    'Intento ayudar a la gente cuando puedo.',
  'dialogue.vasquez_epsilon.greeting.badKarmaTalk':
    'A veces hay que tomar decisiones difíciles ahí fuera.',
  'dialogue.vasquez_epsilon.request_storage':
    '¿Guardar carga? ¡Por supuesto! Tengo espacio seguro aquí en el nodo. Hasta {limit, number} unidades, sanas y salvas hasta que vuelvas. Tómalo como un favor entre comerciantes: en este negocio nos cuidamos unos a otros.',
  'dialogue.vasquez_epsilon.request_storage.confirm': 'Me ayudaría muchísimo.',
  'dialogue.vasquez_epsilon.request_storage.decline': 'Agradezco la oferta.',
  'dialogue.vasquez_epsilon.retrieve_cargo':
    '¿Recoger tu carga? ¡Por supuesto! *consulta los registros del depósito* Tus cosas están sanas y salvas. Deja que las transfiera a tu nave. Si se te llena la bodega, avísame y lo arreglamos.',
  'dialogue.vasquez_epsilon.retrieve_cargo.decline':
    'Primero tengo que hacer sitio.',
  'dialogue.vasquez_epsilon.trading_talk':
    '¡Ah, el comercio! Le dediqué treinta años antes de retirarme. Este sector tiene buena madera: rutas fiables, demanda constante. La clave es entender qué necesita cada sistema. Las estaciones mineras siempre quieren productos manufacturados; los sistemas centrales, tan poblados, pagan de más por el grano.',
  'dialogue.vasquez_epsilon.trading_talk.routes':
    '{captainRegister, select, tu {¿Qué rutas me recomiendas?} other {¿Qué rutas me recomienda?}}',
  'dialogue.vasquez_epsilon.trading_talk.fuel':
    'El combustible sale caro en las rutas largas.',
  'dialogue.vasquez_epsilon.trading_talk.thanks': 'Gracias por la explicación.',
  'dialogue.vasquez_epsilon.route_advice':
    '¡Buena pregunta! El triángulo Sol-Alfa Centauri-Ross 154 es sólido para empezar. Saltos cortos, buenos márgenes. Cuando tengas capital, llevar medicamentos de Sol a Alfa Centauri paga bien. Pero vigila el combustible: no hay nada peor que quedarse a la deriva entre sistemas.',
  'dialogue.vasquez_epsilon.route_advice.avoid':
    '¿Alguna ruta que deba evitar?',
  'dialogue.vasquez_epsilon.route_advice.thanks': 'Agradezco el consejo.',
  'dialogue.vasquez_epsilon.fuel_costs':
    '¡Dímelo a mí! El combustible es el enemigo eterno de quien comercia. En mis tiempos planeábamos las rutas como campañas militares: cada salto calculado, cada tonelada de carga justificada. Mejora el motor cuando puedas. La eficiencia se paga sola.',
  'dialogue.vasquez_epsilon.fuel_costs.profitable':
    '{captainRegister, select, tu {¿Cómo calculas qué rutas son rentables?} other {¿Cómo calcula qué rutas son rentables?}}',
  'dialogue.vasquez_epsilon.fuel_costs.thanks': 'Buen consejo. Gracias.',
  'dialogue.vasquez_epsilon.ask_tip':
    '¡Por supuesto! Siempre me alegra compartir lo que sé con alguien del oficio. Aquí va algo que puede ayudarte ahí fuera…',
  'dialogue.vasquez_epsilon.ask_tip.helpful': 'Esa información ayuda mucho.',
  'dialogue.vasquez_epsilon.ask_tip.thanks':
    'Gracias por el consejo, comandante.',
  'dialogue.vasquez_epsilon.backstory.trusted':
    'Treinta años moviendo carga por el espacio conocido. Empecé con un transporte destartalado y fui subiendo hasta tener un carguero como es debido. He visto sistemas florecer y apagarse, he visto cambiar las rutas comerciales. Pero ahí fuera aún queda espacio sin explorar… lugares como Pavonis, que llaman a las almas aventureras.',
  'dialogue.vasquez_epsilon.backstory.other':
    'Llevo comerciando en estas rutas desde antes de que existieran algunas de estas estaciones. Empecé con poco, trabajé duro, ahorré cada crédito. Me retiré con holgura, pero a veces extraño la libertad del vacío. La emoción de un buen viaje, ¿sabes?',
  'dialogue.vasquez_epsilon.backstory.pavonis':
    '{captainRegister, select, tu {Háblame de Pavonis.} other {Hábleme de Pavonis.}}',
  'dialogue.vasquez_epsilon.backstory.retire':
    '{captainRegister, select, tu {¿Por qué te retiraste?} other {¿Por qué se retiró?}}',
  'dialogue.vasquez_epsilon.backstory.career': 'Qué gran trayectoria.',
  'dialogue.vasquez_epsilon.pavonis_hints':
    'Pavonis… hacía años que no pronunciaba ese nombre. Está ahí fuera, más allá de las rutas conocidas. Dicen que es rico en minerales raros, pero el viaje… haría falta un extensor de alcance solo para intentarlo. La mayoría de los comerciantes cree que es un mito, pero yo he visto los mapas antiguos. Algún día, alguien con el equipo adecuado y suficiente valor hará ese viaje.',
  'dialogue.vasquez_epsilon.pavonis_hints.whereExtender':
    '¿Dónde podría encontrar un extensor de alcance?',
  'dialogue.vasquez_epsilon.pavonis_hints.dangerous':
    'Suena a un viaje peligroso.',
  'dialogue.vasquez_epsilon.range_extender_hint':
    'Esa es la pregunta del millón de créditos, ¿no? Los extensores de alcance son tecnología militar, muy restringida. Pero he oído rumores… ciertos contactos de los sistemas exteriores quizá conozcan a alguien que conoce a alguien. Labra tu reputación, haz las amistades adecuadas y quizá algún día encuentres lo que buscas.',
  'dialogue.vasquez_epsilon.range_extender_hint.appreciate':
    'Agradezco la confianza.',
  'dialogue.vasquez_epsilon.range_extender_hint.keepInMind':
    'Lo tendré en cuenta.',
  'dialogue.vasquez_epsilon.retirement_story':
    'La edad, sobre todo. Los reflejos se vuelven lentos y el espacio no perdona los errores. Además, había ahorrado bastante para vivir bien. Pero ¿la verdadera razón? Quería ayudar a la próxima generación de comerciantes. Compartir lo que aprendí y quizá librar a alguien de los errores que yo cometí.',
  'dialogue.vasquez_epsilon.retirement_story.mistakes':
    '¿Qué errores debería evitar?',
  'dialogue.vasquez_epsilon.retirement_story.generous':
    '{captainRegister, select, tu {Es muy generoso de tu parte.} other {Es muy generoso de su parte.}}',
  'dialogue.vasquez_epsilon.routes_to_avoid':
    '¿Evitar? ¡Depende de cuánto valor tengas hoy! Lo más seguro que hay es esto: {safeSystems}. Los piratas rara vez se acercan. Todo lo demás a menos de {distance, number} años luz de Sol está en disputa, y allí hay piratas suficientes como para contar con ellos. Más allá de {distance, number} años luz, es tierra de piratas. Hay buen dinero, pero ve con el tanque lleno y una bodega que puedas permitirte perder.',
  'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome':
    'De momento no me alejaré mucho de casa.',
  'dialogue.vasquez_epsilon.profitable_routes':
    'Son cuentas sencillas, en realidad. Toma lo que vas a ganar con la carga y réstale lo que te cuestan los saltos en combustible. Los viajes largos parecen jugosos hasta que pones precio al combustible. Y no lleves la misma carga al mismo mercado una y otra vez: con cada venta el precio baja, y tarda en recuperarse. Reparte tu comercio.',
  'dialogue.vasquez_epsilon.profitable_routes.runNumbers':
    'Haré cuentas antes de saltar.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid':
    'Tres, sobre todo. Dejar que se vacíen los tanques: he visto a grandes comandantes a la deriva con la bodega llena y sin forma de volver. Aplazar las reparaciones por ahorrar unos créditos: una nave cansada se avería en el peor momento. Y llevar una fortuna a más de {distance, number} años luz de Sol. Los piratas huelen una bodega rica. Aprende de mis cicatrices, no de las tuyas.',
  'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt':
    'Combustible, reparaciones y no presumir. Entendido.',
  'dialogue.vasquez_epsilon.request_loan':
    '¿Un préstamo de emergencia? Bueno, yo he estado en tu lugar: a veces el vacío te la juega y necesitas ayuda. {amount, number} créditos, a devolver en {days, number} días. Confío en que cumplirás; si no, no estaríamos hablando.',
  'dialogue.vasquez_epsilon.request_loan.accept':
    'Acepto esas condiciones. Gracias.',
  'dialogue.vasquez_epsilon.request_loan.think':
    '{captainRegister, select, tu {Déjame pensarlo primero.} other {Déjeme pensarlo primero.}}',
  'dialogue.vasquez_epsilon.repay_loan':
    '¿Vienes a pagar el préstamo? ¡Por supuesto! *consulta los registros* {amount, number} créditos, justo a tiempo. Aprecio a los comerciantes que cumplen sus compromisos: es lo que hace que este negocio funcione con confianza.',
  'dialogue.vasquez_epsilon.repay_loan.pay':
    '{captainRegister, select, tu {Aquí tienes los créditos. Gracias por la ayuda.} other {Aquí tiene los créditos. Gracias por la ayuda.}}',
  'dialogue.vasquez_epsilon.repay_loan.moreTime':
    'Necesito un poco más de tiempo para reunir los créditos.',
  'dialogue.vasquez_epsilon.good_karma_discussion':
    '¡Ese es el espíritu que me gusta! En mis tiempos, los comerciantes nos cuidábamos unos a otros. Entendíamos que ayudar a los demás no solo era buen negocio: era lo correcto. El sector es un lugar mejor cuando hay gente como tú ahí fuera.',
  'dialogue.vasquez_epsilon.good_karma_discussion.together':
    'Tenemos que apoyarnos entre todos.',
  'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight':
    'Siento que está bien ayudar cuando puedo.',
  'dialogue.vasquez_epsilon.bad_karma_discussion':
    'Veo el peso en tus ojos, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. El sector puede ser cruel, y a veces nos arrincona donde nunca quisimos estar. He visto a buenos comerciantes tomar malas decisiones solo para sobrevivir. Lo importante es recordar quién quieres ser.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.survive':
    'Hago lo que tengo que hacer para sobrevivir.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter':
    'Quiero hacerlo mejor, pero no siempre es fácil.',
  'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices':
    'A veces no hay buenas opciones.',
  'dialogue.vasquez_epsilon.tanaka_message':
    'Vasquez lee el mensaje despacio. Le cambia la expresión: algo entre la tristeza y la comprensión. “Conocí a Tanaka en aquella época. Antes de que su hermana se fuera. Dile… dile que me alegro de que nunca se rindiera”.',
  'dialogue.vasquez_epsilon.tanaka_message.nod': 'Asentir y despedirse.',
  'dialogue.vasquez_epsilon.tanaka_message.delivered': 'Mensaje entregado.',
  'dialogue.vasquez_epsilon.explore_more':
    '“Aún estás verde. Visita unos cuantos sistemas más y mira cómo se mueve la red. Hay gente interesante ahí fuera, pero primero quiere ver que te has ganado los galones”.',
  'dialogue.vasquez_epsilon.explore_more.recommend':
    '“¿Algún sistema que valga la pena?”',
  'dialogue.vasquez_epsilon.explore_more.getOut': '“Iré a ver mundo”.',
  'dialogue.vasquez_epsilon.barnards_engineer':
    '“Tu nave lleva un propulsor Tanaka Mark III, ¿no? Dicen que la hija de quien lo diseñó trabaja en la Estrella de Barnard. Una ingeniera, Tanaka. Hace algo con modificaciones de propulsores”. Vasquez se inclina hacia ti. “Ingenieras así no se encuentran todos los días. Vale la pena que te presentes”.',
  'dialogue.vasquez_epsilon.barnards_engineer.lookUp':
    '“La buscaré la próxima vez que pase por la Estrella de Barnard”.',
  'dialogue.vasquez_epsilon.barnards_engineer.thanks':
    '“Gracias por el dato, comandante”.',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint':
    '¿Saldaste tu deuda? Eso no es poca cosa por aquí. Escucha, hay alguien a quien deberías conocer. Una ingeniera, Tanaka, en la Estrella de Barnard. Trabaja en un propulsor de salto experimental y necesita a alguien de confianza al mando. Sin deudas, eres justo la clase de persona que busca.',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut':
    '“Suena interesante. Iré a ver”.',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why':
    '{captainRegister, select, tu {“¿Por qué crees que querría mi ayuda?”} other {“¿Por qué cree que querría mi ayuda?”}}',
  'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think':
    '“Gracias, comandante. Lo pensaré”.',
  'dialogue.vasquez_epsilon.tanaka_recommendation':
    'Porque te he visto volar. Te presentas, cumples, tratas bien a la gente. Eso importa más que los títulos por aquí. Tanaka no confía con facilidad, pero si le llevas lo que necesita, electrónica y medicamentos, se irá abriendo. Solo ten paciencia.',
  'dialogue.vasquez_epsilon.tanaka_recommendation.confidence':
    '“Agradezco el voto de confianza”.',
  'dialogue.vasquez_epsilon.tanaka_recommendation.headThere':
    '“Iré a la Estrella de Barnard en cuanto pueda”.',
  'dialogue.vasquez_epsilon.tanaka_advice':
    '“¿Tanaka? Sí, no regala su confianza. Llévale suministros para su investigación: electrónica o medicamentos. {quantity, number} unidades cada vez”. Vasquez da unos golpecitos en la barra. “Preséntate con constancia. Cederá cuando vea que vas en serio”.',
  'dialogue.vasquez_epsilon.tanaka_advice.helpful':
    '“Eso ayuda. Gracias, comandante”.',
  'dialogue.vasquez_epsilon.tanaka_advice.keepBringing':
    '“Seguiré llevándole suministros”.',
  'dialogue.vasquez_epsilon.tanaka_patience':
    '“Ganarse la confianza de alguien como Tanaka lleva tiempo. Sigue yendo, sigue ayudándola con su investigación. Llévale suministros cuando puedas: electrónica, medicamentos. Así funciona con la gente testaruda”.',
  'dialogue.vasquez_epsilon.tanaka_patience.hearYou':
    '{captainRegister, select, tu {“La paciencia no es mi fuerte, pero te entiendo”.} other {“La paciencia no es mi fuerte, pero le entiendo”.}}',
  'dialogue.vasquez_epsilon.tanaka_patience.keepAt': '“Seguiré en ello”.',
  'dialogue.vasquez_epsilon.pavonis_prep':
    '“Ella estará lista cuando tú lo estés. Pero un viaje así… necesitarás la nave en plena forma. El casco sólido, el motor casi perfecto, créditos suficientes para combustible y suministros, y ninguna deuda pendiente. Primero pon tu casa en orden”.',
  'dialogue.vasquez_epsilon.pavonis_prep.squaredAway':
    '“Me aseguraré de tenerlo todo en regla”.',
  'dialogue.vasquez_epsilon.pavonis_prep.howMany':
    '“¿De cuántos créditos hablamos?”',
  'dialogue.vasquez_epsilon.pavonis_prep_credits':
    '“{credits, number} créditos, por lo menos. Eso cubre combustible, suministros y margen para imprevistos. Además, no puedes tener deudas. Nadie que te haya prestado dinero va a dejar que te pierdas en el vacío sin pagarle”.',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading':
    '“Es mucho. Más vale que me ponga a comerciar”.',
  'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt':
    '“Entendido. Gracias, comandante”.',
  'dialogue.vasquez_epsilon.region_talk':
    'Estás en la Federación Eridani. Astilleros sindicados, trabajo honrado y una industria que quema combustible como si no hubiera mañana. El mineral es barato aquí: sacamos más del que podemos fundir. Lo que pagan es el tritio. Trae un cargamento y te irá bien.',
};
export default ES;
