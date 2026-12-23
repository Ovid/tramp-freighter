/**
 * @fileoverview The HUD's ship block: name, fuel, condition gauges, and cargo
 * space.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { passengerCargoUsed, tradeCargoUsed } from '@game/utils/cargo-space.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { getConditionClass } from '@components/condition-class.js';
import barStyles from '@components/styles/condition-bar.module.css';
import hudStyles from '@components/styles/hud-section.module.css';

import styles from './ShipStatus.module.css';

/**
 * One HUD gauge: a label with its number, and a thin bar beneath that spans
 * the HUD. The bar is the text colour while healthy and takes a warning
 * colour only when worn.
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {string} props.meterLabel - Accessible name of the meter
 * @param {string|undefined} props.containerClass
 * @param {string|undefined} props.barClass
 * @param {number} props.percent - How full the bar is, 0-100
 * @param {number} [props.value] - Meter value when it isn't the percent. It
 *   picks the colour, since the other screens judge fuel by units too.
 * @param {number} [props.max]
 * @param {string} [props.valueText]
 * @param {string} [props.text] - Shown beside the bar when it isn't the percent
 */
function Gauge({
  label,
  meterLabel,
  containerClass,
  barClass,
  percent,
  value = Math.round(percent),
  max = SHIP_CONFIG.CONDITION_BOUNDS.MAX,
  valueText,
  text,
}) {
  const t = useT();
  return (
    <div
      className={containerClass}
      role="meter"
      aria-label={meterLabel}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={valueText}
    >
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>{label}</span>
        <span className={styles.conditionText}>
          {text ?? t('common.percent', { value: Math.round(percent) })}
        </span>
      </div>
      <div className={styles.gaugeTrack}>
        <div
          className={`${barStyles.conditionBar} ${barClass} ${styles.gaugeFill} ${barStyles[getConditionClass(value)]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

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
      <Gauge
        label={t('hud.shipStatus.fuel')}
        meterLabel={t('hud.shipStatus.fuelMeter')}
        containerClass={styles.fuelBarContainer}
        barClass={styles.fuelBar}
        percent={fuelBarPercent}
        value={fuel}
        max={fuelCapacity}
        valueText={t('hud.shipStatus.fuelValueText', {
          fuel,
          capacity: fuelCapacity,
        })}
        text={t('hud.shipStatus.fuelAmount', { fuel, capacity: fuelCapacity })}
      />
      <Gauge
        label={t('hud.shipStatus.hull')}
        meterLabel={t('hud.shipStatus.hullMeter')}
        containerClass={styles.hullBarContainer}
        barClass={barStyles.hullBar}
        percent={condition.hull}
      />
      <Gauge
        label={t('hud.shipStatus.engine')}
        meterLabel={t('hud.shipStatus.engineMeter')}
        containerClass={styles.engineBarContainer}
        barClass={barStyles.engineBar}
        percent={condition.engine}
      />
      <Gauge
        label={t('hud.shipStatus.lifeSupport')}
        meterLabel={t('hud.shipStatus.lifeSupportMeter')}
        containerClass={styles.lifeSupportBarContainer}
        barClass={barStyles.lifeSupportBar}
        percent={condition.lifeSupport}
      />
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
