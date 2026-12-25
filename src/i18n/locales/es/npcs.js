/** @fileoverview Spanish NPC names, roles, stations, and tips. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'npc.nameWithRole': '{name} ({role})',
  'npc.chen_barnards.name': 'Wei Chen',
  'npc.chen_barnards.role': 'Estibadora',
  'npc.chen_barnards.station': 'Estación Bore 7',
  'npc.chen_barnards.tip.0':
    'Carga pesada se mueve en tránsito. Asegúrala bien.',
  'npc.chen_barnards.tip.1':
    'Tarifas de atraque cambian según estación. Sol y Alfa Centauri cobran caro.',
  'npc.chen_barnards.tip.2':
    'Hay comandantes que sobrecargan bodega. Mala idea en espacio agitado.',
  'npc.cole_sol.name': 'Marcus Cole',
  'npc.cole_sol.role': 'Usurero',
  'npc.cole_sol.station': 'Sol Central',
  'npc.cole_sol.tip.0':
    '{register, select, tu {Los intereses se acumulan. Paga antes cuando puedas.} other {Los intereses se acumulan. Pague antes cuando pueda.}}',
  'npc.cole_sol.tip.1':
    '{register, select, tu {El crédito es una herramienta. Úsalo con cabeza, no con desesperación.} other {El crédito es una herramienta. Úselo con cabeza, no con desesperación.}}',
  'npc.cole_sol.tip.2':
    'Hay comerciantes que se endeudan para mover cargas más grandes. Arriesgado, pero eficaz.',
  'npc.okonkwo_ross154.name': 'Padre Okonkwo',
  'npc.okonkwo_ross154.role': 'Capellán',
  'npc.okonkwo_ross154.station': 'Centro médico de Ross 154',
  'npc.okonkwo_ross154.tip.0':
    'Las estaciones de la frontera pagan los medicamentos más caros de lo que se cree. La compasión y el comercio no siempre están reñidos.',
  'npc.okonkwo_ross154.tip.1':
    'Muchos comerciantes desdeñan el grano por poco rentable. Pero los mineros hambrientos de los sistemas exteriores pagarán lo que haga falta.',
  'npc.okonkwo_ross154.tip.2':
    '{register, select, tu {Si has de llevar mercancía restringida, ten presente que las autoridades vigilan menos más allá de los sistemas centrales.} other {Si ha de llevar mercancía restringida, tenga presente que las autoridades vigilan menos más allá de los sistemas centrales.}}',
  'npc.whisper_sirius.name': 'Whisper',
  'npc.whisper_sirius.role': 'Traficante de información',
  'npc.whisper_sirius.station': 'Bolsa de Sirio',
  'npc.whisper_sirius.tip.0':
    'Proción está comprando mineral a precio alto esta semana.',
  'npc.whisper_sirius.tip.1':
    '{register, select, tu {Evita Tau Ceti. Las inspecciones han subido un 300 %.} other {Evite Tau Ceti. Las inspecciones han subido un 300 %.}}',
  'npc.whisper_sirius.tip.2':
    'Alguien en Ross 154 busca electrónica. Compra a lo grande.',
  'npc.vasquez_epsilon.name': 'Comandante Vasquez',
  'npc.vasquez_epsilon.role': 'Comerciante en retiro',
  'npc.vasquez_epsilon.station': 'Nodo Eridani',
  'npc.vasquez_epsilon.tip.0':
    'La Estrella de Barnard siempre necesita mineral. Es una estación minera, ya sabes.',
  'npc.vasquez_epsilon.tip.1':
    'Compra medicamentos en Sol y véndelos en Sirio. Gente rica. Pero ojo con la aduana: allí están restringidos.',
  'npc.vasquez_epsilon.tip.2':
    'La ruta de Proción es rentable, si puedes pagar el combustible.',
  'npc.kim_tau_ceti.name': 'Dra. Sarah Kim',
  'npc.kim_tau_ceti.role': 'Administradora de la estación',
  'npc.kim_tau_ceti.station': 'Estación Tau Ceti',
  'npc.kim_tau_ceti.tip.0':
    '{register, select, tu {Aquí la aduana es estricta. Mantén exacto tu manifiesto de carga.} other {Aquí la aduana es estricta. Mantenga exacto su manifiesto de carga.}}',
  'npc.kim_tau_ceti.tip.1':
    'Los precios de los medicamentos son estables en Ross 154. Conviene para planificar.',
  'npc.kim_tau_ceti.tip.2':
    '{register, select, tu {El consumo de combustible importa en las rutas largas. Mejora tu motor.} other {El consumo de combustible importa en las rutas largas. Mejore su motor.}}',
  'npc.rodriguez_procyon.name': '“Rusty” Rodriguez',
  'npc.rodriguez_procyon.role': 'Mecánico',
  'npc.rodriguez_procyon.station': 'Depósito de Proción',
  'npc.rodriguez_procyon.tip.0':
    'No dejes que el casco te baje del 50 %. Después de eso, repararlo sale carísimo.',
  'npc.rodriguez_procyon.tip.1':
    'El desgaste del motor no es ningún cuento. Guarda dinero para mantenimiento.',
  'npc.rodriguez_procyon.tip.2':
    'El soporte vital es crítico. Nunca te saltes esas reparaciones.',
  'npc.osman_luyten.name': 'Zara Osman',
  'npc.osman_luyten.role': 'Comerciante',
  'npc.osman_luyten.station': 'Puesto avanzado de Luyten',
  'npc.osman_luyten.tip.0':
    'Compra barato en las estaciones mineras, vende caro en los sistemas ricos.',
  'npc.osman_luyten.tip.1':
    'La electrónica es lo que mejor margen deja, si te alcanza el capital. Aunque no es legal en todas partes.',
  'npc.osman_luyten.tip.2':
    'Ojo con los eventos económicos. Ponen los precios patas arriba.',
  'npc.kowalski_alpha_centauri.name': 'Jefe de estación Kowalski',
  'npc.kowalski_alpha_centauri.role': 'Jefe de estación',
  'npc.kowalski_alpha_centauri.station': 'Estación Centauri',
  'npc.kowalski_alpha_centauri.tip.0':
    'Alfa Centauri es un nodo. Buen sitio para comprar y vender casi de todo.',
  'npc.kowalski_alpha_centauri.tip.1':
    'Pasa mucho tráfico por aquí. Los precios son competitivos.',
  'npc.kowalski_alpha_centauri.tip.2':
    '{register, select, tu {Ten la nave en buen estado. Aquí hay normas.} other {Tenga la nave en buen estado. Aquí hay normas.}}',
  'npc.liu_wolf359.name': '“Lucky” Liu',
  'npc.liu_wolf359.role': 'Apostador',
  'npc.liu_wolf359.station': 'Estación Wolf 359',
  'npc.liu_wolf359.tip.0':
    'A veces hay que arriesgarse. Apuesta grande, premio grande.',
  'npc.liu_wolf359.tip.1':
    'Me hablaron de un transporte con mucho en juego. ¿Te interesa?',
  'npc.liu_wolf359.tip.2':
    'No juegues siempre a lo seguro. La fortuna favorece a los audaces.',
  'npc.tanaka_barnards.name': 'Yuki Tanaka',
  'npc.tanaka_barnards.role': 'Ingeniera',
  'npc.tanaka_barnards.station': 'Estación Bore 7',
  'npc.tanaka_barnards.tip.0':
    '{register, select, tu {Tu propulsor rinde más cuando la integridad del casco es alta. Una nave dañada gasta combustible en compensar la resistencia estructural.} other {Su propulsor rinde más cuando la integridad del casco es alta. Una nave dañada gasta combustible en compensar la resistencia estructural.}}',
  'npc.tanaka_barnards.tip.1':
    'La red de agujeros de gusano tiene patrones. Algunas rutas tienen menos tráfico: hay menos piratas, pero también menos opciones de rescate.',
  'npc.tanaka_barnards.tip.2':
    '{register, select, tu {Los repuestos son baratos en los sistemas centrales, donde se fabrican. Cuanto más te alejas, más cuestan.} other {Los repuestos son baratos en los sistemas centrales, donde se fabrican. Cuanto más se aleja uno, más cuestan.}}',
  'npc.yumi_delta_pavonis.name': 'Yumi Tanaka',
  'npc.yumi_delta_pavonis.role': 'Directora de la colonia',
  'npc.yumi_delta_pavonis.station': 'Colonia de Delta Pavonis',
  'npc.yumi_delta_pavonis.tip.0':
    'Los créditos finales ya pasaron. Aquí no queda literalmente nada que hacer.',
};
export default ES;
