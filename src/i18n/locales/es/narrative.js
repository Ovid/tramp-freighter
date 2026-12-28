/** @fileoverview Spanish narrative events, newsfeed, and economic events. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'narrative.dockworker.approach':
    'Alguien del muelle se te acerca mientras esperas la autorización.',
  'narrative.choice.mindOwnBusiness': '“Métete en tus asuntos”.',
  'narrative.cole.message': 'Un mensaje de Marcus Cole.',
  'narrative.dock_sol_first.0':
    'Estación Sol. El corazón de la civilización humana.',
  'narrative.dock_sol_first.1': 'Enorme. Reluciente. Cara.',
  'narrative.dock_sol_first.2':
    'Te sientes {captainForm, select, masculine {muy pequeño} feminine {muy pequeña} other {muy poca cosa}}, y muy pobre.',
  'narrative.dock_sol_first.choice.work': 'Hora de ponerse a trabajar.',
  'narrative.dock_barnards_first.0':
    'Las abrazaderas de atraque se cierran con una sacudida.',
  'narrative.dock_barnards_first.1':
    'La estación de Barnard es más pequeña de lo que esperabas: una plataforma minera reacondicionada.',
  'narrative.dock_barnards_first.2':
    'Una estibadora te hace señas hacia la bahía 3. En su overol se lee “CHEN” en letras gastadas.',
  'narrative.dock_barnards_first.choice.wave':
    'Devolver el saludo e ir al puesto comercial.',
  'narrative.dock_barnards_first.choice.introduce':
    'Detenerse para presentarse.',
  'narrative.dock_barnards_first.choice.ignore':
    'Ignorarla y revisar el manifiesto de carga.',
  'narrative.dock_generic_rumor.tip':
    '“Dicen que los precios {good, select, grain {del grano} ore {del mineral} tritium {del tritio} parts {de los repuestos} medicine {de los medicamentos} electronics {de la electrónica} other {de {good}}} están por las nubes en el sistema {system}. Yo solo lo comento”.',
  'narrative.dock_generic_rumor.vague':
    '“Los mercados se están moviendo ahí fuera. Mantén los ojos abiertos”.',
  'narrative.dock_generic_rumor.choice.thanks': '“Gracias por el consejo”.',
  'narrative.dock_beyond_the_lanes_rumor.0':
    'Una estibadora se te acerca mientras esperas la autorización.',
  'narrative.dock_beyond_the_lanes_rumor.1':
    '“¿Has hablado alguna vez con la gente veterana? Hay quien jura que existen rutas que no salen en ningún mapa estelar. Lugares más allá de la red de agujeros de gusano”.',
  'narrative.dock_beyond_the_lanes_rumor.2':
    'Se encoge de hombros. “Seguro que son cuentos de navegantes. Pero ¿quién sabe?”',
  'narrative.dock_beyond_the_lanes_rumor.choice.where':
    '“Interesante. ¿Dónde podría averiguar más?”',
  'narrative.dock_beyond_the_lanes_rumor.choice.enough':
    '“Bastantes preocupaciones tengo ya en las rutas conocidas”.',
  'narrative.dock_barnards_engineer_rumor.1':
    '“Oye, tú llevas un propulsor Tanaka, ¿no? Dicen que la hija de quien lo diseñó trabaja en la Estrella de Barnard. Hace algo con propulsores experimentales: llevar naves más lejos de lo que la red de agujeros de gusano permite”.',
  'narrative.dock_barnards_engineer_rumor.2':
    'Baja la voz. “Pero es muy selectiva con la gente con la que trabaja”.',
  'narrative.dock_barnards_engineer_rumor.choice.visit':
    '“Gracias. Quizá merezca una visita”.',
  'narrative.dock_cheap_fuel.0':
    'Un mecánico se fija en tu indicador de combustible mientras atracas.',
  'narrative.dock_cheap_fuel.1':
    '“Vienes con lo justo, ¿eh? Te lo puedo arreglar bajo cuerda. A mitad de precio, sin preguntas”.',
  'narrative.dock_cheap_fuel.choice.deal':
    '“Trato hecho. Llena el tanque hasta {fuel} de combustible”.',
  'narrative.dock_cheap_fuel.choice.no': '“No, gracias, me gusta el peligro”.',
  'narrative.dock_region_sol_sphere.0':
    'Aduana de la Esfera de Sol. Cada bahía tiene una fila y cada fila tiene un formulario.',
  'narrative.dock_region_sol_sphere.1':
    'Una agente da golpecitos en el papel. “Permiso de atraque, declaración de carga, certificado del casco. ¿O es una emergencia?”',
  'narrative.dock_region_sol_sphere.choice.forms':
    'Rellenar los formularios y esperar tu turno.',
  'narrative.dock_region_sol_sphere.choice.jump':
    'Inventar una emergencia y saltarse la fila.',
  'narrative.dock_region_centauri_cluster.0':
    'El Cúmulo de Centauri vive de la cosecha. En la explanada del muelle hay una mesa larga, llena de pan recién hecho y tubérculos.',
  'narrative.dock_region_centauri_cluster.1':
    'Una granjera te llama con la mano. “Siéntate. Come. Aquí nadie comercia con hambre”.',
  'narrative.dock_region_centauri_cluster.choice.share':
    'Sentarse y compartir la comida.',
  'narrative.dock_region_centauri_cluster.choice.decline':
    'Dar las gracias y seguir con lo tuyo.',
  'narrative.dock_region_sirius_compact.0':
    'El dinero del Pacto de Sirio convierte cualquier muelle en una fiesta. Esta noche toca gala, con una copa en cada mano.',
  'narrative.dock_region_sirius_compact.1':
    'Un camarero te ofrece una copa. “El Pacto brinda por todas sus visitas. Únase a nosotros”.',
  'narrative.dock_region_sirius_compact.choice.toast':
    'Alzar la copa, y de corazón.',
  'narrative.dock_region_sirius_compact.choice.slip':
    'Embolsarse los cubiertos de plata al salir.',
  'narrative.dock_region_eridani_federation.0':
    'Los piquetes del sindicato rodean la puerta del astillero. No la bloquean exactamente; solo están muy cerca.',
  'narrative.dock_region_eridani_federation.1':
    'Una mujer con casco de obra señala tu nave. “Los astilleros de la Federación están en huelga. Respeta el piquete, navegante”.',
  'narrative.dock_region_eridani_federation.choice.respect':
    'Respetar el piquete y esperar.',
  'narrative.dock_region_eridani_federation.choice.cross':
    'Cruzar el piquete y ocuparte de tu carga.',
  'narrative.dock_region_outer_reach.0':
    'En el Confín Exterior nadie pregunta qué llevas. Un hombre se apoya en una caja junto a tu esclusa, con las manos a la vista. Según el rótulo, es de la clínica de la estación.',
  'narrative.dock_region_outer_reach.1':
    '“Esta caja no la has visto”, dice, y espera a que sigas tu camino.',
  'narrative.dock_region_outer_reach.choice.lookAway':
    'Seguir adelante sin decir nada.',
  'narrative.dock_region_outer_reach.choice.tellClinic':
    'Avisar a la clínica de dónde está su caja.',
  'narrative.jump_salvage.0':
    'Tus sensores emiten un aviso. Campo de restos más adelante.',
  'narrative.jump_salvage.1': 'Parece un contenedor de carga. Intacto, quizá.',
  'narrative.jump_salvage.choice.investigate': 'Investigar los restos.',
  'narrative.jump_salvage.choice.keepMoving': 'Seguir adelante.',
  'narrative.jump_salvage_result.0':
    'Rompes el sello. Dentro: una caja de repuestos.',
  'narrative.jump_salvage_result.1':
    'Derecho de rescate. Quien lo encuentra se lo queda.',
  'narrative.jump_salvage_result.choice.load': 'Cargarla a bordo.',
  'narrative.jump_quiet_moment.0':
    'El tránsito por el agujero de gusano es suave. Más suave de lo normal.',
  'narrative.jump_quiet_moment.1':
    'Por un momento, las estrellas de fuera parecen casi en paz.',
  'narrative.jump_quiet_moment.2':
    'Te preguntas cuántos comandantes de carguero más estarán ahora mismo ahí fuera, a solas con sus pensamientos.',
  'narrative.jump_quiet_moment.choice.enjoy': 'Disfrutar del silencio.',
  'narrative.jump_quiet_moment.choice.work': 'De vuelta al trabajo.',
  'narrative.jump_strange_signal.0':
    'Tus antenas captan una señal. Antigua. En bucle.',
  'narrative.jump_strange_signal.1':
    'Suena a baliza de socorro, pero el cifrado lleva siglos obsoleto.',
  'narrative.jump_strange_signal.2': 'Lo que la envió desapareció hace mucho.',
  'narrative.jump_strange_signal.choice.log':
    'Anotar las coordenadas y seguir adelante.',
  'narrative.jump_strange_signal.choice.ignore':
    'Ignorarla. No es tu problema.',
  'narrative.time_debt_warning.1':
    '“Sigue en deuda conmigo{captainForm, select, masculine {, señor} feminine {, señora} other {}}. Los intereses se suman cada mes, y yo me quedo con mi parte de lo que gana hasta que la deuda desaparezca”.',
  'narrative.time_debt_warning.choice.delete': 'Borrar el mensaje.',
  'narrative.cole_first_payment_hint.1':
    '“Bien. Va aprendiendo{captainForm, select, masculine {, señor} feminine {, señora} other {}}”. Una pausa. “Pero pagarme es solo el primer paso. ¿Los comandantes que de verdad salen de esta vida? Hicieron las amistades adecuadas por el camino”.',
  'narrative.cole_first_payment_hint.choice.keepInMind':
    '“Lo tendré en cuenta”.',
  'narrative.cole_favor_offer.0': 'Te espera un mensaje de Marcus Cole.',
  'narrative.cole_favor_offer.choice.take': 'Aceptar el trabajo.',
  'narrative.time_news_broadcast.0':
    'El canal de noticias cobra vida entre crujidos y luego se pierde en la estática.',
  'narrative.cond_low_fuel.0':
    'La luz de aviso de combustible parpadea con insistencia.',
  'narrative.cond_low_fuel.1': 'Le das un golpecito. Sigue parpadeando.',
  'narrative.cond_low_fuel.2': 'Vuelas con lo último del tanque.',
  'narrative.cond_low_fuel.choice.topOff': 'Hora de llenar los tanques.',
  'narrative.cond_hull_damage.0': 'Un gemido profundo recorre el casco.',
  'narrative.cond_hull_damage.1':
    'El parche de la última vez aguanta, pero por poco.',
  'narrative.cond_hull_damage.2': 'Un golpe más y estarás respirando vacío.',
  'narrative.cond_hull_damage.choice.repair':
    'Nota mental: buscar un muelle de reparaciones.',
  'narrative.cond_debt_free.0':
    'Te quedas mirando el balance. Lo lees otra vez.',
  'narrative.cond_debt_free.1': 'Cero. No debes nada.',
  'narrative.cond_debt_free.2':
    'El peso desaparece. Por primera vez desde que compraste esta nave, puedes respirar.',
  'narrative.cond_debt_free.3':
    'Quizá sea hora de ver qué oportunidades ofrecen las próximas estaciones.',
  'narrative.cond_debt_free.choice.free': 'Soy libre.',
  'narrative.passenger_complaint_comfort.0':
    'Quien viaja contigo se queja de lo estrecho de los camarotes.',
  'narrative.passenger_complaint_comfort.1':
    'Es evidente que la comodidad deja que desear.',
  'narrative.passenger_complaint_comfort.choice.apologize':
    'Pedir disculpas y ofrecer un refrigerio.',
  'narrative.passenger_complaint_comfort.choice.freighter':
    'Es un carguero, no un crucero.',
  'narrative.passenger_complaint_comfort.choice.ignore': 'Ignorar la queja.',
  'narrative.passenger_wealthy_tip.0':
    'Tu servicio impresiona a tu pasajera adinerada.',
  'narrative.passenger_wealthy_tip.1': 'Te ofrece una propina generosa.',
  'narrative.passenger_wealthy_tip.choice.accept': 'Aceptarla con elegancia.',
  'narrative.passenger_wealthy_tip.choice.decline': 'Rechazarla con cortesía.',
  'narrative.passenger_family_children.0':
    'Los niños se están poniendo inquietos.',
  'narrative.passenger_family_children.1':
    'Los padres te miran como pidiendo disculpas.',
  'narrative.passenger_family_children.choice.cockpit':
    'Enseñarles la cabina de mando.',
  'narrative.passenger_family_children.choice.snacks': 'Darles algo de picar.',
  'narrative.passenger_family_children.choice.ignore': 'No hacer caso.',
  'narrative.dock_barnards_pre_tanaka.0':
    'Preguntas por una ingeniera que trabaja en modificaciones de propulsores.',
  'narrative.dock_barnards_pre_tanaka.1':
    'Una técnica del muelle te mira de arriba abajo. “¿Tanaka? Sí, está aquí. Pero no habla con pilotos sin experiencia”.',
  'narrative.dock_barnards_pre_tanaka.2':
    '“Quiere pilotos que hayan visto el sector: que hayan pasado por suficientes puertos para demostrar que no van y vienen siempre por la misma ruta”.',
  'narrative.dock_barnards_pre_tanaka.choice.howMany':
    '“¿De cuántos puertos hablamos?”',
  'narrative.dock_barnards_pre_tanaka.choice.back': '“Volveré”.',
  'narrative.dock_barnards_pre_tanaka_followup.0':
    '“De más de los que llevas”. La técnica cuenta con los dedos.',
  'narrative.dock_barnards_pre_tanaka_followup.1':
    '“Visita más sistemas. Conoce la red. Se dará cuenta cuando te hayas ganado los galones”.',
  'narrative.dock_barnards_pre_tanaka_followup.choice.explore':
    '“Entendido. Primero exploraré un poco más”.',
  'narrative.tanaka_intro.0':
    'Una mujer con overol de ingeniera observa cómo atraca tu nave. Se acerca cuando sales de la esclusa.',
  'narrative.tanaka_intro.1':
    '“Propulsor Tanaka. Mark III, si no me equivoco{captainForm, select, masculine {, señor} feminine {, señora} other {}}”.',
  'narrative.tanaka_intro.2': 'Rodea tu nave pasando una mano por el casco.',
  'narrative.tanaka_intro.3':
    '“Soy Yuki Tanaka. Yo diseñé ese propulsor. Bueno, lo diseñó mi padre. Yo lo mejoré”.',
  'narrative.tanaka_intro.choice.goodDrive': '“Es un buen propulsor. Fiable”.',
  'narrative.tanaka_intro.choice.theTanaka':
    '“¿ESA Tanaka? He oído hablar de usted”.',
  'narrative.tanaka_intro.choice.whatWant': '“¿Qué quiere?”',
  'news.open': 'El canal de noticias cobra vida entre crujidos.',
  'news.close': 'La señal se disuelve en estática.',
  'news.listen': 'Seguir escuchando.',
  'news.off': 'Apagarlo.',
  'news.snippet.tradeDisputes':
    '“…continúan las disputas comerciales entre las colonias interiores y exteriores. Los precios de las materias primas siguen siendo volátiles…”',
  'news.snippet.solAssembly':
    '“…la Asamblea de Sol ha votado, por cuarta vez este año, aplazar la votación sobre si celebrar una votación…”',
  'news.snippet.altairChoir':
    '“…el coro del hábitat de Altair ganó el primer premio del Festival Interestelar de las Artes, aunque el jurado admite que el retraso de la transmisión hizo ‘interesante’ la ronda en vivo…”',
  'news.snippet.rossPark':
    '“…el primer parque público de Ross 154 ha abierto por todo lo alto. Tiene un árbol. El árbol ya tiene club de fans…”',
  'news.snippet.calendars':
    '“…les recordamos que el calendario estándar de las colonias exteriores y el de Sol siguen teniendo tres días de diferencia, y que ambos comités insisten en que el equivocado es el otro…”',
  'news.snippet.handball':
    '“…en deportes, los Cometas de Tau Ceti volvieron a perder en balonmano sin gravedad y suman ya cuarenta y un partidos perdidos seguidos. La afición describe al equipo como ‘constante’…”',
  'news.snippet.lowGravity':
    '“…los niños criados en hábitats de baja gravedad ya son oficialmente más altos que sus abuelos. Dicen que los sastres de las colonias exteriores están encantados…”',
  'news.snippet.lalandeFounding':
    '“…el asentamiento de Lalande 21185 celebra el quincuagésimo aniversario de su fundación. Sus habitantes lo festejan a la manera tradicional: quejándose de los recicladores de aire…”',
  'news.snippet.keychain':
    '“…un equipo de arqueología en la Tierra ha desenterrado el que podría ser el recuerdo de los vuelos espaciales más antiguo que se conserva: un llavero de plástico con forma de cohete…”',
  'news.snippet.cat':
    '“…un gato de hábitat de Wolf 359 ha sido elegido vicealcalde honorario. Su primer acto en el cargo fue tirar de la mesa el mazo ceremonial…”',
  'news.snippet.weather':
    '“…el tiempo dentro del anillo habitable de Ross 128 será cálido y ligeramente húmedo, como todos los días, porque el tiempo lo decide un comité…”',
  'news.snippet.dialect':
    '“…especialistas en lingüística informan de un nuevo dialecto entre las tripulaciones de largo recorrido. Consiste sobre todo en siglas y suspiros…”',
  'news.snippet.philharmonic':
    '“…la Filarmónica de Proción reanuda su temporada ahora que se han cambiado las juntas de presión de la sala de conciertos. Se ruega al público que deje de traer su propio casco…”',
  'news.snippet.safetyManual':
    '“…una encuesta revela que nueve de cada diez navegantes nunca han leído un manual de seguridad de principio a fin. El décimo escribió el manual…”',
  'news.snippet.nearby':
    '“…el Departamento de Normas de Sol ha publicado un documento de cuatrocientas páginas que define la palabra ‘cercano’…”',
  'news.snippet.oldestResident':
    '“…la residente más anciana de la Estrella de Kapteyn cumple hoy ciento doce años. Atribuye su larga vida a no haberse fiado jamás de una esclusa…”',
  'news.snippet.firstChild':
    '“…se conmemora el aniversario del primer nacimiento más allá de Sol. Aquella niña es hoy abuela y le gustaría que todo el mundo dejara de preguntarle por ello…”',
  'news.snippet.hullBreach':
    '“…la veterana serie ‘Brecha en el casco’ empieza su nonagésima temporada. La crítica señala que la nave ficticia ya se ha reconstruido más veces que cualquier nave real de la historia…”',
  'news.snippet.comet':
    '“…el club de astronomía aficionada de 70 Ophiuchi ha anunciado un nuevo cometa. Visto más de cerca, era una mancha en el telescopio. El club mantiene su anuncio…”',
  'news.snippet.postal':
    '“…un recordatorio del Servicio Postal de los Sistemas Interiores: los paquetes dirigidos simplemente a ‘las colonias’ se devolverán al remitente…”',
  'news.snippet.danceFestival':
    '“…Groombridge 1618 informa de una asistencia récord a su festival de danza en gravedad cero, y de un número récord de esguinces de tobillo en el camino de vuelta…”',
  'news.snippet.coffee':
    '“…según un estudio médico, los navegantes que beben café reciclado viven tanto como los que no. Solo que se les hace más largo…”',
  'news.snippet.oldestFreighter':
    '“…el carguero en activo más antiguo del espacio humano cumple ciento veinte años de servicio. Su dueña dice que el secreto es ‘paciencia, parches y negar la realidad’…”',
  'news.snippet.robot':
    '“…los alumnos de una escuela de estación han construido un robot funcional con chatarra del aula. Ya ha presentado una queja por la chatarra…”',
  'news.snippet.plugs':
    '“…tras años de conversaciones, las colonias interiores y exteriores han acordado una norma única para la forma de los enchufes. Ambas partes lo consideran una victoria…”',
  'news.snippet.longestShift':
    '“…una ingeniera de hábitat de Sirio ha batido el récord del turno continuo más largo: setenta y dos horas. Sus superiores investigan cómo, y también por qué…”',
  'news.snippet.vacuumOde':
    '“…poetas de todas las colonias exteriores compiten por escribir la oda definitiva al vacío. Las primeras propuestas se han descrito como ‘vacías’…”',
  'news.snippet.spaceSmell':
    '“…un nuevo estudio confirma que el espacio huele levemente a filete quemado y metal caliente. Varias cantinas de estación ya lo anuncian como sabor…”',
  'news.snippet.chess':
    '“…la final de ajedrez de Épsilon Eridani terminó en tablas después de que ambos finalistas se durmieran ante el tablero. La organización los ha declarado campeones a los dos y los ha mandado a casa…”',
  'news.snippet.signOff':
    '“…y para terminar: estén en el sistema que estén esta noche, alguien ahí fuera mira hacia su estrella y se pregunta cómo será…”',
  'event.mining_strike.name': 'Huelga minera',
  'event.mining_strike.description':
    'Los trabajadores están en huelga y escasean el mineral y el tritio',
  'event.medical_emergency.name': 'Emergencia médica',
  'event.medical_emergency.description':
    'Un brote exige medicamentos con urgencia',
  'event.festival.name': 'Festival cultural',
  'event.festival.description':
    'La celebración dispara la demanda de electrónica y grano',
};
export default ES;
