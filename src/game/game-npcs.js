/**
 * @fileoverview Finds the NPCs at a station. Their definitions are in
 * data/npc-data.js, and NPCManager holds what changes about them.
 */

import { ALL_NPCS } from './data/npc-data.js';

if (!ALL_NPCS || !Array.isArray(ALL_NPCS)) {
  throw new Error('Invalid NPC data: ALL_NPCS must be a non-empty array');
}

/**
 * Returns the NPCs at a system. A hidden NPC is left out until its `revealFlag`
 * is set.
 *
 * @param {number} systemId
 * @param {Readonly<Record<string, boolean>>} [narrativeFlags={}]
 * @returns {import('@game/state/game-state').NPCDefinition[]}
 * @throws {Error} If `systemId` is not a number
 */
export function getNPCsAtSystem(systemId, narrativeFlags = {}) {
  if (typeof systemId !== 'number') {
    throw new Error('Invalid systemId: must be a number');
  }

  return ALL_NPCS.filter((npc) => {
    if (npc.system !== systemId) return false;
    if (!npc.hidden) return true;
    if (npc.revealFlag) {
      return Boolean(narrativeFlags[npc.revealFlag]);
    }
    return false;
  });
}
