/**
 * @fileoverview The displayed names, roles, stations, and tips of NPCs, from
 * their ids.
 */

import { hasMessage, keyOf, t } from '@i18n/index.js';

/**
 * An NPC's name, role, station and tips in the active language. NPC data
 * and saves hold only the NPC's id; the words are built when shown.
 */

/** @param {string} id */
export const npcName = (id) => t(keyOf('npc', `${id}.name`));

/** @param {string} id */
export const npcRole = (id) => t(keyOf('npc', `${id}.role`));

/** @param {string} id */
export const npcStation = (id) => t(keyOf('npc', `${id}.station`));

/**
 * The NPC's tips, in catalog order: a tip is chosen by its place in this list
 * @param {string} id
 * @returns {string[]}
 */
export function npcTips(id) {
  return Array.from({ length: npcTipCount(id) }, (_, i) =>
    t(keyOf('npc', `${id}.tip.${i}`))
  );
}

/**
 * How many tips the NPC has. Counted without formatting them: a French tip
 * may need the conversation's form of address, which only a conversation has.
 * @param {string} id
 */
export function npcTipCount(id) {
  let count = 0;
  while (hasMessage(keyOf('npc', `${id}.tip.${count}`))) count++;
  return count;
}

/**
 * A reputation tier's name in the active language
 * @param {{ id: string }} tier - One of REPUTATION_TIERS, or a copy of one
 */
export function tierName(tier) {
  return t(keyOf('game.npc.tier', tier.id));
}
