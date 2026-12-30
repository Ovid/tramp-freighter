/**
 * @fileoverview Checks that a migrated save can be played, and names what is
 * wrong when it can't.
 */

import {
  KARMA_CONFIG,
  PIRATE_PHASE_CHOICES,
  THREAT_STRENGTH,
} from '@game/constants/danger.js';
import { GAME_MODES } from '@game/constants/game.js';
import {
  REPAIR_CONFIG,
  SHIP_CONFIG,
  SHIP_LOSS_CAUSES,
} from '@game/constants/ship.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { missionText, passengerLine } from '@game/mission-text.js';
import { MAX_SAVED_DAY } from '@game/save-format.js';
import { findStackProblem } from '@game/state/cargo-stack-check.js';
import { createDefaultMissionState } from '@game/state/state-defaults.js';
import { goodName } from '@game/utils/display-names.js';
import { isFaction } from '@game/utils/standing.js';
import { inEnglish } from '@i18n/index.js';

/**
 * @typedef {import('@game/state/game-state').RawSave} RawSave
 * @typedef {import('@game/state/game-state').ValidatedSave} ValidatedSave
 * @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack
 * @typedef {import('@game/state/game-state').MissionTextFields} MissionTextFields
 */

/** @typedef {import('@game/state/game-state').EncounterData} EncounterData */

/** @param {unknown} value */
const isPercent = (value) => {
  const { MIN, MAX } = SHIP_CONFIG.CONDITION_BOUNDS;
  return isNumber(value) && Number(value) >= MIN && Number(value) <= MAX;
};

/**
 * A list of one name reads as that name when it is used as a key, so only a
 * string counts.
 *
 * @param {object} table
 * @param {unknown} key
 */
const isKeyOf = (table, key) =>
  typeof key === 'string' && Object.hasOwn(table, key);

const FAILURE_TYPES = ['hull_breach', 'engine_failure', 'life_support'];

// What each kind's panel and resolver read of it. Keyed by the EncounterData
// union, so tsc fails until a new kind is listed here too; otherwise a save
// taken during it would be rejected.
/** @type {Record<EncounterData['type'], (encounter: Record<string, unknown>) => boolean>} */
const ENCOUNTER_CHECKS = {
  pirate: ({ systemId, threatLevel, demandPercent, threatCause }) =>
    isNumber(systemId) &&
    isKeyOf(THREAT_STRENGTH, threatLevel) &&
    (demandPercent === undefined || isPercent(demandPercent)) &&
    (threatCause === undefined || threatCause === 'hull'),
  inspection: ({ systemId, severity }) =>
    isNumber(systemId) && (severity === 'routine' || severity === 'thorough'),
  mechanical_failure: ({ systemId, type, severity, luckyNegated }) =>
    isNumber(systemId) &&
    FAILURE_TYPES.some((known) => known === type) &&
    isPercent(severity) &&
    (luckyNegated === undefined || typeof luckyNegated === 'boolean'),
  distress_call: ({ type, options }) =>
    typeof type === 'string' &&
    Array.isArray(options) &&
    options.every((option) => typeof option === 'string'),
};
// An NPC record holds null in each until it happens, and older saves lack them
const NPC_NUMBERS = /** @type {const} */ ([
  'lastTipDay',
  'lastFavorDay',
  'loanAmount',
  'loanDay',
  'lastFreeRepairDay',
]);
// Only a pirate leaves 'initial', so its phases are every phase there is
const ENCOUNTER_PHASES = Object.keys(PIRATE_PHASE_CHOICES);

/**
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
    isKeyOf(ENCOUNTER_CHECKS, data.type) &&
    isPlainObject(data.encounter) &&
    ENCOUNTER_CHECKS[/** @type {EncounterData['type']} */ (data.type)](
      data.encounter
    ) &&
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
 * Checks what pricing reads of each event, and the day it ends.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidActiveEvents(value) {
  return (
    Array.isArray(value) &&
    value.every(
      (event) =>
        isPlainObject(event) &&
        typeof event.type === 'string' &&
        isNumber(event.systemId) &&
        isNumber(event.endDay) &&
        isPlainObject(event.modifiers) &&
        Object.values(event.modifiers).every(isNumber)
    )
  );
}

