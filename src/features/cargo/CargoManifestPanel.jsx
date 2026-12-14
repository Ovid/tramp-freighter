import { useEffect, useMemo, useRef, useState } from 'react';

import { PASSENGER_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  cargoValue,
  passengerCargoUsed,
  passengerSpace,
  tradeCargoUsed,
} from '@game/utils/cargo-space.js';
import {
  isIllegalMissionCargo,
  isRestrictedGood,
} from '@game/utils/danger-utils.js';
import {
  capitalizeFirst,
  formatCargoDisplayName,
  formatCredits,
  pluralizeUnit,
} from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { useGameEvent } from '@hooks/useGameEvent';
import { useShipActions } from '@hooks/useShipActions';
import { useStarData } from '@hooks/useStarData';

import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import panelStyles from '@components/styles/panel.module.css';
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
 * @param {string} props.goodName
 * @param {boolean} props.open
 * @param {() => void} props.onOpen
 * @param {(closed: {removedStack: boolean}) => void} props.onClose
 */
function JettisonControl({
  stackIndex,
  maxQty,
  hidden,
  goodName,
  open,
  onOpen,
  onClose,
}) {
  const { jettisonCargo } = useShipActions();
  const [qty, setQty] = useState(1);
  const [error, setError] = useState(/** @type {string|null} */ (null));
  const inputRef = useRef(/** @type {HTMLInputElement|null} */ (null));
  const buttonRef = useRef(/** @type {HTMLButtonElement|null} */ (null));
  const refocusButton = useRef(false);
  const label = `Jettison ${goodName}${hidden ? ' from hidden compartment' : ''}`;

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
        Jettison
      </button>
    );
  }

  /** @param {import('react').FormEvent<HTMLFormElement>} e */
  const confirm = (e) => {
    e.preventDefault();
    const result = jettisonCargo({ stackIndex, qty, hidden });
    if (result.success && qty >= maxQty) {
      onClose({ removedStack: true });
    } else if (result.success) {
      close();
    } else {
      setError(result.reason);
    }
  };

  return (
    <form
      className={styles.jettisonConfirm}
      aria-label={label}
      onSubmit={confirm}
    >
      <label>
        Units to jettison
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
        Confirm jettison
      </button>
      <button
        type="button"
        className={`${styles.actionBtn} ${styles.secondary}`}
        onClick={close}
      >
        Cancel
      </button>
      {error && <div role="alert">{error}</div>}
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
  const starData = useStarData();

  // Subscribe to game events
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const shipName = useGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const currentDay = useGameEvent(EVENT_NAMES.TIME_CHANGED);
  const cargoCapacity = useGameEvent(EVENT_NAMES.CARGO_CAPACITY_CHANGED);
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const hiddenCargo = useGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED) ?? [];
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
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
    if (!missions || !missions.active) return [];
    return missions.active.filter((m) => m.type === 'passenger');
  }, [missions]);

  const passengerTotal = passengerCargoUsed(passengerMissions);

  const cargoUsed = tradeCargo + passengerTotal;

  const totalValue = cargoValue([...(cargo ?? []), ...hiddenCargo]);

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
    const locationName = cargoEntry.buySystemName || 'Unknown';
    const ageText = formatCargoAge(currentDay, cargoEntry.buyDate || 0);

    return (
      <div
        key={`${hidden ? 'h' : 'c'}-${index}`}
        className={styles.cargoManifestItem}
      >
        <div className={styles.cargoManifestName}>
          <GoodIcon good={cargoEntry.good} />
          {formatCargoDisplayName(cargoEntry.good)}
        </div>
        {isIllegalMissionCargo(cargoEntry) ? (
          <div className={styles.restrictedFlag}>
            Illegal: customs seize it in every system
          </div>
        ) : (
          isRestrictedGood(cargoEntry.good, dangerZone, currentSystemId) && (
            <div className={styles.restrictedFlag}>
              Restricted here: customs may seize it
            </div>
          )
        )}
        <div className={styles.cargoManifestDetails}>
          <div className={styles.cargoManifestDetail}>
            <span className={styles.detailLabel}>Quantity:</span>
            <span className={styles.detailValue}>
              {pluralizeUnit(cargoEntry.qty)}
            </span>
          </div>
          {/* Job cargo was never bought, so it has no price, date or value */}
          {!cargoEntry.missionId && (
            <>
              <div className={styles.cargoManifestDetail}>
                <span className={styles.detailLabel}>Purchased at:</span>
                <span className={styles.detailValue}>{locationName}</span>
              </div>
              <div className={styles.cargoManifestDetail}>
                <span className={styles.detailLabel}>Purchase price:</span>
                <span className={styles.detailValue}>
                  {formatCredits(cargoEntry.buyPrice ?? 0)}/unit
                </span>
              </div>
              <div className={styles.cargoManifestDetail}>
                <span className={styles.detailLabel}>Purchased:</span>
                <span className={styles.detailValue}>{ageText}</span>
              </div>
              <div
                className={`${styles.cargoManifestDetail} ${styles.cargoManifestValue}`}
              >
                <span className={styles.detailLabel}>Current value:</span>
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
            goodName={formatCargoDisplayName(cargoEntry.good)}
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
    <div
      id="cargo-manifest-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
    >
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close cargo manifest"
      >
        ×
      </button>
      <h2 ref={headingRef} tabIndex={-1}>
        <Portrait
          src={getPortraitUrl('ship', 'tanaka_mk3')}
          className={portraitStyles.portraitThumb}
        />
        CARGO MANIFEST — <span id="cargo-manifest-ship-name">{shipName}</span>
      </h2>

      <div className={styles.cargoManifestContent}>
        {/* Capacity Display */}
        <div className={styles.cargoManifestSection}>
          <div className={styles.cargoCapacityDisplay}>
            <span className={styles.capacityLabel}>Capacity:</span>
            <span id="cargo-manifest-used">{cargoUsed}</span>
            <span> / </span>
            <span id="cargo-manifest-capacity">{cargoCapacity}</span>
            <span className={styles.capacityUnits}> units</span>
            {passengerTotal > 0 && (
              <span>
                {' '}
                ({tradeCargo} cargo + {passengerTotal} passengers)
              </span>
            )}
          </div>
        </div>

        {/* Passenger Manifest */}
        {passengerMissions.length > 0 && (
          <div className={styles.cargoManifestSection}>
            <h3>Passengers</h3>
            <div className={styles.cargoManifestList}>
              {passengerMissions.map((mission) => {
                const destName =
                  mission.destination?.name ||
                  starData.find(
                    (s) => s.id === mission.requirements?.destination
                  )?.name ||
                  'Unknown';
                return (
                  <div key={mission.id} className={styles.cargoManifestItem}>
                    <div className={styles.cargoManifestName}>
                      {/* Cole's associate has no passenger profile */}
                      {mission.passenger?.type && (
                        <Portrait
                          src={getPortraitUrl(
                            'narrative',
                            `passenger_${mission.passenger.type}`
                          )}
                          className={styles.passengerThumb}
                        />
                      )}
                      {mission.passenger?.name || 'Unknown Passenger'}
                    </div>
                    <div className={styles.cargoManifestDetails}>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>Type:</span>
                        <span className={styles.detailValue}>
                          {capitalizeFirst(
                            mission.passenger?.type || 'unknown'
                          )}
                        </span>
                      </div>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>Cargo space:</span>
                        <span className={styles.detailValue}>
                          {pluralizeUnit(passengerSpace(mission))}
                        </span>
                      </div>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>Destination:</span>
                        <span className={styles.detailValue}>{destName}</span>
                      </div>
                      <div className={styles.cargoManifestDetail}>
                        <span className={styles.detailLabel}>
                          Satisfaction:
                        </span>
                        <span className={styles.detailValue}>
                          {Math.round(
                            mission.passenger?.satisfaction ??
                              PASSENGER_CONFIG.INITIAL_SATISFACTION
                          )}
                          %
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
          <h3>Cargo</h3>
          <div id="cargo-manifest-list" className={styles.cargoManifestList}>
            {cargo.length === 0 ? (
              <div className={styles.cargoManifestEmpty}>No cargo</div>
            ) : (
              cargo.map((cargoEntry, index) =>
                renderCargoItem(cargoEntry, index)
              )
            )}
          </div>
        </div>

        {hiddenCargo.length > 0 && (
          <div className={styles.cargoManifestSection}>
            <h3>Hidden compartment</h3>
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
            <span className={styles.totalLabel}>Total Value:</span>
            <span id="cargo-manifest-total-value" className={styles.totalValue}>
              {formatCredits(totalValue)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
