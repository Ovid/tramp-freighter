/**
 * @fileoverview Spanish messages for Yuki and Yumi Tanaka, and the karma and
 * faction asides other NPCs add.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'dialogue.tanaka_barnards.greeting.readyPavonis':
    '“{captainForm, select, masculine {Estoy listo para el Salto a Pavonis} feminine {Estoy lista para el Salto a Pavonis} other {Es la hora del Salto a Pavonis}}”.',
  'dialogue.tanaka_barnards.greeting.finalPreparations':
    '{captainRegister, select, tu {“Háblame de los preparativos finales”.} other {“Hábleme de los preparativos finales”.}}',
  'dialogue.tanaka_barnards.greeting.vasquezUnderstood':
    '“Vasquez lo entendió. Se encargará de todo”.',
  'dialogue.tanaka_barnards.greeting.personalRequest':
    '“Sobre esa petición personal…”',
  'dialogue.tanaka_barnards.greeting.impressiveWork':
    '{captainRegister, select, tu {“Tu trabajo es impresionante, Tanaka. La nave se siente distinta”.} other {“Su trabajo es impresionante, Tanaka. La nave se siente distinta”.}}',
  'dialogue.tanaka_barnards.greeting.readyPrototype':
    '“{captainForm, select, masculine {Estoy listo para instalar el prototipo} feminine {Estoy lista para instalar el prototipo} other {Podemos instalar el prototipo cuando sea}}”.',
  'dialogue.tanaka_barnards.greeting.worthTheTrip':
    '“Hubo que buscar un poco, pero valió la pena el viaje”.',
  'dialogue.tanaka_barnards.greeting.whatDoYouNeed':
    '{captainRegister, select, tu {“¿Qué necesitas?”} other {“¿Qué necesita?”}}',
  'dialogue.tanaka_barnards.greeting.dataWorkedOut':
    '“Me alegra que los datos sirvieran. La nave respondió bien ahí fuera”.',
  'dialogue.tanaka_barnards.greeting.fieldTest':
    '{captainRegister, select, tu {“¿Mencionaste que necesitabas una prueba de campo?”} other {“¿Mencionó que necesitaba una prueba de campo?”}}',
  'dialogue.tanaka_barnards.greeting.bringSupplies':
    '{captainRegister, select, tu {“Traje suministros para tu investigación”.} other {“Traje suministros para su investigación”.}}',
  'dialogue.tanaka_barnards.greeting.askWork':
    '{captainRegister, select, tu {Háblame de tu trabajo.} other {Hábleme de su trabajo.}}',
  'dialogue.tanaka_barnards.greeting.askYourself':
    '{captainRegister, select, tu {Háblame de ti.} other {Hábleme de usted.}}',
  'dialogue.tanaka_barnards.greeting.goodbye':
    '{captainRegister, select, tu {Me alegra verte. Cuídate.} other {Me alegra verle. Cuídese.}}',
  'dialogue.tanaka_barnards.about_work':
    '{register, select, tu {“Diseño propulsores. Mi padre creó el propulsor Tanaka original, el que lleva tu nave. Yo he estado trabajando en mejoras. En concreto, en un extensor de alcance que podría llevar una nave más allá de la red de agujeros de gusano”. Hace una pausa. “Mucho más allá”.} other {“Diseño propulsores. Mi padre creó el propulsor Tanaka original, el que lleva su nave. Yo he estado trabajando en mejoras. En concreto, en un extensor de alcance que podría llevar una nave más allá de la red de agujeros de gusano”. Hace una pausa. “Mucho más allá”.}}',
  'dialogue.tanaka_barnards.about_work.howFar': '“¿Cuánto más allá?”',
  'dialogue.tanaka_barnards.about_work.ambitious': '“Suena ambicioso”.',
  'dialogue.tanaka_barnards.range_extender':
    '“Delta Pavonis. A diecinueve coma ochenta y nueve años luz de Sol. Sin conexión por agujero de gusano. Las naves coloniales tardaron años en arrastrarse hasta allí. Nadie ha hecho nunca el trayecto en un solo salto”. Se le iluminan los ojos: la única señal de emoción que le has visto. “El extensor de alcance lo hace posible. Un salto. Solo de ida”.',
  'dialogue.tanaka_barnards.range_extender.whyPavonis':
    '“¿Por qué Delta Pavonis?”',
  'dialogue.tanaka_barnards.range_extender.oneWay':
    '“¿Solo de ida? Es un compromiso muy grande”.',
  'dialogue.tanaka_barnards.range_extender.leave':
    '“Interesante. Debería irme ya”.',
  'dialogue.tanaka_barnards.why_pavonis':
    '“Los datos apuntan a condiciones habitables. Pero, más que eso… mi hermana se fue allí. En la nave colonial Meridian, hace diez años. Un viaje solo de ida”. Aparta la mirada. “Quiero encontrarla”.',
  'dialogue.tanaka_barnards.why_pavonis.hopeYouFind':
    '{captainRegister, select, tu {“Espero que la encuentres”.} other {“Espero que la encuentre”.}}',
  'dialogue.tanaka_barnards.why_pavonis.mightNot':
    '“Es mucho tiempo. Puede que ella no…”',
  'dialogue.tanaka_barnards.might_not':
    '{register, select, tu {“Conozco las probabilidades”. Su voz es hielo. “Las he calculado a fondo. No pretendas darme lecciones sobre lo que ya sé”.} other {“Conozco las probabilidades”. Su voz es hielo. “Las he calculado a fondo. No pretenda darme lecciones sobre lo que ya sé”.}}',
  'dialogue.tanaka_barnards.might_not.apologise': '“Lo siento. No quería…”',
  'dialogue.tanaka_barnards.might_not.fairEnough': '“Entendido”.',
  'dialogue.tanaka_barnards.one_way':
    '“Sí. El extensor de alcance es de un solo uso. La energía que exige un salto de 20 años luz es… considerable. No hay regreso, salvo que Delta Pavonis tenga infraestructura de agujeros de gusano”. Se encoge de hombros. “Probablemente no la tenga”.',
  'dialogue.tanaka_barnards.one_way.wouldYouJump':
    '{captainRegister, select, tu {“¿Y tú harías ese salto?”} other {“¿Y usted haría ese salto?”}}',
  'dialogue.tanaka_barnards.one_way.goodLuck': '“Buena suerte con eso”.',
  'dialogue.tanaka_barnards.backstory':
    '“Mi padre fue Kenji Tanaka. Inventó el propulsor que lleva nuestro nombre. Murió en un vuelo de prueba cuando yo tenía doce años”. Habla sin sentimentalismo. “Continué su trabajo. Mejoré la eficiencia un treinta y dos por ciento. Pero el extensor de alcance es diseño mío”.',
  'dialogue.tanaka_barnards.backstory.proud':
    '{captainRegister, select, tu {“Tu padre estaría orgulloso de ti”.} other {“Su padre estaría orgulloso de usted”.}}',
  'dialogue.tanaka_barnards.backstory.askSister':
    '{captainRegister, select, tu {“¿Qué le pasó a tu hermana?”} other {“¿Qué le pasó a su hermana?”}}',
  'dialogue.tanaka_barnards.backstory.thanks':
    '“Entiendo. Gracias por contármelo”.',
  'dialogue.tanaka_barnards.proud':
    'Guarda silencio un largo momento. “Quizá. Él valoraba los resultados por encima del sentimiento. Yo hago lo mismo”. Pero algo en su expresión sugiere lo contrario.',
  'dialogue.tanaka_barnards.proud.peopleMatter':
    '“Los resultados importan. Pero las personas también”.',
  'dialogue.tanaka_barnards.proud.understand': '“Entiendo”.',
  'dialogue.tanaka_barnards.sister':
    '“Yumi. Tres años mayor. Una bióloga brillante. Se apuntó a la misión colonial Meridian sin decírselo a nadie. Dejó una nota”. Tanaka aprieta la mandíbula. “No hablo con ella desde hace diez años. La Meridian no tiene enlace de comunicaciones con Sol”.',
  'dialogue.tanaka_barnards.sister.reachPavonis':
    '{captainRegister, select, tu {“Por eso quieres llegar a Delta Pavonis”.} other {“Por eso quiere llegar a Delta Pavonis”.}}',
  'dialogue.tanaka_barnards.sister.sympathy': '“Lo siento”.',
  'dialogue.tanaka_barnards.mission_1_offer':
    '{register, select, tu {“Necesito a alguien que pruebe en vuelo mi última calibración del propulsor. Tres saltos con el firmware modificado. Tu nave, tu ruta. Yo solo necesito los datos de telemetría”. Te muestra un chip de datos. “Compensación: diez mil créditos y una restauración completa del motor”.} other {“Necesito a alguien que pruebe en vuelo mi última calibración del propulsor. Tres saltos con el firmware modificado. Su nave, su ruta. Yo solo necesito los datos de telemetría”. Te muestra un chip de datos. “Compensación: diez mil créditos y una restauración completa del motor”.}}',
  'dialogue.tanaka_barnards.mission_1_offer.accept':
    '“Lo haré. Tres saltos, datos de telemetría”.',
  'dialogue.tanaka_barnards.mission_1_offer.later':
    '“Ahora no. Quizá más adelante”.',
  'dialogue.tanaka_barnards.mission_1_accepted':
    '{register, select, tu {“Bien. El firmware ya se está cargando. Vuela por tus rutas normales; el chip lo registrará todo automáticamente”. Vuelve a su estación de trabajo. “Tres saltos. Luego vuelve”.} other {“Bien. El firmware ya se está cargando. Vuele por sus rutas normales; el chip lo registrará todo automáticamente”. Vuelve a su estación de trabajo. “Tres saltos. Luego vuelva”.}}',
  'dialogue.tanaka_barnards.mission_1_accepted.done':
    '{captainRegister, select, tu {“Dalo por hecho”.} other {“Delo por hecho”.}}',
  'dialogue.tanaka_barnards.mission_1_complete':
    '{register, select, tu {“Datos excelentes. Las oscilaciones armónicas están a menos de un dos por ciento de los valores previstos”. Descarga la telemetría y te transfiere el pago. “Tu motor está completamente restaurado, como prometí”.} other {“Datos excelentes. Las oscilaciones armónicas están a menos de un dos por ciento de los valores previstos”. Descarga la telemetría y te transfiere el pago. “Su motor está completamente restaurado, como prometí”.}}',
  'dialogue.tanaka_barnards.mission_1_complete.whatsNext': '“¿Qué sigue?”',
  'dialogue.tanaka_barnards.mission_1_complete.pleasure':
    '{captainRegister, select, tu {“Un placer hacer negocios contigo”.} other {“Un placer hacer negocios con usted”.}}',
  'dialogue.tanaka_barnards.mission_2_offer':
    '{register, select, tu {“El extensor de alcance requiere materia exótica: isótopos concretos que solo se encuentran en estaciones a más de quince años luz de Sol. Necesito cinco muestras”. Te entrega un módulo de escáner. “No todas las estaciones lejanas las tienen. Este escáner te avisará cuando atraques”.} other {“El extensor de alcance requiere materia exótica: isótopos concretos que solo se encuentran en estaciones a más de quince años luz de Sol. Necesito cinco muestras”. Te entrega un módulo de escáner. “No todas las estaciones lejanas las tienen. Este escáner le avisará cuando atraque”.}}',
  'dialogue.tanaka_barnards.mission_2_offer.keepEyesOpen':
    '“Mantendré los ojos abiertos en mis viajes”.',
  'dialogue.tanaka_barnards.mission_2_offer.lotOfSearching':
    '“Suena a mucho buscar”.',
  'dialogue.tanaka_barnards.mission_2_accepted':
    '{register, select, tu {“El escáner se integra con los sensores de tu nave. Cuando atraques en estaciones lejanas, te avisará de cualquier muestra viable”. Hace una pausa. “Pago al completar: treinta mil créditos y una mejora de sensores avanzados”.} other {“El escáner se integra con los sensores de su nave. Cuando atraque en estaciones lejanas, le avisará de cualquier muestra viable”. Hace una pausa. “Pago al completar: treinta mil créditos y una mejora de sensores avanzados”.}}',
  'dialogue.tanaka_barnards.mission_2_accepted.findThem': '“Las encontraré”.',
  'dialogue.tanaka_barnards.mission_2_complete':
    '{register, select, tu {“Las cinco muestras. Las firmas isotópicas son…” Revisa cada una con cuidado. “Perfectas. Formarán el núcleo de la masa de reacción del extensor de alcance”. Instala la mejora de sensores en tu nave. “Te lo has ganado”.} other {“Las cinco muestras. Las firmas isotópicas son…” Revisa cada una con cuidado. “Perfectas. Formarán el núcleo de la masa de reacción del extensor de alcance”. Instala la mejora de sensores en tu nave. “Se lo ha ganado”.}}',
  'dialogue.tanaka_barnards.mission_2_complete.whatComesNext':
    '“¿Qué viene ahora?”',
  'dialogue.tanaka_barnards.mission_3_offer':
    '{register, select, tu {“El prototipo del extensor de alcance se puede instalar ya. Tu nave tiene que estar en buen estado: el casco al setenta por ciento como mínimo, el motor al ochenta”. Observa tu nave con ojo crítico. “Lo instalaré yo misma y luego haré los diagnósticos”.} other {“El prototipo del extensor de alcance se puede instalar ya. Su nave tiene que estar en buen estado: el casco al setenta por ciento como mínimo, el motor al ochenta”. Observa tu nave con ojo crítico. “Lo instalaré yo misma y luego haré los diagnósticos”.}}',
  'dialogue.tanaka_barnards.mission_3_offer.install':
    '{captainRegister, select, tu {“Instálalo. Veamos de qué es capaz este propulsor”.} other {“Instálelo. Veamos de qué es capaz este propulsor”.}}',
  'dialogue.tanaka_barnards.mission_3_offer.repairFirst':
    '“Primero tengo que poner mi nave en mejor estado”.',
  'dialogue.tanaka_barnards.mission_3_accepted':
    '{register, select, tu {“Instalación completada. El extensor de alcance permanece inactivo hasta su activación; no interferirá con el funcionamiento normal”. Se limpia las manos. “Dame un momento para hacer los diagnósticos y luego hablamos”.} other {“Instalación completada. El extensor de alcance permanece inactivo hasta su activación; no interferirá con el funcionamiento normal”. Se limpia las manos. “Deme un momento para hacer los diagnósticos y luego hablamos”.}}',
  'dialogue.tanaka_barnards.mission_3_accepted.thankYou': '“Gracias, Tanaka”.',
  'dialogue.tanaka_barnards.mission_3_complete':
    '“Todas las lecturas son nominales. El prototipo es estable”. Te transfiere el pago y ahora te mira de otra manera, con algo parecido a la confianza. “Necesito algo más. Algo personal”.',
  'dialogue.tanaka_barnards.mission_3_complete.nameIt':
    '{captainRegister, select, tu {“Dime qué”.} other {“Dígame qué”.}}',
  'dialogue.tanaka_barnards.mission_3_complete.hearYouOut':
    '{captainRegister, select, tu {“Te escucho”.} other {“Le escucho”.}}',
  'dialogue.tanaka_barnards.mission_4_offer':
    '{register, select, tu {“Vasquez, comandante en Épsilon Eridani, conoció a mi hermana. Sirvieron en la misma nave hace años”. Vacila: es la primera vez que la ves dudar. “Escribí un mensaje. Para Yumi. Por si… por si está allí cuando lleguemos. ¿Se lo llevarías a Vasquez? Sabrá qué hacer con él”.} other {“Vasquez, comandante en Épsilon Eridani, conoció a mi hermana. Sirvieron en la misma nave hace años”. Vacila: es la primera vez que la ves dudar. “Escribí un mensaje. Para Yumi. Por si… por si está allí cuando lleguemos. ¿Se lo llevaría a Vasquez? Sabrá qué hacer con él”.}}',
  'dialogue.tanaka_barnards.mission_4_offer.deliverPersonally':
    '“Por supuesto. Lo entregaré en persona”.',
  'dialogue.tanaka_barnards.mission_4_offer.takeCare': '“Yo me encargo”.',
  'dialogue.tanaka_barnards.mission_4_offer.moreYumi':
    '{captainRegister, select, tu {“Cuéntame antes más sobre Yumi”.} other {“Cuénteme antes más sobre Yumi”.}}',
  'dialogue.tanaka_barnards.mission_4_offer.notHeadingThere':
    '“Todavía no voy en esa dirección”.',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory':
    '“Yumi es… era… bióloga. Brillante. Se unió a la misión colonial Meridian hace diez años. Viaje solo de ida a Delta Pavonis”. Tanaka controla la voz con cuidado. “Se fue sin despedirse. Solo una nota”. Una pausa. “Este mensaje es todo lo que nunca le dije. Si Vasquez puede hacerlo llegar a la colonia de algún modo…” Deja la frase en el aire. “Me importa. Más que el propulsor. Más que todo esto”.',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.getItThere':
    '“Me aseguraré de que llegue”.',
  'dialogue.tanaka_barnards.mission_4_yumi_backstory.thinkAboutIt':
    '“Necesito un tiempo para pensarlo”.',
  'dialogue.tanaka_barnards.mission_4_accepted':
    'Te entrega un chip de datos sellado. Le tiembla un poco la mano. “Es… solo una carta. Diez años de cosas que debí haber dicho”. Se endereza. “Vasquez está en el Nodo Eridani. Épsilon Eridani”.',
  'dialogue.tanaka_barnards.mission_4_accepted.makeSure':
    '“Me aseguraré de que llegue”.',
  'dialogue.tanaka_barnards.mission_4_complete':
    '{register, select, tu {“Lo entregaste”. Su voz es queda. “Ese mensaje… lo es todo”. Recobra la compostura. “Cuando quieras empezar los preparativos finales, deberíamos hablar”.} other {“Lo entregó”. Su voz es queda. “Ese mensaje… lo es todo”. Recobra la compostura. “Cuando quiera empezar los preparativos finales, deberíamos hablar”.}}',
  'dialogue.tanaka_barnards.mission_4_complete.wantToHear':
    '{captainRegister, select, tu {“Ella querría saber de ti”.} other {“Ella querría saber de usted”.}}',
  'dialogue.tanaka_barnards.mission_4_complete.gladICouldHelp':
    '“Me alegra haber ayudado”.',
  'dialogue.tanaka_barnards.mission_5_offer.ready':
    '“{captainForm, select, masculine {Estoy listo} feminine {Estoy lista} other {Adelante}}. Hagámoslo”.',
  'dialogue.tanaka_barnards.mission_5_offer.moreTime':
    '“Necesito más tiempo para prepararme”.',
  'dialogue.tanaka_barnards.mission_5_accepted':
    '{register, select, tu {“El extensor de alcance está totalmente calibrado. He instalado los últimos componentes”. Da un paso atrás para admirar su trabajo. “Este es el legado de mi padre. Y el mío. Y ahora el tuyo”. Te entrega la llave de activación. “{captainForm, select, masculine {Cuando estés listo} feminine {Cuando estés lista} other {Cuando des la orden}}, volaremos a Delta Pavonis. {captainForm, select, masculine {Juntos} feminine {Juntas} other {Tú y yo}}”.} other {“El extensor de alcance está totalmente calibrado. He instalado los últimos componentes”. Da un paso atrás para admirar su trabajo. “Este es el legado de mi padre. Y el mío. Y ahora el suyo”. Te entrega la llave de activación. “{captainForm, select, masculine {Cuando esté listo} feminine {Cuando esté lista} other {Cuando dé la orden}}, volaremos a Delta Pavonis. {captainForm, select, masculine {Juntos} feminine {Juntas} other {Usted y yo}}”.}}',
  'dialogue.tanaka_barnards.mission_5_accepted.together':
    '{captainForm, select, masculine {“Juntos”} feminine {“Juntas”} other {{captainRegister, select, tu {“Tú y yo”} other {“Usted y yo”}}}}.',
  'dialogue.tanaka_barnards.research_supply.gladToHelp': '“Me alegra ayudar”.',
  'dialogue.tanaka_barnards.pavonis_ready':
    '“Las coordenadas están fijadas. Delta Pavonis. Diecinueve coma ochenta y nueve años luz”. Está de pie junto a la esclusa. “Una vez que activemos el extensor de alcance, no hay vuelta atrás. El salto es solo de ida”. Su voz es perfectamente firme. {register, select, tu {{captainForm, select, masculine {“¿Estás seguro?”} feminine {“¿Estás segura?”} other {“¿Es tu decisión final?”}}} other {{captainForm, select, masculine {“¿Está seguro?”} feminine {“¿Está segura?”} other {“¿Es su decisión final?”}}}}',
  'dialogue.tanaka_barnards.pavonis_ready.letsFly': '“A volar”.',
  'dialogue.tanaka_barnards.pavonis_ready.notYet':
    '“Aún no. Necesito más tiempo”.',
  'dialogue.tanaka_barnards.greeting.line.noContext':
    'Tanaka saluda con un gesto de la cabeza.',
  'dialogue.tanaka_barnards.greeting.line.ready':
    '{register, select, tu {“Todo está en su sitio. El extensor de alcance está calibrado. Tu nave está lista”. Te mira a los ojos. “¿Y tú?”} other {“Todo está en su sitio. El extensor de alcance está calibrado. Su nave está lista”. Te mira a los ojos. “¿Y usted?”}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Claimed':
    '{register, select, tu {“Vasquez tiene mi mensaje. Con eso basta”. Se vuelve hacia los esquemas del propulsor. “Cuando quieras empezar los preparativos finales, deberíamos hablar”.} other {“Vasquez tiene mi mensaje. Con eso basta”. Se vuelve hacia los esquemas del propulsor. “Cuando quiera empezar los preparativos finales, deberíamos hablar”.}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Delivered':
    '{register, select, tu {“Entregaste el mensaje. Gracias”. Su voz es firme, pero sus ojos dicen más. “Cuando quieras empezar los preparativos finales, deberíamos hablar”.} other {“Entregó el mensaje. Gracias”. Su voz es firme, pero sus ojos dicen más. “Cuando quiera empezar los preparativos finales, deberíamos hablar”.}}',
  'dialogue.tanaka_barnards.greeting.line.stage4Pending':
    '{register, select, tu {“Mi mensaje para Vasquez… ¿ya lo entregaste?” Te mira un instante a los ojos. “Está en el Nodo Eridani. Épsilon Eridani”.} other {“Mi mensaje para Vasquez… ¿ya lo entregó?” Te mira un instante a los ojos. “Está en el Nodo Eridani. Épsilon Eridani”.}}',
  'dialogue.tanaka_barnards.greeting.line.stage3Claimed':
    '“El prototipo se mantiene estable”. Deja las herramientas. “Sobre esa petición personal, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}…”',
  'dialogue.tanaka_barnards.greeting.line.stage3Done':
    '“La integración del prototipo está completa. Los diagnósticos salieron limpios”. Hace una pausa. “Tengo una petición más. Una petición personal”.',
  'dialogue.tanaka_barnards.greeting.line.stage2Claimed':
    '“Las muestras se mantienen estables. La masa de reacción está preparada”. Mira de reojo tu nave. “Lo siguiente es el prototipo”.',
  'dialogue.tanaka_barnards.greeting.line.stage2Done':
    '{register, select, tu {“Encontraste las {needed, number} muestras. Excelente trabajo”. Las examina con cuidado. “Las proporciones de isótopos son perfectas. Podemos continuar”.} other {“Encontró las {needed, number} muestras. Excelente trabajo”. Las examina con cuidado. “Las proporciones de isótopos son perfectas. Podemos continuar”.}}',
  'dialogue.tanaka_barnards.greeting.line.stage2Progress':
    '{register, select, tu {“La búsqueda de materia exótica continúa. Llevas {found, number} de {needed, number} muestras”. Consulta sus instrumentos. “Sigue buscando en estaciones a más de {distance, number} años luz de Sol”.} other {“La búsqueda de materia exótica continúa. Lleva {found, number} de {needed, number} muestras”. Consulta sus instrumentos. “Siga buscando en estaciones a más de {distance, number} años luz de Sol”.}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Claimed':
    '{register, select, tu {“Las modificaciones del propulsor aguantan bien”. Da unos golpecitos en sus lecturas. “Tengo otra tarea para ti”.} other {“Las modificaciones del propulsor aguantan bien”. Da unos golpecitos en sus lecturas. “Tengo otra tarea para usted”.}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Done':
    '{register, select, tu {“Los datos de la prueba de campo son excelentes. Las modificaciones del propulsor rinden dentro de los parámetros previstos”. Hasta sonríe. “Tengo otra tarea para ti”.} other {“Los datos de la prueba de campo son excelentes. Las modificaciones del propulsor rinden dentro de los parámetros previstos”. Hasta sonríe. “Tengo otra tarea para usted”.}}',
  'dialogue.tanaka_barnards.greeting.line.stage1Progress':
    '“La prueba de campo está en curso. {remaining, plural, one {Falta # salto} other {Faltan # saltos}} para calibrar los armónicos del propulsor”. Estudia sus lecturas con atención.',
  'dialogue.tanaka_barnards.greeting.line.friendly':
    '{register, select, tu {“{captainForm, select, masculine {Capitán} feminine {Capitana} other {Comandante}}”. Un breve gesto de la cabeza. “Agradezco que sigas viniendo. Hay mucho trabajo por hacer”.} other {“{captainForm, select, masculine {Capitán} feminine {Capitana} other {Comandante}}”. Un breve gesto de la cabeza. “Agradezco que siga viniendo. Hay mucho trabajo por hacer”.}}',
  'dialogue.tanaka_barnards.greeting.line.warm':
    '{register, select, tu {“Tu nave me interesa. El propulsor Tanaka Mark III es uno de mis mejores diseños”. Te estudia. “Quizá podamos ayudarnos”.} other {“Su nave me interesa. El propulsor Tanaka Mark III es uno de mis mejores diseños”. Te estudia. “Quizá podamos ayudarnos”.}}',
  'dialogue.tanaka_barnards.greeting.line.neutralHigh':
    '{register, select, tu {“{captainForm, select, masculine {Capitán} feminine {Capitana} other {Comandante}}”. Levanta la vista del trabajo. “Sigues trayendo suministros. No pides nada a cambio”. Una pausa. “Puede que esa constancia me sea útil”.} other {“{captainForm, select, masculine {Capitán} feminine {Capitana} other {Comandante}}”. Levanta la vista del trabajo. “Sigue trayendo suministros. No pide nada a cambio”. Una pausa. “Puede que esa constancia me sea útil”.}}',
  'dialogue.tanaka_barnards.greeting.line.neutralMid':
    '{register, select, tu {“Tú otra vez”. No levanta la vista, pero tampoco te da la espalda. “Tus entregas han sido… adecuadas”.} other {“Usted otra vez”. No levanta la vista, pero tampoco te da la espalda. “Sus entregas han sido… adecuadas”.}}',
  'dialogue.tanaka_barnards.greeting.line.stranger':
    '{register, select, tu {“Tanaka. Ingeniera”. Extiende una mano y luego la retira. “Tengo trabajo. ¿O vienes por algún asunto?”} other {“Tanaka. Ingeniera”. Extiende una mano y luego la retira. “Tengo trabajo. ¿O viene por algún asunto{captainForm, select, masculine {, señor} feminine {, señora} other {}}?”}}',
  'dialogue.tanaka_barnards.hint.engine':
    '{register, select, tu {“Tu propulsor suena mal. Yo no confiaría mi firmware a un motor en ese estado”. Mira de reojo tu nave. “Ponlo a punto y hablamos”.} other {“Su propulsor suena mal. Yo no confiaría mi firmware a un motor en ese estado”. Mira de reojo tu nave. “Póngalo a punto y hablamos”.}}',
  'dialogue.tanaka_barnards.hint.hull':
    '{register, select, tu {“Tu casco ha recibido una paliza. Arréglalo antes de que hablemos de los próximos pasos”. Pasa una mano por una abolladura en las placas de tu nave.} other {“Su casco ha recibido una paliza. Arréglelo antes de que hablemos de los próximos pasos”. Pasa una mano por una abolladura en las placas de tu nave.}}',
  'dialogue.tanaka_barnards.hint.debt':
    '{register, select, tu {“Cole aún te tiene en el bolsillo. Resuelve eso primero”. Se cruza de brazos. “No trabajo con gente que tiene ataduras”.} other {“Cole aún {captainForm, select, masculine {lo} feminine {la} other {le}} tiene en el bolsillo. Resuelva eso primero”. Se cruza de brazos. “No trabajo con gente que tiene ataduras”.}}',
  'dialogue.tanaka_barnards.hint.credits':
    '{register, select, tu {“Lo que tengo en mente no es barato. Necesitarás al menos {credits, number} créditos antes de que sigamos”. Mira de reojo tu nave. “Sigue comerciando”.} other {“Lo que tengo en mente no es barato. Necesitará al menos {credits, number} créditos antes de que sigamos”. Mira de reojo tu nave. “Siga comerciando”.}}',
  'dialogue.tanaka_barnards.hint.rep':
    '{register, select, tu {“Me caes bien, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}. Pero aún no te conozco lo suficiente para lo que viene”. Vuelve a su trabajo. “Sigue viniendo. Ya llegaremos”. Mira un estante medio vacío. “Gasto la electrónica más rápido de lo que puedo solicitarla. Los medicamentos también. {quantity, number} unidades de lo uno o de lo otro me duran {days, number} días”.} other {“Me cae bien, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}. Pero aún no {captainForm, select, masculine {lo} feminine {la} other {le}} conozco lo suficiente para lo que viene”. Vuelve a su trabajo. “Siga viniendo. Ya llegaremos”. Mira un estante medio vacío. “Gasto la electrónica más rápido de lo que puedo solicitarla. Los medicamentos también. {quantity, number} unidades de lo uno o de lo otro me duran {days, number} días”.}}',
  'dialogue.tanaka_barnards.research_supply.line.high1':
    '“Cada entrega me acerca más. No lo olvidaré”.',
  'dialogue.tanaka_barnards.research_supply.line.high2':
    '“Justo la calidad que necesitaba. Servirá para la carcasa de contención. Gracias”.',
  'dialogue.tanaka_barnards.research_supply.line.mid1':
    '{register, select, tu {“No tenías por qué hacerlo. Pero no voy a fingir que no ayuda”.} other {“No tenía por qué hacerlo. Pero no voy a fingir que no ayuda”.}}',
  'dialogue.tanaka_barnards.research_supply.line.mid2':
    '“Esto me ahorra semanas de papeleo. Se agradece”.',
  'dialogue.tanaka_barnards.research_supply.line.low1':
    '“Buena calidad. Servirán para la matriz de acoplamiento”.',
  'dialogue.tanaka_barnards.research_supply.line.low2':
    '“Me sirven. El prototipo consume componentes más rápido de lo que había previsto”.',
  'dialogue.tanaka_barnards.mission_5_offer':
    '{register, select, tu {“Llegó el momento. La etapa final”. Está de pie ante tu nave, herramientas en mano. “Para dar el salto a Pavonis necesitas: cero deudas, {credits, number} créditos para combustible y suministros, el casco al ochenta por ciento, el motor al noventa”. Te mira a los ojos. “Y mi confianza. Por completo”.} other {“Llegó el momento. La etapa final”. Está de pie ante tu nave, herramientas en mano. “Para dar el salto a Pavonis necesita: cero deudas, {credits, number} créditos para combustible y suministros, el casco al ochenta por ciento, el motor al noventa”. Te mira a los ojos. “Y mi confianza. Por completo”.}}',
  'dialogue.tanaka_barnards.region_talk':
    '“Esto es la Esfera de Sol. Demasiada gente, demasiadas normas y los mejores laboratorios del sector; por eso estoy aquí. Los medicamentos son baratos: los laboratorios producen más de lo que el núcleo puede usar. El grano no. Aquí nadie tiene sitio para cultivarlo”.',
  'dialogue.yumi_delta_pavonis.greeting.findYou':
    '{captainRegister, select, tu {“He venido hasta aquí para encontrarte”.} other {“He venido hasta aquí para encontrarla”.}}',
  'dialogue.yumi_delta_pavonis.greeting.secretEnding':
    '“¿Hay un final secreto?”',
  'dialogue.yumi_delta_pavonis.greeting.colony': '“¿Cómo es Delta Pavonis?”',
  'dialogue.yumi_delta_pavonis.greeting.sister':
    '{captainRegister, select, tu {“Tu hermana habla mucho de ti”.} other {“Su hermana habla mucho de usted”.}}',
  'dialogue.yumi_delta_pavonis.greeting.job':
    '{captainRegister, select, tu {“¿Y qué haces aquí exactamente?”} other {“¿Y qué hace aquí exactamente?”}}',
  'dialogue.yumi_delta_pavonis.greeting.advice':
    '“¿Algún consejo para {captainForm, select, masculine {un capitán de carguero} feminine {una capitana de carguero} other {alguien al mando de un carguero}}?”',
  'dialogue.yumi_delta_pavonis.greeting.like': '“Me gusta este lugar”.',
  'dialogue.yumi_delta_pavonis.greeting.meridian':
    '{captainRegister, select, tu {“Háblame del viaje de la Meridian”.} other {“Hábleme del viaje de la Meridian”.}}',
  'dialogue.yumi_delta_pavonis.greeting.seeTanaka':
    '“¿Volveré a ver a Tanaka?”',
  'dialogue.yumi_delta_pavonis.goodbye': '“Adiós”.',
  'dialogue.yumi_delta_pavonis.r1_find':
    '“Qué tierno. De verdad. Pero llevo diez años aquí. No me había perdido. Es que Yuki se preocupa”.',
  'dialogue.yumi_delta_pavonis.r1_secret':
    '“Este no es esa clase de juego. No hay jefe oculto. No hay gancho para la secuela tras los créditos. Solo yo y un montón de papeleo”.',
  'dialogue.yumi_delta_pavonis.r1_colony':
    '“Polvorienta. Sin fondos. La comida es horrible. Pero la construimos con nuestras manos, así que fingimos que nos gusta”.',
  'dialogue.yumi_delta_pavonis.r2_sister':
    '“A ver si adivino: me describió como ‘tenaz, pero emocionalmente inaccesible’. En idioma de ingeniera, eso es ‘te extraño’”.',
  'dialogue.yumi_delta_pavonis.r2_job':
    '“Dirijo una colonia de tres mil personas en un planeta que intenta matarnos activamente todos los martes. Es como gestionar proyectos, pero con más radiación”.',
  'dialogue.yumi_delta_pavonis.r2_advice':
    '“Sí. Cuando salgan los créditos, vete. En realidad, es un consejo para la vida”.',
  'dialogue.yumi_delta_pavonis.r3_like':
    '“Aquí no hay literalmente nada. Soy un PNJ en una escena poscréditos. Toda mi existencia es esta conversación. Sal a que te dé el aire”.',
  'dialogue.yumi_delta_pavonis.r3_meridian':
    '“Diez años en una nave colonial. ¿Sabes en qué consistía el entretenimiento? Una base de datos de películas del siglo XX y un hombre llamado Doug que sabía trucos de cartas. He visto todos los trucos de cartas, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}”.',
  'dialogue.yumi_delta_pavonis.r3_tanaka':
    '“Está en tu nave, lumbrera. …Un momento, ¿no va contigo después de…? Uf, voy a hablar con los desarrolladores”.',
  'dialogue.yumi_delta_pavonis.greeting.line.round0':
    '“{captainForm, select, masculine {Hijo mío, ¿sigues} feminine {Hija mía, ¿sigues} other {¿Sigues}} aquí? Ya salieron los créditos. La historia terminó. ¿Qué esperas exactamente?”',
  'dialogue.yumi_delta_pavonis.greeting.line.round1':
    '“Ah, has vuelto. Casi todo el mundo capta la indirecta cuando salen los créditos. Por lo visto, tú no eres casi todo el mundo”.',
  'dialogue.yumi_delta_pavonis.greeting.line.round2':
    '“¿En serio? ¿Qué haces aquí todavía? ¿Es que… vives en los menús? ¿Es lo tuyo?”',
  'dialogue.yumi_delta_pavonis.greeting.line.later':
    '“Tú otra vez. Empiezo a pensar que no tienes otro sitio adonde ir. …Bueno, es que literalmente no lo tienes. El juego se acabó”.',
  'dialogue.yumi_delta_pavonis.region_talk':
    '“El Confín Exterior. El tritio es barato porque vivimos encima de él. Los repuestos cuestan una fortuna porque aquí todo se rompe. El reciclador de agua. La esclusa. La cuarta pared”.',
  'dialogue.faction.karma.veryGood.lawful':
    '{register, select, tu { Se te ve cara de buena persona.} other { Se le ve cara de buena persona.}}',
  'dialogue.faction.karma.veryGood.chaotic':
    '{register, select, tu { Pareces… demasiado respetable para estos lugares.} other { Parece… demasiado respetable para estos lugares.}}',
  'dialogue.faction.karma.veryGood.neutral':
    '{register, select, tu { Inspiras confianza.} other { Inspira confianza.}}',
  'dialogue.faction.karma.good.lawful':
    '{register, select, tu { Pareces buena gente.} other { Parece buena gente.}}',
  'dialogue.faction.karma.good.chaotic':
    '{register, select, tu { Tienes pinta de seguir las normas.} other { Tiene pinta de seguir las normas.}}',
  'dialogue.faction.karma.good.neutral':
    '{register, select, tu { Pareces alguien fiable.} other { Parece alguien fiable.}}',
  'dialogue.faction.karma.veryBad.lawful':
    '{register, select, tu { Veo problemas en tus ojos.} other { Veo problemas en sus ojos.}}',
  'dialogue.faction.karma.veryBad.chaotic':
    '{register, select, tu { Vaya, alguien que sabe cómo funciona de verdad el sector. Se te nota.} other { Vaya, alguien que sabe cómo funciona de verdad el sector. Se le nota.}}',
  'dialogue.faction.karma.veryBad.neutral':
    '{register, select, tu { Hay algo peligroso en tu mirada.} other { Hay algo peligroso en su mirada.}}',
  'dialogue.faction.karma.bad.lawful':
    '{register, select, tu { Me parece que contigo hay que andarse con cuidado.} other { Me parece que con usted hay que andarse con cuidado.}}',
  'dialogue.faction.karma.bad.chaotic':
    '{register, select, tu { Tienes pinta de saber torcer las normas.} other { Tiene pinta de saber torcer las normas.}}',
  'dialogue.faction.karma.bad.neutral':
    '{register, select, tu { Parece que has pasado malos momentos.} other { Parece que ha pasado malos momentos.}}',
  'dialogue.faction.attitude.veryHigh':
    '{register, select, tu {{captainForm, select, masculine { Eres un verdadero amigo de nuestra causa.} feminine { Eres una verdadera amiga de nuestra causa.} other { Nuestra causa siempre ha podido contar contigo.}}} other {{captainForm, select, masculine { Es un verdadero amigo de nuestra causa.} feminine { Es una verdadera amiga de nuestra causa.} other { Nuestra causa siempre ha podido contar con usted.}}}}',
  'dialogue.faction.attitude.high':
    '{register, select, tu { Agradecemos tu apoyo.} other { Agradecemos su apoyo.}}',
  'dialogue.faction.attitude.extremeLow':
    '{register, select, tu { Tu reputación te precede, y no es buena.} other { Su reputación {captainForm, select, masculine {lo} feminine {la} other {le}} precede, y no es buena.}}',
  'dialogue.faction.attitude.veryLow':
    '{register, select, tu { Tenemos… reservas sobre tus actividades.} other { Tenemos… reservas sobre sus actividades.}}',
};
export default ES;
