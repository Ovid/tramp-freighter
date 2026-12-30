/** @fileoverview Russian messages for the starmap and the system panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const RU = {
  'navigation.starMap.label':
    'Трёхмерная звёздная карта\u00a0— стрелки вращают её, плюс и минус меняют масштаб',
  'navigation.rotationSpeed.valueText':
    '{value, plural, =0 {Выключено} one {# градус в секунду} few {# градуса в секунду} many {# градусов в секунду} other {# градуса в секунду}}',
  'navigation.cameraControls.github': 'GitHub',
  'navigation.cameraControls.achievements': 'Достижения',
  'navigation.cameraControls.toggleSettings': 'Открыть или закрыть настройки',
  'navigation.cameraControls.settings': 'Настройки',
  'navigation.cameraControls.starRotation': 'Вращение звёзд',
  'navigation.cameraControls.boundary': 'Граница',
  'navigation.cameraControls.regions': 'Регионы',
  'navigation.cameraControls.antimatter': 'Антивещество',
  'navigation.cameraControls.jumpWarnings': 'Предупреждения о прыжке',
  'navigation.cameraControls.stations3d': '3D-станции (эксперимент)',
  'navigation.stations3dCrashed':
    'Игра неожиданно закрылась, пока рисовала 3D-станцию, поэтому 3D-станции теперь выключены. Включить их снова можно в настройках.',
  'navigation.cameraControls.findStar': 'Найти звезду',
  'navigation.cameraControls.findStarSystem': 'Найти звёздную систему',
  'navigation.cameraControls.zoomIn': 'Приблизить',
  'navigation.cameraControls.zoomOut': 'Отдалить',
  'navigation.cameraControls.instructions': 'Инструкция',
  'navigation.mobileToolbar.label': 'Управление картой',
  'navigation.mobileToolbar.zoomOut': 'Отдалить',
  'navigation.mobileToolbar.zoomIn': 'Приблизить',
  'navigation.mobileToolbar.findPlaceholder': 'Найти…',
  'navigation.mobileToolbar.findStar': 'Найти звезду',
  'navigation.regionLegend.label': 'Регионы',
  'navigation.regionLegend.untinted': '{region} (или вне регионов)',
  'navigation.systemPanel.stars': 'Звёзды:',
  'navigation.systemPanel.starEntry': '{name}: {type}, {kind}',
  'navigation.systemPanel.jumpFailed': 'Прыжок не удался: {reason}',
  'navigation.systemPanel.jumpError': 'Во время прыжка что-то пошло не так.',
  'navigation.systemPanel.close': 'Закрыть панель «{name}»',
  'navigation.systemPanel.spectralClass': 'Спектральный класс:',
  'navigation.systemPanel.spectralValue': '{type} ({kind})',
  'navigation.systemPanel.wormholes': 'Червоточины:',
  'navigation.systemPanel.distanceFromSol': 'Расстояние от Солнца:',
  'navigation.systemPanel.region.label': 'Регион:',
  'navigation.systemPanel.region':
    '{region}: {character}. Скидка в регионе: {cheap}. Наценка в регионе: {dear}.',
  'navigation.systemPanel.securityLevel': 'Уровень безопасности:',
  'navigation.systemPanel.dangerZone':
    '{zone, select, safe {Безопасная зона} contested {Спорная зона} dangerous {Опасная зона} other {{zone}}}',
  'navigation.systemPanel.station': 'Станция:',
  'navigation.systemPanel.stationAvailable': 'Есть',
  'navigation.systemPanel.stationNone': 'Нет',
  'navigation.systemPanel.network': 'Сеть:',
  'navigation.systemPanel.onNetwork': 'В сети червоточин',
  'navigation.systemPanel.offNetwork': 'Вне сети червоточин',
  'navigation.systemPanel.jumpDistance': 'Длина прыжка:',
  'navigation.systemPanel.fuelCost': 'Расход топлива:',
  'navigation.systemPanel.jumpTime': 'Время прыжка:',
  'navigation.systemPanel.customsChance': 'Таможенный досмотр:',
  'navigation.systemPanel.onArrival': 'По прибытии:',
  'navigation.systemPanel.arrivalCondition':
    '{system} {now, number}\u00a0% → {after, number}\u00a0%',
  'navigation.systemPanel.arrivalCritical':
    '{system} {now, number}\u00a0% → {after, number}\u00a0% (критично)',
  'navigation.systemPanel.jump': 'Прыжок в систему',
  'navigation.systemPanel.connections': 'Связи через червоточины',
  'navigation.systemPanel.noConnections': 'Червоточин нет',
  'navigation.systemPanel.eventAt': '{event}, система {system}',
};
export default RU;
