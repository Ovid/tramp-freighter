import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  EVENT_NAMES,
  FACTION_CONFIG,
  INSPECTION_CONFIG,
} from '@game/constants.js';
import { bribeFailureCredits } from '@game/utils/danger-utils.js';
import { getShipEffect } from '@game/utils/ship-effects.js';
import {
  formatCargoDisplayName,
  formatCredits,
  toPercent,
} from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import { GoodIcon } from '@features/portraits/GoodIcon.jsx';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import {
  getReputationClass,
  getReputationTier,
  previewStandingChange,
} from './dangerDisplayUtils';
import {
  calculateInspectionAnalysis,
  cooperateRepPreview,
  isGoodRestrictedInZone,
} from './inspectionUtils.js';

/**
 * Titles of the jobs whose cargo is among `stacks`, since losing it fails
 * the job
 *
 * @param {import('@game/state/game-state').CargoStack[]} stacks
 * @param {import('@game/state/game-state').Mission[]|undefined} activeJobs
 * @returns {string[]}
 */
function jobsCarriedIn(stacks, activeJobs) {
  const ids = new Set(stacks.map((stack) => stack.missionId).filter(Boolean));
  return (activeJobs ?? [])
    .filter((job) => ids.has(job.id))
    .map((job) => job.title);
}

/**
 * InspectionPanel - React component for customs inspection resolution
 *
 * Displays cargo manifest with restricted items marked, shows inspection options
 * (cooperate, bribe, flee) with clear costs and consequences for each option.
 * Provides detailed feedback on potential outcomes and reputation effects.
 *
 * Architecture: danger-system
 * Validates: Requirements 5.3, 5.13, 12.1, 12.5
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').InspectionEncounter} props.inspection - The inspection encounter object
 * @param {Callback} props.onChoice - Callback when player makes an inspection choice
 * @param {Callback} props.onClose - Callback to close the panel
 */
