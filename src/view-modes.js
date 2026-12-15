import { t } from '@i18n/index.js';

/**
 * Application state machine modes. App.jsx switches between them to decide
 * which screen renders; panels and overlays are not view modes.
 */
export const VIEW_MODES = {
  TITLE: 'TITLE',
  SHIP_NAMING: 'SHIP_NAMING',
  ORBIT: 'ORBIT',
  STATION: 'STATION',
  ENCOUNTER: 'ENCOUNTER',
  PAVONIS_RUN: 'PAVONIS_RUN',
  EPILOGUE: 'EPILOGUE',
};

const BASE_TITLE = 'Tramp Freighter Blues';

// TITLE has no entry: the title screen shows the bare game name.
const VIEW_MODE_TITLE_KEYS = /** @type {const} */ ({
  [VIEW_MODES.SHIP_NAMING]: 'view.shipNaming',
  [VIEW_MODES.ORBIT]: 'view.orbit',
  [VIEW_MODES.STATION]: 'view.station',
  [VIEW_MODES.ENCOUNTER]: 'view.encounter',
  [VIEW_MODES.PAVONIS_RUN]: 'view.pavonisRun',
  [VIEW_MODES.EPILOGUE]: 'view.epilogue',
});

/**
 * @param {string} viewMode
 * @param {import('@i18n/index.js').Translator} [translate] the caller's
 *   translator, so an effect that titles the page re-runs on a switch
 */
export function getPageTitle(viewMode, translate = t) {
  const key =
    /** @type {Record<string, import('@i18n/index.js').MessageKey>} */ (
      VIEW_MODE_TITLE_KEYS
    )[viewMode];
  return key ? `${translate(key)} - ${BASE_TITLE}` : BASE_TITLE;
}
