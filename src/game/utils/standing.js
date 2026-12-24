/** @fileoverview How karma and faction standing move within their bounds. */

import { FACTION_CONFIG } from '@game/constants/danger.js';

/**
 * How far a bounded standing (karma or a faction's reputation) actually moves
 * when `amount` is applied, since it stops at its bounds.
 *
 * @param {number} current
 * @param {number} amount - Requested change
 * @param {{MIN: number, MAX: number}} bounds - KARMA_CONFIG or FACTION_CONFIG
 * @returns {number}
 */
export function standingChange(current, amount, { MIN, MAX }) {
  return Math.max(MIN, Math.min(MAX, current + amount)) - current;
}

/**
 * Returns whether `faction` is one of FACTION_CONFIG.FACTIONS.
 *
 * @param {string} faction
 * @returns {faction is import('@game/state/game-state').Faction}
 */
export function isFaction(faction) {
  return FACTION_CONFIG.FACTIONS.some((f) => f === faction);
}

/**
 * Throws if `faction` is not one of FACTION_CONFIG.FACTIONS.
 *
 * @param {string} faction
 * @returns {asserts faction is import('@game/state/game-state').Faction}
 */
export function assertFaction(faction) {
  if (!isFaction(faction)) {
    throw new Error(
      `Invalid faction: ${faction}. Valid factions: ${FACTION_CONFIG.FACTIONS.join(', ')}`
    );
  }
}

/**
 * The faction standing each job's failure penalty would change, jobs taken
 * in order as failMission applies them: each starts from where the one
 * before left the standing, so a second penalty at a bound changes nothing.
 * Names that aren't factions are skipped, as failMission skips them.
 *
 * @param {readonly import('@game/state/game-state').Mission[]} jobs
 * @param {Readonly<Record<string, number>>|undefined} factions - Standings before the first failure
 * @returns {Record<string, number>[]} One entry per job
 */
export function failureFactionChanges(jobs, factions) {
  /** @type {Record<string, number>} */
  const standing = { ...factions };
  return jobs.map((job) => {
    /** @type {Record<string, number>} */
    const changes = {};
    for (const [faction, amount] of Object.entries(
      job.penalties?.failure?.faction ?? {}
    )) {
      if (!isFaction(faction)) continue;
      const change = standingChange(
        standing[faction] ?? 0,
        amount,
        FACTION_CONFIG
      );
      changes[faction] = change;
      standing[faction] = (standing[faction] ?? 0) + change;
    }
    return changes;
  });
}
