import { useEffect, useMemo, useRef, useState } from 'react';

import { EVENT_NAMES, PASSENGER_CONFIG } from '@game/constants.js';
import {
  cargoValue,
  passengerCargoUsed,
  passengerSpace,
  tradeCargoUsed,
} from '@game/utils/cargo-space.js';
import {
  capitalizeFirst,
  formatCargoDisplayName,
  formatCredits,
  pluralizeUnit,
} from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';
import { useShipActions } from '@hooks/useShipActions';
import { useStarData } from '@hooks/useStarData';

import { GoodIcon } from '@features/portraits/GoodIcon.jsx';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import { formatCargoAge } from './cargoUtils';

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
        className="action-btn secondary jettison-btn"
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
    <form className="jettison-confirm" aria-label={label} onSubmit={confirm}>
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
      <button type="submit" className="action-btn">
        Confirm jettison
      </button>
      <button type="button" className="action-btn secondary" onClick={close}>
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
 * @param {Callback} props.onClose - Callback to close the panel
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
        className="cargo-manifest-item"
      >
        <div className="cargo-manifest-name">
          <GoodIcon good={cargoEntry.good} />
          {formatCargoDisplayName(cargoEntry.good)}
        </div>
        <div className="cargo-manifest-details">
          <div className="cargo-manifest-detail">
            <span className="detail-label">Quantity:</span>
            <span className="detail-value">
              {pluralizeUnit(cargoEntry.qty)}
            </span>
          </div>
          {/* Job cargo was never bought, so it has no price, date or value */}
          {!cargoEntry.missionId && (
            <>
              <div className="cargo-manifest-detail">
                <span className="detail-label">Purchased at:</span>
                <span className="detail-value">{locationName}</span>
              </div>
              <div className="cargo-manifest-detail">
                <span className="detail-label">Purchase price:</span>
                <span className="detail-value">
                  {formatCredits(cargoEntry.buyPrice ?? 0)}/unit
                </span>
              </div>
              <div className="cargo-manifest-detail">
                <span className="detail-label">Purchased:</span>
                <span className="detail-value">{ageText}</span>
              </div>
              <div className="cargo-manifest-detail cargo-manifest-value">
                <span className="detail-label">Current value:</span>
                <span className="detail-value">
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
    <div id="cargo-manifest-panel" className="panel-base visible">
      <button className="close-btn" onClick={onClose} aria-label="Close">
        ×
      </button>
      <h2 ref={headingRef} tabIndex={-1}>
        <Portrait
          src={getPortraitUrl('ship', 'tanaka_mk3')}
          className="portrait-thumb"
        />
        CARGO MANIFEST — <span id="cargo-manifest-ship-name">{shipName}</span>
      </h2>

      <div className="cargo-manifest-content">
        {/* Capacity Display */}
        <div className="cargo-manifest-section">
          <div className="cargo-capacity-display">
            <span className="capacity-label">Capacity:</span>
            <span id="cargo-manifest-used">{cargoUsed}</span>
            <span> / </span>
            <span id="cargo-manifest-capacity">{cargoCapacity}</span>
            <span className="capacity-units"> units</span>
            {passengerTotal > 0 && (
              <span className="capacity-breakdown">
                {' '}
                ({tradeCargo} cargo + {passengerTotal} passengers)
              </span>
            )}
          </div>
        </div>

        {/* Passenger Manifest */}
        {passengerMissions.length > 0 && (
          <div className="cargo-manifest-section">
            <h3>Passengers</h3>
            <div className="cargo-manifest-list">
              {passengerMissions.map((mission) => {
                const destName =
                  mission.destination?.name ||
                  starData.find(
                    (s) => s.id === mission.requirements?.destination
                  )?.name ||
                  'Unknown';
                return (
                  <div key={mission.id} className="cargo-manifest-item">
                    <div className="cargo-manifest-name">
                      {/* Cole's associate has no passenger profile */}
                      {mission.passenger?.type && (
                        <Portrait
                          src={getPortraitUrl(
                            'narrative',
                            `passenger_${mission.passenger.type}`
                          )}
                          className="portrait-thumb"
                        />
                      )}
                      {mission.passenger?.name || 'Unknown Passenger'}
                    </div>
                    <div className="cargo-manifest-details">
                      <div className="cargo-manifest-detail">
                        <span className="detail-label">Type:</span>
                        <span className="detail-value">
                          {capitalizeFirst(
                            mission.passenger?.type || 'unknown'
                          )}
                        </span>
                      </div>
                      <div className="cargo-manifest-detail">
                        <span className="detail-label">Cargo space:</span>
                        <span className="detail-value">
                          {pluralizeUnit(passengerSpace(mission))}
                        </span>
                      </div>
                      <div className="cargo-manifest-detail">
                        <span className="detail-label">Destination:</span>
                        <span className="detail-value">{destName}</span>
                      </div>
                      <div className="cargo-manifest-detail">
                        <span className="detail-label">Satisfaction:</span>
                        <span className="detail-value">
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
        <div className="cargo-manifest-section">
          <h3>Cargo</h3>
          <div id="cargo-manifest-list" className="cargo-manifest-list">
            {cargo.length === 0 ? (
              <div className="cargo-manifest-empty">No cargo</div>
            ) : (
              cargo.map((cargoEntry, index) =>
                renderCargoItem(cargoEntry, index)
              )
            )}
          </div>
        </div>

        {hiddenCargo.length > 0 && (
          <div className="cargo-manifest-section">
            <h3>Hidden compartment</h3>
            <div className="cargo-manifest-list">
              {hiddenCargo.map((entry, index) =>
                renderCargoItem(entry, index, true)
              )}
            </div>
          </div>
        )}

        {/* Total Value */}
        <div className="cargo-manifest-section">
          <div className="cargo-manifest-total">
            <span className="total-label">Total Value:</span>
            <span id="cargo-manifest-total-value" className="total-value">
              {formatCredits(totalValue)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
