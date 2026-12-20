import {
  COLE_DEBT_CONFIG,
  COMMODITY_TYPES,
  DEFAULT_PREFERENCES,
  FACTION_CONFIG,
  INTELLIGENCE_CONFIG,
  KARMA_CONFIG,
  MISSION_CARGO_TYPES,
  PIRATE_PHASE_CHOICES,
  SHIP_CONFIG,
} from '@game/constants.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { TradingSystem } from '@game/game-trading.js';
import { missionText, passengerLine } from '@game/mission-text.js';
import {
  SAVE_FORMAT_VERSION,
  SAVE_V6_CREDIT_MULTIPLIER,
} from '@game/save-format.js';
import { devLog } from '@game/utils/dev-logger.js';
import { goodName } from '@game/utils/display-names.js';
import { computeShipCapabilities } from '@game/utils/ship-capabilities.js';
import { isFaction } from '@game/utils/standing.js';
import { keyOf, translatorFor } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';

/**
 * State Validators Module
 *
 * Handles validation and migration of game save data.
 * Ensures save files are compatible with current game version and have valid structure.
 *
 * Save data is typed as partial (RawSave) until validateStateStructure
 * narrows it, and becomes a GameState only once addStateDefaults has filled
 * every section.
 *
 * @typedef {import('@game/state/game-state').GameState} GameState
 * @typedef {import('@game/state/game-state').RawSave} RawSave
 * @typedef {import('@game/state/game-state').VersionedSave} VersionedSave
 * @typedef {import('@game/state/game-state').ValidatedSave} ValidatedSave
 * @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack
 * @typedef {import('@game/state/game-state').MissionTextFields} MissionTextFields
 * @typedef {import('@game/state/game-state').StarSystem} StarSystem
 * @typedef {import('@game/state/game-state').EconomicEvent} EconomicEvent
 * @typedef {import('@game/state/game-state').NPCState} NPCState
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

// Keyed by the EncounterData union, so tsc fails until a new encounter kind
// is listed here too; otherwise a save taken during it would be rejected
/** @type {Record<import('@game/state/game-state').EncounterData['type'], true>} */
const ENCOUNTER_TYPE_SET = {
  pirate: true,
  inspection: true,
  mechanical_failure: true,
  distress_call: true,
};
const ENCOUNTER_TYPES = Object.keys(ENCOUNTER_TYPE_SET);
// Only a pirate leaves 'initial', so its phases are every phase there is
const ENCOUNTER_PHASES = Object.keys(PIRATE_PHASE_CHOICES);

/**
 * Shape only. Per-type field checks belong to the save-validation work (S:F-1).
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidOpenEncounter(value) {
  if (value === null) return true;
  if (typeof value !== 'object') return false;
  const open = /** @type {Record<string, unknown>} */ (value);
  const data = /** @type {Record<string, unknown>|null} */ (open.encounter);
  return (
    typeof data === 'object' &&
    data !== null &&
    ENCOUNTER_TYPES.includes(/** @type {string} */ (data.type)) &&
    typeof data.encounter === 'object' &&
    data.encounter !== null &&
    ENCOUNTER_PHASES.includes(/** @type {string} */ (open.phase)) &&
    typeof open.escalated === 'boolean' &&
    isValidFleeFailed(open.fleeFailed)
  );
}

/**
 * @param {unknown} value - OpenEncounter.fleeFailed, absent before any
 *   failed flee
 * @returns {boolean}
 */
function isValidFleeFailed(value) {
  if (value === undefined) return true;
  if (typeof value !== 'object' || value === null) return false;
  const flee = /** @type {Record<string, unknown>} */ (value);
  return isNumber(flee.hullDamage);
}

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

// Saves before 4.0.0 differ from it only by missing sections, which
// addStateDefaults fills on every load. Their old steps also replaced an
// empty (null) section before validation ran, and validation refuses a null
// one, so the step drops it for addStateDefaults to fill.
/** @type {Array<['player' | 'ship' | 'world' | null, string]>} */
const PRE_V4_EMPTY_SECTIONS = [
  ['player', 'factions'],
  ['ship', 'quirks'],
  ['ship', 'upgrades'],
  ['ship', 'hiddenCargo'],
  ['world', 'activeEvents'],
  [null, 'npcs'],
];

/** @param {VersionedSave} state */
function migratePreV4(state) {
  for (const [parentKey, key] of PRE_V4_EMPTY_SECTIONS) {
    /** @type {Record<string, unknown> | null | undefined} */
    const parent = parentKey ? state[parentKey] : state;
    if (parent && !parent[key]) delete parent[key];
  }
  state.meta.version = '4.0.0';
  return state;
}

// Each step upgrades a save from the version on its left and stamps the
// literal version it produces. Stamping SAVE_FORMAT_VERSION instead would make
// a later step keyed on that version never run. A new save version needs a
// new step here plus the SAVE_FORMAT_VERSION bump; compatibility is derived
// from this table, and applyMigrations throws if the chain falls short.
/** @type {Array<[string, function(VersionedSave, readonly {id: number}[]): VersionedSave]>} */
const MIGRATIONS = [
  ['1.0.0', migratePreV4],
  ['2.0.0', migratePreV4],
  ['2.1.0', migratePreV4],
  ['4.0.0', migrateFromV4ToV4_1],
  ['4.1.0', migrateFromV4_1ToV5],
  ['5.0.0', migrateFromV5ToV6],
  ['6.0.0', migrateFromV6ToV7],
];

/** @internal */
export const MIGRATABLE_VERSIONS = MIGRATIONS.map(([version]) => version);

