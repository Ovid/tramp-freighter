/**
 * @fileoverview A brief alert each time the player arrives somewhere with
 * illegal job cargo aboard.
 */

import { useEffect, useState } from 'react';

import { EVENT_NAMES } from '@game/event-names.js';
import { isIllegalMissionCargo } from '@game/utils/restricted-goods.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import { NOTIFICATION_CONFIG } from '@components/ui-config.js';

import styles from './RumorAlert.module.css';

/** @param {readonly import('@game/state/game-state').CargoStack[]} cargo */
function hasIllegalCargo(cargo) {
  return cargo.some(isIllegalMissionCargo);
}

export function RumorAlert() {
  const t = useT();
  const location = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const [prevLocation, setPrevLocation] = useState(location);
  // Each arrival with illegal cargo raises alertCount; the timer catches
  // hiddenCount up to it. The timer depends only on alertCount, so a cargo
  // change while the alert shows can't cancel it.
  const [alertCount, setAlertCount] = useState(0);
  const [hiddenCount, setHiddenCount] = useState(0);

  if (location !== null && location !== prevLocation) {
    setPrevLocation(location);
    if (hasIllegalCargo(cargo)) setAlertCount(alertCount + 1);
  }

  useEffect(() => {
    if (alertCount === 0) return;
    const timer = setTimeout(
      () => setHiddenCount(alertCount),
      NOTIFICATION_CONFIG.RUMOR_ALERT_DURATION
    );
    return () => clearTimeout(timer);
  }, [alertCount]);

  const visible = alertCount > hiddenCount;
  if (!visible) return null;

  return (
    <div className={styles.rumorAlert} role="alert">
      <Portrait
        src={getPortraitUrl('icon', 'rumor')}
        className={portraitStyles.portraitThumb}
      />
      {t('hud.rumorAlert.message')}
    </div>
  );
}
