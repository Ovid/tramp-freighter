import { EVENT_NAMES } from '@game/event-names.js';
import { passengerCargoUsed, tradeCargoUsed } from '@game/utils/cargo-space.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import barStyles from '@components/styles/condition-bar.module.css';
import hudStyles from '@components/styles/hud-section.module.css';

import styles from './ShipStatus.module.css';

/**
 * ShipStatus component displays ship name, fuel, condition bars, and cargo.
 *
 * Uses the Bridge Pattern to subscribe to GameCoordinator events:
 * - shipNameChanged: Updates when ship name changes
 * - fuelChanged: Updates when ship fuel changes
 * - shipConditionChanged: Updates when ship condition changes
 * - cargoChanged: Updates when cargo changes
 * - cargoCapacityChanged: Updates when cargo capacity changes (upgrades)
 *
 * React Migration Spec: Requirements 7.4, 24.6
 */
export function ShipStatus() {
  const t = useT();
  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const fuelCapacity = useInGameEvent(EVENT_NAMES.FUEL_CAPACITY_CHANGED);
  const condition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const cargoCapacity = useInGameEvent(EVENT_NAMES.CARGO_CAPACITY_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  const fuelBarPercent = toPercent(fuel / fuelCapacity);

  // Bridge Pattern: Trust the events to provide correct data
  // Component will re-render when events fire, consistent with other HUD components
  // Passengers take hold space too, so missions changing must re-render
  const cargoUsed = tradeCargoUsed(cargo) + passengerCargoUsed(missions.active);

  return (
    <div className={hudStyles.hudSection}>
      <div className={styles.hudShipNameRow}>
        <span id="hud-ship-name" className={styles.hudShipName}>
          {shipName}
        </span>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>{t('hud.shipStatus.fuel')}</span>
        <div
          className={styles.fuelBarContainer}
          role="meter"
          aria-label={t('hud.shipStatus.fuelMeter')}
          aria-valuenow={fuel}
          aria-valuemin={0}
          aria-valuemax={fuelCapacity}
          aria-valuetext={t('hud.shipStatus.fuelValueText', {
            fuel,
            capacity: fuelCapacity,
          })}
        >
          <div
            className={styles.fuelBar}
            style={{ width: `${fuelBarPercent}%` }}
          />
          <span className={styles.conditionText}>
            {t('hud.shipStatus.fuelAmount', { fuel, capacity: fuelCapacity })}
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>{t('hud.shipStatus.hull')}</span>
        <div
          className={styles.hullBarContainer}
          role="meter"
          aria-label={t('hud.shipStatus.hullMeter')}
          aria-valuenow={Math.round(condition.hull)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`${barStyles.conditionBar} ${barStyles.hullBar}`}
            style={{ width: `${condition.hull}%` }}
          />
          <span className={styles.conditionText}>
            {t('common.percent', { value: Math.round(condition.hull) })}
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>{t('hud.shipStatus.engine')}</span>
        <div
          className={styles.engineBarContainer}
          role="meter"
          aria-label={t('hud.shipStatus.engineMeter')}
          aria-valuenow={Math.round(condition.engine)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`${barStyles.conditionBar} ${barStyles.engineBar}`}
            style={{ width: `${condition.engine}%` }}
          />
          <span className={styles.conditionText}>
            {t('common.percent', { value: Math.round(condition.engine) })}
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>
          {t('hud.shipStatus.lifeSupport')}
        </span>
        <div
          className={styles.lifeSupportBarContainer}
          role="meter"
          aria-label={t('hud.shipStatus.lifeSupportMeter')}
          aria-valuenow={Math.round(condition.lifeSupport)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`${barStyles.conditionBar} ${barStyles.lifeSupportBar}`}
            style={{ width: `${condition.lifeSupport}%` }}
          />
          <span className={styles.conditionText}>
            {t('common.percent', {
              value: Math.round(condition.lifeSupport),
            })}
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>{t('hud.shipStatus.cargo')}</span>
        <span id="hud-cargo" className={hudStyles.hudValue}>
          {t('hud.shipStatus.cargoAmount', {
            used: cargoUsed,
            capacity: cargoCapacity,
          })}
        </span>
      </div>
    </div>
  );
}
