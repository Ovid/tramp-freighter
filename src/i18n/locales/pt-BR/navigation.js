/** @fileoverview Brazilian Portuguese messages for the starmap and system panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const PT_BR = {
  'navigation.starMap.label':
    'Mapa estelar 3D — use as setas para girar e as teclas mais e menos para o zoom',
  'navigation.rotationSpeed.valueText':
    '{value, plural, =0 {Desligada} one {# grau por segundo} other {# graus por segundo}}',
  'navigation.cameraControls.github': 'GitHub',
  'navigation.cameraControls.achievements': 'Conquistas',
  'navigation.cameraControls.toggleSettings':
    'Mostrar ou ocultar as configurações',
  'navigation.cameraControls.settings': 'Configurações',
  'navigation.cameraControls.starRotation': 'Rotação das estrelas',
  'navigation.cameraControls.boundary': 'Limite',
  'navigation.cameraControls.regions': 'Regiões',
  'navigation.cameraControls.antimatter': 'Antimatéria',
  'navigation.cameraControls.jumpWarnings': 'Avisos de salto',
  'navigation.cameraControls.stations3d': 'Estações em 3D (experimental)',
  'navigation.stations3dCrashed':
    'O jogo fechou inesperadamente enquanto desenhava uma estação em 3D, por isso as estações em 3D foram desativadas. Você pode reativá-las nas configurações.',
  'navigation.cameraControls.findStar': 'Buscar estrela',
  'navigation.cameraControls.findStarSystem': 'Buscar sistema estelar',
  'navigation.cameraControls.zoomIn': 'Aproximar',
  'navigation.cameraControls.zoomOut': 'Afastar',
  'navigation.cameraControls.instructions': 'Instruções',
  'navigation.mobileToolbar.label': 'Controles do mapa estelar',
  'navigation.mobileToolbar.zoomOut': 'Afastar',
  'navigation.mobileToolbar.zoomIn': 'Aproximar',
  'navigation.mobileToolbar.findPlaceholder': 'Buscar…',
  'navigation.mobileToolbar.findStar': 'Buscar estrela',
  'navigation.regionLegend.label': 'Regiões',
  'navigation.regionLegend.untinted': '{region} (ou sem região)',
  'navigation.systemPanel.stars': 'Estrelas:',
  'navigation.systemPanel.starEntry': '{name}: {type}, {kind}',
  'navigation.systemPanel.jumpFailed': 'O salto falhou: {reason}',
  'navigation.systemPanel.jumpError': 'Algo deu errado durante o salto.',
  'navigation.systemPanel.close': 'Fechar o painel: {name}',
  'navigation.systemPanel.spectralClass': 'Classe espectral:',
  'navigation.systemPanel.spectralValue': '{type} ({kind})',
  'navigation.systemPanel.wormholes': 'Buracos de minhoca:',
  'navigation.systemPanel.distanceFromSol': 'Distância do Sol:',
  'navigation.systemPanel.region.label': 'Região:',
  'navigation.systemPanel.region':
    '{region}: {character}. Desconto regional: {cheap}. Acréscimo regional: {dear}.',
  'navigation.systemPanel.securityLevel': 'Nível de segurança:',
  'navigation.systemPanel.dangerZone':
    '{zone, select, safe {Seguro} contested {Disputado} dangerous {Perigoso} other {{zone}}}',
  'navigation.systemPanel.station': 'Estação:',
  'navigation.systemPanel.stationAvailable': 'Disponível',
  'navigation.systemPanel.stationNone': 'Nenhuma',
  'navigation.systemPanel.network': 'Rede:',
  'navigation.systemPanel.onNetwork': 'Na rede de buracos de minhoca',
  'navigation.systemPanel.offNetwork': 'Fora da rede de buracos de minhoca',
  'navigation.systemPanel.jumpDistance': 'Distância do salto:',
  'navigation.systemPanel.fuelCost': 'Custo de combustível:',
  'navigation.systemPanel.jumpTime': 'Tempo do salto:',
  'navigation.systemPanel.customsChance': 'Inspeção da alfândega:',
  'navigation.systemPanel.onArrival': 'Na chegada:',
  'navigation.systemPanel.arrivalCondition':
    '{system} {now, number}% → {after, number}%',
  'navigation.systemPanel.arrivalCritical':
    '{system} {now, number}% → {after, number}% (crítico)',
  'navigation.systemPanel.jump': 'Saltar para o sistema',
  'navigation.systemPanel.connections': 'Conexões por buraco de minhoca',
  'navigation.systemPanel.noConnections':
    'Nenhuma conexão por buraco de minhoca',
  'navigation.systemPanel.eventAt': '{event} ({system})',
};
export default PT_BR;