/**
 * Check if a save can be loaded: it is the current version or one the
 * migration chain upgrades.
 *
 * @param {string} saveVersion - Version from save file
 * @returns {boolean} True if compatible
 * @internal
 */
export function isVersionCompatible(saveVersion) {
  return (
    saveVersion === SAVE_FORMAT_VERSION ||
    MIGRATABLE_VERSIONS.includes(saveVersion)
  );
}

/**
 * Run every migration step from the save's version up to the current one.
 *
 * @param {VersionedSave} state - Raw saved state
 * @param {readonly {id: number}[]} starData - The game's map, which old
 *   saves' star names resolve against
 * @returns {VersionedSave} Migrated state
 */
export function applyMigrations(state, starData) {
  let migrated = state;
  for (const [version, migrateFn] of MIGRATIONS) {
    if (migrated.meta.version === version) {
      migrated = migrateFn(migrated, starData);
    }
  }
  // A version bump without its migration step would otherwise load an old
  // save as current, missing the new fields.
  if (migrated.meta.version !== SAVE_FORMAT_VERSION) {
    throw new Error(
      `Migration chain stopped at ${migrated.meta.version}, expected ${SAVE_FORMAT_VERSION}`
    );
  }
  return migrated;
}

/**
 * The mission state a new game starts with. New games, defaulted saves and
 * migrated saves all build missions from here so their shapes cannot drift.
 *
 * @returns {import('@game/state/game-state').MissionState} Fresh mission state
 */
export function createDefaultMissionState() {
  return {
    active: [],
    completed: [],
    failed: [],
    board: [],
    boardLastRefresh: 0,
    completionHistory: [],
    pendingFailureNotices: [],
    boardBans: {},
  };
}

/**
 * Cole's finance record as a game starts it. A save from before finance
 * existed gets one at load, dated from the day it was loaded.
 *
 * @param {number} day - Day the record starts on; its first checkpoint
 *   falls STARTING_CHECKPOINT_DAY days later
 * @returns {import('@game/state/game-state').Finance}
 */
export function createDefaultFinance(day) {
  return {
    heat: COLE_DEBT_CONFIG.STARTING_HEAT,
    lienRate: COLE_DEBT_CONFIG.STARTING_LIEN_RATE,
    interestRate: COLE_DEBT_CONFIG.INTEREST_RATE,
    lastInterestDay: 0,
    nextCheckpoint: day + COLE_DEBT_CONFIG.STARTING_CHECKPOINT_DAY,
    totalBorrowed: 0,
    totalRepaid: 0,
    lastCheckpointRepaid: 0,
    borrowedThisPeriod: false,
    lastBorrowDay: null,
    debtClearedBonusGiven: false,
  };
}

/**
 * Default shapes for the save subtrees below. New games and loaded saves both
 * build from these, so a key added here reaches old saves too.
 */
export function createDefaultDialogueState() {
  return {
    currentNpcId: null,
    currentNodeId: null,
    isActive: false,
    display: null,
    interactionsAtOpen: null,
  };
}

/** @returns {import('@game/state/game-state').QuestState} */
export function createDefaultQuestState() {
  return { stage: 0, data: {}, startedDay: null, completedDay: null };
}

/** @returns {import('@game/state/game-state').Factions} */
export function createDefaultFactions() {
  // One entry per faction, which tsc can't see through fromEntries
  return /** @type {import('@game/state/game-state').Factions} */ (
    Object.fromEntries(
      FACTION_CONFIG.FACTIONS.map((faction) => [
        faction,
        FACTION_CONFIG.INITIAL,
      ])
    )
  );
}

export function createDefaultDangerFlags() {
  return {
    piratesFought: 0,
    piratesNegotiated: 0,
    civiliansSaved: 0,
    civiliansLooted: 0,
    inspectionsPassed: 0,
    inspectionsBribed: 0,
    inspectionsFled: 0,
  };
}

export function createDefaultStats() {
  return {
    creditsEarned: 0,
    jumpsCompleted: 0,
    cargoHauled: 0,
    charitableActs: 0,
  };
}

export function createDefaultNarrativeEvents() {
  return {
    fired: [],
    cooldowns: {},
    flags: {},
    dockedSystems: [],
    pending: [],
  };
}

/**
 * Validate that loaded state has required structure
 *
 * Checks that all required fields exist and have correct types.
 * Optional fields (like ship condition, price knowledge) are allowed to be missing
 * and will be initialized by addStateDefaults if needed.
 *
 * @param {RawSave} state - State to validate
 * @returns {state is ValidatedSave} True if valid
 * @internal
 */
export function validateStateStructure(state) {
  return findStructureProblem(state) === null;
}

/**
 * Name the first bad stack in a saved hold. A hold that is not an array is
 * left to the caller, which knows whether it may be absent.
 *
 * @param {unknown} hold - The hold as saved
 * @param {string} path - Its path in the save, for the reason
 * @returns {string|null} What is wrong, or null if every stack is valid
 */
function findHoldProblem(hold, path) {
  if (!Array.isArray(hold)) return null;
  for (const [index, stack] of hold.entries()) {
    const problem = findStackProblem(stack, `${path}[${index}]`);
    if (problem) return problem;
  }
  return null;
}

/**
 * Name what is wrong with one saved cargo stack, wherever it is held.
 *
 * @param {unknown} value - The stack as saved
 * @param {string} at - Its path in the save, for the reason
 * @returns {string|null} What is wrong, or null if the stack is valid
 */