export function InspectionPanel({ inspection, onChoice, onClose: _onClose }) {
  // Subscribe to relevant game events for inspection context
  const game = useGame();
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const hiddenCargo = useGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED);
  // The bribe check reads credits, so re-render when they change
  useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystem = useGameEvent(EVENT_NAMES.CURRENT_SYSTEM_CHANGED);
  const factions = useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const quirks = useGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  const upgrades = useGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  // Get danger zone from the single source of truth
  const dangerZone = game.getDangerZone(currentSystem);
  const bribeCheck = game.validateInspectionChoice('bribe');

  // Calculate inspection analysis and restricted goods
  const inspectionAnalysis = useMemo(
    () =>
      calculateInspectionAnalysis(
        cargo,
        currentSystem,
        dangerZone,
        getShipEffect('hiddenCargoDiscovery', quirks, upgrades)
      ),
    [cargo, currentSystem, dangerZone, quirks, upgrades]
  );

  // Standing stops at ±100, so each line shows the change that would happen
  const authorityRep = factions?.authorities || 0;
  const cooperateRep = cooperateRepPreview(
    authorityRep,
    factions?.outlaws || 0,
    inspectionAnalysis.restrictedItems.length > 0
  );
  const bribeRep = previewStandingChange(
    authorityRep,
    INSPECTION_CONFIG.BRIBE.AUTHORITY_REP_PENALTY,
    FACTION_CONFIG
  );
  const fleeRep = previewStandingChange(
    authorityRep,
    INSPECTION_CONFIG.FLEE.AUTHORITY_REP_PENALTY,
    FACTION_CONFIG
  );

  const jobsLostToConfiscation = jobsCarriedIn(
    (cargo ?? []).filter((stack) =>
      isGoodRestrictedInZone(stack.good, dangerZone, currentSystem, stack)
    ),
    missions?.active
  );
  const jobsLostIfHiddenFound = jobsCarriedIn(
    hiddenCargo ?? [],
    missions?.active
  );

  // Finding hidden cargo fails the inspection too, so it rules out a
  // guaranteed success just as restricted goods do
  let cooperateLabel = 'Guaranteed Success';
  if (inspectionAnalysis.restrictedItems.length > 0) {
    cooperateLabel = 'Compliance — fines apply for restricted goods';
  } else if (hiddenCargo?.length) {
    cooperateLabel = 'Compliance — hidden cargo may be found';
  }

  // Determine inspection severity for display
  const severity = inspection.severity || 'routine';
  const severityColor = getInspectionSeverityColor(severity);

  return (
    <div
      id="inspection-panel"
      className="panel-base visible"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspection-panel-title"
    >
      <button
        className="close-btn"
        onClick={() => onChoice('flee')}
        aria-label="Flee inspection"
      >
        ×
      </button>
      <h2 id="inspection-panel-title">Customs Inspection</h2>

      <div className="inspection-content">
        {/* Inspection Status Section */}
        <div className="inspection-section inspection-status">
          <h3>Inspection Status</h3>
          <div className="portrait-row">
            <Portrait src={getPortraitUrl('encounter', 'inspection')} />
            <div className="inspection-info">
              <div className="inspection-severity">
                <span className="severity-label">Inspection Type:</span>
                <span
                  className={`severity-value ${severity}`}
                  style={{ color: severityColor }}
                >
                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                </span>
              </div>
              <div className="inspection-description">
                Customs officials are conducting a standard cargo inspection.
                Cooperation is expected.
              </div>
              <div className="inspector-dialogue">
                "Please prepare your cargo manifest for inspection. Any
                restricted items must be declared."
              </div>
            </div>
          </div>
        </div>

        {/* Cargo Manifest Section */}
        <div className="inspection-section cargo-manifest">
          <h3>Cargo Manifest</h3>
          <div className="manifest-content">
            {/* Regular Cargo Display */}
            <div className="regular-cargo">
              <h4>Declared Cargo</h4>
              {cargo && cargo.length > 0 ? (
                <div className="cargo-list">
                  {cargo.map((item, index) => {
                    const isRestricted =
                      inspectionAnalysis.restrictedItems.includes(item.good);
                    return (
                      <div
                        key={`${item.good}-${item.qty}-${index}`}
                        className={`cargo-item ${isRestricted ? 'restricted' : 'legal'}`}
                      >
                        <div className="item-info">
                          <span className="item-name">
                            <GoodIcon good={item.good} />
                            {formatCargoDisplayName(item.good)}
                          </span>
                          <span className="item-quantity">
                            {item.qty} units
                          </span>
                        </div>
                        <div className="item-status">
                          {isRestricted ? (
                            <span className="status-restricted">
                              RESTRICTED
                            </span>
                          ) : (
                            <span className="status-legal">Legal</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-cargo">
                  <span className="empty-message">No declared cargo</span>
                </div>
              )}
            </div>

            {/* Hidden Cargo Indicator (not shown to inspector) */}
            {hiddenCargo && hiddenCargo.length > 0 && (
              <div className="hidden-cargo-indicator">
                <div className="hidden-status">
                  <span className="hidden-label">Hidden Compartments:</span>
                  <span className="hidden-count">
                    {hiddenCargo.length} concealed item
                    {hiddenCargo.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="discovery-risk">
                  <span className="risk-label">Discovery Risk:</span>
                  <span className="risk-value">
                    {toPercent(inspectionAnalysis.hiddenCargoDiscoveryChance)}%
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Inspection Summary */}
          <div className="inspection-summary">
            <div className="summary-item">
              <span className="summary-label">Restricted Items:</span>
              <span
                className={`summary-value ${inspectionAnalysis.restrictedItems.length > 0 ? 'warning' : 'clear'}`}
              >
                {inspectionAnalysis.restrictedItems.length}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Security Level:</span>
              <span className="summary-value">
                {getSecurityLevelName(inspectionAnalysis.securityLevel)}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Authority Standing:</span>
              <span
                className={`summary-value ${getReputationClass(factions?.authorities)}`}
              >
                {getReputationTier(factions?.authorities || 0, 'authority')}
              </span>
            </div>
          </div>
        </div>

        {/* Inspection Options Section */}
        <div className="inspection-section inspection-options">
          <h3>Response Options</h3>
          <div className="options-list">
            {/* Cooperate Option */}
            <button
              className="inspection-option"
              onClick={() => onChoice('cooperate')}
            >
              <div className="option-header">
                <span className="option-name">Cooperate</span>
                <span className="option-type">Compliance</span>
              </div>
              <div className="option-description">
                Comply fully with the inspection and declare all cargo honestly.
              </div>
              <div className="option-analysis">
                <div className="guaranteed-outcome">
                  <span className="outcome-label">Outcome:</span>
                  <span
                    className={`outcome-value ${cooperateLabel === 'Guaranteed Success' ? 'guaranteed' : 'warning'}`}
                  >
                    {cooperateLabel}
                  </span>
                </div>
                {inspectionAnalysis.restrictedItems.length > 0 && (
                  <div className="violation-warning">
                    <span className="warning-label">
                      Restricted Goods Detected:
                    </span>
                    <span className="warning-text">
                      {inspectionAnalysis.restrictedItems
                        .map(formatCargoDisplayName)
                        .join(', ')}
                    </span>
                  </div>
                )}
                {hiddenCargo && hiddenCargo.length > 0 && (
                  <div className="hidden-risk">
                    <span className="risk-label">Hidden Cargo Discovery:</span>
                    <span className="risk-value">
                      {toPercent(inspectionAnalysis.hiddenCargoDiscoveryChance)}
                      % chance
                    </span>
                  </div>
                )}
              </div>
              <div className="option-outcomes">
                <div className="outcome base">
                  <span className="outcome-label">Base Result:</span>
                  <span className="outcome-text">
                    {cooperateRep.cooperation} authority reputation for
                    cooperation
                  </span>
                </div>
                {inspectionAnalysis.restrictedItems.length > 0 && (
                  <div className="outcome penalty">
                    <span className="outcome-label">Restricted Goods:</span>
                    <span className="outcome-text">
                      {formatCredits(
                        INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE
                      )}{' '}
                      fine,
                      {cooperateRep.restricted} authority reputation, goods
                      confiscated
                    </span>
                  </div>
                )}
                {jobsLostToConfiscation.length > 0 && (
                  <div className="outcome penalty">
                    <span className="outcome-label">Jobs failed:</span>
                    <span className="outcome-text">
                      {jobsLostToConfiscation.join(', ')}
                    </span>
                  </div>
                )}
                {hiddenCargo && hiddenCargo.length > 0 && (
                  <div className="outcome risk">
                    <span className="outcome-label">
                      If Hidden Cargo Found:
                    </span>
                    <span className="outcome-text">
                      {formatCredits(INSPECTION_CONFIG.COOPERATE.HIDDEN_FINE)}{' '}
                      fine,
                      {cooperateRep.hiddenAuthority} authority reputation,{' '}
                      {cooperateRep.hiddenOutlaw} outlaw reputation, hidden
                      cargo confiscated
                      {jobsLostIfHiddenFound.length > 0 &&
                        `, jobs failed: ${jobsLostIfHiddenFound.join(', ')}`}
                    </span>
                  </div>
                )}
              </div>
            </button>

            {/* Bribe Option */}
            <button
              className={`inspection-option ${bribeCheck.valid ? '' : 'disabled'}`}
              disabled={!bribeCheck.valid}
              onClick={() => onChoice('bribe')}
            >
              <div className="option-header">
                <span className="option-name">Attempt Bribery</span>
                <span className="option-type">Corruption</span>
              </div>
              <div className="option-description">
                Offer credits to the inspector to avoid a thorough inspection.
              </div>
              <div className="option-analysis">
                <div className="probability-display">
                  <span className="prob-label">Success Chance:</span>
                  <span className="prob-value">
                    {toPercent(INSPECTION_CONFIG.BRIBE.BASE_CHANCE)}%
                  </span>
                </div>
                <div className="cost-display">
                  <span className="cost-label">Attempt Cost:</span>
                  <span className="cost-value">
                    {formatCredits(INSPECTION_CONFIG.BRIBE.COST)}
                  </span>
                </div>
                {!bribeCheck.valid && (
                  <div className="insufficient-funds">
                    <span className="error-text">{bribeCheck.reason}</span>
                  </div>
                )}
              </div>
              <div className="option-outcomes">
                <div className="outcome success">
                  <span className="outcome-label">Success:</span>
                  <span className="outcome-text">
                    Avoid inspection, pay{' '}
                    {formatCredits(INSPECTION_CONFIG.BRIBE.COST)}, {bribeRep}{' '}
                    authority reputation
                  </span>
                </div>
                <div className="outcome failure">
                  <span className="outcome-label">Failure:</span>
                  <span className="outcome-text">
                    Pay {formatCredits(bribeFailureCredits())}, then a full
                    inspection, with Cooperate&apos;s fines and confiscation,{' '}
                    {bribeRep} authority reputation
                  </span>
                </div>
              </div>
            </button>

            {/* Flee Option */}
            <button
              className="inspection-option"
              onClick={() => onChoice('flee')}
            >
              <div className="option-header">
                <span className="option-name">Flee</span>
                <span className="option-type">Evasion</span>
              </div>
              <div className="option-description">
                Attempt to escape the inspection by fleeing the area.
              </div>
              <div className="option-outcomes">
                <div className="outcome guaranteed">
                  <span className="outcome-label">Immediate Result:</span>
                  <span className="outcome-text">
                    {fleeRep} authority reputation for resisting inspection
                  </span>
                </div>
                <div className="outcome failure">
                  <span className="outcome-label">Emergency Burn:</span>
                  <span className="outcome-text">
                    -{INSPECTION_CONFIG.FLEE.FUEL_COST}% fuel, -
                    {INSPECTION_CONFIG.FLEE.HULL_COST}% hull
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Get color for inspection severity display
 *
 * @param {string} severity - The inspection severity level
 * @returns {string} CSS color value
 */
function getInspectionSeverityColor(severity) {
  switch (severity) {
    case 'routine':
      return '#00ff88'; // Green - standard inspection
    case 'thorough':
      return '#ffaa00'; // Orange - detailed inspection
    case 'intensive':
      return '#ff6b6b'; // Red - comprehensive search
    default:
      return '#ffffff'; // White - unknown
  }
}

/**
 * Get security level name for display
 *
 * @param {number} securityLevel - Security level multiplier
 * @returns {string} Human-readable security level
 */
function getSecurityLevelName(securityLevel) {
  const { MAXIMUM, HIGH, STANDARD, MINIMAL } =
    INSPECTION_CONFIG.SECURITY_LEVEL_THRESHOLDS;
  if (securityLevel >= MAXIMUM) return 'Maximum';
  if (securityLevel >= HIGH) return 'High';
  if (securityLevel >= STANDARD) return 'Standard';
  if (securityLevel >= MINIMAL) return 'Minimal';
  return 'Low';
}
