/** @fileoverview Upgrades saves from older versions, one version at a time. */

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import {
  SAVE_FORMAT_VERSION,
  SAVE_V6_CREDIT_MULTIPLIER,
} from '@game/save-format.js';
import { createDefaultMissionState } from '@game/state/state-defaults.js';
import { devLog } from '@game/utils/dev-logger.js';
import { keyOf, translatorFor } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';

/**
 * @typedef {import('@game/state/game-state').RawSave} RawSave
 * @typedef {import('@game/state/game-state').VersionedSave} VersionedSave
 * @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack
 * @typedef {import('@game/state/game-state').NPCState} NPCState
 */

// Saves before 4.0.0 lack sections and use older cargo field names, and
// addStateDefaults fixes both on every load, but validation refuses a section
// saved as null, so the step drops it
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

// Each step stamps the literal version it produces: one that stamped
// SAVE_FORMAT_VERSION would skip every step added after it. A new save version
// needs a step here and the SAVE_FORMAT_VERSION bump.
/** @type {Array<[string, function(VersionedSave, readonly {id: number}[]): VersionedSave]>} */
const MIGRATIONS = [
  ['1.0.0', migratePreV4],
  ['2.0.0', migratePreV4],
  ['2.1.0', migratePreV4],
  ['4.0.0', migrateFromV4ToV4_1],
  ['4.1.0', migrateFromV4_1ToV5],
  ['5.0.0', migrateFromV5ToV6],
  ['6.0.0', migrateFromV6ToV7],
  ['7.0.0', migrateFromV7ToV7_1],
];

/** @internal */
export const MIGRATABLE_VERSIONS = MIGRATIONS.map(([version]) => version);

/**
 * Returns whether a save can be loaded: it is the current version or one the
 * migration chain upgrades.
 *
 * @param {string} saveVersion
 * @returns {boolean}
 * @internal
 */
export function isVersionCompatible(saveVersion) {
  return (
    saveVersion === SAVE_FORMAT_VERSION ||
    MIGRATABLE_VERSIONS.includes(saveVersion)
  );
}

/**
 * Returns the save upgraded, in place, to the current version. Throws if the
 * migration chain stops short of it.
 *
 * @param {VersionedSave} state
 * @param {readonly {id: number}[]} starData - The game's map, which old
 *   saves' star names resolve against
 * @returns {VersionedSave}
 */
export function applyMigrations(state, starData) {
  let migrated = state;
  for (const [version, migrateFn] of MIGRATIONS) {
    if (migrated.meta.version === version) {
      migrated = migrateFn(migrated, starData);
    }
  }
  // A version bump without its migration step would otherwise load an old save
  // as current, missing the new fields
  if (migrated.meta.version !== SAVE_FORMAT_VERSION) {
    throw new Error(
      `Migration chain stopped at ${migrated.meta.version}, expected ${SAVE_FORMAT_VERSION}`
    );
  }
  return migrated;
}

// Load failure reasons are English, for the log and bug reports: the title
// screen shows its own translated line
export const SAVE_CORRUPTED = 'Save data is corrupted and could not be read';
export const SAVE_UNREADABLE = 'Save data could not be loaded';

/**
 * Returns why a save can't be migrated, or null.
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
 * Fills the NPC benefit fields that v4.0.0 records lack.
 *
 * @param {VersionedSave} state
 * @returns {VersionedSave}
 */
function migrateFromV4ToV4_1(state) {
  devLog('Migrating save from v4.0.0 to v4.1.0');

  if (state.npcs && typeof state.npcs === 'object') {
    for (const npcId in state.npcs) {
      const npcState =
        /** @type {import('@game/state/game-state').DeepPartial<NPCState>} */ (
          state.npcs[npcId]
        );
      // Validation, which runs after the migrations, refuses the record by name
      if (typeof npcState !== 'object' || npcState === null) continue;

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

  state.meta.version = '4.1.0';

  devLog('Migration to v4.1.0 complete');

  return state;
}

/**
 * Adds the missions section.
 *
 * @param {VersionedSave} state
 * @returns {VersionedSave}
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
 * Multiplies the named fields of a raw save section by the v6 credit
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

// A wrong type is skipped here, as validation refuses it after the migrations
/**
 * @template T
 * @param {T[] | null | undefined} value - Typed as a list, but saved data
 * @returns {T[]}
 */
const listOrEmpty = (value) => (Array.isArray(value) ? value : []);

/**
 * Scales up every saved credit amount. Version 6 raised all amounts by
 * SAVE_V6_CREDIT_MULTIPLIER; prices are recomputed from constants, but the
 * player's cash, debt, cost bases, and price intel are saved at the old scale.
 *
 * @param {VersionedSave} state
 * @returns {VersionedSave}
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
 * Replaces saved display text with ids, so a game saved in one language reads
 * in another. A passenger's line becomes an index into its type's lines; other
 * mission text is rebuilt from the mission's ids when shown. Old text is
 * matched against the English catalog, never the active language, since 6.x
 * saves were only ever written in English.
 *
 * @param {VersionedSave} state
 * @param {readonly {id: number}[]} starData - The game's map
 * @returns {VersionedSave}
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
  // A 6.x notice kept only its text, not the good, passenger, or template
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
  // A favor made before 6.0.0 can lack its template, which its text is rebuilt
  // from, but its id always begins with it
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
 * @returns {number} Its index among the type's lines, or 0 when none match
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

/**
 * Replaces each passenger's saved name with the ids of its two parts, so it can
 * be written in the player's language. A name not made of two known parts stays
 * as text.
 *
 * @param {VersionedSave} state
 * @returns {VersionedSave}
 * @internal
 */
export function migrateFromV7ToV7_1(state) {
  devLog('Migrating save from v7.0.0 to v7.1.0');
  const { missions } = state;
  for (const job of [
    ...listOrEmpty(missions?.active),
    ...listOrEmpty(missions?.board),
    ...listOrEmpty(missions?.pendingFailureNotices),
  ]) {
    const passenger = job?.passenger;
    if (typeof passenger?.name !== 'string') continue;
    const [first, last, ...rest] = passenger.name.split(' ');
    const firstName = PASSENGER_CONFIG.FIRST_NAMES.find(
      (id) => EN[keyOf('passenger.firstName', id)] === first
    );
    const lastName = PASSENGER_CONFIG.LAST_NAMES.find(
      (id) => EN[keyOf('passenger.lastName', id)] === last
    );
    if (!firstName || !lastName || rest.length > 0) continue;
    delete passenger.name;
    passenger.firstName = firstName;
    passenger.lastName = lastName;
  }
  state.meta.version = '7.1.0';
  return state;
}
