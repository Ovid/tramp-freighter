/** @fileoverview Upgrades saves from older versions, one version at a time. */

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
 * Upgrades a save from an older format version to the current one, and
 * says why a save can't be upgraded. Reasons are English, for the log and
 * bug reports.
 */

/**
 * @typedef {import('@game/state/game-state').RawSave} RawSave
 * @typedef {import('@game/state/game-state').VersionedSave} VersionedSave
 * @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack
 * @typedef {import('@game/state/game-state').NPCState} NPCState
 */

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
