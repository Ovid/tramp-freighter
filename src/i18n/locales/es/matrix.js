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
    'Todo lo que estás jugando, en un mapa. Elige una región para ver sus archivos, y un archivo para ver qué hace, con qué se conecta y qué tan bien probado está.',
  'matrix.top.source':
    'Son las cifras del propio proyecto, medidas al compilar esta versión. Ejecuta “make cover” en una copia del código para reproducir la cobertura y los resultados de las pruebas.',
  'matrix.figures': 'Cifras',
  'matrix.figure.files': 'Archivos de código',
  'matrix.figure.testFiles': 'Archivos de pruebas',
  'matrix.figure.coverage': 'Cobertura de instrucciones',
  'matrix.figure.decisions': 'Decisiones de diseño registradas',
  'matrix.figure.untested': 'Archivos que ninguna prueba importa directamente',
  'matrix.figure.untestedNote':
    'Eso no significa que no estén probados: muchos se prueban a través de los archivos que los usan.',
  'matrix.figure.lines': 'Líneas',
  'matrix.figure.notMeasured': 'Sin medir',
  'matrix.figure.notMeasuredBuild': 'Sin medir en esta versión',
  'matrix.figure.unmeasured':
    '{count, plural, one {# archivo no se midió y no se cuenta.} other {# archivos no se midieron y no se cuentan.}}',
  'matrix.number': '{value, number}',
  'matrix.lines': '{count, plural, one {# línea} other {# líneas}}',
  'matrix.fileCount': '{count, plural, one {# archivo} other {# archivos}}',
  'matrix.weak.leastCovered': 'Archivos con menos cobertura',
  'matrix.weak.notMeasured': 'La cobertura no se midió en esta versión.',
  'matrix.weak.largest': 'Archivos más grandes',
  'matrix.regions': 'Regiones',
  'matrix.decisions': 'Decisiones de diseño',
  'matrix.issues': 'Problemas conocidos',
  'matrix.issues.backlog': 'Lista principal de pendientes',
  'matrix.issues.reviews': 'Hallazgos de las revisiones de código',
  'matrix.issues.reviewsNote':
    'Están sin comprobar y pueden estar desactualizados.',
  'matrix.region.files': 'Archivos',
  'matrix.file.uses': 'Usa',
  'matrix.file.usedBy': 'Lo usan',
  'matrix.file.noLinks': 'Ningún archivo del juego.',
  'matrix.file.tests': 'Pruebas que lo importan',
  'matrix.file.noTests':
    'Ninguna prueba lo importa directamente. Eso no significa que no esté probado: las pruebas pueden llegar a él a través de los archivos que lo usan.',
  'matrix.region.encounters.about':
    'Piratas, inspecciones de aduana, averías y llamadas de auxilio: cuándo ocurren, qué puedes hacer y cuánto cuesta.',
  'matrix.region.people.about':
    'Las personas que conoces, lo que dicen y ofrecen, los trabajos que aceptas y las historias que recorren el juego.',
  'matrix.region.travel.about':
    'Las estrellas, los agujeros de gusano que las unen, el mapa en 3D y los saltos que haces en él.',
  'matrix.region.trade.about':
    'Comprar y vender, la carga, el dinero y las deudas, y todo lo de tu nave: combustible, reparaciones y mejoras.',
  'matrix.region.language.about':
    'Mostrar el juego en inglés, francés o español, y producir sus sonidos.',
  'matrix.region.state.about':
    'Lo que el juego recuerda de ti, y cómo lo guarda, lo carga y lo repara.',
  'matrix.region.rules.about':
    'Pequeñas herramientas y reglas que comparte el resto del juego, como el azar repetible y el calendario.',
  'matrix.region.screens.about':
    'La pantalla de título, los paneles y botones, y el código que te muestra la pantalla correcta.',
  'matrix.source.open': 'Leer el código fuente',
  'matrix.source.loading': 'Cargando el archivo…',
  'matrix.source.failed':
    'No se pudo descargar este archivo. Revisa tu conexión, sube un nivel y ábrelo otra vez.',
  'matrix.sphere.failed':
    'Este navegador no puede dibujar la vista en 3D. Todo lo que muestra está también aquí, en el texto.',
};
export default ES;