function findStackProblem(value, at) {
  if (typeof value !== 'object' || value === null) {
    return `${at} is not an object`;
  }
  const stack = /** @type {RawCargoStack} */ (value);
  if (!stack.good) return `${at}.good is missing`;
  // Every screen that shows the hold names its goods, and throws on one
  // without a name
  if (!Object.hasOwn(EN, keyOf('good', stack.good))) {
    return `${at}.good ${stack.good} is not a known good`;
  }
  if (typeof stack.qty !== 'number') return `${at}.qty is not a number`;
  // A negative stored qty would raise NPC storage room past its limit
  if (!Number.isInteger(stack.qty) || stack.qty < 0) {
    return `${at}.qty is not a whole number of units`;
  }

  // Accept both old and new field names for price
  const hasPrice =
    Number.isFinite(stack.buyPrice) || Number.isFinite(stack.purchasePrice);
  if (!hasPrice) return `${at} has no numeric buyPrice`;
  // The rename keeps a present buyPrice, so a numeric purchasePrice beside a
  // junk one would not replace it
  if (stack.buyPrice !== undefined && !Number.isFinite(stack.buyPrice)) {
    return `${at}.buyPrice is not a number`;
  }

  // Purchase metadata is optional - will be initialized if missing
  // Accept both old and new field names
  if (stack.buySystem !== undefined && !Number.isFinite(stack.buySystem)) {
    return `${at}.buySystem is not a number`;
  }
  if (
    stack.purchaseSystem !== undefined &&
    !Number.isFinite(stack.purchaseSystem)
  ) {
    return `${at}.purchaseSystem is not a number`;
  }
  if (stack.salvaged !== undefined && stack.salvaged !== true) {
    return `${at}.salvaged is not true`;
  }
  if (stack.buyDate !== undefined && !Number.isFinite(stack.buyDate)) {
    return `${at}.buyDate is not a number`;
  }
  if (stack.purchaseDay !== undefined && !Number.isFinite(stack.purchaseDay)) {
    return `${at}.purchaseDay is not a number`;
  }
  if (stack.missionId !== undefined && typeof stack.missionId !== 'string') {
    return `${at}.missionId is not a string`;
  }
  return null;
}

/**
 * Throws on a stack the loader would reject, so a caller's bug fails at the
 * write that caused it instead of making the next load refuse the save.
 *
 * @param {Array<{good: string, qty: number, buyPrice: number}>} hold
 * @param {string} holdName - Where the stacks are going, for the message
 */
export function refuseUnloadableStacks(hold, holdName) {
  hold.forEach((stack, i) => {
    const at = `${holdName}[${i}]`;
    // The loader also accepts the old purchasePrice name because it renames
    // it; a write skips that rename, and screens read buyPrice
    const problem = findStackProblem(stack, at);
    if (problem) throw new Error(`Refused cargo write: ${problem}`);
    if (!Number.isFinite(stack.buyPrice)) {
      throw new Error(`Refused cargo write: ${at} has no numeric buyPrice`);
    }
  });
}

// Load failure reasons for the log and bug reports. The title screen shows
// its own translated line instead.
export const SAVE_CORRUPTED = 'Save data is corrupted and could not be read';
export const SAVE_UNREADABLE = 'Save data could not be loaded';

/**
 * Why a save can't be migrated, or null. The reason goes to the log; the
 * player sees a translated message.
 *
 * @param {RawSave|null|undefined} rawState
 * @returns {string|null}
 */
export function findUnreadableSave(rawState) {
  if (!rawState) return 'No state data provided';
  // No version at all means the data isn't a save, not an old one
  if (!rawState.meta?.version) {
    return SAVE_CORRUPTED;
  }
  if (!isVersionCompatible(rawState.meta.version)) {
    return `Incompatible save version: ${rawState.meta.version}`;
  }
  return null;
}

/**
 * Checks a migrated save is playable. A rejection's reason names the check,
 * so a report of a rejected save can say why.
 *
 * @param {RawSave} state - Migrated state
 * @param {readonly {id: number}[]} starData
 * @returns {{valid: true, state: ValidatedSave} | {valid: false, reason: string}}
 */
export function checkSave(state, starData) {
  const structureFailure = 'Save data failed structure validation';
  if (!validateStateStructure(state)) {
    return {
      valid: false,
      reason: `${structureFailure}: ${findStructureProblem(state)}`,
    };
  }
  const systemId = state.player.currentSystem;
  if (!starData.some((s) => s.id === systemId)) {
    return {
      valid: false,
      reason: `${structureFailure}: current system ${systemId} is not in the star map`,
    };
  }
  // The Cargo Manifest names each stack's origin, and cargo an NPC stores
  // comes back to the hold. Holds aren't normalized yet, so an old save may
  // still hold the origin as purchaseSystem.
  const npcHolds = Object.values(state.npcs ?? {}).map((n) => n?.storedCargo);
  for (const hold of [state.ship.cargo, state.ship.hiddenCargo, ...npcHolds]) {
    for (const stack of /** @type {RawCargoStack[]} */ (hold ?? [])) {
      const origin = stack.buySystem ?? stack.purchaseSystem;
      if (origin !== undefined && !starData.some((s) => s.id === origin)) {
        return {
          valid: false,
          reason: `${structureFailure}: cargo origin ${origin} is not in the star map`,
        };
      }
    }
  }
  // The favor offer names its destination
  const favorDestination =
    state.player.finance?.pendingFavor?.mission?.destination?.systemId;
  if (
    favorDestination !== undefined &&
    !starData.some((s) => s.id === favorDestination)
  ) {
    return {
      valid: false,
      reason: `${structureFailure}: favor destination ${favorDestination} is not in the star map`,
    };
  }
  return { valid: true, state };
}

