import { useMemo } from 'react';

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
  pluralizeUnit,
} from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import { formatCargoAge } from './cargoUtils';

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

  // Calculate cargo usage
  const tradeCargo = tradeCargoUsed(cargo);

  // Get active passenger missions
  const passengerMissions = useMemo(() => {
    if (!missions || !missions.active) return [];
    return missions.active.filter((m) => m.type === 'passenger');
  }, [missions]);

  const passengerTotal = passengerCargoUsed(passengerMissions);

  const cargoUsed = tradeCargo + passengerTotal;

  const totalValue = cargoValue(cargo);

  /**
   * Render a single cargo manifest item
   *
   * @param {Object} cargoEntry - Cargo stack with metadata
   * @param {number} index - Index in cargo array
   * @returns {JSX.Element} Cargo manifest item
   */
  const renderCargoItem = (cargoEntry, index) => {
    const stackValue = cargoValue([cargoEntry]);
    const locationName = cargoEntry.buySystemName || 'Unknown';
    const ageText = formatCargoAge(currentDay, cargoEntry.buyDate || 0);

    return (
      <div key={index} className="cargo-manifest-item">
        <div className="cargo-manifest-name">
          {formatCargoDisplayName(cargoEntry.good)}
        </div>
        <div className="cargo-manifest-details">
          <div className="cargo-manifest-detail">
            <span className="detail-label">Quantity:</span>
            <span className="detail-value">
              {pluralizeUnit(cargoEntry.qty)}
            </span>
          </div>
          <div className="cargo-manifest-detail">
            <span className="detail-label">Purchased at:</span>
            <span className="detail-value">{locationName}</span>
          </div>
          <div className="cargo-manifest-detail">
            <span className="detail-label">Purchase price:</span>
            <span className="detail-value">
              ₡{cargoEntry.buyPrice ?? 0}/unit
            </span>
          </div>
          <div className="cargo-manifest-detail">
            <span className="detail-label">Purchased:</span>
            <span className="detail-value">{ageText}</span>
          </div>
          <div className="cargo-manifest-detail cargo-manifest-value">
            <span className="detail-label">Current value:</span>
            <span className="detail-value">₡{stackValue.toLocaleString()}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="cargo-manifest-panel" className="panel-base visible">
      <button className="close-btn" onClick={onClose} aria-label="Close">
        ×
      </button>
      <h2>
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

        {/* Total Value */}
        <div className="cargo-manifest-section">
          <div className="cargo-manifest-total">
            <span className="total-label">Total Value:</span>
            <span id="cargo-manifest-total-value" className="total-value">
              ₡{totalValue.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
