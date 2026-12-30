/** @fileoverview Spanish messages for shared components. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'components.customSelect.placeholder': '-- Elegir --',
  'components.customSelect.filter': 'Filtrar',
  'components.customSelect.noMatches': 'Sin resultados',
  'components.languageSelect.label': 'Idioma',
  'components.languageSelect.failed':
    'No se pudo cargar el idioma ({language}). Revisa tu conexión e inténtalo de nuevo. Si sigue fallando, recarga la página.',
  'components.captainName.label':
    '{captainForm, select, masculine {Nombre del capitán} feminine {Nombre de la capitana} other {Tu nombre de comandante}}',
  'components.captainName.hint':
    'Opcional, hasta {max, number} caracteres. Si lo dejas en blanco, te llamarán {captainForm, select, masculine {capitán} feminine {capitana} other {comandante}}.',
  'components.captainName.tooLong':
    'Ese nombre tiene {count, number} caracteres. Usa {max, number} como máximo.',
  'components.captainName.invalid':
    'Ese nombre tiene caracteres ocultos o de control. Escríbelo de nuevo o elige otro.',
  'components.captainName.save': 'Guardar el nombre',
  'components.captainName.saved': 'Nombre guardado.',
  'components.captainForm.label': '¿Cómo prefieres que se dirijan a ti?',
  'components.captainForm.neutral': 'Neutro',
  'components.captainForm.masculine': 'Formas masculinas (listo, seguro)',
  'components.captainForm.feminine': 'Formas femeninas (lista, segura)',
  'components.captainForm.hint':
    'Solo afecta a la forma en que el juego se refiere a ti. Puedes cambiarla cuando quieras.',
  'components.errorBoundary.heading': 'Algo salió mal',
  'components.errorBoundary.message':
    'Se produjo un error en la aplicación. Puedes recargar la página para recuperarla.',
  'components.errorBoundary.errorLabel': 'Error: ',
  'components.errorBoundary.componentStack': 'Pila de componentes',
  'components.errorBoundary.close': 'Cerrar',
  'components.errorBoundary.closeMessage':
    'No se pudo mostrar esta ventana. Ciérrala para seguir jugando.',
  'components.errorBoundary.mapMessage':
    'No se puede mostrar el mapa estelar. Necesita WebGL 2. Recarga el juego para volver a intentarlo. Si no funciona, actualiza tu navegador o activa la aceleración por hardware en su configuración. También puedes cerrar este mensaje y jugar sin el mapa.',
  'components.errorBoundary.reload': 'Recargar la aplicación',
  'components.modal.close': 'Cerrar la ventana',
  'components.confirmModal.title': 'Confirmar',
  'components.notification.dismiss': 'Cerrar la notificación',
};
export default ES;
