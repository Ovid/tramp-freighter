/** @fileoverview French messages for the starmap and system panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'navigation.starMap.label':
    'Carte stellaire 3D — flèches pour pivoter, plus et moins pour zoomer',
  'navigation.rotationSpeed.valueText':
    '{value, plural, =0 {Arrêtée} one {# degré par seconde} other {# degrés par seconde}}',
  'navigation.cameraControls.github': 'GitHub',
  'navigation.cameraControls.achievements': 'Succès',
  'navigation.cameraControls.toggleSettings': 'Afficher les réglages',
  'navigation.cameraControls.settings': 'Réglages',
  'navigation.cameraControls.starRotation': 'Rotation des étoiles',
  'navigation.cameraControls.boundary': 'Limite',
  'navigation.cameraControls.regions': 'Régions',
  'navigation.cameraControls.antimatter': 'Antimatière',
  'navigation.cameraControls.jumpWarnings': 'Alertes de saut',
  'navigation.cameraControls.stations3d': 'Stations en 3D (expérimental)',
  'navigation.stations3dCrashed':
    'Le jeu s’est fermé de façon inattendue pendant l’affichage d’une station en 3D. Les stations en 3D sont donc désactivées. Vous pouvez les réactiver dans les réglages.',
  'navigation.cameraControls.findStar': 'Trouver une étoile',
  'navigation.cameraControls.findStarSystem': 'Trouver un système stellaire',
  'navigation.cameraControls.zoomIn': 'Zoom avant',
  'navigation.cameraControls.zoomOut': 'Zoom arrière',
  'navigation.cameraControls.instructions': 'Instructions',
  'navigation.mobileToolbar.label': 'Commandes de la carte stellaire',
  'navigation.mobileToolbar.zoomOut': 'Zoom arrière',
  'navigation.mobileToolbar.zoomIn': 'Zoom avant',
  'navigation.mobileToolbar.findPlaceholder': 'Chercher…',
  'navigation.mobileToolbar.findStar': 'Trouver une étoile',
  'navigation.regionLegend.label': 'Régions',
  'navigation.regionLegend.untinted': '{region} (ou sans région)',
  'navigation.systemPanel.stars': 'Étoiles :',
  'navigation.systemPanel.starEntry': '{name} : {type}, {kind}',
  'navigation.systemPanel.jumpFailed': 'Échec du saut : {reason}',
  'navigation.systemPanel.jumpError':
    'Un problème est survenu pendant le saut.',
  'navigation.systemPanel.close': 'Fermer le panneau {name}',
  'navigation.systemPanel.spectralClass': 'Classe spectrale :',
  'navigation.systemPanel.spectralValue': '{type} ({kind})',
  'navigation.systemPanel.wormholes': 'Trous de ver :',
  'navigation.systemPanel.distanceFromSol': 'Distance de Sol :',
  'navigation.systemPanel.region.label': 'Région :',
  'navigation.systemPanel.region':
    '{region} : {character}. Remise régionale : {cheap}. Majoration régionale : {dear}.',
  'navigation.systemPanel.securityLevel': 'Niveau de sécurité :',
  'navigation.systemPanel.dangerZone':
    '{zone, select, safe {Sûr} contested {Contesté} dangerous {Dangereux} other {{zone}}}',
  'navigation.systemPanel.station': 'Station :',
  'navigation.systemPanel.stationAvailable': 'Disponible',
  'navigation.systemPanel.stationNone': 'Aucune',
  'navigation.systemPanel.network': 'Réseau :',
  'navigation.systemPanel.onNetwork': 'Relié au réseau de trous de ver',
  'navigation.systemPanel.offNetwork': 'Hors du réseau de trous de ver',
  'navigation.systemPanel.jumpDistance': 'Distance du saut :',
  'navigation.systemPanel.fuelCost': 'Coût en carburant :',
  'navigation.systemPanel.jumpTime': 'Durée du saut :',
  'navigation.systemPanel.customsChance': 'Contrôle douanier :',
  'navigation.systemPanel.onArrival': 'À l’arrivée :',
  'navigation.systemPanel.arrivalCondition':
    '{system} {now, number} % → {after, number} %',
  'navigation.systemPanel.arrivalCritical':
    '{system} {now, number} % → {after, number} % (critique)',
  'navigation.systemPanel.jump': 'Sauter vers le système',
  'navigation.systemPanel.connections': 'Liaisons par trou de ver',
  'navigation.systemPanel.noConnections': 'Aucune liaison par trou de ver',
  'navigation.systemPanel.eventAt': '{event} — {system}',
};
export default FR;
