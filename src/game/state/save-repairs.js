/**
 * @fileoverview Fills the gaps in a loaded save, and drops what the current
 * game no longer knows. Changes of version belong in save-migrations.js.
 */

import {
  COMMODITY_TYPES,
  INTELLIGENCE_CONFIG,
} from '@game/constants/economy.js';
import { DEFAULT_PREFERENCES, TUTORIAL_STEPS } from '@game/constants/game.js';
import { MISSION_CARGO_TYPES } from '@game/constants/missions.js';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { TradingSystem } from '@game/game-trading.js';
import { fillOptionalFields } from '@game/state/save-structure.js';
import {
  createDefaultDangerFlags,
  createDefaultDialogueState,
  createDefaultFactions,
  createDefaultFinance,
  createDefaultMissionState,
  createDefaultNarrativeEvents,
  createDefaultQuestState,
  createDefaultStats,
} from '@game/state/state-defaults.js';
import { readCaptainName } from '@game/utils/captain-name.js';
import { computeShipCapabilities } from '@game/utils/ship-capabilities.js';

/**
 * @typedef {import('@game/state/game-state').GameState} GameState
 * @typedef {import('@game/state/game-state').ValidatedSave} ValidatedSave
 * @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack
 * @typedef {import('@game/state/game-state').StarSystem} StarSystem
 * @typedef {import('@game/state/game-state').EconomicEvent} EconomicEvent
 */

/** @type {readonly string[]} */
const MISSION_GOODS = [
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
];

// Older saves stripped missionId from mission goods, which then can't be sold
// or delivered and only take up hold space
/** @param {RawCargoStack} stack */
const isOrphanedMissionGood = (stack) =>
  !stack.missionId &&
  typeof stack.good === 'string' &&
  MISSION_GOODS.includes(stack.good);

// Quest rewards live outside the shop list but are still installed upgrades
const ALL_UPGRADES = { ...SHIP_CONFIG.UPGRADES, ...SHIP_CONFIG.QUEST_UPGRADES };

/**
 * Returns the ids that `validConfigs` knows, warning about each one dropped.
 *
 * @param {string[]} configIds
 * @param {Record<string, unknown>} validConfigs
 * @param {string} configType - For the warnings: 'quirk' or 'upgrade'
 * @returns {string[]}
 */
function validateShipConfigIds(configIds, validConfigs, configType) {
  /** @type {string[]} */
  const validatedIds = [];
  for (const configId of configIds) {
    if (Object.hasOwn(validConfigs, configId)) {
      validatedIds.push(configId);
    } else {
      console.warn(
        `Unknown ${configType} ID: ${configId}, removing from save data`
      );
    }
  }
  return validatedIds;
}

/**
 * Renames a stack's old fields in place. A current field already present wins.
 *
 * @param {RawCargoStack} cargoStack
 */
function renameOldCargoFields(cargoStack) {
  if (
    cargoStack.purchasePrice !== undefined &&
    cargoStack.buyPrice === undefined
  ) {
    cargoStack.buyPrice = cargoStack.purchasePrice;
    delete cargoStack.purchasePrice;
  }
  if (
    cargoStack.purchaseSystem !== undefined &&
    cargoStack.buySystem === undefined
  ) {
    cargoStack.buySystem = cargoStack.purchaseSystem;
    delete cargoStack.purchaseSystem;
  }
  if (
    cargoStack.purchaseDay !== undefined &&
    cargoStack.buyDate === undefined
  ) {
    cargoStack.buyDate = cargoStack.purchaseDay;
    delete cargoStack.purchaseDay;
  }
}

/**
 * Renames a stack's old fields and fills its missing metadata, in place.
 * Validation has already checked every field that is present.
 *
 * @param {RawCargoStack} cargoStack
 * @param {number} currentSystemId - Stands in for a missing buySystem
 */
function normalizeCargoStack(cargoStack, currentSystemId) {
  renameOldCargoFields(cargoStack);

  if (cargoStack.buySystem === undefined) {
    cargoStack.buySystem = currentSystemId;
  }
  if (cargoStack.buyDate === undefined) {
    cargoStack.buyDate = 0;
  }
}

/**
 * Resets credits and lifetime stats saved as null to 0, in place, and returns
 * which it reset. The balance NaN credits persist as null for is
 * unrecoverable, but resetting it beats rejecting the whole save. Run it
 * before checkSave, which refuses a null in either.
 *
 * @param {import('@game/state/game-state').VersionedSave} state - Migrated
 * @returns {Set<import('@game/state/game-state').LoadRepair>}
 */
