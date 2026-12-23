/** @fileoverview Which goods and job cargo are illegal, and where. */

import { RESTRICTED_GOODS_CONFIG } from '@game/constants/economy.js';
import {
  ALPHA_CENTAURI_SYSTEM_ID,
  SOL_SYSTEM_ID,
} from '@game/constants/game.js';
import { MISSION_CARGO_TYPES } from '@game/constants/missions.js';

/**
 * What customs seize: goods restricted in a zone or system, and illegal job
 * cargo. Trade, jobs and inspections all ask here, so they agree.
 */

/** @typedef {import('@game/state/game-state').DangerZone} DangerZone */
/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */

/**
 * Returns whether `systemId` is Sol or Alpha Centauri, the core systems with
 * their own restricted goods and the tightest security.
 *
 * @param {number} systemId
 * @returns {boolean}
 */
export function isCoreSystem(systemId) {
  return systemId === SOL_SYSTEM_ID || systemId === ALPHA_CENTAURI_SYSTEM_ID;
}

/**
 * Returns whether `good` is one of the illegal job cargo types. The good is
 * the only record of a job's legality, so every check goes through here.
 *
 * @param {string} good
 * @returns {boolean}
 */
export function isIllegalMissionGood(good) {
  return /** @type {readonly string[]} */ (
    MISSION_CARGO_TYPES.illegal
  ).includes(good);
}

/**
 * Returns whether a stack is a job's illegal cargo, which customs seize in
 * every zone.
 *
 * @param {{good: string, missionId?: string}} stack
 * @returns {boolean}
 */
export function isIllegalMissionCargo(stack) {
  return Boolean(stack.missionId && isIllegalMissionGood(stack.good));
}

/**
 * Returns whether trading `good` is restricted in `zone` at `systemId`. Says
 * nothing about mission cargo; see isRestrictedStack.
 *
 * @param {string} good
 * @param {DangerZone} zone
 * @param {number} [systemId] - Omitted, no core-system restriction applies
 * @returns {boolean}
 */
export function isRestrictedGood(good, zone, systemId) {
  return (
    (RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[zone]?.includes(good) ??
      false) ||
    (systemId !== undefined &&
      isCoreSystem(systemId) &&
      RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED.includes(good))
  );
}

/**
 * Returns whether customs would seize this stack in `zone` at `systemId`.
 *
 * @param {{good: string, missionId?: string}} stack
 * @param {DangerZone} zone
 * @param {number} [systemId] - Omitted, no core-system restriction applies
 * @returns {boolean}
 */
export function isRestrictedStack(stack, zone, systemId) {
  return (
    isIllegalMissionCargo(stack) || isRestrictedGood(stack.good, zone, systemId)
  );
}

/**
 * Returns the goods in `cargo` that customs would seize in `zone` at
 * `systemId`, each once however many stacks it fills.
 *
 * @param {{good: string, missionId?: string}[]} cargo
 * @param {DangerZone} zone
 * @param {number} [systemId] - Omitted, no core-system restriction applies
 * @returns {string[]} Good ids, in cargo order
 */
export function restrictedGoods(cargo, zone, systemId) {
  return [
    ...new Set(
      cargo
        .filter((stack) => isRestrictedStack(stack, zone, systemId))
        .map((stack) => stack.good)
    ),
  ];
}
