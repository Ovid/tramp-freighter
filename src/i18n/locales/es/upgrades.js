/**
 * @fileoverview Spanish quirks and upgrades, and messages for the upgrades
 * panel.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'quirk.sticky_seal.name': 'Cierre de carga pegajoso',
  'quirk.sticky_seal.description':
    'La compuerta principal de carga se atasca. Todas. Las. Veces.',
  'quirk.sticky_seal.flavor':
    'Ya sabes darle la patada justo donde hace falta.',
  'quirk.hot_thruster.name': 'Propulsor caliente',
  'quirk.hot_thruster.description':
    'El propulsor de babor se calienta. Quema más combustible, pero responde bien.',
  'quirk.hot_thruster.flavor':
    'Los ingenieros dicen que está “dentro de la tolerancia”. Por poco.',
  'quirk.sensitive_sensors.name': 'Sensores sensibles',
  'quirk.sensitive_sensors.description':
    'Los sensores lo captan todo. Restos, balizas de socorro, lo que sea.',
  'quirk.sensitive_sensors.flavor':
    'Ya sabes distinguir una cosa de otra. Casi siempre.',
  'quirk.cramped_quarters.name': 'Camarotes estrechos',
  'quirk.cramped_quarters.description':
    'El espacio habitable es… acogedor. Muy acogedor.',
  'quirk.cramped_quarters.flavor': 'Al menos no tienes que compartirlo.',
  'quirk.lucky_ship.name': 'Nave con suerte',
  'quirk.lucky_ship.description':
    'Esta nave tiene un historial de desafiar las probabilidades.',
  'quirk.lucky_ship.flavor': 'Toca casco.',
  'quirk.fuel_sipper.name': 'Consumo ligero',
  'quirk.fuel_sipper.description':
    'Núcleo del propulsor eficiente. Quien la tuvo antes era de lo más meticuloso.',
  'quirk.fuel_sipper.flavor':
    'Una de las pocas cosas que funcionan mejor de lo previsto.',
  'quirk.leaky_seals.name': 'Juntas con fugas',
  'quirk.leaky_seals.description':
    'Las juntas del casco no están del todo bien. Desgaste lento.',
  'quirk.leaky_seals.flavor': 'Se oye el silbido desde la bodega.',
  'quirk.smooth_talker.name': 'Nave con labia',
  'quirk.smooth_talker.description':
    'Quien la tuvo antes tenía cierta reputación. Se pega.',
  'quirk.smooth_talker.flavor':
    'La gente recuerda esta nave. Por lo general, con cariño.',
  'upgrade.extended_tank.name': 'Tanque de combustible ampliado',
  'upgrade.extended_tank.description':
    'Tanque auxiliar para trayectos más largos sin cargar combustible.',
  'upgrade.extended_tank.tradeoff':
    'Un tanque más grande es más vulnerable a los disparos.',
  'upgrade.reinforced_hull.name': 'Blindaje de casco reforzado',
  'upgrade.reinforced_hull.description':
    'Placas adicionales contra el desgaste y los disparos.',
  'upgrade.reinforced_hull.tradeoff':
    'Las placas adicionales ocupan espacio de carga.',
  'upgrade.efficient_drive.name': 'Propulsor eficiente',
  'upgrade.efficient_drive.description':
    'Núcleo del propulsor ajustado para quemar menos combustible por salto.',
  'upgrade.efficient_drive.tradeoff':
    'Optimizado para la eficiencia, no para la velocidad.',
  'upgrade.expanded_hold.name': 'Bodega ampliada',
  'upgrade.expanded_hold.description': 'Más espacio para carga en la bodega.',
  'upgrade.expanded_hold.tradeoff': 'Una nave más pesada es menos maniobrable.',
  'upgrade.smuggler_panels.name': 'Paneles de contrabando',
  'upgrade.smuggler_panels.description':
    'Compartimento oculto que los inspectores pueden pasar por alto.',
  'upgrade.smuggler_panels.tradeoff':
    'Si lo descubren, pierdes reputación ante las autoridades.',
  'upgrade.advanced_sensors.name': 'Sensores avanzados',
  'upgrade.advanced_sensors.description':
    'Sensores de largo alcance. Ves venir los problemas, y moverse los mercados vecinos.',
  'upgrade.medical_bay.name': 'Enfermería',
  'upgrade.medical_bay.description':
    'El soporte vital se desgasta más despacio.',
  'upgrade.medical_bay.tradeoff': 'Ocupa espacio de carga.',
  'upgrade.range_extender.name': 'Extensor de alcance',
  'upgrade.range_extender.description':
    'Salto solo de ida a Delta Pavonis, más allá de la red de agujeros de gusano.',
  'upgrade.range_extender.tradeoff': 'Un solo uso. No hay vuelta atrás.',
  'upgrades.panel.close': 'Cerrar el panel de mejoras',
  'upgrades.panel.title': 'Mejoras de la nave - {system}',
  'upgrades.panel.credits': 'Créditos: ',
  'upgrades.panel.available': 'Mejoras disponibles',
  'upgrades.panel.allInstalled': 'Todas las mejoras están instaladas',
  'upgrades.panel.installed': 'Mejoras instaladas',
  'upgrades.panel.noneInstalled': 'No hay mejoras instaladas',
  'upgrades.panel.back': 'Volver a la estación',
  'upgrades.panel.effects': 'Efectos:',
  'upgrades.panel.tradeoff': 'Contrapartida:',
  'upgrades.panel.purchase': 'Comprar',
  'upgrades.panel.currentCredits': 'Créditos actuales:',
  'upgrades.panel.cost': 'Costo:',
  'upgrades.panel.afterPurchase': 'Tras la compra:',
  'upgrades.panel.permanent':
    '⚠ Las mejoras son permanentes y no se pueden quitar',
  'upgrades.panel.confirm': 'Confirmar la compra',
};
export default ES;
