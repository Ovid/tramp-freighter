import { useState } from 'react';

import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { getConditionClass } from '@components/condition-class.js';
import { CONDITION_DISPLAY_THRESHOLDS } from '@components/ui-config.js';

import { ActiveMissions } from './ActiveMissions.jsx';
import { DateDisplay } from './DateDisplay';
import { LocationDisplay } from './LocationDisplay';
import { QuickAccessButtons } from './QuickAccessButtons';
import { ResourceBar } from './ResourceBar';
import { ShipStatus } from './ShipStatus';

import styles from './MobileHUD.module.css';

/**
 * Returns the lowest resource, or the two lowest when both are below the
 * poor threshold. Fuel is ranked by units, the rest by percent.
 *
 * @param {number} fuel - Fuel in units
 * @param {import('@game/state/game-state').ShipCondition} condition
 * @returns {{ key: import('@i18n/index.js').MessageKey, value: number }[]}
 */
function getWorstResources(fuel, condition) {
  /** @type {{ key: import('@i18n/index.js').MessageKey, value: number }[]} */
  const resources = [
    { key: 'hud.mobile.fuel', value: fuel },
    { key: 'hud.mobile.hull', value: Math.round(condition.hull) },
    { key: 'hud.mobile.engine', value: Math.round(condition.engine) },
    { key: 'hud.mobile.lifeSupport', value: Math.round(condition.lifeSupport) },
  ];
  resources.sort((a, b) => a.value - b.value);

  const poorThreshold = CONDITION_DISPLAY_THRESHOLDS.POOR;
  const severeResources = resources.filter((r) => r.value < poorThreshold);
  if (severeResources.length >= 2) return severeResources.slice(0, 2);
  return resources.slice(0, 1);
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
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const condition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);

  // Opening a panel collapses the HUD; closing it leaves the HUD collapsed
  const [prevPanelActive, setPrevPanelActive] = useState(panelActive);
  if (panelActive !== prevPanelActive) {
    setPrevPanelActive(panelActive);
    if (panelActive) setExpanded(false);
  }

  const worst = getWorstResources(fuel, condition);

  return (
    <>
      <button
        data-mobile-hud
        className={`${styles.mobileHudBar}${!expanded && panelActive ? ` ${styles.disabled}` : ''}`}
        onClick={() => {
          if (!expanded && panelActive) return;
          const willExpand = !expanded;
          setExpanded(willExpand);
        }}
        aria-label={t(expanded ? 'hud.mobile.collapse' : 'hud.mobile.expand')}
        aria-expanded={expanded}
        aria-disabled={!expanded && panelActive ? 'true' : undefined}
      >
        <span className={styles.mobileHudShip}>{shipName}</span>
        <span className={styles.mobileHudCredits}>
          {formatCredits(Number.isFinite(credits) ? credits : 0)}
        </span>
        <span className={styles.mobileHudResources}>
          {worst.map((r) => (
            <span
              key={r.key}
              className={`${styles.mobileHudIndicator} ${styles[getSeverityClass(r.value)]}`}
            >
              {t(r.key, { value: r.value })}
            </span>
          ))}
        </span>
      </button>

      {expanded && (
        <>
          <div
            className={styles.mobileHudBackdrop}
            data-mobile-hud
            data-testid="hud-backdrop"
            onClick={() => setExpanded(false)}
            aria-hidden="true"
          />
          <div
            className={styles.mobileHudExpanded}
            data-mobile-hud
            role="region"
            aria-label={t('hud.mobile.details')}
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