/**
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidMarketConditions(value) {
  // The sale that made credits NaN could do the same to a surplus, which the
  // save holds as null and pricing reads as none
  return (
    isPlainObject(value) &&
    Object.values(value).every(
      (goods) =>
        isPlainObject(goods) &&
        Object.values(goods).every((units) => units === null || isNumber(units))
    )
  );
}

/**
 * Returns whether findStructureProblem finds nothing wrong, narrowing the
 * save's type.
 *
 * @param {RawSave} state
 * @returns {state is ValidatedSave}
 * @internal
 */
export function validateStateStructure(state) {
  return findStructureProblem(state) === null;
}

/**
 * Returns what is wrong with the first bad stack in a saved hold, or null. A
 * hold that is not an array also gives null: the caller knows whether it may
 * be absent.
 *
 * @param {unknown} hold
 * @param {string} path - Its path in the save, for the reason
 * @returns {string|null}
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
 * Returns the save, or why it can't be played. The reason names the check that
 * failed, in English, for the log and bug reports.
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
  // The loss screen names where the ship was lost, and who banned the player
  const loss = state.world.shipLoss;
  const lossSystems = loss
    ? [
        loss.systemId,
        ...(loss.rescue?.failedJobs ?? []).flatMap(
          ({ bannedFrom }) => bannedFrom ?? []
        ),
      ]
    : [];
  for (const id of lossSystems) {
    if (!starData.some((s) => s.id === id)) {
      return {
        valid: false,
        reason: `${structureFailure}: ship loss system ${id} is not in the star map`,
      };
    }
  }
  return { valid: true, state };
}

/**
 * Returns the first structure check a save fails, or null if it passes them
 * all.
 *
 * @param {RawSave} state
 * @returns {string|null}
 * @internal
 */
