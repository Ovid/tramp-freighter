/**
 * @fileoverview Checks that a migrated save can be played, and names what is
 * wrong when it can't.
 */

import { KARMA_CONFIG, PIRATE_PHASE_CHOICES } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { missionText, passengerLine } from '@game/mission-text.js';
import { findStackProblem } from '@game/state/cargo-stack-check.js';
import { createDefaultMissionState } from '@game/state/state-defaults.js';
import { goodName } from '@game/utils/display-names.js';
import { isFaction } from '@game/utils/standing.js';

/**
 * Checks that a migrated save has the shape the game can play. Save data is
 * typed as partial (RawSave) until validateStateStructure narrows it.
 * Reasons are English, for the log and bug reports.
 */

/**
 * @typedef {import('@game/state/game-state').RawSave} RawSave
 * @typedef {import('@game/state/game-state').ValidatedSave} ValidatedSave
 * @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack
 * @typedef {import('@game/state/game-state').MissionTextFields} MissionTextFields
 */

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
export function fillOptionalFields(state) {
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
      preferences.regionsVisible,
      (value) => typeof value === 'boolean'
    ) &&
    isOptional(
      preferences.autoRotationSpeed,
      (value) => value === null || isNumber(value)
    ) &&
    isOptional(
      preferences.tutorialStep,
      (value) => value === null || typeof value === 'string'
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
