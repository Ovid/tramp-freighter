/** @fileoverview Spanish messages for the captain's briefing. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'instructions.modal.title':
    '{captainForm, select, masculine {Informe para el capitán} feminine {Informe para la capitana} other {Informe de mando}}',
  'instructions.goal.heading': 'Tu objetivo',
  'instructions.goal.retire':
    'Llevas años transportando carga por las rutas de agujeros de gusano del Sector Sol. Los malos negocios, los encuentros difíciles y el costo implacable de mantener una nave en marcha te han pasado factura. {captainForm, select, masculine {Estás cansado} feminine {Estás cansada} other {El cansancio pesa}}. Solo quieres créditos suficientes para retirarte a un lugar tranquilo y no volver a ver un manifiesto de carga en tu vida.',
  'instructions.goal.debt':
    'Solo hay un problema: le debes cien mil créditos a Marcus Cole, y la paciencia no es lo suyo. Los intereses corren. Te conviene revisar el menú {finance} en cualquier estación antes de que las condiciones te sorprendan.',
  'instructions.goal.reputation':
    'Comercia con cabeza, paga la deuda y lábrate una reputación. Los comerciantes que más duran por aquí no solo son ricos: conocen a la gente adecuada. Corren rumores de rutas más allá de las conocidas, pero nadie va a contárselas a {captainForm, select, masculine {un desconocido} feminine {una desconocida} other {alguien de fuera}}. Gánate el sitio.',
  'instructions.goal.clearDebt':
    'Salda tu deuda y puede que el sector tenga {more}.',
  'instructions.goal.clearDebtMore': 'más que ofrecer de lo que esperas',
  'instructions.goal.cargo':
    'Tu bodega lleva 20 unidades de grano: suficiente para empezar, pero las materias primas como el grano y el mineral dejan poco margen. El dinero de verdad está en los productos manufacturados: {electronics}, {parts}, {medicine}. Algunos sistemas restringen ciertas mercancías, y la aduana puede confiscarlas y multarte con más de lo que tienes, así que busca la marca {restricted} antes de comprar y revisa el panel del sistema antes de saltar. Tu {manifest} te mostrará lo que transportas.',
  'instructions.goal.electronics': 'electrónica',
  'instructions.goal.parts': 'repuestos',
  'instructions.goal.medicine': 'medicamentos',
  'instructions.navigation.heading': 'Navegación',
  'instructions.navigation.travel':
    'El mapa estelar muestra 135 estrellas reales en 99 sistemas, conectados por agujeros de gusano. Para viajar, pulsa el botón {systemInfo} del panel de acceso rápido: verás los detalles del sistema, sus conexiones por agujero de gusano y la opción de saltar a él. Cada salto gasta combustible y hace avanzar el tiempo.',
  'instructions.navigation.buttons':
    'El botón de la medalla muestra tus {achievements}. El botón del engranaje abre los {settings}.',
  'instructions.ship.heading': 'Tu nave',
  'instructions.ship.defaultName': 'Tu nave',
  'instructions.ship.quirks':
    '{shipName} es de segunda mano: un carguero Tanaka Mark III. Toda nave usada tiene sus peculiaridades: quizá apenas gasta combustible, quizá se maneja como un ladrillo. Consulta {shipStatus} para ver cuáles trae la tuya.',
  'instructions.ship.wear':
    'Cada salto desgasta la nave, y los sistemas gastados se desgastan más rápido. Con un 20\u00a0% o menos, un sistema está en estado crítico: repáralo antes de volver a saltar. Si el casco, el motor o el soporte vital llegan al 0\u00a0%, la nave se pierde. En una partida normal te rescatan, pero pierdes la carga, los trabajos y tres semanas, y Cole suma el remolque a tu deuda. En una partida difícil mueres, y la partida guardada se borra.',
  'instructions.stations.heading': 'Estaciones',
  'instructions.stations.dock':
    'Cuando estés en un sistema con estación, pulsa el botón {dock} del panel de acceso rápido para subir a bordo. Allí puedes comerciar, cargar combustible y reparar la nave. Cada sistema tiene precios distintos: compra barato y vende caro.',
  'instructions.stations.infoBroker':
    'El servicio {infoBroker} vende informes de mercado: rumores y precios de los sistemas cercanos. Vale lo que cuesta si quieres comerciar con cabeza en vez de volar a ciegas.',
  'instructions.stations.jobBoard':
    'El {jobBoard} ofrece transportes de carga y contratos de pasajeros. Los trabajos se pagan a la entrega y no cuestan nada por adelantado: un buen ingreso extra además del comercio.',
  'instructions.stations.people':
    'Habla con la {people} de las estaciones. Cultiva esas relaciones y te darán consejos, te ofrecerán favores y te abrirán puertas que no sabías que existían.',
  'instructions.stations.peopleLabel': 'gente',
  'instructions.science.heading': 'La ciencia',
  'instructions.science.realStars':
    'Las estrellas de este juego son sistemas reales a menos de 20 años luz de Sol. Sus colores y tamaños relativos son tan exactos como pudimos hacerlos, con un tamaño mínimo para que las más pequeñas sigan siendo visibles. La mayoría son enanas rojas, demasiado tenues para verse a simple vista. Hasta la llegada de la astronomía moderna, ni siquiera sabíamos que existían.',
  'instructions.science.catalogue':
    'Nuestro mapa partió de un catálogo estelar antiguo, anterior a que el telescopio espacial Gaia midiera las distancias estelares con mucha más precisión. Desde entonces hemos añadido 18 vecinas que estudios más recientes situaron a menos de 20 años luz, casi todas enanas marrones demasiado frías y tenues para haberlas detectado antes. Gaia también sacó a tres de nuestras estrellas del límite de los 20 años luz: LP 944-20 está en realidad a unos 21 años luz de Sol, Wolf 1481 a unos 20,4 y L 674-15 a unos 26,5. Las dejamos donde las ponían los mapas antiguos. Los mapas se vuelven a dibujar; una buena ruta comercial es más difícil de encontrar.',
  'instructions.science.antimatter':
    'La vista de antimateria del menú de ajustes simplemente invierte los colores. En realidad, un universo de antimateria probablemente se vería casi igual que el nuestro: al fin y al cabo, la luz es su propia antipartícula. La diferencia es que, si de verdad estuvieras allí, cada átomo de tu cuerpo se aniquilaría al menor contacto. Así que disfruta la vista desde este lado.',
};
export default ES;
