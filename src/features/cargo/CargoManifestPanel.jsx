/**
 * @fileoverview The cargo manifest panel: what the ship carries, what it is
 * worth, and the control that jettisons it.
 */

import { useEffect, useMemo, useRef, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { passengerName } from '@game/mission-text.js';
import {
  cargoValue,
  passengerCargoUsed,
  passengerSpace,
  tradeCargoUsed,
} from '@game/utils/cargo-space.js';
import { goodName, starName } from '@game/utils/display-names.js';
import {
  isIllegalMissionCargo,
  isRestrictedGood,
} from '@game/utils/restricted-goods.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { messageText } from '@components/message-text.js';
import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';

import { formatCargoAge } from './cargoUtils';

import styles from './CargoManifestPanel.module.css';

// A form, so Enter in the quantity field confirms. Each row's controls are
// named after its good and hold, so a screen reader's button list can tell
// rows apart.
// The panel owns which form is open: rows are keyed by index, so a second
// open form would slide onto another good when a stack above it is removed.
/**
 * @param {Object} props
 * @param {number} props.stackIndex
 * @param {number} props.maxQty
 * @param {boolean} props.hidden
 * @param {string} props.good
 * @param {boolean} props.open
 * @param {() => void} props.onOpen
 * @param {(closed: {removedStack: boolean}) => void} props.onClose
 */
function JettisonControl({
  stackIndex,
  maxQty,
  hidden,
  good,
  open,
  onOpen,
  onClose,
}) {
  const t = useT();
  const game = useGame();
  const [qty, setQty] = useState(1);
  const [error, setError] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );
  const inputRef = useRef(/** @type {HTMLInputElement|null} */ (null));
  const buttonRef = useRef(/** @type {HTMLButtonElement|null} */ (null));
  const refocusButton = useRef(false);
  const label = t(
    hidden ? 'cargo.jettison.labelHidden' : 'cargo.jettison.label',
    {
      good,
    }
  );

  // Swapping the button for the form, or back, would drop keyboard focus to
  // the page body. Only this row's own cancel or partial jettison refocuses
  // its button: after a stack is removed, a different good can slide into
  // this row, and focus there would point at the wrong cargo.
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (refocusButton.current) buttonRef.current?.focus();
    refocusButton.current = false;
  }, [open]);

  const close = () => {
    refocusButton.current = true;
    onClose({ removedStack: false });
  };

  if (!open) {
    return (
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.actionBtn} ${styles.secondary} ${styles.jettisonBtn}`}
        aria-label={label}
        onClick={() => {
          setQty(1);
          setError(null);
          onOpen();
        }}
      >
        {t('cargo.jettison.button')}
      </button>
    );
  }

  /** @param {import('react').FormEvent<HTMLFormElement>} e */
  const confirm = (e) => {
    e.preventDefault();
    const result = game.jettisonCargo({ stackIndex, qty, hidden });
    if (result.success && qty >= maxQty) {
      onClose({ removedStack: true });
    } else if (result.success) {
      close();
    } else {
      setError(result);
    }
  };

  return (
    <form
      className={styles.jettisonConfirm}
      aria-label={label}
      onSubmit={confirm}
    >
      <label>
        {t('cargo.jettison.units')}
        <input
          ref={inputRef}
          type="number"
          min={1}
          max={maxQty}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
        />
      </label>
      <button type="submit" className={styles.actionBtn}>
        {t('cargo.jettison.confirm')}
      </button>
      <button
        type="button"
        className={`${styles.actionBtn} ${styles.secondary}`}
        onClick={close}
      >
        {t('common.cancel')}
      </button>
      {error && <div role="alert">{messageText(t, error)}</div>}
    </form>
  );
}

/**
 * CargoManifestPanel - React component for displaying cargo manifest
 *
 * Displays ship name, cargo capacity usage, all cargo stacks with purchase metadata,
 * passenger manifest with satisfaction and destination, and total cargo value.
 *
 * Architecture: react-migration
 * Validates: Requirements 8.6
 *
 * @param {Object} props
 * @param {() => void} props.onClose - Callback to close the panel
 */
export function CargoManifestPanel({ onClose }) {
  const t = useT();
  // Subscribe to game events
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const currentDay = useInGameEvent(EVENT_NAMES.TIME_CHANGED);
  const cargoCapacity = useInGameEvent(EVENT_NAMES.CARGO_CAPACITY_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const hiddenCargo = useInGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED);
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const dangerZone = useDangerZone(currentSystemId);
  const [openJettison, setOpenJettison] = useState(
    /** @type {{hidden: boolean, index: number, good: string}|null} */ (null)
  );
  const headingRef = useRef(/** @type {HTMLHeadingElement|null} */ (null));

  // A removed stack takes its row, and maybe its whole section, with it
  /** @param {{removedStack: boolean}} closed */
  const closeJettison = ({ removedStack }) => {
    setOpenJettison(null);
    if (removedStack) headingRef.current?.focus();
  };

  // Calculate cargo usage
  const tradeCargo = tradeCargoUsed(cargo);

  // Get active passenger missions
  const passengerMissions = useMemo(() => {
    return missions.active.filter((m) => m.type === 'passenger');
  }, [missions]);

  const passengerTotal = passengerCargoUsed(passengerMissions);

  const cargoUsed = tradeCargo + passengerTotal;

  const totalValue = cargoValue([...cargo, ...hiddenCargo]);

  /**
   * Render a single cargo manifest item
   *
   * @param {import('@game/state/game-state').CargoStack} cargoEntry
   * @param {number} index - Index in cargo array
   * @param {boolean} [hidden] - Whether the stack is in the hidden compartment
   * @returns {JSX.Element} Cargo manifest item
   */
  const renderCargoItem = (cargoEntry, index, hidden = false) => {
    const stackValue = cargoValue([cargoEntry]);
    const locationName = cargoEntry.salvaged
      ? t('cargo.salvaged')
      : cargoEntry.buySystem === undefined
        ? t('cargo.unknownOrigin')
        : starName(cargoEntry.buySystem);
    const ageText = formatCargoAge(currentDay, cargoEntry.buyDate || 0);

    return (
      <div
        key={`${hidden ? 'h' : 'c'}-${index}`}
        className={styles.cargoManifestItem}
      >
        <div className={styles.cargoManifestName}>
          <GoodIcon good={cargoEntry.good} />
          {goodName(cargoEntry.good)}
        </div>
        {/* Customs check only the main hold for these goods */}
        {!hidden &&
          (isIllegalMissionCargo(cargoEntry) ? (
            <div className={styles.restrictedFlag}>
              {t('cargo.manifest.illegal')}
            </div>
          ) : (
            isRestrictedGood(cargoEntry.good, dangerZone, currentSystemId) && (
              <div className={styles.restrictedFlag}>
                {t('cargo.manifest.restricted')}
              </div>
            )
          ))}
        <div className={styles.cargoManifestDetails}>
          <div className={styles.cargoManifestDetail}>
            <span className={styles.detailLabel}>
              {t('cargo.manifest.quantity')}
            </span>
            <span className={styles.detailValue}>
              {t('cargo.units', { count: cargoEntry.qty })}
            </span>
          </div>
          {/* Job cargo was never bought, so it has no price, date or value */}
          {!cargoEntry.missionId && (
            <>
              <div className={styles.cargoManifestDetail}>
                <span className={styles.detailLabel}>
                  {t('cargo.manifest.purchasedAt')}
                </span>
                <span className={styles.detailValue}>{locationName}</span>
              </div>
              <div className={styles.cargoManifestDetail}>
                <span className={styles.detailLabel}>
                  {t('cargo.manifest.purchasePrice')}
                </span>
                <span className={styles.detailValue}>
                  {t('cargo.perUnit', {
                    price: formatCredits(cargoEntry.buyPrice ?? 0),
                  })}
                </span>
              </div>
              <div className={styles.cargoManifestDetail}>
                <span className={styles.detailLabel}>
                  {t('cargo.manifest.purchased')}
                </span>
                <span className={styles.detailValue}>{ageText}</span>
              </div>
              <div
                className={`${styles.cargoManifestDetail} ${styles.cargoManifestValue}`}
              >
                <span className={styles.detailLabel}>
                  {t('cargo.manifest.currentValue')}
                </span>
                <span className={styles.detailValue}>
                  {formatCredits(stackValue)}
                </span>
              </div>
            </>
          )}
        </div>
        {!cargoEntry.missionId && (
          <JettisonControl
            stackIndex={index}
            maxQty={cargoEntry.qty}
            hidden={hidden}
            good={goodName(cargoEntry.good)}
            open={
              openJettison?.hidden === hidden &&
              openJettison.index === index &&
              openJettison.good === cargoEntry.good
            }
            onOpen={() =>
              setOpenJettison({ hidden, index, good: cargoEntry.good })
            }
            onClose={closeJettison}
          />
        )}
      </div>
    );
  };

  return (
    <div id="cargo-manifest-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('cargo.manifest.close')}
      >
        ×
      </button>
      <h2 ref={headingRef} tabIndex={-1}>
        <Portrait
          src={getPortraitUrl('ship', 'tanaka_mk3')}
          className={portraitStyles.portraitThumb}
        />
        {t('cargo.manifest.title', { ship: shipName })}
      </h2>

      <div className={styles.cargoManifestContent}>
        {/* Capacity Display */}
        <div className={styles.cargoManifestSection}>
          <div className={styles.cargoCapacityDisplay}>
            <span className={styles.capacityLabel}>{t('cargo.capacity')}</span>
            <span>
              {t('cargo.usedOfCapacityUnits', {
                used: cargoUsed,
                capacity: cargoCapacity,
              })}
            </span>
            {passengerTotal > 0 && (
              <span>
                {t('cargo.manifest.capacitySplit', {
                  cargo: tradeCargo,
                  passengers: passengerTotal,
                })}
              </span>
            )}
          </div>
        </div>

        {/* Passenger Manifest */}
        {passengerMissions.length > 0 && (
          <div className={styles.cargoManifestSection}>
            <h3>{t('cargo.manifest.passengers')}</h3>
            <div className={styles.cargoManifestList}>
              {passengerMissions.map((mission) => {
                const destName = starName(mission.requirements.destination);
                return (
                  <div key={mission.id} className={styles.cargoManifestItem}>
                    <div className={styles.cargoManifestName}>
                      {mission.passenger?.type && (
                        <Portrait
                          src={getPortraitUrl(
                            'narrative',
                            `passenger_${mission.passenger.type}`
                          )}
                          className={styles.passengerThumb}
                        />
                      )}
                      {passengerName(mission)}
                    </div>
                    <div className={styles.cargoManifestDetails}>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>
                          {t('cargo.manifest.type')}
                        </span>
                        <span className={styles.detailValue}>
                          {t('cargo.manifest.passengerType', {
                            type: mission.passenger?.type || 'unknown',
                          })}
                        </span>
                      </div>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>
                          {t('cargo.manifest.cargoSpace')}
                        </span>
                        <span className={styles.detailValue}>
                          {t('cargo.units', {
                            count: passengerSpace(mission),
                          })}
                        </span>
                      </div>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>
                          {t('cargo.manifest.destination')}
                        </span>
                        <span className={styles.detailValue}>{destName}</span>
                      </div>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>
                          {t('cargo.manifest.satisfaction')}
                        </span>
                        <span className={styles.detailValue}>
                          {t('common.percent', {
                            value: Math.round(
                              mission.passenger?.satisfaction ??
                                PASSENGER_CONFIG.INITIAL_SATISFACTION
                            ),
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cargo List */}
        <div className={styles.cargoManifestSection}>
          <h3>{t('cargo.manifest.cargo')}</h3>
          <div id="cargo-manifest-list" className={styles.cargoManifestList}>
            {cargo.length === 0 ? (
              <div className={styles.cargoManifestEmpty}>
                {t('cargo.empty')}
              </div>
            ) : (
              cargo.map((cargoEntry, index) =>
                renderCargoItem(cargoEntry, index)
              )
            )}
          </div>
        </div>

        {hiddenCargo.length > 0 && (
          <div className={styles.cargoManifestSection}>
            <h3>{t('cargo.manifest.hiddenCompartment')}</h3>
            <div className={styles.cargoManifestList}>
              {hiddenCargo.map((entry, index) =>
                renderCargoItem(entry, index, true)
              )}
            </div>
          </div>
        )}

        {/* Total Value */}
        <div className={styles.cargoManifestSection}>
          <div className={styles.cargoManifestTotal}>
            <span className={styles.totalLabel}>
              {t('cargo.manifest.totalValue')}
            </span>
            <span id="cargo-manifest-total-value" className={styles.totalValue}>
              {formatCredits(totalValue)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
