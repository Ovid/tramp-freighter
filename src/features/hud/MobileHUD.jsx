import { useState } from 'react';

import { EVENT_NAMES, SHIP_CONFIG } from '@game/constants.js';
import {
  formatCredits,
  getConditionClass,
  toPercent,
} from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import { ActiveMissions } from './ActiveMissions.jsx';
import { DateDisplay } from './DateDisplay';
import { LocationDisplay } from './LocationDisplay';
import { QuickAccessButtons } from './QuickAccessButtons';
import { ResourceBar } from './ResourceBar';
import { ShipStatus } from './ShipStatus';

/**
 * @param {number|undefined} fuel
 * @param {number} fuelCapacity
 * @param {import('@game/state/game-state').ShipCondition|undefined} condition
 */
function getWorstResources(fuel, fuelCapacity, condition) {
  const safeFuelCap = fuelCapacity > 0 ? fuelCapacity : 100;
  const fuelPct = toPercent((fuel ?? safeFuelCap) / safeFuelCap);
  const resources = [
    { name: 'Fuel', value: fuelPct },
    { name: 'Hull', value: Math.round(condition?.hull ?? 100) },
    { name: 'Engine', value: Math.round(condition?.engine ?? 100) },
    { name: 'Life Sup', value: Math.round(condition?.lifeSupport ?? 100) },
  ];
  resources.sort((a, b) => a.value - b.value);

  const poorThreshold = SHIP_CONFIG.UI_CONDITION_DISPLAY_THRESHOLDS.POOR;
  const severeResources = resources.filter((r) => r.value < poorThreshold);
  if (severeResources.length >= 2) return severeResources.slice(0, 2);
  return [resources[0]];
}

const CONDITION_TO_SEVERITY = {
  good: 'ok',
  fair: 'ok',
  poor: 'warning',
  critical: 'critical',
};

/** @param {number} value */
function getSeverityClass(value) {
  return CONDITION_TO_SEVERITY[getConditionClass(value)];
}

/**
 * @param {Object} props
 * @param {() => void} props.onDock
 * @param {() => void} props.onSystemInfo
 * @param {boolean} props.panelActive
 */
export function MobileHUD({ onDock, onSystemInfo, panelActive }) {
  const [expanded, setExpanded] = useState(false);
  const shipName = useGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const fuel = useGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const fuelCapacity = useGameEvent(EVENT_NAMES.FUEL_CAPACITY_CHANGED);
  const condition = useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);

  // Opening a panel collapses the HUD; closing it leaves the HUD collapsed
  const [prevPanelActive, setPrevPanelActive] = useState(panelActive);
  if (panelActive !== prevPanelActive) {
    setPrevPanelActive(panelActive);
    if (panelActive) setExpanded(false);
  }

  const worst = getWorstResources(fuel, fuelCapacity, condition);

  return (
    <>
      <button
        data-mobile-hud
        className={`mobile-hud-bar${!expanded && panelActive ? ' disabled' : ''}`}
        onClick={() => {
          if (!expanded && panelActive) return;
          const willExpand = !expanded;
          setExpanded(willExpand);
        }}
        aria-label={expanded ? 'Collapse HUD' : 'Expand HUD'}
        aria-expanded={expanded}
        aria-disabled={!expanded && panelActive ? 'true' : undefined}
      >
        <span className="mobile-hud-ship">{shipName}</span>
        <span className="mobile-hud-credits">
          {formatCredits(Number.isFinite(credits) ? credits : 0)}
        </span>
        <span className="mobile-hud-resources">
          {worst.map((r) => (
            <span
              key={r.name}
              className={`mobile-hud-indicator ${getSeverityClass(r.value)}`}
            >
              {r.name} {r.value}%
            </span>
          ))}
        </span>
      </button>

      {expanded && (
        <>
          <div
            className="mobile-hud-backdrop"
            data-mobile-hud
            data-testid="hud-backdrop"
            onClick={() => setExpanded(false)}
            aria-hidden="true"
          />
          <div
            className="mobile-hud-expanded"
            data-mobile-hud
            role="region"
            aria-label="Ship status details"
          >
            <ResourceBar />
            <DateDisplay />
            <ShipStatus />
            <LocationDisplay />
            <QuickAccessButtons
              onDock={() => {
                setExpanded(false);
                onDock();
              }}
              onSystemInfo={() => {
                setExpanded(false);
                onSystemInfo();
              }}
            />
            <ActiveMissions />
          </div>
        </>
      )}
    </>
  );
}
