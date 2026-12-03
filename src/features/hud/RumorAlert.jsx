import { useEffect, useState } from 'react';

import {
  EVENT_NAMES,
  MISSION_CARGO_TYPES,
  NOTIFICATION_CONFIG,
} from '@game/constants.js';
import { useGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

/** @param {readonly import('@game/state/game-state').CargoStack[] | undefined} cargo */
function hasIllegalCargo(cargo) {
  return (cargo || []).some(
    (item) => item.missionId && MISSION_CARGO_TYPES.illegal.includes(item.good)
  );
}

export function RumorAlert() {
  const location = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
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
    <div className="rumor-alert" role="alert">
      <Portrait
        src={getPortraitUrl('icon', 'rumor')}
        className="portrait-thumb"
      />
      Word of your illicit cargo is spreading...
    </div>
  );
}
