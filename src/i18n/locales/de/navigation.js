/** @fileoverview German messages for the starmap and system panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'navigation.starMap.label':
    '3D-Sternenkarte – mit den Pfeiltasten drehen, mit Plus und Minus zoomen',
  'navigation.rotationSpeed.valueText':
    '{value, plural, =0 {Aus} one {# Grad pro Sekunde} other {# Grad pro Sekunde}}',
  'navigation.cameraControls.github': 'GitHub',
  'navigation.cameraControls.achievements': 'Erfolge',
  'navigation.cameraControls.toggleSettings':
    'Einstellungen ein- oder ausblenden',
  'navigation.cameraControls.settings': 'Einstellungen',
  'navigation.cameraControls.starRotation': 'Rotation',
  'navigation.cameraControls.boundary': 'Grenze',
  'navigation.cameraControls.regions': 'Regionen',
  'navigation.cameraControls.antimatter': 'Antimaterie',
  'navigation.cameraControls.jumpWarnings': 'Sprungwarnungen',
  'navigation.cameraControls.stations3d': '3D-Stationen (experimentell)',
  'navigation.stations3dCrashed':
    'Das Spiel wurde unerwartet beendet, während es eine 3D-Station gezeichnet hat. Deshalb sind die 3D-Stationen jetzt ausgeschaltet. Du kannst sie in den Einstellungen wieder einschalten.',
  'navigation.cameraControls.findStar': 'Stern suchen',
  'navigation.cameraControls.findStarSystem': 'Sternsystem suchen',
  'navigation.cameraControls.zoomIn': 'Vergrößern',
  'navigation.cameraControls.zoomOut': 'Verkleinern',
  'navigation.cameraControls.instructions': 'Anleitung',
  'navigation.mobileToolbar.label': 'Steuerung der Sternenkarte',
  'navigation.mobileToolbar.zoomOut': 'Verkleinern',
  'navigation.mobileToolbar.zoomIn': 'Vergrößern',
  'navigation.mobileToolbar.findPlaceholder': 'Suchen\u00a0…',
  'navigation.mobileToolbar.findStar': 'Stern suchen',
  'navigation.regionLegend.label': 'Regionen',
  'navigation.regionLegend.untinted': '{region} (oder keine Region)',
  'navigation.systemPanel.stars': 'Sterne:',
  'navigation.systemPanel.starEntry': '{name}: {type}, {kind}',
  'navigation.systemPanel.jumpFailed': 'Sprung gescheitert: {reason}',
  'navigation.systemPanel.jumpError': 'Beim Sprung ist etwas schiefgegangen.',
  'navigation.systemPanel.close': 'Systemansicht {name} schließen',
  'navigation.systemPanel.spectralClass': 'Spektralklasse:',
  'navigation.systemPanel.spectralValue': '{type} ({kind})',
  'navigation.systemPanel.wormholes': 'Wurmlöcher:',
  'navigation.systemPanel.distanceFromSol': 'Entfernung zu Sol:',
  'navigation.systemPanel.region.label': 'Region:',
  'navigation.systemPanel.region':
    '{region}: {character}. Regionaler Rabatt: {cheap}. Regionaler Aufschlag: {dear}.',
  'navigation.systemPanel.securityLevel': 'Sicherheitsstufe:',
  'navigation.systemPanel.dangerZone':
    '{zone, select, safe {Sicher} contested {Umkämpft} dangerous {Gefährlich} other {{zone}}}',
  'navigation.systemPanel.station': 'Station:',
  'navigation.systemPanel.stationAvailable': 'Vorhanden',
  'navigation.systemPanel.stationNone': 'Keine',
  'navigation.systemPanel.network': 'Netz:',
  'navigation.systemPanel.onNetwork': 'Am Wurmlochnetz',
  'navigation.systemPanel.offNetwork': 'Nicht am Wurmlochnetz',
  'navigation.systemPanel.jumpDistance': 'Sprungdistanz:',
  'navigation.systemPanel.fuelCost': 'Treibstoffverbrauch:',
  'navigation.systemPanel.jumpTime': 'Sprungdauer:',
  'navigation.systemPanel.customsChance': 'Zollkontrolle:',
  'navigation.systemPanel.onArrival': 'Bei Ankunft:',
  'navigation.systemPanel.arrivalCondition':
    '{system} {now, number}\u00a0% → {after, number}\u00a0%',
  'navigation.systemPanel.arrivalCritical':
    '{system} {now, number}\u00a0% → {after, number}\u00a0% (kritisch)',
  'navigation.systemPanel.jump': 'Ins System springen',
  'navigation.systemPanel.connections': 'Wurmlochverbindungen',
  'navigation.systemPanel.noConnections': 'Keine Wurmlochverbindungen',
  'navigation.systemPanel.eventAt': '{event}: {system}',
};
export default DE;
