import { NEW_GAME_DEFAULTS } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { passengerCargoUsed, tradeCargoUsed } from '@game/utils/cargo-space.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';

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
  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const fuelCapacity = useInGameEvent(EVENT_NAMES.FUEL_CAPACITY_CHANGED);
  const condition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const cargoCapacity = useInGameEvent(EVENT_NAMES.CARGO_CAPACITY_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  // Null safety: Handle corrupted save data gracefully by providing defaults
  const safeFuelCapacity = fuelCapacity > 0 ? fuelCapacity : 100;
  const safeFuel = fuel ?? safeFuelCapacity;
  const fuelBarPercent = toPercent(safeFuel / safeFuelCapacity);
  const safeCondition = {
    hull: condition?.hull ?? 100,
    engine: condition?.engine ?? 100,
    lifeSupport: condition?.lifeSupport ?? 100,
  };
  const safeCargo = cargo ?? [];
  const safeCargoCapacity =
    cargoCapacity ?? NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY;

  // Bridge Pattern: Trust the events to provide correct data
  // Component will re-render when events fire, consistent with other HUD components
  // Passengers take hold space too, so missions changing must re-render
  const cargoUsed =
    tradeCargoUsed(safeCargo) + passengerCargoUsed(missions?.active);

  return (
    <div className={hudStyles.hudSection}>
      <div className={styles.hudShipNameRow}>
        <span id="hud-ship-name" className={styles.hudShipName}>
          {shipName}
        </span>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>Fuel:</span>
        <div
          className={styles.fuelBarContainer}
          role="meter"
          aria-label="Fuel"
          aria-valuenow={safeFuel}
          aria-valuemin={0}
          aria-valuemax={safeFuelCapacity}
          aria-valuetext={`${safeFuel} of ${safeFuelCapacity} fuel`}
        >
          <div
            className={styles.fuelBar}
            style={{ width: `${fuelBarPercent}%` }}
          />
          <span className={styles.conditionText}>
            {safeFuel} / {safeFuelCapacity}
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>Hull:</span>
        <div
          className={styles.hullBarContainer}
          role="meter"
          aria-label="Hull"
          aria-valuenow={Math.round(safeCondition.hull)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`${barStyles.conditionBar} ${barStyles.hullBar}`}
            style={{ width: `${safeCondition.hull}%` }}
          />
          <span className={styles.conditionText}>
            {Math.round(safeCondition.hull)}%
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>Engine:</span>
        <div
          className={styles.engineBarContainer}
          role="meter"
          aria-label="Engine"
          aria-valuenow={Math.round(safeCondition.engine)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`${barStyles.conditionBar} ${barStyles.engineBar}`}
            style={{ width: `${safeCondition.engine}%` }}
          />
          <span className={styles.conditionText}>
            {Math.round(safeCondition.engine)}%
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>Life Sup:</span>
        <div
          className={styles.lifeSupportBarContainer}
          role="meter"
          aria-label="Life support"
          aria-valuenow={Math.round(safeCondition.lifeSupport)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`${barStyles.conditionBar} ${barStyles.lifeSupportBar}`}
            style={{ width: `${safeCondition.lifeSupport}%` }}
          />
          <span className={styles.conditionText}>
            {Math.round(safeCondition.lifeSupport)}%
          </span>
        </div>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>Cargo:</span>
        <span id="hud-cargo" className={hudStyles.hudValue}>
          {cargoUsed}/{safeCargoCapacity}
        </span>
      </div>
    </div>
  );
}
