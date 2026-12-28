/**
 * @fileoverview Ship rules: hull, engine, and life-support limits, upgrades,
 * quirks, and repair pricing.
 */

export const SHIP_CONFIG = {
  DEFAULT_NAME: 'Rocinante',
  // Latin letters mostly fit the phone HUD's one line; a wider name is cut
  // there and shown whole in the opened HUD
  MAX_NAME_LENGTH: 18,
  FUEL_CAPACITY: 100,
  // Percentage points of condition lost
  DEGRADATION: {
    HULL_PER_JUMP: 2,
    ENGINE_PER_JUMP: 1,
    LIFE_SUPPORT_PER_DAY: 0.5,
    // For a system at or below CRITICAL_SYSTEM_THRESHOLD as the jump starts
    CRITICAL_WEAR_MULTIPLIER: 3,
  },
  CONDITION_BOUNDS: {
    MIN: 0,
    MAX: 100,
  },
  // Where damage that can't destroy the ship stops
  SURVIVED_CONDITION: 1,
  // Must match FAILURE_CONFIG's, since each warning tells of that failure
  CONDITION_WARNING_THRESHOLDS: {
    HULL: 50,
    ENGINE: 30,
    LIFE_SUPPORT: 30,
  },
  ENGINE_CONDITION_PENALTIES: {
    THRESHOLD: 60, // Engine percentage; the penalties apply below it
    FUEL_PENALTY_MULTIPLIER: 1.2,
    TIME_PENALTY_DAYS: 1,
  },
  QUIRK_ASSIGNMENT: {
    PROBABILITY_THRESHOLD: 0.5, // Chance of MIN_COUNT quirks rather than MAX_COUNT
    MIN_COUNT: 2,
    MAX_COUNT: 3,
  },
  // Whether an effect multiplies or adds is set in the ship effect catalogue
  // (ship-effects.js)
  QUIRKS: {
    sticky_seal: {
      effects: {
        hiddenCargoDiscovery: 0.7,
        dumpCargoFuel: 5, // Extra fuel to force the hatch for Dump Cargo
      },
    },
    hot_thruster: {
      effects: {
        fuelConsumption: 1.05,
        evasiveChance: 0.1,
      },
    },
    sensitive_sensors: {
      effects: {
        distressChance: 0.05,
        salvageChance: 1.5,
      },
    },
    cramped_quarters: {
      effects: {
        lifeSupportDrain: 0.9,
      },
    },
    lucky_ship: {
      effects: {
        luckyNegate: 0.05, // Base chance; karma shifts it
      },
    },
    fuel_sipper: {
      effects: {
        fuelConsumption: 0.85,
      },
    },
    leaky_seals: {
      effects: {
        hullDegradation: 1.5,
        combatHullDamage: 1.1,
      },
    },
    smooth_talker: {
      effects: {
        npcRepGain: 1.05,
      },
    },
  },
  // An upgrade.<id>.tradeoff message, absent when there is none, must describe
  // an effect listed here or a real rule elsewhere: Smuggler's Panels' is
  // INSPECTION_CONFIG's penalty for hidden cargo, and the Range Extender's is
  // the one-way Pavonis run.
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
        hullDegradation: 0.5,
        cargoCapacity: -5,
        combatHullDamage: 0.75,
      },
    },
    efficient_drive: {
      cost: 40000,
      effects: {
        fuelConsumption: 0.8,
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
        pirateEncounterChance: 0.8,
      },
    },
    medical_bay: {
      cost: 25000,
      effects: {
        lifeSupportDrain: 0.7,
        cargoCapacity: -5,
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

// What a rescue costs in normal mode. The tow must stay dearer than repairing
// every system from 0%, or losing the ship would be the cheap way to fix it.
export const SHIP_LOSS_CONFIG = {
  TOW_COST: 20000,
  STAKE: 10000, // Credits a captain with fewer is lent up to
  RESCUE_DAYS: 21,
  RESCUED_CONDITION: 30, // Percentage that every worse system is raised to
};

export const SHIP_LOSS_CAUSES =
  /** @type {readonly import('@game/state/game-state').LossCause[]} */ (
    Object.freeze(['jump', 'flee_pirates', 'fight_pirates', 'flee_customs'])
  );

export const REPAIR_CONFIG = {
  SYSTEMS: /** @type {import('@game/state/game-state').ShipSystem[]} */ ([
    'hull',
    'engine',
    'lifeSupport',
  ]),

  // Credits, for any ship system
  COST_PER_PERCENT: 50,

  // At or below this percentage, rounded (isCritical), a system wears faster, and can be patched
  CRITICAL_SYSTEM_THRESHOLD: 20,

  // Just above CRITICAL_SYSTEM_THRESHOLD, so a patched system wears normally
  EMERGENCY_PATCH_TARGET: 21,

  EMERGENCY_PATCH_DAYS_PENALTY: 3,

  // The donor loses this many times what the target gains
  CANNIBALIZE_WASTE_MULTIPLIER: 1.5,

  // A donor cannot be drained below this percentage
  CANNIBALIZE_DONOR_MIN: 21,

  // Percentages offered for each system
  REPAIR_AMOUNTS: [10, 25, 50, 'full'],
};
