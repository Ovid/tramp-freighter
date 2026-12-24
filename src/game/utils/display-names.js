/**
 * @fileoverview The displayed names of stars, goods, upgrades, and quirks,
 * from their ids. NPCs are in npc-text.js.
 */

import { hasMessage, keyOf, t } from '@i18n/index.js';

/**
 * Names of stars and goods in the active language. A save holds their ids;
 * the name is built when shown.
 */

/** @param {number} id */
export const starName = (id) => t(keyOf('star', id));

/**
 * A star's own name: differs from starName only for a primary whose system
 * is named for the group ('Sirius A' in the Sirius system).
 * @param {number} id
 */
export const ownStarName = (id) => {
  const own = keyOf('star', `${id}.own`);
  return hasMessage(own) ? t(own) : starName(id);
};

/** @param {string} good */
export const goodName = (good) => t(keyOf('good', good));

/**
 * An upgrade's name, description and tradeoff in the active language; an
 * upgrade with no downside has no tradeoff
 * @param {string} id
 */
export const upgradeText = (id) => {
  const tradeoff = keyOf('upgrade', `${id}.tradeoff`);
  return {
    name: t(keyOf('upgrade', `${id}.name`)),
    description: t(keyOf('upgrade', `${id}.description`)),
    tradeoff: hasMessage(tradeoff) ? t(tradeoff) : null,
  };
};

/**
 * A quirk's name, description and flavor line in the active language
 * @param {string} id
 */
export const quirkText = (id) => ({
  name: t(keyOf('quirk', `${id}.name`)),
  description: t(keyOf('quirk', `${id}.description`)),
  flavor: t(keyOf('quirk', `${id}.flavor`)),
});