export function resetNullNumbers(state) {
  /** @type {Set<import('@game/state/game-state').LoadRepair>} */
  const repairs = new Set();
  if (state.player && state.player.credits === null) {
    console.warn('Save had corrupted credits (NaN), resetting to 0');
    state.player.credits = 0;
    repairs.add('credits');
  }

  // The sale that made credits NaN did the same to the lifetime counters; any
  // key is checked, as it reached whatever was saved
  const stats = /** @type {Record<string, unknown>|undefined} */ (state.stats);
  if (stats && typeof stats === 'object') {
    for (const key of Object.keys(stats)) {
      if (stats[key] === null) {
        console.warn(`Save had corrupted stat ${key} (NaN), resetting to 0`);
        stats[key] = 0;
        repairs.add('stats');
      }
    }
  }
  return repairs;
}

/**
 * Returns `state`, repaired in place and with its missing fields filled.
 * Throws when prices must be calculated and the current system is not in
 * `systemData`.
 *
 * @param {ValidatedSave} state
 * @param {StarSystem[]} systemData
 * @param {Set<import('@game/state/game-state').LoadRepair>} [repairs] - Gets
 *   'quirks' or 'upgrades' when an unknown one is dropped; dropped cargo is not
 *   reported
 * @returns {GameState}
 */
