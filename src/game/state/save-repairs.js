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
import { computeShipCapabilities } from '@game/utils/ship-capabilities.js';

/**
 * Fills and repairs a save that passed the structure check, on every load,
 * so it becomes a GameState. Not for reshaping old data: that is a
 * migration step.
 */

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

// Older saves stripped missionId from mission goods. Without it they can't
// be sold, delivered or jettisoned, so they would hold cargo space forever.
/** @param {RawCargoStack} stack */
const isOrphanedMissionGood = (stack) =>
  !stack.missionId &&
  typeof stack.good === 'string' &&
  MISSION_GOODS.includes(stack.good);

// Quest rewards live outside the shop list but are still real installed upgrades.
const ALL_UPGRADES = { ...SHIP_CONFIG.UPGRADES, ...SHIP_CONFIG.QUEST_UPGRADES };

/**
 * Validate and filter ship configuration IDs (quirks or upgrades).
 * Removes unknown IDs and warns about them.
 *
 * @param {string[]} configIds - Array of configuration IDs to validate
 * @param {Record<string, unknown>} validConfigs - Map of valid IDs (e.g., SHIP_CONFIG.QUIRKS)
 * @param {string} configType - Type of config for warning messages ('quirk' or 'upgrade')
 * @returns {string[]} Filtered array containing only valid IDs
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
 * Rename a cargo stack's fields from old versions to the current schema:
 * purchasePrice → buyPrice, purchaseSystem → buySystem, purchaseDay → buyDate.
 *
 * @param {RawCargoStack} cargoStack - Cargo stack to rename in place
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
 * Normalize a saved cargo stack from any hold: rename old fields and add
 * defaults for missing metadata. Validation has already checked every field
 * that is present.
 *
 * @param {RawCargoStack} cargoStack - Cargo stack to normalize
 * @param {number} currentSystemId - System ID to use if buySystem is missing
 */
function normalizeCargoStack(cargoStack, currentSystemId) {
  renameOldCargoFields(cargoStack);

  // Add defaults for missing fields
  if (cargoStack.buySystem === undefined) {
    cargoStack.buySystem = currentSystemId;
  }
  if (cargoStack.buyDate === undefined) {
    cargoStack.buyDate = 0;
  }
}

/**
 * Add defaults for missing fields in loaded state
 * @param {ValidatedSave} state - State to normalize
 * @param {StarSystem[]} systemData - Star system data for lookups
 * @param {Set<import('@game/state/game-state').LoadRepair>} [repairs] - Gets
 *   the kind of each repair that drops player data
 * @returns {GameState} Normalized state
 */
