/** @fileoverview Spanish messages for the starmap and system panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'navigation.starMap.label':
    'Mapa estelar 3D — usa las flechas para girar y las teclas más y menos para acercar o alejar',
  'navigation.rotationSpeed.valueText':
    '{value, plural, =0 {Desactivada} one {# grado por segundo} other {# grados por segundo}}',
  'navigation.cameraControls.github': 'GitHub',
  'navigation.cameraControls.achievements': 'Logros',
  'navigation.cameraControls.toggleSettings': 'Mostrar u ocultar los ajustes',
  'navigation.cameraControls.settings': 'Ajustes',
  'navigation.cameraControls.starRotation': 'Rotación de estrellas',
  'navigation.cameraControls.boundary': 'Límite',
  'navigation.cameraControls.regions': 'Regiones',
  'navigation.cameraControls.antimatter': 'Antimateria',
  'navigation.cameraControls.jumpWarnings': 'Avisos de salto',
  'navigation.cameraControls.stations3d': 'Estaciones en 3D (experimental)',
  'navigation.stations3dCrashed':
    'El juego se cerró de forma inesperada mientras dibujaba una estación en 3D, así que las estaciones en 3D están ahora desactivadas. Puedes volver a activarlas en los ajustes.',
  'navigation.cameraControls.findStar': 'Buscar estrella',
  'navigation.cameraControls.findStarSystem': 'Buscar un sistema estelar',
  'navigation.cameraControls.zoomIn': 'Acercar',
  'navigation.cameraControls.zoomOut': 'Alejar',
  'navigation.cameraControls.instructions': 'Instrucciones',
  'navigation.mobileToolbar.label': 'Controles del mapa estelar',
  'navigation.mobileToolbar.zoomOut': 'Alejar',
  'navigation.mobileToolbar.zoomIn': 'Acercar',
  'navigation.mobileToolbar.findPlaceholder': 'Buscar…',
  'navigation.mobileToolbar.findStar': 'Buscar estrella',
  'navigation.regionLegend.label': 'Regiones',
  'navigation.regionLegend.untinted': '{region} (o sin región)',
  'navigation.systemPanel.stars': 'Estrellas:',
  'navigation.systemPanel.starEntry': '{name}: {type}, {kind}',
  'navigation.systemPanel.jumpFailed': 'Salto fallido: {reason}',
  'navigation.systemPanel.jumpError': 'Algo salió mal durante el salto.',
  'navigation.systemPanel.close': 'Cerrar el panel del sistema {name}',
  'navigation.systemPanel.spectralClass': 'Clase espectral:',
  'navigation.systemPanel.spectralValue': '{type} ({kind})',
  'navigation.systemPanel.wormholes': 'Agujeros de gusano:',
  'navigation.systemPanel.distanceFromSol': 'Distancia a Sol:',
  'navigation.systemPanel.region.label': 'Región:',
  'navigation.systemPanel.region':
    '{region}: {character}. Descuento regional: {cheap}. Recargo regional: {dear}.',
  'navigation.systemPanel.securityLevel': 'Nivel de seguridad:',
  'navigation.systemPanel.dangerZone':
    '{zone, select, safe {Seguro} contested {Disputado} dangerous {Peligroso} other {{zone}}}',
  'navigation.systemPanel.station': 'Estación:',
  'navigation.systemPanel.stationAvailable': 'Disponible',
  'navigation.systemPanel.stationNone': 'Ninguna',
  'navigation.systemPanel.network': 'Red:',
  'navigation.systemPanel.onNetwork':
    'Conectado a la red de agujeros de gusano',
  'navigation.systemPanel.offNetwork': 'Fuera de la red de agujeros de gusano',
  'navigation.systemPanel.jumpDistance': 'Distancia del salto:',
  'navigation.systemPanel.fuelCost': 'Costo de combustible:',
  'navigation.systemPanel.jumpTime': 'Duración del salto:',
  'navigation.systemPanel.customsChance': 'Inspección de aduana:',
  'navigation.systemPanel.onArrival': 'Al llegar:',
  'navigation.systemPanel.arrivalCondition':
    '{system} {now, number}\u00a0% → {after, number}\u00a0%',
  'navigation.systemPanel.arrivalCritical':
    '{system} {now, number}\u00a0% → {after, number}\u00a0% (crítico)',
  'navigation.systemPanel.jump': 'Saltar al sistema',
  'navigation.systemPanel.connections': 'Conexiones por agujero de gusano',
  'navigation.systemPanel.noConnections':
    'Sin conexiones por agujero de gusano',
  'navigation.systemPanel.eventAt': '{event} — {system}',
};
export default ES;
