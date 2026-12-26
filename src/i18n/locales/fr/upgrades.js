/**
 * @fileoverview French quirks and upgrades, and messages for the upgrades
 * panel.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'quirk.sticky_seal.name': 'Joint de soute collant',
  'quirk.sticky_seal.description':
    'L’écoutille principale de la soute coince. À chaque. Fois.',
  'quirk.sticky_seal.flavor':
    'Vous avez appris à la débloquer d’un coup de pied bien placé.',
  'quirk.hot_thruster.name': 'Propulseur surchauffé',
  'quirk.hot_thruster.description':
    'Le propulseur bâbord chauffe. Il consomme plus, mais il répond bien.',
  'quirk.hot_thruster.flavor':
    'Les ingénieurs disent qu’il reste « dans les tolérances ». De justesse.',
  'quirk.sensitive_sensors.name': 'Capteurs sensibles',
  'quirk.sensitive_sensors.description':
    'Les capteurs captent tout. Épaves, balises de détresse, tout le reste.',
  'quirk.sensitive_sensors.flavor':
    'Vous avez appris à faire la différence. Presque toujours.',
  'quirk.cramped_quarters.name': 'Quartiers exigus',
  'quirk.cramped_quarters.description':
    'L’espace de vie est… douillet. Très douillet.',
  'quirk.cramped_quarters.flavor': 'Au moins, vous n’avez pas à le partager.',
  'quirk.lucky_ship.name': 'Vaisseau chanceux',
  'quirk.lucky_ship.description':
    'Ce vaisseau a l’habitude de déjouer les probabilités.',
  'quirk.lucky_ship.flavor': 'Touchez du blindage.',
  'quirk.fuel_sipper.name': 'Sobre en carburant',
  'quirk.fuel_sipper.description':
    'Cœur de propulsion efficace. L’ancien propriétaire était méticuleux.',
  'quirk.fuel_sipper.flavor':
    'L’une des rares choses qui marchent mieux que prévu.',
  'quirk.leaky_seals.name': 'Joints qui fuient',
  'quirk.leaky_seals.description':
    'Les joints de coque ne sont pas tout à fait étanches. Usure lente.',
  'quirk.leaky_seals.flavor': 'On entend le sifflement depuis la soute.',
  'quirk.smooth_talker.name': 'Le vaisseau du beau parleur',
  'quirk.smooth_talker.description':
    'L’ancien propriétaire avait une réputation. Elle déteint.',
  'quirk.smooth_talker.flavor':
    'Les gens se souviennent de ce vaisseau. En bien, le plus souvent.',
  'upgrade.extended_tank.name': 'Réservoir agrandi',
  'upgrade.extended_tank.description':
    'Réservoir auxiliaire pour de plus longs trajets entre deux pleins.',
  'upgrade.extended_tank.tradeoff':
    'Un réservoir plus grand est plus exposé aux tirs.',
  'upgrade.reinforced_hull.name': 'Blindage de coque renforcé',
  'upgrade.reinforced_hull.description':
    'Un blindage supplémentaire contre l’usure et les tirs.',
  'upgrade.reinforced_hull.tradeoff':
    'Le blindage supplémentaire prend de la place en soute.',
  'upgrade.efficient_drive.name': 'Propulsion optimisée',
  'upgrade.efficient_drive.description':
    'Un cœur de propulsion réglé qui consomme moins par saut.',
  'upgrade.efficient_drive.tradeoff':
    'Optimisée pour l’économie, pas pour la vitesse.',
  'upgrade.expanded_hold.name': 'Soute agrandie',
  'upgrade.expanded_hold.description':
    'Plus de place en soute pour la cargaison.',
  'upgrade.expanded_hold.tradeoff':
    'Un vaisseau plus lourd est moins maniable.',
  'upgrade.smuggler_panels.name': 'Panneaux de contrebandier',
  'upgrade.smuggler_panels.description':
    'Un compartiment caché que les inspecteurs peuvent manquer.',
  'upgrade.smuggler_panels.tradeoff':
    'S’il est découvert, vous perdez de la réputation auprès des autorités.',
  'upgrade.advanced_sensors.name': 'Capteurs avancés',
  'upgrade.advanced_sensors.description':
    'Capteurs longue portée. Vous voyez venir les ennuis, et bouger les marchés voisins.',
  'upgrade.medical_bay.name': 'Infirmerie',
  'upgrade.medical_bay.description':
    'Le support vital se dégrade plus lentement.',
  'upgrade.medical_bay.tradeoff': 'Prend de la place en soute.',
  'upgrade.range_extender.name': 'Extenseur de portée',
  'upgrade.range_extender.description':
    'Un saut sans retour vers Delta du Paon, au-delà du réseau de trous de ver.',
  'upgrade.range_extender.tradeoff': 'Usage unique. Pas de retour possible.',
  'upgrades.panel.close': 'Fermer le panneau des améliorations',
  'upgrades.panel.title': 'Améliorations – {system}',
  'upgrades.panel.credits': 'Crédits : ',
  'upgrades.panel.available': 'Améliorations disponibles',
  'upgrades.panel.allInstalled': 'Toutes les améliorations sont installées',
  'upgrades.panel.installed': 'Améliorations installées',
  'upgrades.panel.noneInstalled': 'Aucune amélioration installée',
  'upgrades.panel.back': 'Retour à la station',
  'upgrades.panel.effects': 'Effets :',
  'upgrades.panel.tradeoff': 'Contrepartie :',
  'upgrades.panel.purchase': 'Acheter',
  'upgrades.panel.currentCredits': 'Crédits actuels :',
  'upgrades.panel.cost': 'Coût :',
  'upgrades.panel.afterPurchase': 'Après l’achat :',
  'upgrades.panel.permanent':
    '⚠ Les améliorations sont permanentes et ne peuvent pas être retirées',
  'upgrades.panel.confirm': 'Confirmer l’achat',
};

export default FR;