export function addStateDefaults(state, systemData, repairs) {
  fillOptionalFields(state);
  // Older saves have none, and a damaged one isn't worth refusing the save for
  const captain = readCaptainName(state.player.captainName ?? '');
  state.player.captainName = captain.success ? captain.name : '';

  // Validation accepts the old field names and absent metadata in every
  // hold, so every hold is normalized
  /** @param {RawCargoStack} cargoStack */
  const normalize = (cargoStack) =>
    normalizeCargoStack(cargoStack, state.player.currentSystem);
  for (const hold of [state.ship.cargo, state.ship.hiddenCargo]) {
    if (Array.isArray(hold)) hold.forEach(normalize);
  }

  for (const hold of /** @type {const} */ (['cargo', 'hiddenCargo'])) {
    if (Array.isArray(state.ship[hold])) {
      state.ship[hold] = state.ship[hold].filter(
        (stack) => !isOrphanedMissionGood(stack)
      );
    }
  }

  if (Array.isArray(state.ship.quirks)) {
    const known = validateShipConfigIds(
      state.ship.quirks,
      SHIP_CONFIG.QUIRKS,
      'quirk'
    );
    if (known.length < state.ship.quirks.length) repairs?.add('quirks');
    state.ship.quirks = known;
  }

  if (Array.isArray(state.ship.upgrades)) {
    const known = validateShipConfigIds(
      state.ship.upgrades,
      ALL_UPGRADES,
      'upgrade'
    );
    if (known.length < state.ship.upgrades.length) repairs?.add('upgrades');
    state.ship.upgrades = known;
  }

  // Saved capacities can be stale, from older saves or from upgrades whose
  // effects were corrected since
  {
    // fillOptionalFields gave a save without upgrades an empty list
    const caps = computeShipCapabilities(
      /** @type {string[]} */ (state.ship.upgrades)
    );
    state.ship.fuelCapacity = caps.fuelCapacity;
    state.ship.cargoCapacity = caps.cargoCapacity;
    state.ship.hiddenCargoCapacity = caps.hiddenCargoCapacity;
    // Saves from before fuel was whole can hold fractional fuel
    if (typeof state.ship.fuel === 'number') {
      state.ship.fuel = Math.round(state.ship.fuel);
    }
    if (state.ship.fuel > caps.fuelCapacity) {
      state.ship.fuel = caps.fuelCapacity;
    }
  }

  if (!state.world.priceKnowledge) {
    state.world.priceKnowledge = {};

    const currentSystemId = state.player.currentSystem;
    const currentSystem = systemData.find((s) => s.id === currentSystemId);

    if (!currentSystem) {
      throw new Error(
        `Load failed: current system ID ${currentSystemId} not found in star data`
      );
    }

    const currentDay = state.player.daysElapsed;
    /** @type {import('@game/state/game-state').WorldState['marketConditions']} */
    const marketConditions = {};
    /** @type {Record<string, number>} */
    const currentPrices = {};

    for (const goodType of COMMODITY_TYPES) {
      currentPrices[goodType] = TradingSystem.calculatePrice(
        goodType,
        currentSystem,
        currentDay,
        [],
        marketConditions
      );
    }

    state.world.priceKnowledge[currentSystemId] = {
      lastVisit: 0,
      prices: currentPrices,
      source: INTELLIGENCE_CONFIG.SOURCES.VISITED,
    };
  }

  if (state.world.priceKnowledge) {
    for (const knowledge of Object.values(state.world.priceKnowledge)) {
      if (knowledge && !knowledge.source) {
        knowledge.source = INTELLIGENCE_CONFIG.SOURCES.VISITED;
      }
    }
  }

  // The trade panel and the buy and sell paths read a price for every commodity
  const savedPrices = state.world.currentSystemPrices ?? {};
  if (COMMODITY_TYPES.some((good) => !Number.isFinite(savedPrices[good]))) {
    const currentSystemId = state.player.currentSystem;
    const currentSystem = systemData.find((s) => s.id === currentSystemId);

    if (!currentSystem) {
      throw new Error(
        `Load failed: current system ID ${currentSystemId} not found in star data`
      );
    }

    const currentDay = state.player.daysElapsed;
    const activeEvents = /** @type {EconomicEvent[]} */ (
      state.world.activeEvents || []
    );
    const marketConditions =
      /** @type {import('@game/state/game-state').WorldState['marketConditions']} */ (
        state.world.marketConditions || {}
      );
    /** @type {Record<string, number>} */
    const currentPrices = {};

    for (const goodType of COMMODITY_TYPES) {
      const saved = savedPrices[goodType];
      currentPrices[goodType] =
        typeof saved === 'number' && Number.isFinite(saved)
          ? saved
          : TradingSystem.calculatePrice(
              goodType,
              currentSystem,
              currentDay,
              activeEvents,
              marketConditions
            );
    }

    state.world.currentSystemPrices = currentPrices;
  }

  // Storage never holds mission cargo, but older saves could put it there, so
  // it is dropped even when its mission is active.
  //
  // fillOptionalFields gave a save without NPCs an empty record
  for (const npcState of Object.values(
    /** @type {NonNullable<ValidatedSave['npcs']>} */ (state.npcs)
  )) {
    // getRepTier throws on one outside the bounds or between two tiers, and
    // some saves hold fractions from before reputation was whole
    if (typeof npcState?.rep === 'number') {
      npcState.rep = Math.max(
        REPUTATION_BOUNDS.MIN,
        Math.min(REPUTATION_BOUNDS.MAX, Math.round(npcState.rep))
      );
    }
    if (Array.isArray(npcState?.storedCargo)) {
      npcState.storedCargo = npcState.storedCargo.filter(
        (stack) => !stack.missionId && !isOrphanedMissionGood(stack)
      );
      npcState.storedCargo.forEach(normalize);
    }
  }

  // No panel is open after a load, so a conversation saved mid-way is over
  state.dialogue = createDefaultDialogueState();

  // Merged per key, here and in the sections that follow, so a field added
  // after the save was written is still filled
  state.player.factions = {
    ...createDefaultFactions(),
    ...state.player.factions,
  };
  state.world.dangerFlags = {
    ...createDefaultDangerFlags(),
    ...state.world.dangerFlags,
  };

  state.missions = { ...createDefaultMissionState(), ...state.missions };

  // Saves from before a job needed its full cargo aboard can hold jobs already
  // left short, so lowering them to what is aboard keeps them deliverable
  const holds = [
    ...(state.ship.cargo ?? []),
    ...(state.ship.hiddenCargo ?? []),
  ];
  for (const job of state.missions.active ?? []) {
    const quantity = job.missionCargo?.quantity;
    if (!job.missionCargo || typeof quantity !== 'number') continue;
    let aboard = 0;
    for (const stack of holds) {
      if (stack.missionId === job.id && typeof stack.qty === 'number') {
        aboard += stack.qty;
      }
    }
    if (aboard > 0 && aboard < quantity) {
      job.missionCargo.quantity = aboard;
    }
  }

  state.stats = { ...createDefaultStats(), ...state.stats };

  // The validator accepts a quest with only a stage
  state.quests = Object.fromEntries(
    Object.entries(state.quests ?? {}).map(([id, quest]) => [
      id,
      { ...createDefaultQuestState(), ...quest },
    ])
  );

  state.world.narrativeEvents = {
    ...createDefaultNarrativeEvents(),
    ...state.world.narrativeEvents,
  };
  // Unknown ids in these lists are harmless, but a value that isn't a list can
  // throw during the load (pending) or at the next event check (fired)
  const narrative = state.world.narrativeEvents;
  if (!Array.isArray(narrative.pending)) narrative.pending = [];
  if (!Array.isArray(narrative.fired)) narrative.fired = [];

  state.preferences = { ...DEFAULT_PREFERENCES, ...state.preferences };
  // A tutorial step this game doesn't know isn't worth refusing a save over
  if (!TUTORIAL_STEPS.some((id) => id === state.preferences?.tutorialStep)) {
    state.preferences.tutorialStep = null;
  }

  state.player.finance = {
    ...createDefaultFinance(state.player.daysElapsed),
    // A save that had already cleared its debt was paid the bonus then, so it
    // must not get it again
    debtClearedBonusGiven:
      state.player.debt === 0 && (state.player.finance?.totalRepaid ?? 0) > 0,
    ...state.player.finance,
  };

  return /** @type {GameState} */ (state);
}
