/** @fileoverview Spanish messages for the code viewer. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'matrix.open': 'Entrar en Matrix',
  'matrix.back': 'Volver al juego',
  'matrix.up': 'Subir',
  'matrix.loading': 'Cargando el código…',
  'matrix.failed':
    'No se pudo descargar el visor del código. Revisa tu conexión, vuelve al juego y ábrelo otra vez. Si tampoco funciona, recarga la página: tu partida está guardada.',
  'matrix.trail.label': 'Dónde estás',
  'matrix.trail.top': 'Código',
  'matrix.trail.source': 'Código fuente',
  'matrix.region.encounters.name': 'Encuentros',
  'matrix.region.people.name': 'Personas e historias',
  'matrix.region.travel.name': 'Mapa estelar y viajes',
  'matrix.region.trade.name': 'Comercio y nave',
  'matrix.region.language.name': 'Idioma y sonido',
  'matrix.region.state.name': 'Estado del juego y partidas guardadas',
  'matrix.region.rules.name': 'Reglas y herramientas',
  'matrix.region.screens.name': 'Pantallas y controles',
  'matrix.top.heading': 'El código de este juego',
  'matrix.top.intro':
    'Este es el código del juego que estás jugando. Cada estrella es un archivo, y cuanto más largo es el archivo, más grande es la estrella. Elige una región para ver sus archivos, y luego un archivo para ver qué hace, de qué depende y qué tan bien probado está. O qué tan mal.',
  'matrix.top.beams':
    'Los haces no son agujeros de gusano. Muestran qué regiones dependen unas de otras: cuanto más grueso es el haz, más enlaces hay entre sus archivos.',
  'matrix.top.source':
    'Son las cifras del propio proyecto, y no deberías tener que creerlas a ciegas. Se midieron al compilar esta versión. Ejecuta “make cover” en una copia del código para comprobar por tu cuenta la cobertura y los resultados de las pruebas.',
  'matrix.figures': 'Cifras',
  'matrix.figure.files': 'Archivos de código',
  'matrix.figure.testFiles': 'Archivos de pruebas',
  'matrix.figure.coverage': 'Cobertura de instrucciones',
  'matrix.figure.decisions': 'Decisiones de diseño registradas',
  'matrix.figure.untested': 'Archivos que ninguna prueba importa directamente',
  'matrix.figure.untestedNote':
    'Eso no significa que no estén probados. Muchos se prueban a través de los archivos que los usan.',
  'matrix.figure.lines': 'Líneas',
  'matrix.figure.notMeasured': 'Sin medir',
  'matrix.figure.notMeasuredBuild': 'Sin medir en esta versión',
  'matrix.figure.unmeasured':
    '{count, plural, one {# archivo no se midió y no se cuenta.} other {# archivos no se midieron y no se cuentan.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# línea} other {# líneas}}',
  'matrix.fileCount': '{count, plural, one {# archivo} other {# archivos}}',
  'matrix.linkCount': '{count, plural, one {# enlace} other {# enlaces}}',
  'matrix.weak.leastCovered': 'Archivos con menos cobertura',
  'matrix.weak.notMeasured':
    'La cobertura no se midió en esta versión, así que aquí no hay nada honesto que mostrar.',
  'matrix.weak.largest': 'Archivos más grandes',
  'matrix.regions': 'Regiones',
  'matrix.decisions': 'Decisiones de diseño',
  'matrix.issues': 'Problemas conocidos',
  'matrix.issues.backlog': 'Lista principal de pendientes',
  'matrix.issues.reviews': 'Hallazgos de las revisiones de código',
  'matrix.issues.reviewsNote':
    'Nadie los ha comprobado. Algunos pueden ser erróneos, y otros pueden estar desactualizados.',
  'matrix.region.files': 'Archivos',
  'matrix.region.links': 'Regiones enlazadas',
  'matrix.region.noLinks': 'Ninguna otra región.',
  'matrix.file.uses': 'Usa',
  'matrix.file.usedBy': 'Lo usan',
  'matrix.file.noLinks': 'Ningún archivo de este mapa.',
  'matrix.file.tests': 'Pruebas que lo importan',
  'matrix.file.noTests':
    'Ninguna prueba importa este archivo directamente. Eso no significa que no esté probado, porque las pruebas pueden llegar a él a través de los archivos que lo usan.',
  'matrix.region.encounters.about':
    'Piratas, inspecciones de aduana, averías y llamadas de socorro. Este código decide cuándo ocurren, qué puedes hacer al respecto y cuánto te cuesta.',
  'matrix.region.people.about':
    'Las personas que conoces, lo que dicen y ofrecen, y los trabajos que aceptas. Las historias que recorren el juego también están aquí.',
  'matrix.region.travel.about':
    'Las estrellas, los agujeros de gusano que las unen, el mapa en 3D y lo que pasa cuando saltas.',
  'matrix.region.trade.about':
    'Comprar, vender, la carga y esa deuda que intentas pagar. Tu nave también está aquí: combustible, reparaciones y mejoras.',
  'matrix.region.language.about':
    'Así es como el juego habla inglés, francés, alemán, español, portugués, indonesio, chino, japonés y ruso. De aquí salen también todos los sonidos.',
  'matrix.region.state.about':
    'Todo lo que el juego recuerda de ti, junto con el código que lo guarda, lo carga y lo repara cuando algo sale mal.',
  'matrix.region.rules.about':
    'Pequeñas herramientas y reglas en las que se apoya el resto del juego, como el calendario y un azar que se puede repetir exactamente.',
  'matrix.region.screens.about':
    'La pantalla de título, los paneles y los botones, junto con el código que decide qué pantalla deberías estar viendo.',
  'matrix.source.open': 'Leer el código fuente',
  'matrix.source.loading': 'Cargando el archivo…',
  'matrix.source.failed':
    'No se pudo descargar este archivo. Revisa tu conexión, sube un nivel y ábrelo otra vez. Si tampoco funciona, recarga la página: tu partida está guardada.',
  'matrix.source.width': 'Ancho del código fuente',
  'matrix.sphere.failed':
    'Este navegador no puede dibujar la vista en 3D. Todo lo que hay en ella está también aquí, en el texto.',
};
export default ES;
