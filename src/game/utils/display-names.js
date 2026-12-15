import { keyOf, t } from '@i18n/index.js';

/**
 * Names of stars and goods in the active language. A save holds their ids;
 * the name is built when shown.
 */

/** @param {number} id */
export const starName = (id) => t(keyOf('star', id));

/**
 * A primary's own name, when its system is named for the group ('Sirius A'
 * in the Sirius system).
 * @param {number} id
 */
export const ownStarName = (id) => t(keyOf('star', `${id}.own`));

/** @param {string} good */
export const goodName = (good) => t(keyOf('good', good));

/**
 * An upgrade's name, description and tradeoff in the active language
 * @param {string} id
 */
export const upgradeText = (id) => ({
  name: t(keyOf('upgrade', `${id}.name`)),
  description: t(keyOf('upgrade', `${id}.description`)),
  tradeoff: t(keyOf('upgrade', `${id}.tradeoff`)),
});

/**
 * A quirk's name, description and flavor line in the active language
 * @param {string} id
 */
export const quirkText = (id) => ({
  name: t(keyOf('quirk', `${id}.name`)),
  description: t(keyOf('quirk', `${id}.description`)),
  flavor: t(keyOf('quirk', `${id}.flavor`)),
});
