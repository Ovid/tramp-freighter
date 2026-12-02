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
const VIEW_MODE_TITLES = {
  [VIEW_MODES.SHIP_NAMING]: 'Name Your Ship',
  [VIEW_MODES.ORBIT]: 'Starmap',
  [VIEW_MODES.STATION]: 'Station',
  [VIEW_MODES.ENCOUNTER]: 'Encounter',
  [VIEW_MODES.PAVONIS_RUN]: 'Pavonis Run',
  [VIEW_MODES.EPILOGUE]: 'Epilogue',
};

/** @param {string} viewMode */
export function getPageTitle(viewMode) {
  const prefix = VIEW_MODE_TITLES[viewMode];
  return prefix ? `${prefix} - ${BASE_TITLE}` : BASE_TITLE;
}