/**
 * Name the first structure check a loaded state fails, so a rejected save
 * says why. Same checks as validateStateStructure.
 *
 * @param {RawSave} state - State to validate
 * @returns {string|null} What is wrong, or null if the structure is valid
 * @internal
 */
export function findStructureProblem(state) {
  if (!state) return 'no state';

  // Check player structure
  if (!state.player) return 'player is missing';
  if (!isNumber(state.player.credits)) {
    return 'player.credits is not a number';
  }
  if (!isNumber(state.player.debt)) {
    return 'player.debt is not a number';
  }
  if (!isNumber(state.player.currentSystem)) {
    return 'player.currentSystem is not a number';
  }
  if (!isNumber(state.player.daysElapsed)) {
    return 'player.daysElapsed is not a number';
  }

  const playerFieldProblem = optionalFieldProblem(state, 'player');
  if (playerFieldProblem) return playerFieldProblem;
  if (state.player.factions !== undefined) {
    if (
      typeof state.player.factions !== 'object' ||
      state.player.factions === null
    ) {
      return 'player.factions is not an object';
    }
    // Validate faction reputation values
    for (const [faction, rep] of Object.entries(state.player.factions)) {
      if (!isNumber(rep)) {
        return `player.factions.${faction} is not a number`;
      }
    }
  }

  // Check ship structure
  if (!state.ship) return 'ship is missing';
  if (typeof state.ship.name !== 'string') {
    return 'ship.name is not a string';
  }
  if (!isNumber(state.ship.fuel)) {
    return 'ship.fuel is not a number';
  }
  if (!isNumber(state.ship.cargoCapacity)) {
    return 'ship.cargoCapacity is not a number';
  }
  if (!Array.isArray(state.ship.cargo)) return 'ship.cargo is not an array';

  const shipFieldProblem = optionalFieldProblem(state, 'ship');
  if (shipFieldProblem) return shipFieldProblem;

  // Check cargo stacks; an absent hidden hold is filled by addStateDefaults
  const holds = {
    'ship.cargo': state.ship.cargo,
    'ship.hiddenCargo': state.ship.hiddenCargo,
  };
  for (const [path, hold] of Object.entries(holds)) {
    const problem = findHoldProblem(hold, path);
    if (problem) return problem;
  }

  // Check world structure
  if (!state.world) return 'world is missing';
  if (!Array.isArray(state.world.visitedSystems)) {
    return 'world.visitedSystems is not an array';
  }

  // Check danger flags (optional - will be initialized if missing)
  if (state.world.dangerFlags !== undefined) {
    if (
      typeof state.world.dangerFlags !== 'object' ||
      state.world.dangerFlags === null
    ) {
      return 'world.dangerFlags is not an object';
    }
    // Validate danger flag values
    for (const [flag, count] of Object.entries(state.world.dangerFlags)) {
      if (!isNumber(count)) {
        return `world.dangerFlags.${flag} is not a number`;
      }
    }
  }

  const worldFieldProblem = optionalFieldProblem(state, 'world');
  if (worldFieldProblem) return worldFieldProblem;

  // priceKnowledge and activeEvents are optional - will be initialized if missing
  if (state.world.priceKnowledge !== undefined) {
    if (typeof state.world.priceKnowledge !== 'object') {
      return 'world.priceKnowledge is not an object';
    }

    // Validate each price knowledge entry
    // A null priceKnowledge passes here; addStateDefaults replaces it
    for (const [systemId, knowledge] of Object.entries(
      state.world.priceKnowledge ?? {}
    )) {
      const at = `world.priceKnowledge.${systemId}`;
      if (!knowledge) return `${at} is missing`;
      if (!isNumber(knowledge.lastVisit)) {
        return `${at}.lastVisit is not a number`;
      }
      if (knowledge.prices !== null && typeof knowledge.prices !== 'object') {
        return `${at}.prices is not an object`;
      }
    }
  }

  // Check meta structure
  if (!state.meta) return 'meta is missing';
  if (typeof state.meta.version !== 'string') {
    return 'meta.version is not a string';
  }
  if (!isNumber(state.meta.timestamp)) {
    return 'meta.timestamp is not a number';
  }
  const metaFieldProblem = optionalFieldProblem(state, 'meta');
  if (metaFieldProblem) return metaFieldProblem;

  // Check NPC state structure (optional - will be initialized if missing)
  if (state.npcs !== undefined) {
    if (typeof state.npcs !== 'object' || state.npcs === null) {
      return 'npcs is not an object';
    }

    // Validate each NPC state entry
    for (const npcId in state.npcs) {
      const npcState = state.npcs[npcId];
      const at = `npcs.${npcId}`;
      if (!npcState) return `${at} is missing`;
      if (!isNumber(npcState.rep)) return `${at}.rep is not a number`;
      if (!isNumber(npcState.lastInteraction)) {
        return `${at}.lastInteraction is not a number`;
      }
      if (!Array.isArray(npcState.flags)) return `${at}.flags is not an array`;
      if (!isNumber(npcState.interactions)) {
        return `${at}.interactions is not a number`;
      }
      // Optional: readers treat an absent or null one as empty
      const { storedCargo } = npcState;
      if (!isAbsentOr(storedCargo, Array.isArray)) {
        return `${at}.storedCargo is not an array`;
      }
      const problem = findHoldProblem(storedCargo, `${at}.storedCargo`);
      if (problem) return problem;
    }
  }

  // dialogue is not checked: addStateDefaults replaces it on every load

  // Later subsystems are optional (addStateDefaults fills an absent one), but
  // one that is present must have the shape its readers assume
  if (!isAbsentOr(state.missions, isValidMissions)) {
    return findMissionTextProblem(state.missions) ?? 'missions is malformed';
  }
  if (!isAbsentOr(state.stats, isValidStats)) return 'stats is malformed';
  if (!isAbsentOr(state.quests, isValidQuests)) return 'quests is malformed';
  const achievementsProblem = optionalFieldProblem(state, 'achievements');
  if (achievementsProblem) return achievementsProblem;
  if (!isAbsentOr(state.preferences, isValidPreferences)) {
    return 'preferences is malformed';
  }
  if (!isAbsentOr(state.player.finance, isValidFinance)) {
    return 'player.finance is malformed';
  }

  return null;
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * @param {unknown} value
 * @param {(value: unknown) => boolean} check
 */
const isOptional = (value, check) => value === undefined || check(value);

// addStateDefaults fills a section that is null as well as one that is missing
/**
 * @param {unknown} value
 * @param {(value: unknown) => boolean} check
 */
const isAbsentOr = (value, check) =>
  value === undefined || value === null || check(value);

// Finite only: JSON reads 1e999 as Infinity but writes it back as null, so a
// save holding one would load, then fail this check after its next write
/**
 * @param {unknown} value
 * @returns {value is number}
 */
const isNumber = (value) => Number.isFinite(value);
/** @param {unknown} value */
const isBoolean = (value) => typeof value === 'boolean';

/** @param {unknown} value */
const isString = (value) => typeof value === 'string';

const FULL = SHIP_CONFIG.CONDITION_BOUNDS.MAX;

/**
 * Save fields a save may lack. findStructureProblem checks one that is
 * present, if it has a check; addStateDefaults fills one that is absent or
 * null (or, with no check, any falsy value). A field like these is one line
 * here, its type in game-state.d.ts and its new-game value, which
 * tests/unit/optional-save-fields.test.js requires.
 *
 * nullable: the check lets null through, and the loader fills it.
 *
 * @type {ReadonlyArray<{ path: string, check: ((value: unknown) => boolean) | null, problem: string, nullable?: true, fill: () => unknown }>}
 * @internal
 */
export const OPTIONAL_SAVE_FIELDS = [
  // Empty keeps the encounter seeds of saves from before games had a seed,
  // so a loaded save rolls what it always rolled
  {
    path: 'meta.seed',
    check: isString,
    problem: 'is not a string',
    nullable: true,
    fill: () => '',
  },
  {
    path: 'player.karma',
    check: isNumber,
    problem: 'is not a number',
    fill: () => KARMA_CONFIG.INITIAL,
  },
  // Pre-docking-fee saves: never charge a fee for a jump made before it existed
  {
    path: 'player.pendingArrival',
    check: isBoolean,
    problem: 'is not a boolean',
    fill: () => false,
  },
  // Saves from before the game tracked docking
  {
    path: 'player.docked',
    check: isBoolean,
    problem: 'is not a boolean',
    fill: () => false,
  },
  {
    path: 'ship.quirks',
    check: Array.isArray,
    problem: 'is not an array',
    fill: () => [],
  },
  {
    path: 'ship.upgrades',
    check: Array.isArray,
    problem: 'is not an array',
    fill: () => [],
  },
  {
    path: 'ship.hiddenCargo',
    check: Array.isArray,
    problem: 'is not an array',
    fill: () => [],
  },
  {
    path: 'ship.hiddenCargoCapacity',
    check: isNumber,
    problem: 'is not a number',
    fill: () => 0,
  },
  {
    path: 'ship.hull',
    check: isNumber,
    problem: 'is not a number',
    fill: () => FULL,
  },
  {
    path: 'ship.engine',
    check: isNumber,
    problem: 'is not a number',
    fill: () => FULL,
  },
  {
    path: 'ship.lifeSupport',
    check: isNumber,
    problem: 'is not a number',
    fill: () => FULL,
  },
  // Recomputed from the upgrades on every load
  {
    path: 'ship.fuelCapacity',
    check: null,
    problem: '',
    fill: () => SHIP_CONFIG.FUEL_CAPACITY,
  },
  // Saves from before open encounters were saved had none open
  {
    path: 'world.openEncounter',
    check: isValidOpenEncounter,
    problem: 'is malformed',
    fill: () => null,
  },
  {
    path: 'world.activeEvents',
    check: Array.isArray,
    problem: 'is not an array',
    fill: () => [],
  },
  {
    path: 'world.marketConditions',
    check: null,
    problem: '',
    fill: () => ({}),
  },
  // Each NPC record is checked in findStructureProblem itself
  { path: 'npcs', check: null, problem: '', fill: () => ({}) },
  {
    path: 'achievements',
    check: isPlainObject,
    problem: 'is not a plain object',
    nullable: true,
    fill: () => ({}),
  },
];

/**
 * @param {unknown} state
 * @param {string} path
 */
const readPath = (state, path) =>
  path
    .split('.')
    .reduce(
      (/** @type {unknown} */ at, key) =>
        isPlainObject(at) ? at[key] : undefined,
      state
    );

/**
 * The first optional field under root whose present value fails its check
 *
 * @param {unknown} state
 * @param {string} root - Top-level section, such as 'ship'
 * @returns {string|null}
 */
function optionalFieldProblem(state, root) {
  for (const { path, check, problem, nullable } of OPTIONAL_SAVE_FIELDS) {
    if (!check || path.split('.')[0] !== root) continue;
    const value = readPath(state, path);
    if (value === undefined || (nullable && value === null)) continue;
    if (!check(value)) return `${path} ${problem}`;
  }
  return null;
}

/**
 * Fill every optional field a save lacks
 *
 * @param {ValidatedSave} state
 */
function fillOptionalFields(state) {
  for (const { path, check, fill } of OPTIONAL_SAVE_FIELDS) {
    const keys = path.split('.');
    const last = /** @type {string} */ (keys.pop());
    const parent = /** @type {Record<string, unknown>} */ (
      keys.reduce(
        (/** @type {Record<string, unknown>} */ at, key) =>
          /** @type {Record<string, unknown>} */ (at[key]),
        /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (state))
      )
    );
    const value = parent[last];
    if (value === undefined || value === null || (!check && !value)) {
      parent[last] = fill();
    }
  }
}