export function addStateDefaults(state, systemData, repairs) {
  fillOptionalFields(state);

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

  // Validate quirk IDs and remove unknown ones
  if (Array.isArray(state.ship.quirks)) {
    const known = validateShipConfigIds(
      state.ship.quirks,
      SHIP_CONFIG.QUIRKS,
      'quirk'
    );
    if (known.length < state.ship.quirks.length) repairs?.add('quirks');
    state.ship.quirks = known;
  }

  // Validate upgrade IDs and remove unknown ones
  if (Array.isArray(state.ship.upgrades)) {
    const known = validateShipConfigIds(
      state.ship.upgrades,
      ALL_UPGRADES,
      'upgrade'
    );
    if (known.length < state.ship.upgrades.length) repairs?.add('upgrades');
    state.ship.upgrades = known;
  }

  // Recompute capacities from validated upgrades so stale cached values
  // (from older saves or corrected upgrade deltas) are replaced with the
  // authoritative base + upgrade-delta sum.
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
    // Clamp fuel to the recalculated max so we never persist fuel > capacity
    if (state.ship.fuel > caps.fuelCapacity) {
      state.ship.fuel = caps.fuelCapacity;
    }
  }

  // Initialize price knowledge if missing
  if (!state.world.priceKnowledge) {
    state.world.priceKnowledge = {};

    // Initialize with current system's prices
    const currentSystemId = state.player.currentSystem;
    const currentSystem = systemData.find((s) => s.id === currentSystemId);

    if (!currentSystem) {
      throw new Error(
        `Load failed: current system ID ${currentSystemId} not found in star data`
      );
    }

    const currentDay = state.player.daysElapsed;
    /** @type {import('@game/state/game-state').WorldState['marketConditions']} */
    const marketConditions = {}; // No market conditions if missing
    /** @type {Record<string, number>} */
    const currentPrices = {};

    for (const goodType of COMMODITY_TYPES) {
      currentPrices[goodType] = TradingSystem.calculatePrice(
        goodType,
        currentSystem,
        currentDay,
        [], // No events if missing
        marketConditions
      );
    }

    state.world.priceKnowledge[currentSystemId] = {
      lastVisit: 0,
      prices: currentPrices,
      source: INTELLIGENCE_CONFIG.SOURCES.VISITED,
    };
  }

  // Add source field to existing price knowledge entries if missing (backward compatibility)
  if (state.world.priceKnowledge) {
    // validateStateStructure has already refused a null entry
    for (const knowledge of Object.values(state.world.priceKnowledge)) {
      if (knowledge && !knowledge.source) {
        // Default to 'visited' for old saves
        knowledge.source = INTELLIGENCE_CONFIG.SOURCES.VISITED;
      }
    }
  }

  // Price any commodity the snapshot lacks: the trade panel and the buy and
  // sell paths read a price for every one.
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
    // validateStateStructure checks neither events nor market conditions.
    // The game wrote both, so they are trusted to be complete.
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

  // NPC storage never holds mission cargo. Older saves could store it, so
  // drop it whether or not its mission is still active, tagged or not.
  // fillOptionalFields gave a save without NPCs an empty record
  for (const npcState of Object.values(
    /** @type {NonNullable<ValidatedSave['npcs']>} */ (state.npcs)
  )) {
    if (Array.isArray(npcState?.storedCargo)) {
      npcState.storedCargo = npcState.storedCargo.filter(
        (stack) => !stack.missionId && !isOrphanedMissionGood(stack)
      );
      npcState.storedCargo.forEach(normalize);
    }
  }

  // No panel is open after a load, so a conversation saved mid-way is over
  state.dialogue = createDefaultDialogueState();

  state.player.factions = {
    ...createDefaultFactions(),
    ...state.player.factions,
  };
  // Merged per key so a counter added after the save was written still counts
  state.world.dangerFlags = {
    ...createDefaultDangerFlags(),
    ...state.world.dangerFlags,
  };

  // Merging fills any mission field added after the save was written, so
  // readers never need their own missing-field guards.
  state.missions = { ...createDefaultMissionState(), ...state.missions };

  // Saves from before a job needed its full cargo aboard can hold jobs that
  // tribute or Dump Cargo already left short. Those jobs used to pay in full,
  // so lowering them to what is aboard keeps them deliverable.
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

  // Initialize stats tracking if missing (pre-endgame saves)
  state.stats = { ...createDefaultStats(), ...state.stats };

  // Initialize quest state if missing (pre-endgame saves). The validator
  // accepts a quest with only a stage, so fill each record per field.
  state.quests = Object.fromEntries(
    Object.entries(state.quests ?? {}).map(([id, quest]) => [
      id,
      { ...createDefaultQuestState(), ...quest },
    ])
  );

  // Initialize narrative events tracking if missing (pre-narrative-events saves)
  state.world.narrativeEvents = {
    ...createDefaultNarrativeEvents(),
    ...state.world.narrativeEvents,
  };
  // Unknown ids in these lists are harmless, but a list that isn't one breaks
  // the load (pending) or the next narrative choice (fired)
  const narrative = state.world.narrativeEvents;
  if (!Array.isArray(narrative.pending)) narrative.pending = [];
  if (!Array.isArray(narrative.fired)) narrative.fired = [];

  // The validator accepts a partial record, so fill per key
  state.preferences = { ...DEFAULT_PREFERENCES, ...state.preferences };
  // A hint isn't worth refusing a save over
  if (!TUTORIAL_STEPS.some((id) => id === state.preferences?.tutorialStep)) {
    state.preferences.tutorialStep = null;
  }

  state.player.finance ??= createDefaultFinance(state.player.daysElapsed);

  // Add lastBorrowDay to finance if missing (pre-early-repayment-fee saves)
  if (
    state.player.finance &&
    state.player.finance.lastBorrowDay === undefined
  ) {
    state.player.finance.lastBorrowDay = null;
  }

  // Pre-once-only-bonus saves: a save that already cleared its debt got the
  // bonus then, so it must not get it again
  if (
    state.player.finance &&
    typeof state.player.finance.debtClearedBonusGiven !== 'boolean'
  ) {
    state.player.finance.debtClearedBonusGiven =
      state.player.debt === 0 && (state.player.finance.totalRepaid ?? 0) > 0;
  }

  return /** @type {GameState} */ (state);
}
