/**
 * @fileoverview Ship rules: hull, engine and life-support limits, upgrades,
 * quirks and repair pricing.
 */

/**
 * Ship Configuration
 *
 * Configuration for ship properties, degradation, condition management,
 * quirks, and upgrades.
 */
export const SHIP_CONFIG = {
  DEFAULT_NAME: 'Serendipity',
  MAX_NAME_LENGTH: 50, // Maximum characters allowed in ship name
  // Names in the catalog: title.shipNaming.suggestion.<id>
  NAME_SUGGESTIONS: [
    'serendipity',
    'lucky_break',
    'second_chance',
    'wanderer',
    'free_spirit',
    'horizons_edge',
    'stardust_runner',
    'cosmic_drifter',
  ],
  FUEL_CAPACITY: 100,
  DEGRADATION: {
    HULL_PER_JUMP: 2, // Percentage points lost per jump
    ENGINE_PER_JUMP: 1, // Percentage points lost per jump
    LIFE_SUPPORT_PER_DAY: 0.5, // Percentage points lost per day traveled
  },
  CONDITION_BOUNDS: {
    MIN: 0,
    MAX: 100,
  },
  CONDITION_WARNING_THRESHOLDS: {
    HULL: 50,
    ENGINE: 30,
    LIFE_SUPPORT: 30,
  },
  ENGINE_CONDITION_PENALTIES: {
    THRESHOLD: 60, // Percentage below which penalties apply
    FUEL_PENALTY_MULTIPLIER: 1.2, // 20% increase in fuel consumption
    TIME_PENALTY_DAYS: 1, // Additional days added to jump time
  },
  // Quirk assignment configuration
  QUIRK_ASSIGNMENT: {
    PROBABILITY_THRESHOLD: 0.5, // 50% chance of getting 2 vs 3 quirks
    MIN_COUNT: 2, // Minimum quirks assigned to a new ship
    MAX_COUNT: 3, // Maximum quirks assigned to a new ship
  },
  QUIRKS: {
    sticky_seal: {
      effects: {
        hiddenCargoDiscovery: 0.7, // 0.7x chance inspectors find hidden cargo
        dumpCargoFuel: 5, // Extra fuel to force the hatch for Dump Cargo
      },
    },
    hot_thruster: {
      effects: {
        fuelConsumption: 1.05, // +5% fuel use
        evasiveChance: 0.1, // +10% chance to outrun pirates or customs
      },
    },
    sensitive_sensors: {
      effects: {
        distressChance: 0.05, // +5% distress call chance
        salvageChance: 1.5, // 1.5x jump salvage chance
      },
    },
    cramped_quarters: {
      effects: {
        lifeSupportDrain: 0.9, // -10% drain
      },
    },
    lucky_ship: {
      effects: {
        luckyNegate: 0.05, // Base chance; karma shifts it
      },
    },
    fuel_sipper: {
      effects: {
        fuelConsumption: 0.85, // -15% fuel use
      },
    },
    leaky_seals: {
      effects: {
        hullDegradation: 1.5, // +50% hull damage
        combatHullDamage: 1.1, // +10% combat hull damage
      },
    },
    smooth_talker: {
      effects: {
        npcRepGain: 1.05, // +5% reputation gains
      },
    },
  },
  // A tradeoff (upgrade.<id>.tradeoff in the catalog, absent when there is
  // none) describes an effect in the generated effect list, or a real rule
  // outside the ship effect catalogue: Smuggler's Panels' discovery penalty
  // lives in inspection.js, and the Range Extender's single use is the
  // Pavonis run.
  UPGRADES: {
    extended_tank: {
      cost: 30000,
      effects: {
        fuelCapacity: 50,
        combatHullDamage: 1.1, // Bigger tank, bigger target
      },
    },
    reinforced_hull: {
      cost: 50000,
      effects: {
        hullDegradation: 0.5, // Half degradation
        cargoCapacity: -5, // Costs 5 cargo space
        combatHullDamage: 0.75, // -25% combat hull damage
      },
    },
    efficient_drive: {
      cost: 40000,
      effects: {
        fuelConsumption: 0.8, // -20% fuel use
        evasiveChance: -0.1, // Tuned for economy, not bursts of speed
      },
    },
    expanded_hold: {
      cost: 60000,
      effects: {
        cargoCapacity: 25,
        evasiveChance: -0.1, // Heavier ship evades worse
      },
    },
    smuggler_panels: {
      cost: 45000,
      effects: {
        hiddenCargoCapacity: 10,
      },
    },
    advanced_sensors: {
      cost: 35000,
      effects: {
        eventVisibility: true, // Can see events in connected systems
        pirateEncounterChance: 0.8, // 0.8x pirate chance
      },
    },
    medical_bay: {
      cost: 25000,
      effects: {
        lifeSupportDrain: 0.7, // -30% drain
        cargoCapacity: -5, // Costs 5 cargo space
      },
    },
  },

  // Quest rewards. Kept out of UPGRADES so the shop never offers them.
  QUEST_UPGRADES: {
    range_extender: {
      effects: {},
    },
  },
};

/**
 * Repair Configuration
 *
 * Configuration for ship repair costs.
 */
export const REPAIR_CONFIG = {
  SYSTEMS: /** @type {import('@game/state/game-state').ShipSystem[]} */ ([
    'hull',
    'engine',
    'lifeSupport',
  ]),

  // Repair costs are linear: ₡50 per 1% restored for any ship system
  // Example: Repairing hull from 78% to 100% costs ₡1,100 (22% × ₡50)
  COST_PER_PERCENT: 50,

  // Critical damage confinement: systems at or below this % block jumping
  CRITICAL_SYSTEM_THRESHOLD: 20,

  // Emergency patch restores system to this exact percentage
  EMERGENCY_PATCH_TARGET: 21,

  // Days consumed per emergency patch (advances game time)
  EMERGENCY_PATCH_DAYS_PENALTY: 3,

  // Cannibalization: donor loses 1.5x what target gains (50% waste)
  CANNIBALIZE_WASTE_MULTIPLIER: 1.5,

  // Cannibalization: donors cannot be drained below this percentage
  CANNIBALIZE_DONOR_MIN: 21,

  // Repair percentage options offered per system
  REPAIR_AMOUNTS: [10, 25, 50, 'full'],
};