const MISSION_LISTS = Object.keys(createDefaultMissionState()).filter(
  (key) => key !== 'boardLastRefresh' && key !== 'boardBans'
);

/**
 * The first job whose text the game cannot build, and why
 * @param {unknown} missions
 * @returns {string|null}
 */
function findMissionTextProblem(missions) {
  if (!isPlainObject(missions)) return null;
  for (const key of ['active', 'board', 'pendingFailureNotices']) {
    const jobs = missions[key];
    if (!Array.isArray(jobs)) continue;
    for (const [i, job] of jobs.entries()) {
      const problem = missionTextProblem(job);
      if (problem) return `missions.${key}[${i}] has no text: ${problem}`;
    }
  }
  return null;
}

/** @param {unknown} missions */
function isValidMissions(missions) {
  return (
    isPlainObject(missions) &&
    MISSION_LISTS.every((key) => isOptional(missions[key], Array.isArray)) &&
    isOptional(missions.boardLastRefresh, isNumber) &&
    isOptional(
      missions.boardBans,
      (bans) =>
        isPlainObject(bans) &&
        Object.values(/** @type {object} */ (bans)).every(isNumber)
    ) &&
    // Accepting a job sets its deadline day, and the HUD reads it every render
    isOptional(missions.active, (active) =>
      /** @type {unknown[]} */ (active).every(
        (job) => isPlainObject(job) && isNumber(job.deadlineDay)
      )
    ) &&
    // Completing a job throws on a reward name the game doesn't know, which
    // would leave the job stuck active
    ['active', 'board'].every((key) =>
      isOptional(missions[key], (jobs) =>
        /** @type {unknown[]} */ (jobs).every(hasKnownRewardNames)
      )
    ) &&
    // The board, HUD and notices throw on a mission they cannot name, and the
    // board on a passenger line it cannot quote
    ['active', 'board', 'pendingFailureNotices'].every((key) =>
      isOptional(missions[key], (jobs) =>
        /** @type {unknown[]} */ (jobs).every(hasMissionText)
      )
    )
  );
}

