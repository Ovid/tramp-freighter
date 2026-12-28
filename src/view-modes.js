/** @fileoverview The app's screens, and the page title each one shows. */

import { t } from '@i18n/index.js';

/**
 * App.jsx switches between these to decide which screen renders; panels and
 * overlays are not view modes.
 */
export const VIEW_MODES = {
  TITLE: 'TITLE',
  SHIP_NAMING: 'SHIP_NAMING',
  ORBIT: 'ORBIT',
  // Never set: App.jsx derives it from ORBIT and the game's docked state
  STATION: 'STATION',
  ENCOUNTER: 'ENCOUNTER',
  // Never set: App.jsx derives it while the game holds a ship loss
  SHIP_LOST: 'SHIP_LOST',
  PAVONIS_RUN: 'PAVONIS_RUN',
  EPILOGUE: 'EPILOGUE',
};

// TITLE has no entry: the title screen shows the bare game name.
const VIEW_MODE_TITLE_KEYS = /** @type {const} */ ({
  [VIEW_MODES.SHIP_NAMING]: 'title.newGame',
  [VIEW_MODES.ORBIT]: 'view.orbit',
  [VIEW_MODES.STATION]: 'view.station',
  [VIEW_MODES.ENCOUNTER]: 'view.encounter',
  [VIEW_MODES.SHIP_LOST]: 'view.shipLost',
  [VIEW_MODES.PAVONIS_RUN]: 'view.pavonisRun',
  [VIEW_MODES.EPILOGUE]: 'view.epilogue',
});

/**
 * Returns the game's title alone for a view mode with no title of its own.
 *
 * @param {string} viewMode
 * @param {import('@i18n/index.js').Translator} [translate] the caller's
 *   translator, so an effect that titles the page re-runs on a switch
 */
export function getPageTitle(viewMode, translate = t) {
  const key =
    /** @type {Record<string, import('@i18n/index.js').MessageKey>} */ (
      VIEW_MODE_TITLE_KEYS
    )[viewMode];
  return key
    ? translate('app.pageTitle', { view: translate(key) })
    : translate('app.gameTitle');
}
