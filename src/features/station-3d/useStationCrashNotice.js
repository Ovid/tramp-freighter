/**
 * @fileoverview Turns 3D stations off after one took the game down, and tells
 * the player why. Otherwise a game saved at a station could crash each time the
 * player continued it.
 */

import { useEffect, useLayoutEffect, useRef } from 'react';

import { useNotificationContext } from '@context/NotificationContext';
import { useT } from '@hooks/useLocale.js';

import { NOTIFICATION_CONFIG } from '@components/ui-config.js';

import { crashedLastTime } from './crash-marker.js';
import { getStations3d, setStations3d } from './station-3d-setting.js';

export function useStationCrashNotice() {
  const t = useT();
  const showInfo = useNotificationContext()?.showInfo;
  // Through a ref, or a change of language would say it again
  const say = useRef(() => {});
  useLayoutEffect(() => {
    say.current = () =>
      showInfo?.(
        t('navigation.stations3dCrashed'),
        NOTIFICATION_CONFIG.STATIONS_3D_OFF_DURATION
      );
  });

  useEffect(() => {
    let current = true;
    crashedLastTime().then((crashed) => {
      if (!current || !crashed || !getStations3d()) return;
      setStations3d(false);
      say.current();
    });
    return () => {
      current = false;
    };
  }, []);
}