export function findStructureProblem(state) {
  if (!state) return 'no state';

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
  if (state.player.daysElapsed < 0) return 'player.daysElapsed is negative';
  if (state.player.daysElapsed > MAX_SAVED_DAY) {
    return 'player.daysElapsed is too large';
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
    for (const [faction, rep] of Object.entries(state.player.factions)) {
      if (!isNumber(rep)) {
        return `player.factions.${faction} is not a number`;
      }
    }
  }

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

  const holds = {
    'ship.cargo': state.ship.cargo,
    'ship.hiddenCargo': state.ship.hiddenCargo,
  };
  for (const [path, hold] of Object.entries(holds)) {
    const problem = findHoldProblem(hold, path);
    if (problem) return problem;
  }

  if (!state.world) return 'world is missing';
  if (!Array.isArray(state.world.visitedSystems)) {
    return 'world.visitedSystems is not an array';
  }

  if (state.world.dangerFlags !== undefined) {
    if (
      typeof state.world.dangerFlags !== 'object' ||
      state.world.dangerFlags === null
    ) {
      return 'world.dangerFlags is not an object';
    }
    for (const [flag, count] of Object.entries(state.world.dangerFlags)) {
      if (!isNumber(count)) {
        return `world.dangerFlags.${flag} is not a number`;
      }
    }
  }

  if (!isAbsentOr(state.world.narrativeEvents, isValidNarrativeEvents)) {
    return 'world.narrativeEvents is malformed';
  }

  const worldFieldProblem = optionalFieldProblem(state, 'world');
  if (worldFieldProblem) return worldFieldProblem;

  if (state.world.priceKnowledge !== undefined) {
    if (!isAbsentOr(state.world.priceKnowledge, isPlainObject)) {
      return 'world.priceKnowledge is not an object';
    }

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

  if (!state.meta) return 'meta is missing';
  if (typeof state.meta.version !== 'string') {
    return 'meta.version is not a string';
  }
  if (!isNumber(state.meta.timestamp)) {
    return 'meta.timestamp is not a number';
  }
  const metaFieldProblem = optionalFieldProblem(state, 'meta');
  if (metaFieldProblem) return metaFieldProblem;

  if (state.npcs !== undefined) {
    if (!isPlainObject(state.npcs)) {
      return 'npcs is not an object';
    }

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
      for (const key of NPC_NUMBERS) {
        if (!isAbsentOr(npcState[key], isNumber)) {
          return `${at}.${key} is not a number`;
        }
      }
      if (!isAbsentOr(npcState.repGainsClaimed, Array.isArray)) {
        return `${at}.repGainsClaimed is not an array`;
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

/** @param {unknown} value */
const isGameMode = (value) => GAME_MODES.some((mode) => mode === value);

/** @param {unknown} value */
const isShipSystem = (value) =>
  REPAIR_CONFIG.SYSTEMS.some((system) => system === value);

/** @param {unknown} value */
const isNpcId = (value) => ALL_NPCS.some((npc) => npc.id === value);

/**
 * @param {unknown} value
 * @param {(item: unknown) => boolean} check
 */
const isListOf = (value, check) => Array.isArray(value) && value.every(check);

/**
 * The loss screen is drawn on every reload until the player continues, so a
 * record it can't draw would lock the player out.
 *
 * @param {unknown} value - world.shipLoss, when there is one
 */
function isValidShipLoss(value) {
  return (
    isPlainObject(value) &&
    isGameMode(value.mode) &&
    isShipSystem(value.system) &&
    SHIP_LOSS_CAUSES.some((cause) => cause === value.cause) &&
    isNumber(value.systemId) &&
    isNumber(value.day) &&
    (value.mode === 'hard'
      ? value.rescue === null
      : isValidRescue(value.rescue))
  );
}

/** @param {unknown} rescue */
function isValidRescue(rescue) {
  return (
    isPlainObject(rescue) &&
    isListOf(
      rescue.cargo,
      (lost) =>
        isPlainObject(lost) &&
        // The hold's own rule, as the entry was a stack there
        findStackProblem({ ...lost, buyPrice: 0 }, 'cargo') === null
    ) &&
    isListOf(
      rescue.failedJobs,
      (job) =>
        hasMissionText(job) &&
        isPlainObject(job) &&
        (job.bannedFrom == null || isNumber(job.bannedFrom))
    ) &&
    isListOf(rescue.defaultedLoans, isNpcId) &&
    isListOf(rescue.raised, isShipSystem) &&
    [
      rescue.credits,
      rescue.fine,
      rescue.days,
      rescue.interest,
      rescue.tow,
      rescue.stake,
      rescue.debt,
      rescue.heatBefore,
      rescue.heatAfter,
    ].every(isNumber) &&
    [rescue.missedCheckIn, rescue.favorLapsed, rescue.favorOffered].every(
      isBoolean
    )
  );
}

const FULL = SHIP_CONFIG.CONDITION_BOUNDS.MAX;

/**
 * Save fields a save may lack. findStructureProblem checks one that is
 * present, if it has a check; addStateDefaults fills one that is absent or
 * null (or, with no check, any falsy value). A field like these is one line
 * here, its type in game-state.d.ts, and its new-game value, which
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
  // Null when the game was saved before the player chose, which is too late now
  {
    path: 'meta.mode',
    check: isGameMode,
    problem: 'is not a game mode',
    nullable: true,
    fill: () => 'normal',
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
    path: 'world.shipLoss',
    check: isValidShipLoss,
    problem: 'is malformed',
    nullable: true,
    fill: () => null,
  },
  {
    path: 'world.activeEvents',
    check: isValidActiveEvents,
    problem: 'is malformed',
    nullable: true,
    fill: () => [],
  },
  {
    path: 'world.marketConditions',
    check: isValidMarketConditions,
    problem: 'is malformed',
    nullable: true,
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
 * Returns what is wrong with the first optional field under `root` whose
 * present value fails its check, or null.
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
 * Fills, in place, every optional field a save lacks.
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
 * Returns the first job whose text the game cannot build, and why, or null.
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
    isOptional(missions.completionHistory, (runs) =>
      /** @type {unknown[]} */ (runs).every(
        (run) => isPlainObject(run) && isNumber(run.day)
      )
    ) &&
    // Accepting a job sets its deadline day, and the HUD reads it every render
    isOptional(missions.active, (active) =>
      /** @type {unknown[]} */ (active).every(
        (job) => isPlainObject(job) && isNumber(job.deadlineDay)
      )
    ) &&
    // Completing a job throws on a reward name the game doesn't know, which
    // would leave the job stuck active, and a bad amount would spoil a total
    ['active', 'board'].every((key) =>
      isOptional(missions[key], (jobs) =>
        /** @type {unknown[]} */ (jobs).every(
          (job) => hasUsableTerms(job) && hasSoundPassenger(job)
        )
      )
    ) &&
    // Accepting a job throws if it has no deadline, or on a cargo stack the
    // hold cannot take
    isOptional(missions.board, (jobs) =>
      /** @type {MissionTextFields[]} */ (jobs).every(
        (job) =>
          isNumber(job.requirements.deadline) &&
          isAbsentOr(job.missionCargo, isStowable)
      )
    ) &&
    // The board, HUD, and notices throw on a mission they cannot name, and the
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
 * Returns why the game cannot build a job's English text, or null if it can.
 * A save is rejected for it, so the reason goes in the rejection.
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
    // In the player's language, a mistake in a translation would reject a good
    // save
    inEnglish(() => {
      missionText(fields);
      // The HUD and board name this good, but missionText reads it only when
      // nothing else names the job
      if (fields.requirements.cargo) goodName(fields.requirements.cargo);
      if (fields.type === 'passenger') passengerLine(fields);
    });
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/**
 * Returns whether what the game reads of a job's passenger is there. Otherwise
 * every emergency patch, every jump with low life support, and docking at the
 * destination would throw.
 * @param {unknown} job
 */
function hasSoundPassenger(job) {
  if (!isPlainObject(job)) return true;
  const { passenger } = job;
  if (!passenger) return job.type !== 'passenger';
  return (
    isPlainObject(passenger) &&
    isNumber(passenger.satisfaction) &&
    isPlainObject(passenger.satisfactionWeights) &&
    Object.values(passenger.satisfactionWeights).every(isNumber)
  );
}

/**
 * Returns whether the game can take a job on, carry it, pay it out, and fail
 * it: its id tags its cargo, and its amounts are added to the day, the hold,
 * credits, and standing.
 * @param {unknown} job
 */
function hasUsableTerms(job) {
  if (!isPlainObject(job)) return false;
  const { requirements, rewards } = job;
  if (!isPlainObject(requirements) || !isPlainObject(rewards)) return false;
  const { credits, faction, rep } = rewards;
  return (
    isString(job.id) &&
    // The star lookups that name it accept '0', but the ones that go there don't
    isAbsentOr(requirements.destination, isNumber) &&
    isAbsentOr(requirements.cargoSpace, isNumber) &&
    isAbsentOr(requirements.deadline, isNumber) &&
    isAbsentOr(job.coleRepReward, isNumber) &&
    isAbsentOr(rewards.karma, isNumber) &&
    isAbsentOr(job.penalties, hasUsablePenalties) &&
    // A fare is worked out from the credits, so a passenger job must have them
    (job.type === 'passenger'
      ? isNumber(credits)
      : isAbsentOr(credits, isNumber)) &&
    isOptional(faction, (f) => isAmounts(f, isFaction)) &&
    isOptional(rep, (r) =>
      isAmounts(r, (id) => ALL_NPCS.some((npc) => npc.id === id))
    )
  );
}

// Amounts only: failMission skips a name it doesn't know, and real old jobs
// name the station_master
/** @param {unknown} penalties */
const hasUsablePenalties = (penalties) =>
  isPlainObject(penalties) &&
  isAbsentOr(
    penalties.failure,
    (failure) =>
      isPlainObject(failure) &&
      isAbsentOr(failure.karma, isNumber) &&
      [failure.faction, failure.rep].every((amounts) =>
        isAbsentOr(amounts, (a) => isAmounts(a, () => true))
      )
  );

/**
 * @param {unknown} amounts
 * @param {(id: string) => boolean} isKnown
 */
const isAmounts = (amounts, isKnown) =>
  isPlainObject(amounts) &&
  Object.entries(amounts).every(([id, n]) => isKnown(id) && isNumber(n));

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

// The dock offer reads these fields, and a throw there costs the player that
// dock's narrative every time the offer comes up. Its terms and text are
// checked as an active job's are, since taking the favor makes it one.
/** @param {unknown} mission */
function isValidFavorMission(mission) {
  return (
    isPlainObject(mission) &&
    hasUsableTerms(mission) &&
    COLE_FAVOR_MISSIONS.some((t) => t.id === mission.templateId) &&
    isPlainObject(mission.destination) &&
    isNumber(mission.destination.systemId) &&
    isPlainObject(mission.requirements) &&
    isNumber(mission.requirements.destination) &&
    isNumber(mission.requirements.deadline) &&
    hasMissionText(mission) &&
    hasSoundPassenger(mission) &&
    isAbsentOr(mission.missionCargo, isStowable)
  );
}

/**
 * Returns whether a job's cargo can go in the hold. Taking the job makes it a
 * stack, and the hold throws on a bad one, so the job could never be taken.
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

// addStateDefaults replaces a pending or fired list that is not a list, so
// neither is checked
/** @param {unknown} records */
function isValidNarrativeEvents(records) {
  return (
    isPlainObject(records) &&
    isOptional(records.dockedSystems, Array.isArray) &&
    isOptional(records.flags, isPlainObject) &&
    isOptional(
      records.cooldowns,
      (cooldowns) =>
        isPlainObject(cooldowns) && Object.values(cooldowns).every(isNumber)
    )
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
