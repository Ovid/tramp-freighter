/**
 * @fileoverview Spanish dialogue of Rusty, Wei Chen, and Whisper, and the
 * storage lines every storage NPC shares.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'dialogue.storage.storeAsk':
    '{captainRegister, select, tu {¿Me puedes guardar algo de carga?} other {¿Me puede guardar algo de carga?}}',
  'dialogue.storage.retrieveAsk':
    'Quiero retirar la carga que dejé en depósito.',
  'dialogue.storage.retrieveConfirm': 'Voy a elegir qué me llevo.',
  'dialogue.rodriguez_procyon.request_storage':
    '¿Guardar carga? Claro, tengo espacio seguro al fondo del taller. Hasta {limit, number} unidades, a salvo de la intemperie y de los curiosos. Tómalo como un favor entre profesionales: la gente del gremio tiene que apoyarse, aunque estés al otro lado de la llave inglesa.',
  'dialogue.rodriguez_procyon.request_storage.confirm':
    'Me ayudaría muchísimo.',
  'dialogue.rodriguez_procyon.request_storage.decline':
    'Te agradezco la oferta, Rusty.',
  'dialogue.rodriguez_procyon.retrieve_cargo':
    '¿Recoger tu carga? Claro que sí, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. *va hacia el fondo* Tus cosas están sanas y salvas. Deja que las cargue en tu nave. Si te queda poco sitio en la bodega, dímelo y lo arreglamos.',
  'dialogue.rodriguez_procyon.retrieve_cargo.decline':
    'Primero déjame hacer sitio.',
  'dialogue.rodriguez_procyon.greeting.family':
    '¡Vaya, vaya{captainNamed, select, yes {, {captainName}} other {}}! Mira quién ha vuelto. Espero que tu nave te esté tratando bien. Es de las buenas: se nota en cómo la cuidas. ¿Qué puede hacer hoy por ti el viejo Rusty?',
  'dialogue.rodriguez_procyon.greeting.trusted':
    'Qué gusto verte otra vez, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. Tu nave tiene mejor pinta cada vez que la veo. Estás aprendiendo a tratarla bien. ¿Qué te trae a mi taller?',
  'dialogue.rodriguez_procyon.greeting.friendly':
    '¡Hola! Espero que tu nave se esté portando bien. Siempre noto cuando quien está al mando sabe lo que hace. ¿En qué te ayudo?',
  'dialogue.rodriguez_procyon.greeting.warm':
    'Otra vez por aquí, ¿eh? Tu nave está decente. Mejor que muchas de las latas oxidadas que llegan aquí cojeando. ¿Qué necesitas?',
  'dialogue.rodriguez_procyon.greeting.neutral':
    'Otra nave, {captainForm, select, masculine {otro capitán} feminine {otra capitana} other {otra urgencia}}. A ver si adivino: algo se rompió y lo necesitas arreglado para ayer. ¿Qué problema hay?',
  'dialogue.rodriguez_procyon.greeting.loanDueToday':
    '\n\n*Sobre ese préstamo, {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}… {amount, number} créditos, y vence hoy. Tu nave necesita que cumplas.*',
  'dialogue.rodriguez_procyon.greeting.loanDueSoon':
    '\n\n*No lo olvides: me debes {amount, number} créditos, y vencen en {days, plural, one {# día} other {# días}}. Tu nave cuenta contigo.*',
  'dialogue.rodriguez_procyon.greeting.loanOwed':
    '\n\n*Por cierto, aún me debes {amount, number} créditos. {days, plural, one {Te queda # día} other {Te quedan # días}} para pagar.*',
  'dialogue.rodriguez_procyon.greeting.shipTalk':
    'Háblame del mantenimiento de la nave.',
  'dialogue.rodriguez_procyon.greeting.askTip':
    '¿Algún consejo de mantenimiento?',
  'dialogue.rodriguez_procyon.greeting.requestLoan':
    'Necesito un préstamo de emergencia.',
  'dialogue.rodriguez_procyon.greeting.repayLoan':
    'Quiero devolver mi préstamo.',
  'dialogue.rodriguez_procyon.greeting.leave':
    'Nada por ahora. Gracias, Rusty.',
  'dialogue.rodriguez_procyon.ship_talk':
    'Las naves son seres vivos, ¿sabes? No literalmente, pero… tienen personalidad. Peculiaridades. Humores. Trátalas bien y te llevarán a casa. Descuídalas y te dejarán a la deriva en el vacío cuando menos lo esperes. Tu nave te habla; solo tienes que aprender a escucharla.',
  'dialogue.rodriguez_procyon.ship_talk.takeCare':
    'Intento cuidar bien mi nave.',
  'dialogue.rodriguez_procyon.ship_talk.maintenance':
    'El mantenimiento regular es importante.',
  'dialogue.rodriguez_procyon.ship_talk.justMachine':
    'Para mí es solo una máquina.',
  'dialogue.rodriguez_procyon.ship_talk.interesting':
    'Es un punto de vista interesante.',
  'dialogue.rodriguez_procyon.ship_care':
    '¡Eso es lo que me gusta oír! {captainForm, select, masculine {Un capitán} feminine {Una capitana} other {Alguien}} que respeta su nave. Ella recordará ese cariño cuando las cosas se pongan feas ahí fuera. He visto naves ir más allá de sus límites por quienes las trataban bien. No es solo mantenimiento: es trabajar en equipo.',
  'dialogue.rodriguez_procyon.ship_care.team': 'Mi nave y yo somos un equipo.',
  'dialogue.rodriguez_procyon.ship_care.deserves':
    'Se merece los mejores cuidados que pueda darle.',
  'dialogue.rodriguez_procyon.maintenance_matters':
    '¡Exacto! El mantenimiento no es solo evitar averías, aunque eso también importa. Es entender los ritmos de tu nave. Cuando el motor suena distinto, cuando el casco cede con la tensión, cuando cambian los ciclos del soporte vital. Saber eso te mantiene con vida ahí fuera.',
  'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch':
    '¿En qué debería fijarme en concreto?',
  'dialogue.rodriguez_procyon.maintenance_matters.thanks':
    'Buen consejo. Gracias.',
  'dialogue.rodriguez_procyon.what_to_watch':
    'Tres números. Apréndetelos de memoria. Con el casco por debajo del {hull, number} %, se le puede abrir una brecha en pleno salto y perderás carga en el vacío. Con el motor por debajo del {engine, number} %, te puede dejar en la estacada entre sistemas. Con el soporte vital por debajo del {lifeSupport, number} %, te empezará a faltar el aire. Mantenla por encima de los tres y nunca te fallará.',
  'dialogue.rodriguez_procyon.what_to_watch.gauges':
    'No perderé de vista sus indicadores.',
  'dialogue.rodriguez_procyon.just_machine':
    '¿Solo una máquina? *niega con la cabeza* Ahí te equivocas, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. Las máquinas no desarrollan peculiaridades que te salvan la vida. Las máquinas no dan más de lo que pone el manual cuando más las necesitas. Tu nave es más que metal y circuitos: es tu cuerda de salvamento. Más vale que empieces a tratarla como tal.',
  'dialogue.rodriguez_procyon.just_machine.maybeRight':
    'Puede que tengas razón en eso.',
  'dialogue.rodriguez_procyon.just_machine.thinkAboutIt':
    'Pensaré en lo que has dicho.',
  'dialogue.rodriguez_procyon.just_machine.stillMachine':
    'Para mí sigue siendo solo una máquina.',
  'dialogue.rodriguez_procyon.ask_tip':
    'Claro que sí, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. Llevo veinte años trabajando con naves y algo he aprendido sobre mantenerlas sanas. Aquí va algo que puede ahorrarte problemas más adelante…',
  'dialogue.rodriguez_procyon.ask_tip.saveTrouble':
    'Eso podría ahorrarme muchos problemas.',
  'dialogue.rodriguez_procyon.ask_tip.thanks':
    'Gracias por el consejo de mantenimiento.',
  'dialogue.rodriguez_procyon.request_loan':
    'Un préstamo de emergencia, ¿eh? {amount, number} créditos… *se limpia las manos en el overol* Mira, sé lo que es que tu nave necesite arreglos y tengas la billetera vacía. Puedo prestarte los créditos, pero los quiero de vuelta en {days, plural, one {# día} other {# días}}. ¿Te parece justo?',
  'dialogue.rodriguez_procyon.request_loan.accept':
    'Acepto esas condiciones. Gracias.',
  'dialogue.rodriguez_procyon.request_loan.think': 'Déjame pensarlo primero.',
  'dialogue.rodriguez_procyon.repay_loan':
    '¿Vienes a pagar el préstamo? *se limpia las manos en el overol* Me alegra ver que cumples tu palabra, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}}}. {amount, number} créditos, ¿verdad? Tu nave estará orgullosa: le gusta que {captainForm, select, masculine {su capitán} feminine {su capitana} other {quien la manda}} sea de fiar.',
  'dialogue.rodriguez_procyon.repay_loan.pay':
    'Aquí están los créditos. Gracias por la ayuda.',
  'dialogue.rodriguez_procyon.repay_loan.moreTime':
    'Necesito un poco más de tiempo para reunir los créditos.',
  'dialogue.rodriguez_procyon.region_talk':
    'Esfera de Sol, {captainForm, select, masculine {muchacho} feminine {muchacha} other {colega}}. Núcleo abarrotado y normas más gruesas que el blindaje. Lo bueno son los grandes laboratorios: los medicamentos salen baratos, así que llena el botiquín. Lo malo, que el grano cuesta lo suyo. Demasiada gente y ni una granja a la vista. Una nave que trae grano aquí se va mucho más ligera y mucho más rica.',
  'dialogue.chen_barnards.greeting.friendly':
    '¡Hola, {captainNamed, select, yes {{captainName}} other {{captainForm, select, masculine {amigo} feminine {amiga} other {colega}}}}! Qué bueno verte otra vez. ¿Nave se porta bien?',
  'dialogue.chen_barnards.greeting.warm':
    'Ah, eres tú. ¿Qué tal negocio? ¿Nave sigue de una pieza?',
  'dialogue.chen_barnards.greeting.neutral':
    '{captainForm, select, masculine {Otro comerciante} feminine {Otra comerciante} other {Más comerciantes}}. ¿Tarifa de atraque pagada? Bien. ¿Qué necesitas?',
  'dialogue.chen_barnards.greeting.cold':
    'Tú otra vez. Que sea rápido. Tengo trabajo.',
  'dialogue.chen_barnards.greeting.hostile':
    'No quiero problemas. Di a qué vienes y sigue tu camino.',
  'dialogue.chen_barnards.greeting.smallTalk':
    'Solo por conversar. ¿Qué tal el trabajo?',
  'dialogue.chen_barnards.greeting.askTip': '¿Algún consejo desde los muelles?',
  'dialogue.chen_barnards.greeting.aboutYou': 'Háblame de ti.',
  'dialogue.chen_barnards.greeting.badDeals':
    'Conozco los riesgos de un mal negocio.',
  'dialogue.chen_barnards.greeting.authorities':
    '¿Algún consejo para no tener líos con las autoridades?',
  'dialogue.chen_barnards.greeting.helpPeople':
    'Intento ayudar a la gente cuando puedo.',
  'dialogue.chen_barnards.greeting.boreStation':
    '“¿Qué hay en la estación Bore 7?”',
  'dialogue.chen_barnards.greeting.tanakaGossip': '“¿Sabes algo de Tanaka?”',
  'dialogue.chen_barnards.greeting.tanakaProgress':
    '“¿Cómo le va a Tanaka últimamente?”',
  'dialogue.chen_barnards.greeting.leave': 'Nada por ahora. Cuídate.',
  'dialogue.chen_barnards.afterStory.advice': '¿Algún consejo para mí?',
  'dialogue.chen_barnards.afterStory.thanks': 'Gracias por contármelo.',
  'dialogue.chen_barnards.small_talk':
    'Trabajo es trabajo. Muelles no funcionan solos. Naves vienen, naves van. Hay comandantes que saben lo que hacen y otros… bueno, una aprende a notar diferencia.',
  'dialogue.chen_barnards.small_talk.boring': 'Suena aburrido.',
  'dialogue.chen_barnards.small_talk.honest':
    'El trabajo honrado es buen trabajo.',
  'dialogue.chen_barnards.small_talk.getBack': 'Te dejo volver a lo tuyo.',
  'dialogue.chen_barnards.boring_response':
    '¿Aburrido? Para ti, quizá. Pero cada nave que atraca sin daños, cada carga que llega a su destino… eso importa. No todo tiene que ser emocionante para ser importante.',
  'dialogue.chen_barnards.boring_response.sorry':
    'Tienes razón. No quería restarle importancia.',
  'dialogue.chen_barnards.boring_response.ifYouSay': 'Si tú lo dices.',
  'dialogue.chen_barnards.honest_work':
    'Exacto. Antes creía que emoción lo era todo. Aventura, riesgo, grandes golpes… ya aprendí. Trabajo fijo, paga fija, suelo firme bajo los pies. Eso vale algo.',
  'dialogue.chen_barnards.honest_work.story':
    'Parece que ahí hay una historia.',
  'dialogue.chen_barnards.honest_work.wise':
    'Sabias palabras. Gracias por la charla.',
  'dialogue.chen_barnards.honest_work_story':
    'Wei Chen te mira largo rato. “Quizá la haya. Pregúntame otra vez cuando te conozca mejor”.',
  'dialogue.chen_barnards.honest_work_story.holdYou':
    'Me parece justo. Te tomo la palabra.',
  'dialogue.chen_barnards.backstory.trusted':
    'Ya que preguntas… antes tenía nave propia. La “Lucky Strike”. Me creía lista, corría riesgos que otros no. Un mal negocio con gente equivocada y… bueno, ahora trabajo en muelles. Nave perdida, tripulación dispersa. Pero aquí sigo.',
  'dialogue.chen_barnards.backstory.other':
    'Tuve nave propia una vez. Acepté mal negocio, confié en gente equivocada. Lo perdí todo. Pero eso es historia antigua. Muelles me tratan bien.',
  'dialogue.chen_barnards.backstory.sorry': 'Siento que te pasara eso.',
  'dialogue.chen_barnards.backstory.whatDeal': '¿Qué clase de mal negocio?',
  'dialogue.chen_barnards.backstory.mistakes': 'Todo el mundo comete errores.',
  'dialogue.chen_barnards.backstory_2':
    'Se agradece. El caso es que aprendí lección. Ahora ayudo a otros comandantes a no cometer mismos errores. Pasa por aquí mucha gente joven que cree saberlo todo. Intento darles buen consejo, cuando escuchan.',
  'dialogue.chen_barnards.bad_deal':
    '¿Ese negocio? Transporte para intermediario que juraba que papeles estaban limpios. No lo estaban. Aduana retuvo la nave, y él desapareció con todo lo que yo había puesto. El caso es que aprendí lección. Ahora ayudo a otros comandantes a no cometer mismos errores.',
  'dialogue.chen_barnards.wei_advice':
    'Dos cosas. Averigua con quién tratas antes de dar la mano: pregunta por ahí, mira historial. Y nunca lo apuestes todo a un solo viaje. Guarda bastante para que mal negocio duela, pero no te hunda. Ojalá alguien me lo hubiera dicho.',
  'dialogue.chen_barnards.wei_advice.remember': 'Lo recordaré.',
  'dialogue.chen_barnards.ask_tip':
    '¿Consejo de estibadora? Claro. Años en estos muelles: algo he aprendido sobre cuidar carga y naves. Aquí va algo que puede servirte ahí fuera…',
  'dialogue.chen_barnards.ask_tip.helpful': 'Eso ayuda mucho. ¡Gracias!',
  'dialogue.chen_barnards.ask_tip.appreciate':
    'Bueno es saberlo. Te lo agradezco.',
  'dialogue.chen_barnards.bad_deal_sympathy':
    'Sí… se te ve en los ojos. Has tomado decisiones difíciles, ¿verdad? Sector no siempre da opciones limpias. A veces haces lo que hace falta para sobrevivir. Lo entiendo.',
  'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices':
    'Exacto. A veces no hay buenas opciones.',
  'dialogue.chen_barnards.bad_deal_sympathy.doBetter':
    'Intento hacerlo mejor cuando puedo.',
  'dialogue.chen_barnards.bad_deal_sympathy.survival':
    'Sobrevivir es lo primero.',
  'dialogue.chen_barnards.authority_advice':
    '¿Autoridades te dan problemas? Mira, he visto a muchos comandantes meterse en líos con la ley. ¿Mejor consejo? Agacha cabeza, paga multas y no les des más motivos para fijarse en ti. Tiempo cura casi todos los rencores, si lo dejas.',
  'dialogue.chen_barnards.authority_advice.goodAdvice':
    'Buen consejo. Agradezco el aviso.',
  'dialogue.chen_barnards.authority_advice.hardToStayClean':
    'A veces ponen difícil seguir por el buen camino.',
  'dialogue.chen_barnards.good_karma_response':
    'Me alegra oírlo. Sector necesita más gente así. Demasiados comandantes solo miran por lo suyo. Cuando ayudas a otros, se corre la voz. Cambia cómo te ve la gente.',
  'dialogue.chen_barnards.good_karma_response.lookOut':
    'Tenemos que cuidarnos unos a otros.',
  'dialogue.chen_barnards.good_karma_response.rightThing':
    'Siento que es lo correcto.',
  'dialogue.chen_barnards.station_gossip.ready':
    '“Ingeniera trabaja en bahía del fondo. Tanaka. Va a lo suyo. Hace algo con propulsores, yo de eso no entiendo”. Mira hacia la sección de ingeniería. “Ya has visto bastante mundo, puede que hable contigo. Vale la pena pasarte la próxima vez que atraques”.',
  'dialogue.chen_barnards.station_gossip.notYet':
    '“Ingeniera trabaja en bahía del fondo. Tanaka. Va a lo suyo. Hace algo con propulsores, yo de eso no entiendo”. Se encoge de hombros. “Pero no habla con cualquiera. Quiere ver que de verdad has recorrido la red antes de hacerte caso. No la culpo”.',
  'dialogue.chen_barnards.station_gossip.keepInMind': '“Lo tendré en cuenta”.',
  'dialogue.chen_barnards.station_gossip.driveSystems':
    '“¿Qué clase de propulsores?”',
  'dialogue.chen_barnards.drive_systems':
    '“Ni idea”. Wei Chen se encoge de hombros. “Una vez la oí murmurar algo sobre alcance. Llevar nave más lejos de lo que le corresponde. Pregúntaselo tú, si es que te habla”.',
  'dialogue.chen_barnards.drive_systems.maybe': '“Quizá lo haga”.',
  'dialogue.chen_barnards.tanaka_gossip':
    '“Siempre anda corta de suministros para su investigación. Electrónica, medicamentos, cosas así. Llévale {quantity, number} unidades de lo uno o de lo otro y se fijará en ti”. Wei Chen baja la voz. “No es de pedir ayuda, pero no la rechazará”.',
  'dialogue.chen_barnards.tanaka_gossip.thanks': '“Bueno es saberlo. Gracias”.',
  'dialogue.chen_barnards.tanaka_gossip.canManage':
    '“¿5 unidades? Eso puedo hacerlo”.',
  'dialogue.chen_barnards.tanaka_progress':
    '“Tanaka ha mencionado tu nombre. Se va abriendo, pero con cuidado. Sigue llevándole suministros para su investigación: electrónica o medicamentos. Se da cuenta, aunque no lo diga”.',
  'dialogue.chen_barnards.tanaka_progress.keepAt': '“Seguiré en ello”.',
  'dialogue.chen_barnards.tanaka_progress.headsUp': '“Gracias por el aviso”.',
  'dialogue.chen_barnards.region_talk':
    'Esfera de Sol. Abarrotada, normas por todas partes, inspectores por todas partes. Pero hay grandes laboratorios, así que medicamentos salen baratos. ¿Grano? Grano cuesta. Demasiadas bocas, poca tierra.',
  'dialogue.whisper_sirius.request_storage':
    '{register, select, tu {Guardar carga… Dispongo de instalaciones seguras para los clientes que valoro. Hasta {limit, number} unidades, a salvo hasta que regreses. Considéralo un servicio entre asociados.} other {Guardar carga… Dispongo de instalaciones seguras para los clientes que valoro. Hasta {limit, number} unidades, a salvo hasta que regrese. Considérelo un servicio entre asociados.}}',
  'dialogue.whisper_sirius.request_storage.confirm': 'Me sería de gran ayuda.',
  'dialogue.whisper_sirius.request_storage.decline':
    'Es bueno saber que existe esa opción.',
  'dialogue.whisper_sirius.retrieve_cargo':
    '{register, select, tu {Retirar la carga… Sí, tus artículos están a buen recaudo. Permíteme transferirlos a tu nave. Ten en cuenta que, si tu bodega está llena, parte tendrá que quedarse en depósito.} other {Retirar la carga… Sí, sus artículos están a buen recaudo. Permítame transferirlos a su nave. Tenga en cuenta que, si su bodega está llena, parte tendrá que quedarse en depósito.}}',
  'dialogue.whisper_sirius.retrieve_cargo.decline':
    'Primero necesito hacer espacio.',
  'dialogue.whisper_sirius.greeting.trusted':
    '{register, select, tu {Te estaba esperando{captainNamed, select, yes {, {captainName}} other {}}. Tenemos que hablar.} other {{captainForm, select, masculine {Lo} feminine {La} other {Le}} estaba esperando{captainNamed, select, yes {, {captainName}} other {}}. Tenemos que hablar.}}',
  'dialogue.whisper_sirius.greeting.friendly':
    '{register, select, tu {Me alegra verte. Tengo algo interesante.} other {Me alegra {captainForm, select, masculine {verlo} feminine {verla} other {verle}}. Tengo algo interesante.}}',
  'dialogue.whisper_sirius.greeting.warm':
    '{register, select, tu {Ah, un rostro conocido. ¿Buscas información?} other {Ah, un rostro conocido. ¿Busca información?}}',
  'dialogue.whisper_sirius.greeting.neutral':
    '{register, select, tu {{captainForm, select, masculine {Bienvenido} feminine {Bienvenida} other {Saludos}}. Yo trato con información. ¿Qué necesitas?} other {{captainForm, select, masculine {Bienvenido} feminine {Bienvenida} other {Saludos}}. Yo trato con información. ¿Qué necesita?}}',
  'dialogue.whisper_sirius.greeting.cold': 'La información cuesta créditos.',
  'dialogue.whisper_sirius.greeting.wanted':
    '{register, select, tu {Tengo entendido que las autoridades se han interesado por ti.} other {Tengo entendido que las autoridades se han interesado por usted.}}',
  'dialogue.whisper_sirius.greeting.outlaws':
    '{register, select, tu {Se dice que has hecho contactos interesantes en los bajos fondos.} other {Se dice que ha hecho contactos interesantes en los bajos fondos.}}',
  'dialogue.whisper_sirius.greeting.clean':
    '{register, select, tu {Tu historial limpio abre ciertas puertas, ¿sabes?} other {Su historial limpio abre ciertas puertas, ¿sabe?}}',
  'dialogue.whisper_sirius.greeting.loanDueToday':
    '{register, select, tu {\n\n*Tu préstamo de {credits} vence hoy. Se espera el pago.*} other {\n\n*Su préstamo de {credits} vence hoy. Se espera el pago.*}}',
  'dialogue.whisper_sirius.greeting.loanDueSoon':
    '{register, select, tu {\n\n*Recordatorio: tu préstamo de {credits} vence en {days, plural, one {# día} other {# días}}.*} other {\n\n*Recordatorio: su préstamo de {credits} vence en {days, plural, one {# día} other {# días}}.*}}',
  'dialogue.whisper_sirius.greeting.loanOutstanding':
    '\n\n*Préstamo pendiente: {credits}, {days, plural, one {queda # día} other {quedan # días}}.*',
  'dialogue.whisper_sirius.greeting.intel':
    '{captainRegister, select, tu {Háblame de tus servicios de información.} other {Hábleme de sus servicios de información.}}',
  'dialogue.whisper_sirius.greeting.askTip':
    '¿Algún consejo comercial para mí?',
  'dialogue.whisper_sirius.greeting.requestLoan':
    'Necesito un préstamo de emergencia.',
  'dialogue.whisper_sirius.greeting.repayLoan': 'Quiero devolver mi préstamo.',
  'dialogue.whisper_sirius.greeting.patrols':
    'Necesito información sobre las patrullas de las autoridades.',
  'dialogue.whisper_sirius.greeting.outlawIntel':
    '¿Algún dato sobre las actividades de los forajidos?',
  'dialogue.whisper_sirius.greeting.allKinds':
    '{captainRegister, select, tu {Dicen que tratas con toda clase de gente.} other {Dicen que trata con toda clase de gente.}}',
  'dialogue.whisper_sirius.greeting.leave': 'Nada por ahora. Hasta la próxima.',
  'dialogue.whisper_sirius.intel_business':
    'La información es la mercancía más valiosa del sector. El estado de los mercados, los horarios de envío, los hábitos de la aduana… Sé qué se mueve, adónde y cuándo. El conocimiento, bien aplicado, se convierte en ganancia.',
  'dialogue.whisper_sirius.intel_business.whatKind':
    '{captainRegister, select, tu {¿Qué clase de información tienes?} other {¿Qué clase de información tiene?}}',
  'dialogue.whisper_sirius.intel_business.cost':
    '{captainRegister, select, tu {¿Cuánto cuestan tus servicios?} other {¿Cuánto cuestan sus servicios?}}',
  'dialogue.whisper_sirius.intel_business.maybeBack':
    'Interesante. Quizá vuelva.',
  'dialogue.whisper_sirius.intel_details.trusted':
    'A los clientes de confianza les ofrezco avisos anticipados. Redadas de aduana, calendarios de inspección, pautas de vigilancia. Información que mantiene los manifiestos de carga… flexibles.',
  'dialogue.whisper_sirius.intel_details.friendly':
    'Informes de mercado, manifiestos de envío, tendencias de precios. También me llegan rumores, unos más fiables que otros. Con los clientes habituales comparto las mejores fuentes.',
  'dialogue.whisper_sirius.intel_details.basic':
    '{register, select, tu {Datos básicos de mercado, horarios de envío, noticias generales del sector. El paquete habitual. Cultiva una relación conmigo y tendrás acceso a… información más profunda.} other {Datos básicos de mercado, horarios de envío, noticias generales del sector. El paquete habitual. Cultive una relación conmigo y tendrá acceso a… información más profunda.}}',
  'dialogue.whisper_sirius.intel_details.useful': 'Eso podría ser muy útil.',
  'dialogue.whisper_sirius.intel_details.ownInfo':
    'Prefiero reunir mi propia información.',
  'dialogue.whisper_sirius.intel_prices.family':
    'Para la familia… la información fluye libremente. Digamos que es una inversión en nuestro éxito mutuo.',
  'dialogue.whisper_sirius.intel_prices.trusted':
    'Los clientes de confianza reciben tarifas preferentes. Un quince por ciento por debajo del precio habitual. La confianza es una mercancía escasa, y la recompenso como tal.',
  'dialogue.whisper_sirius.intel_prices.warm':
    'Los clientes habituales disfrutan de un modesto descuento. Un diez por ciento por debajo de la tarifa publicada. La lealtad tiene sus privilegios, incluso en el comercio de información.',
  'dialogue.whisper_sirius.intel_prices.standard':
    'Se aplican las tarifas habituales. Créditos por información, información por créditos. Una transacción sencilla.',
  'dialogue.whisper_sirius.intel_prices.fair':
    '{captainRegister, select, tu {Me parece justo. Quizá necesite tus servicios.} other {Me parece justo. Quizá necesite sus servicios.}}',
  'dialogue.whisper_sirius.intel_prices.keepInMind': 'Lo tendré en cuenta.',
  'dialogue.whisper_sirius.ask_tip':
    '{register, select, tu {El conocimiento compartido es conocimiento multiplicado. Tengo algo que podría interesarte…} other {El conocimiento compartido es conocimiento multiplicado. Tengo algo que podría interesarle…}}',
  'dialogue.whisper_sirius.ask_tip.appreciate': 'Agradezco la información.',
  'dialogue.whisper_sirius.ask_tip.useful': 'Útil. Gracias.',
  'dialogue.whisper_sirius.request_loan':
    'Un préstamo de emergencia… {amount, number} créditos es una suma considerable. Pero la confianza, una vez establecida, debe honrarse. Puedo arreglarlo, en el entendido de que se espera el pago en un plazo de {days, plural, one {# día} other {# días}}.',
  'dialogue.whisper_sirius.request_loan.accept': 'Acepto esas condiciones.',
  'dialogue.whisper_sirius.request_loan.think':
    '{captainRegister, select, tu {Déjame pensarlo.} other {Déjeme pensarlo.}}',
  'dialogue.whisper_sirius.repay_loan':
    '{register, select, tu {Devolución del préstamo… Sí, veo el registro. {amount, number} créditos, según lo acordado. Tu puntualidad con las obligaciones queda anotada, y se agradece.} other {Devolución del préstamo… Sí, veo el registro. {amount, number} créditos, según lo acordado. Su puntualidad con las obligaciones queda anotada, y se agradece.}}',
  'dialogue.whisper_sirius.repay_loan.pay': 'Aquí están los créditos.',
  'dialogue.whisper_sirius.repay_loan.moreTime':
    'Necesito más tiempo para reunir los créditos.',
  'dialogue.whisper_sirius.authority_intel':
    '{register, select, tu {Las pautas de las patrullas… Información delicada. Pero para alguien en tu posición podría ser vital. Las autoridades siguen rutas previsibles; la eficiencia las obliga. Puedo contarte lo que sé, pero esta información tiene un precio más alto.} other {Las pautas de las patrullas… Información delicada. Pero para alguien en su posición podría ser vital. Las autoridades siguen rutas previsibles; la eficiencia las obliga. Puedo contarle lo que sé, pero esta información tiene un precio más alto.}}',
  'dialogue.whisper_sirius.authority_intel.needHelp':
    'Necesito toda la ayuda posible.',
  'dialogue.whisper_sirius.authority_intel.layLow':
    'Quizá me convenga más no llamar la atención por un tiempo.',
  'dialogue.whisper_sirius.outlaw_intel':
    '{register, select, tu {Las actividades de los forajidos… Tu historial limpio hace interesante esta petición. Las autoridades pagarían bien por algo así. Puedo darte detalles de rutas de contrabando y refugios piratas, pero piénsalo con cuidado: saber estas cosas cambia cómo te ven los demás.} other {Las actividades de los forajidos… Su historial limpio hace interesante esta petición. Las autoridades pagarían bien por algo así. Puedo darle detalles de rutas de contrabando y refugios piratas, pero piénselo con cuidado: saber estas cosas cambia cómo {captainForm, select, masculine {lo} feminine {la} other {le}} ven los demás.}}',
  'dialogue.whisper_sirius.outlaw_intel.threats':
    'Necesito saber qué amenazas hay ahí fuera.',
  'dialogue.whisper_sirius.outlaw_intel.ignorance':
    'Quizá la ignorancia sea más segura.',
  'dialogue.whisper_sirius.threats_out_there':
    '{register, select, tu {Entonces escucha con atención. Los piratas eligen a su presa; no tropiezan con ella. Las rutas más seguras son estas: {systems}, aunque ni siquiera ahí hay certezas. A menos de {distance, number} años luz de Sol, las rutas están en disputa y los piratas las recorren a menudo. Más allá, son suyas.} other {Entonces escuche con atención. Los piratas eligen a su presa; no tropiezan con ella. Las rutas más seguras son estas: {systems}, aunque ni siquiera ahí hay certezas. A menos de {distance, number} años luz de Sol, las rutas están en disputa y los piratas las recorren a menudo. Más allá, son suyas.}}',
  'dialogue.whisper_sirius.threats_out_there.whatElse': '¿Qué más los atrae?',
  'dialogue.whisper_sirius.what_draws_them':
    '{register, select, tu {Leen los manifiestos: una bodega que vale {low} les llama la atención, y una que vale {high} la retiene. Un motor por debajo del {engine, number} % les dice que no puedes escapar. Y una entrega discreta en tu bodega… siempre parecen saberlo. Unos buenos sensores ayudan: los verás antes de que te vean. Trata con forajidos y las rutas se vuelven más amables; gánate la confianza de las autoridades y sus patrullas no andarán lejos.} other {Leen los manifiestos: una bodega que vale {low} les llama la atención, y una que vale {high} la retiene. Un motor por debajo del {engine, number} % les dice que no puede escapar. Y una entrega discreta en su bodega… siempre parecen saberlo. Unos buenos sensores ayudan: los verá antes de que {captainForm, select, masculine {lo} feminine {la} other {le}} vean. Trate con forajidos y las rutas se vuelven más amables; gánese la confianza de las autoridades y sus patrullas no andarán lejos.}}',
  'dialogue.whisper_sirius.what_draws_them.watchFor':
    'Entonces ya sé a qué debo estar alerta.',
  'dialogue.whisper_sirius.mixed_reputation_comment':
    '{register, select, tu {En efecto. La información llega de todos los rincones del sector. Tu… compleja reputación abre puertas que para otros siguen cerradas. {captainForm, select, masculine {Hay quien te ve como un amigo y quien te ve como un enemigo} feminine {Hay quien te ve como una amiga y quien te ve como una enemiga} other {Hay quien ve en ti una amistad y quien ve una amenaza}}. En mi oficio, eso te hace muy interesante.} other {En efecto. La información llega de todos los rincones del sector. Su… compleja reputación abre puertas que para otros siguen cerradas. {captainForm, select, masculine {Hay quien lo ve como un amigo y quien lo ve como un enemigo} feminine {Hay quien la ve como una amiga y quien la ve como una enemiga} other {Hay quien ve en usted una amistad y quien ve una amenaza}}. En mi oficio, eso {captainForm, select, masculine {lo} feminine {la} other {le}} hace muy interesante.}}',
  'dialogue.whisper_sirius.mixed_reputation_comment.options':
    'Procuro mantener abiertas todas mis opciones.',
  'dialogue.whisper_sirius.mixed_reputation_comment.pickSide':
    'A veces hay que elegir un bando.',
  'dialogue.whisper_sirius.mixed_reputation_comment.tool':
    'La reputación es solo otra herramienta.',
  'dialogue.whisper_sirius.region_talk':
    'El Pacto de Sirio. Rico, y envejeciendo entre comodidades. Aquí todos quieren una década más, y eso añade un margen al precio de los medicamentos. La electrónica, en cambio, la fabrican en abundancia, y eso rebaja el precio. Las conclusiones se sacan solas.',
};
export default ES;
