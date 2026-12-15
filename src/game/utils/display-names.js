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
