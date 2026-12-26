/**
 * @fileoverview The names, roles, stations, and tips of NPCs in the active
 * language. NPC data and saves hold only their ids.
 */

import { hasMessage, keyOf, t } from '@i18n/index.js';

/** @param {string} id */
export const npcName = (id) => t(keyedNpcName(id).key);

/**
 * npcName as keyed text, for a message translated when it is drawn.
 * @param {string} id
 */
export const keyedNpcName = (id) => ({ key: keyOf('npc', `${id}.name`) });

/** @param {string} id */
export const npcRole = (id) => t(keyOf('npc', `${id}.role`));

/** @param {string} id */
export const npcStation = (id) => t(keyOf('npc', `${id}.station`));

/**
 * The NPC's tips, in catalog order: a tip is chosen by its place in this list.
 * Call it only in a conversation (withParams), as a French tip may need the
 * conversation's form of address.
 * @param {string} id
 * @returns {string[]}
 */
export function npcTips(id) {
  return Array.from({ length: npcTipCount(id) }, (_, i) =>
    t(keyOf('npc', `${id}.tip.${i}`))
  );
}

/**
 * How many tips the NPC has. Counted without formatting them, so it can be
 * called outside a conversation, unlike npcTips.
 * @param {string} id
 */
export function npcTipCount(id) {
  let count = 0;
  while (hasMessage(keyOf('npc', `${id}.tip.${count}`))) count++;
  return count;
}

/** @param {{ id: string }} tier - One of REPUTATION_TIERS, or a copy of one */
export function tierName(tier) {
  return t(keyedTierName(tier).key);
}

/**
 * tierName as keyed text, for a message translated when it is drawn.
 * @param {{ id: string }} tier
 */
export function keyedTierName(tier) {
  return { key: keyOf('game.npc.tier', tier.id) };
}