/** @param {unknown} job */
function hasMissionText(job) {
  return missionTextProblem(job) === null;
}

/**
 * Why the game cannot build a job's text, or null if it can. A save is
 * rejected for it, so the reason goes in the rejection.
 * @param {unknown} job
 * @returns {string|null}
 */
function missionTextProblem(job) {
  try {
    const fields = /** @type {MissionTextFields} */ (job);
    // missionText goes by what the job carries, but only these types can be
    // completed
    if (!['delivery', 'passenger'].includes(fields.type)) {
      return `No text for mission type ${fields.type}`;
    }
    missionText(fields);
    // The HUD and board name this good, but missionText reads it only when
    // nothing else names the job
    if (fields.requirements.cargo) goodName(fields.requirements.cargo);
    if (fields.type === 'passenger') passengerLine(fields);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** @param {unknown} job */
function hasKnownRewardNames(job) {
  if (!isPlainObject(job) || !isPlainObject(job.rewards)) return true;
  const { faction, rep } = job.rewards;
  return (
    isOptional(
      faction,
      (f) => isPlainObject(f) && Object.keys(f).every(isFaction)
    ) &&
    isOptional(
      rep,
      (r) =>
        isPlainObject(r) &&
        Object.keys(r).every((id) => ALL_NPCS.some((npc) => npc.id === id))
    )
  );
}

// Counters are checked only where present: a save from before one was added
// lacks it
/** @param {unknown} stats */
function isValidStats(stats) {
  return (
    isPlainObject(stats) &&
    Object.values(stats).every((count) => isNumber(count))
  );
}

/** @param {unknown} quests */
function isValidQuests(quests) {
  return (
    isPlainObject(quests) &&
    Object.values(quests).every(
      (quest) =>
        isPlainObject(quest) &&
        isNumber(quest.stage) &&
        isOptional(quest.data, isPlainObject)
    )
  );
}

/** @param {unknown} preferences */
function isValidPreferences(preferences) {
  return (
    isPlainObject(preferences) &&
    isOptional(
      preferences.jumpWarningsEnabled,
      (value) => typeof value === 'boolean'
    ) &&
    isOptional(
      preferences.restrictedExplained,
      (value) => typeof value === 'boolean'
    ) &&
    isOptional(
      preferences.autoRotationSpeed,
      (value) => value === null || isNumber(value)
    )
  );
}

// The dock offer reads these fields, and a throw there is swallowed by the
// event handler, so a bad save would silently suppress every dock narrative.
// Its reward names, text and cargo are checked as an active job's are, since
// taking the favor makes it one.
/** @param {unknown} mission */
function isValidFavorMission(mission) {
  return (
    isPlainObject(mission) &&
    hasKnownRewardNames(mission) &&
    COLE_FAVOR_MISSIONS.some((t) => t.id === mission.templateId) &&
    isPlainObject(mission.destination) &&
    isNumber(mission.destination.systemId) &&
    isPlainObject(mission.requirements) &&
    isNumber(mission.requirements.destination) &&
    isNumber(mission.requirements.deadline) &&
    hasMissionText(mission) &&
    isAbsentOr(mission.missionCargo, isStowable)
  );
}

/**
 * Whether a job's cargo can go in the hold: taking the job makes it a stack,
 * and a bad stack gets the save refused at the next load
 * @param {unknown} cargo
 */
function isStowable(cargo) {
  return (
    isPlainObject(cargo) &&
    findStackProblem(
      { good: cargo.good, qty: cargo.quantity, buyPrice: 0 },
      'missionCargo'
    ) === null
  );
}

// Fields are checked only where present: older saves lack lastBorrowDay
/** @param {unknown} finance */
function isValidFinance(finance) {
  if (!isPlainObject(finance)) return false;
  return Object.entries(finance).every(([key, value]) => {
    if (key === 'borrowedThisPeriod' || key === 'debtClearedBonusGiven')
      return typeof value === 'boolean';
    if (key === 'lastBorrowDay') return value === null || isNumber(value);
    if (key === 'pendingFavor')
      return (
        value === null ||
        (isPlainObject(value) &&
          isValidFavorMission(value.mission) &&
          typeof value.mandatory === 'boolean')
      );
    return isNumber(value);
  });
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
/**
 * Migrate save data from v4.0.0 to v4.1.0
 *
 * Adds NPC benefits system features:
 * - NPC benefits tracking (lastTipDay, lastFavorDay, loanAmount, loanDay, storedCargo, lastFreeRepairDay)
 *
 * @param {VersionedSave} state - v4.0.0 state
 * @returns {VersionedSave} Migrated v4.1.0 state
 */
function migrateFromV4ToV4_1(state) {
  devLog('Migrating save from v4.0.0 to v4.1.0');

  // Add NPC benefits fields to existing NPC state entries
  if (state.npcs && typeof state.npcs === 'object') {
    for (const npcId in state.npcs) {
      const npcState =
        /** @type {import('@game/state/game-state').DeepPartial<NPCState>} */ (
          state.npcs[npcId]
        );
      // Validation, which runs next, refuses the record by name
      if (typeof npcState !== 'object' || npcState === null) continue;

      // Add default values for new NPC benefits fields if they don't exist
      if (npcState.lastTipDay === undefined) {
        npcState.lastTipDay = null;
      }
      if (npcState.lastFavorDay === undefined) {
        npcState.lastFavorDay = null;
      }
      if (npcState.loanAmount === undefined) {
        npcState.loanAmount = null;
      }
      if (npcState.loanDay === undefined) {
        npcState.loanDay = null;
      }
      if (npcState.storedCargo === undefined) {
        npcState.storedCargo = [];
      }
      if (npcState.lastFreeRepairDay === undefined) {
        npcState.lastFreeRepairDay = null;
      }
    }
  }

  // Step to v4.1.0 (next migration will bring to v5.0.0)
  state.meta.version = '4.1.0';

  devLog('Migration to v4.1.0 complete');

  return state;
}

/**
 * Migrate save data from v4.1.0 to v5.0.0
 *
 * Adds mission system:
 * - missions state (active, completed, failed, board, boardLastRefresh)
 *
 * @param {VersionedSave} state - v4.1.0 state
 * @returns {VersionedSave} Migrated v5.0.0 state
 * @internal
 */
export function migrateFromV4_1ToV5(state) {
  devLog('Migrating save from v4.1.0 to v5.0.0');

  if (!state.missions) {
    state.missions = createDefaultMissionState();
  }

  state.meta.version = '5.0.0';

  devLog('Migration complete');

  return state;
}

/**
 * Multiply the named numeric fields of a raw save section by the v6 credit
 * multiplier. Absent sections and non-numeric fields are skipped, so the
 * migration never invents data the validator would later trust.
 *
 * @param {object | null | undefined} section
 * @param {string[]} keys
 */
function scaleCreditFields(section, keys) {
  if (!section) return;
  const record = /** @type {Record<string, unknown>} */ (section);
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number') {
      record[key] = value * SAVE_V6_CREDIT_MULTIPLIER;
    }
  }
}

// A wrong type is skipped here; validation, which runs next, refuses it by name
/**
 * @template T
 * @param {T[] | null | undefined} value - Typed as a list, but saved data
 * @returns {T[]}
 */
const listOrEmpty = (value) => (Array.isArray(value) ? value : []);

/**
 * Migrate save data from v5.0.0 to v6.0.0
 *
 * Every credit amount in the game grew tenfold. Prices are recomputed from
 * constants, but a save holds amounts set at the old scale: left alone, the
 * player's cash would buy a tenth as much, their debt would shrink to a tenth,
 * and cost bases and price intel would be off by the same factor.
 *
 * @param {VersionedSave} state - v5.0.0 state
 * @returns {VersionedSave} Migrated v6.0.0 state
 * @internal
 */
export function migrateFromV5ToV6(state) {
  devLog('Migrating save from v5.0.0 to v6.0.0');
  const { player, ship, npcs, world, missions, stats } = state;
  const npcStates = Object.values(npcs ?? {});

  scaleCreditFields(player, ['credits', 'debt']);
  const finance = player?.finance;
  scaleCreditFields(finance, [
    'totalBorrowed',
    'totalRepaid',
    'lastCheckpointRepaid',
  ]);
  scaleCreditFields(finance?.pendingFavor?.mission?.rewards, ['credits']);

  const stacks = [
    ...listOrEmpty(ship?.cargo),
    ...listOrEmpty(ship?.hiddenCargo),
    ...npcStates.flatMap((npc) => listOrEmpty(npc?.storedCargo)),
  ];
  // purchasePrice: addStateDefaults renames it to buyPrice after migrations run
  for (const stack of stacks) {
    scaleCreditFields(stack, ['buyPrice', 'purchasePrice']);
  }
  for (const npc of npcStates) {
    scaleCreditFields(npc, ['loanAmount']);
  }

  for (const entry of Object.values(world?.priceKnowledge ?? {})) {
    const prices = entry?.prices;
    if (prices) scaleCreditFields(prices, Object.keys(prices));
  }
  const current = world?.currentSystemPrices;
  if (current) scaleCreditFields(current, Object.keys(current));

  for (const mission of [
    ...listOrEmpty(missions?.active),
    ...listOrEmpty(missions?.board),
  ]) {
    scaleCreditFields(mission?.rewards, ['credits']);
  }
  scaleCreditFields(stats, ['creditsEarned']);

  state.meta.version = '6.0.0';
  return state;
}

/**
 * Migrate save data from v6.0.0 to v7.0.0
 *
 * Saves hold ids, not display text, so a game saved in one language reads in
 * another. Mission text is rebuilt from the mission's ids when shown; a
 * passenger's line becomes an index into its type's lines, found by its
 * English text. Old text is matched against the English catalog, never the
 * active language, since 6.x saves were only ever written in English.
 *
 * @param {VersionedSave} state - v6.0.0 state
 * @param {readonly {id: number}[]} starData - The game's map
 * @returns {VersionedSave} Migrated v7.0.0 state
 * @internal
 */
export function migrateFromV6ToV7(state, starData) {
  devLog('Migrating save from v6.0.0 to v7.0.0');
  const { player, ship, npcs, world, missions } = state;

  const jobs = [
    ...listOrEmpty(missions?.active),
    ...listOrEmpty(missions?.board),
    player?.finance?.pendingFavor?.mission,
  ];
  for (const job of jobs) {
    if (!job) continue;
    dropMissionText(/** @type {Record<string, unknown>} */ (job));
    if (job.missionCargo) renameFreight(job.missionCargo);
  }
  // A 6.x notice kept only its text, not the good, passenger or template
  // that would rebuild it; its fee and ban were already applied.
  if (missions?.pendingFailureNotices) missions.pendingFailureNotices = [];

  const stacks = [
    ...listOrEmpty(ship?.cargo),
    ...listOrEmpty(ship?.hiddenCargo),
    ...Object.values(npcs ?? {}).flatMap((npc) =>
      listOrEmpty(npc?.storedCargo)
    ),
  ];
  for (const stack of stacks) {
    if (!stack) continue;
    originAsId(/** @type {Record<string, unknown>} */ (stack), starData);
    renameFreight(/** @type {RawCargoStack} */ (stack));
  }

  // 6.x kept a distress call's and a failed flee's text with them
  const open = world?.openEncounter;
  const call = /** @type {Record<string, unknown> | null | undefined} */ (
    open?.encounter?.encounter
  );
  if (call) delete call.description;
  const flee = /** @type {Record<string, unknown> | undefined} */ (
    open?.fleeFailed
  );
  if (flee) delete flee.description;

  state.meta.version = '7.0.0';
  return state;
}

/**
 * Builds of 20 February 2026 named this good sealed_containers. It was renamed
 * without a migration, and a good with no name is refused.
 * @param {{ good?: unknown }} holder - A cargo stack or a mission's cargo
 */
function renameFreight(holder) {
  if (holder.good === 'sealed_containers') holder.good = 'registered_freight';
}

/** @param {Record<string, unknown>} job - A 6.x mission */
function dropMissionText(job) {
  // Favors kept their template only from 6.x's later releases, but their id
  // has always begun with it, and the text is now rebuilt from it
  if (job.source === 'cole' && job.templateId === undefined) {
    const id = String(job.id);
    const template = COLE_FAVOR_MISSIONS.find((t) => id.startsWith(`${t.id}_`));
    if (template) job.templateId = template.id;
  }
  delete job.title;
  delete job.description;
  const destination = /** @type {Record<string, unknown> | undefined} */ (
    job.destination
  );
  if (destination) delete destination.name;
  const passenger = /** @type {Record<string, unknown> | undefined} */ (
    job.passenger
  );
  if (!passenger) return;
  if (job.source === 'cole') {
    // A Cole passenger's name and line come from the template
    delete passenger.name;
  } else {
    passenger.line = englishLineIndex(passenger.type, passenger.dialogue);
  }
  delete passenger.dialogue;
}

/**
 * @param {unknown} type - Passenger type
 * @param {unknown} dialogue - The English line a 6.x save holds
 * @returns {number} Its index among the type's lines, or the first line
 */
function englishLineIndex(type, dialogue) {
  for (let line = 0; ; line++) {
    const text = /** @type {Record<string, string>} */ (EN)[
      `passenger.${type}.line.${line}`
    ];
    if (text === undefined) return 0;
    if (text === dialogue) return line;
  }
}

/**
 * @param {Record<string, unknown>} stack - A 6.x cargo stack
 * @param {readonly {id: number}[]} starData - The game's map; a name not on it
 *   gets no origin, as checkSave would refuse one
 */
function originAsId(stack, starData) {
  const name = stack.buySystemName;
  delete stack.buySystemName;
  if (name === 'Salvaged') {
    stack.salvaged = true;
  } else if (stack.buySystem === undefined) {
    const english = translatorFor('en');
    const star = starData.find((s) => english(keyOf('star', s.id)) === name);
    if (star) stack.buySystem = star.id;
  }
}
