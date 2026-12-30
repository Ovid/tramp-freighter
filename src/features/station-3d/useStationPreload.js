/**
 * @fileoverview Downloads the 3D station of the system the ship is in, before
 * it docks.
 */

import { useEffect, useSyncExternalStore } from 'react';

import { getStations3d, subscribeStations3d } from './station-3d-setting.js';
import { preloadStation } from './station-files.js';

const savesData = () =>
  Boolean(
    /** @type {{connection?: {saveData?: boolean}}} */ (navigator).connection
      ?.saveData
  );

/** @param {number | null} systemId - Null where there is no station to dock at */
export function useStationPreload(systemId) {
  const on = useSyncExternalStore(subscribeStations3d, getStations3d);
  useEffect(() => {
    if (on && systemId !== null && !savesData()) preloadStation(systemId);
  }, [on, systemId]);
}
