import { useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { EVENT_NAMES, FAILURE_CONFIG, SHIP_CONFIG } from '@game/constants.js';
import {
  formatCredits,
  getConditionClass,
  toPercent,
} from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import panelStyles from '@components/styles/panel.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import styles from './MechanicalFailurePanel.module.css';

/**
 * MechanicalFailurePanel - React component for mechanical failure resolution
 *
 * Displays failure type and severity, shows repair options with success rates
 * and costs. Provides clear feedback on potential outcomes and resource costs.
 *
 * Architecture: danger-system
 * Validates: Requirements 6.6, 6.11, 12.1, 12.5
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').MechanicalFailureEncounter} props.failure - The mechanical failure object
 * @param {Callback} props.onChoice - Callback when player makes a repair choice
 * @param {Callback} props.onClose - Callback to close the panel
 */
export function MechanicalFailurePanel({ failure, onChoice, onClose }) {
  // Subscribe to relevant game events for repair context
  const { hull, engine, lifeSupport } =
    useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED) ?? {};
  const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // The delay lowers passenger satisfaction, and with it their fare
  const passengersAboard = missions?.active.some(
    (job) => job.type === 'passenger'
  );
  const game = useGame();
  /** @param {string} choice */
  const checkChoice = (choice) =>
    game.validateMechanicalFailureChoice(failure.type, choice);
  const callForHelpCheck = checkChoice('call_for_help');

  // Local state for selected repair option
  const [selectedOption, setSelectedOption] = useState(
    /** @type {string|null} */ (null)
  );

  /** @param {string} option */
  const handleOptionSelect = (option) => {
    setSelectedOption(option);
  };

  const handleConfirm = () => {
    if (selectedOption && onChoice) {
      onChoice(selectedOption);
    }
  };

  const handleCancel = () => {
    setSelectedOption(null);
  };

  // Determine failure severity for display
  const severity = getFailureSeverity(failure.type);
  const severityColor = getFailureSeverityColor(severity);

  return (
    <div
      id="mechanical-failure-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mechanical-failure-title"
    >
      <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
        ×
      </button>
      <h2 id="mechanical-failure-title">Mechanical Failure</h2>

      <div className={styles.failureContent}>
        {/* Failure Status Section */}
        <div className={`${styles.failureSection} ${styles.failureStatus}`}>
          <h3>System Failure</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait
              src={getPortraitUrl('scene', `failure_${failure.type}`)}
            />
            <div className={styles.failureInfo}>
              <div className={styles.failureType}>
                <span className={styles.typeLabel}>Failure Type:</span>
                <span className={styles.typeValue}>
                  {formatFailureType(failure.type)}
                </span>
              </div>
              <div className={styles.failureSeverity}>
                <span className={styles.severityLabel}>Severity:</span>
                <span
                  className={`${styles.severityValue} ${styles[severity]}`}
                  style={{ color: severityColor }}
                >
                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                </span>
              </div>
              {failure.luckyNegated ? (
                <div className={styles.failureDescription}>
                  {FAILURE_CONFIG.LUCKY_DESCRIPTION}
                </div>
              ) : (
                <>
                  <div className={styles.failureDescription}>
                    {getFailureDescription(failure.type)}
                  </div>
                  <div className={styles.systemAlert}>
                    {getSystemAlert(failure.type)}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Ship Status Section */}
        <div className={`${styles.failureSection} ${styles.shipStatus}`}>
          <h3>Ship Status</h3>
          <div className={styles.statusGrid}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Hull Integrity:</span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(hull)]}`}
              >
                {Math.round(hull ?? 100)}%
              </span>
              <span className={styles.statusImpact}>
                {(hull ?? 100) < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL
                  ? 'Structural weakness detected'
                  : 'Hull stable'}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Engine Status:</span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(engine)]}`}
              >
                {Math.round(engine ?? 100)}%
              </span>
              <span className={styles.statusImpact}>
                {(engine ?? 100) <
                SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.ENGINE
                  ? 'Critical engine condition'
                  : 'Engine operational'}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Life Support:</span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(lifeSupport)]}`}
              >
                {Math.round(lifeSupport ?? 100)}%
              </span>
              <span className={styles.statusImpact}>
                {(lifeSupport ?? 100) <
                SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.LIFE_SUPPORT
                  ? 'Life support failing'
                  : 'Environment stable'}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Credits Available:</span>
              <span className={styles.statusValue}>
                {formatCredits(credits || 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Repair Options Section */}
        {!failure.luckyNegated && (
          <div className={`${styles.failureSection} ${styles.repairOptions}`}>
            <h3>Repair Options</h3>
            <div className={styles.optionsList}>
              {/* Engine Failure Specific Options */}
              {failure.type === 'engine_failure' && (
                <>
                  {/* Emergency Restart Option */}
                  <button
                    className={`${styles.repairOption}${selectedOption === 'emergency_restart' ? ` ${styles.selected}` : ''}`}
                    onClick={() => handleOptionSelect('emergency_restart')}
                  >
                    <div className={styles.optionHeader}>
                      <span className={styles.optionName}>
                        Emergency Restart
                      </span>
                      <span className={styles.optionType}>Quick Fix</span>
                    </div>
                    <div className={styles.optionDescription}>
                      Attempt to restart the engine using emergency protocols.
                      Risky but fast.
                    </div>
                    <div className={styles.optionAnalysis}>
                      <div className={styles.probabilityDisplay}>
                        <span className={styles.probLabel}>Success Rate:</span>
                        <span className={styles.probValue}>
                          {toPercent(
                            FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART
                              .CHANCE
                          )}
                          %
                        </span>
                      </div>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>Engine Wear:</span>
                        <span className={styles.costValue}>
                          -
                          {
                            FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART
                              .ENGINE_COST
                          }
                          %
                        </span>
                      </div>
                    </div>
                    <div className={styles.optionOutcomes}>
                      <div className={`${styles.outcome} ${styles.success}`}>
                        <span className={styles.outcomeLabel}>Success:</span>
                        <span className={styles.outcomeText}>
                          Engine restarted, -
                          {
                            FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART
                              .ENGINE_COST
                          }
                          % engine condition
                        </span>
                      </div>
                      <div className={`${styles.outcome} ${styles.failure}`}>
                        <span className={styles.outcomeLabel}>Failure:</span>
                        <span className={styles.outcomeText}>
                          Engine still failed, -
                          {
                            FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART
                              .ENGINE_COST
                          }
                          % engine condition
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Call for Help Option */}
                  <button
                    className={[
                      styles.repairOption,
                      selectedOption === 'call_for_help' && styles.selected,
                      !callForHelpCheck.valid && styles.disabled,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    disabled={!callForHelpCheck.valid}
                    onClick={() => handleOptionSelect('call_for_help')}
                  >
                    <div className={styles.optionHeader}>
                      <span className={styles.optionName}>Call for Help</span>
                      <span className={styles.optionType}>
                        Professional Repair
                      </span>
                    </div>
                    <div className={styles.optionDescription}>
                      Contact emergency services for professional repair
                      assistance.
                    </div>
                    <div className={styles.optionAnalysis}>
                      <div className={styles.guaranteedSuccess}>
                        <span className={styles.probLabel}>Success Rate:</span>
                        <span
                          className={`${styles.probValue} ${styles.guaranteed}`}
                        >
                          100%
                        </span>
                      </div>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>Service Cost:</span>
                        <span className={styles.costValue}>
                          {formatCredits(
                            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                              .CREDITS_COST
                          )}
                        </span>
                      </div>
                      <div className={styles.delayDisplay}>
                        <span className={styles.delayLabel}>Time Delay:</span>
                        <span className={styles.delayValue}>
                          {
                            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                              .DAYS_DELAY
                          }{' '}
                          days
                        </span>
                      </div>
                      {passengersAboard && (
                        <div className={styles.delayDisplay}>
                          <span className={styles.delayLabel}>Passengers:</span>
                          <span className={styles.delayValue}>Lower fare</span>
                        </div>
                      )}
                      {!callForHelpCheck.valid && (
                        <div className={styles.insufficientFunds}>
                          <span className={styles.errorText}>
                            {callForHelpCheck.reason}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className={styles.optionOutcomes}>
                      <div className={`${styles.outcome} ${styles.guaranteed}`}>
                        <span className={styles.outcomeLabel}>Guaranteed:</span>
                        <span className={styles.outcomeText}>
                          Engine fully repaired, +
                          {
                            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                              .DAYS_DELAY
                          }{' '}
                          days delay, -
                          {formatCredits(
                            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                              .CREDITS_COST
                          )}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Jury-Rig Repair Option */}
                  <button
                    className={`${styles.repairOption}${selectedOption === 'jury_rig' ? ` ${styles.selected}` : ''}`}
                    onClick={() => handleOptionSelect('jury_rig')}
                  >
                    <div className={styles.optionHeader}>
                      <span className={styles.optionName}>Jury-Rig Repair</span>
                      <span className={styles.optionType}>Field Repair</span>
                    </div>
                    <div className={styles.optionDescription}>
                      Attempt a makeshift repair using available parts and
                      tools.
                    </div>
                    <div className={styles.optionAnalysis}>
                      <div className={styles.probabilityDisplay}>
                        <span className={styles.probLabel}>Success Rate:</span>
                        <span className={styles.probValue}>
                          {toPercent(
                            FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE
                          )}
                          %
                        </span>
                      </div>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>Engine Wear:</span>
                        <span className={styles.costValue}>
                          -{FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST}%
                        </span>
                      </div>
                    </div>
                    <div className={styles.optionOutcomes}>
                      <div className={`${styles.outcome} ${styles.success}`}>
                        <span className={styles.outcomeLabel}>Success:</span>
                        <span className={styles.outcomeText}>
                          Engine operational, -
                          {FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST}%
                          engine condition
                        </span>
                      </div>
                      <div className={`${styles.outcome} ${styles.failure}`}>
                        <span className={styles.outcomeLabel}>Failure:</span>
                        <span className={styles.outcomeText}>
                          Repair failed, -
                          {FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST}%
                          engine condition
                        </span>
                      </div>
                    </div>
                  </button>
                </>
              )}

              {/* Hull Breach - No repair options, just consequences */}
              {failure.type === 'hull_breach' && (
                <div
                  className={`${styles.repairOption} ${styles.hullBreachInfo}`}
                >
                  <div className={styles.optionHeader}>
                    <span className={styles.optionName}>
                      Hull Breach Damage
                    </span>
                    <span className={styles.optionType}>Automatic</span>
                  </div>
                  <div className={styles.optionDescription}>
                    The hull breach has caused immediate damage and cargo loss.
                  </div>
                  <div className={styles.optionOutcomes}>
                    <div className={`${styles.outcome} ${styles.damage}`}>
                      <span className={styles.outcomeLabel}>
                        Immediate Effects:
                      </span>
                      <span className={styles.outcomeText}>
                        -{FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE}% hull
                        integrity, some cargo lost to space
                      </span>
                    </div>
                    <div className={`${styles.outcome} ${styles.warning}`}>
                      <span className={styles.outcomeLabel}>
                        Recommendation:
                      </span>
                      <span className={styles.outcomeText}>
                        Seek repairs at the nearest station to prevent further
                        deterioration
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Life Support Emergency - No repair options, just consequences */}
              {failure.type === 'life_support' && (
                <div
                  className={`${styles.repairOption} ${styles.lifeSupportInfo}`}
                >
                  <div className={styles.optionHeader}>
                    <span className={styles.optionName}>
                      Life Support Emergency
                    </span>
                    <span className={styles.optionType}>Critical</span>
                  </div>
                  <div className={styles.optionDescription}>
                    Life support systems are failing. Emergency protocols
                    activated.
                  </div>
                  <div className={styles.optionOutcomes}>
                    <div className={`${styles.outcome} ${styles.critical}`}>
                      <span className={styles.outcomeLabel}>
                        Immediate Action Required:
                      </span>
                      <span className={styles.outcomeText}>
                        Proceed to nearest station immediately for life support
                        repairs
                      </span>
                    </div>
                    <div className={`${styles.outcome} ${styles.warning}`}>
                      <span className={styles.outcomeLabel}>Risk:</span>
                      <span className={styles.outcomeText}>
                        Continued operation without repair may result in crew
                        casualties
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className={styles.failureActions}>
          {failure.luckyNegated ? (
            <button
              className={`${styles.failureBtn} ${styles.primary}`}
              onClick={() => onChoice('lucky')}
            >
              Continue
            </button>
          ) : (
            <>
              {failure.type === 'engine_failure' && selectedOption && (
                <>
                  <button
                    className={`${styles.failureBtn} ${styles.primary}`}
                    onClick={handleConfirm}
                    disabled={!checkChoice(selectedOption).valid}
                  >
                    {getActionButtonText(selectedOption)}
                  </button>
                  <button
                    className={`${styles.failureBtn} ${styles.secondary}`}
                    onClick={handleCancel}
                  >
                    Reconsider
                  </button>
                </>
              )}
              {failure.type === 'engine_failure' && !selectedOption && (
                <div className={styles.selectionPrompt}>
                  Choose a repair option to address the engine failure
                </div>
              )}
              {(failure.type === 'hull_breach' ||
                failure.type === 'life_support') && (
                <button
                  className={`${styles.failureBtn} ${styles.primary}`}
                  onClick={() => onChoice('acknowledge')}
                >
                  Acknowledge
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Get failure severity based on type
 *
 * @param {string} failureType - Type of failure
 * @returns {string} Severity level
 */
function getFailureSeverity(failureType) {
  switch (failureType) {
    case 'hull_breach':
      return 'serious';
    case 'engine_failure':
      return 'critical';
    case 'life_support':
      return 'emergency';
    default:
      return 'moderate';
  }
}

/**
 * Get color for failure severity display
 *
 * @param {string} severity - The failure severity level
 * @returns {string} CSS color value
 */
function getFailureSeverityColor(severity) {
  switch (severity) {
    case 'minor':
      return '#ffaa00'; // Orange - manageable issue
    case 'moderate':
      return '#ff6b6b'; // Red - significant problem
    case 'serious':
      return '#ff4444'; // Bright red - major concern
    case 'critical':
      return '#ff0000'; // Bright red - system failure
    case 'emergency':
      return '#ff0000'; // Bright red - life threatening
    default:
      return '#ffffff'; // White - unknown
  }
}

/**
 * Format failure type for display
 *
 * @param {string} failureType - The failure type
 * @returns {string} Formatted display name
 */
function formatFailureType(failureType) {
  switch (failureType) {
    case 'hull_breach':
      return 'Hull Breach';
    case 'engine_failure':
      return 'Engine Failure';
    case 'life_support':
      return 'Life Support Emergency';
    default:
      return 'System Malfunction';
  }
}

/**
 * Get failure description based on type
 *
 * @param {string} failureType - The failure type
 * @returns {string} Description of the failure
 */
function getFailureDescription(failureType) {
  switch (failureType) {
    case 'hull_breach':
      return 'A breach in the hull has been detected. Structural integrity is compromised and cargo may be lost to space.';
    case 'engine_failure':
      return 'The main engine has suffered a critical failure and is no longer operational. The ship is stranded until repairs are completed.';
    case 'life_support':
      return 'Life support systems are experiencing critical failures. Atmospheric processing and environmental controls are failing.';
    default:
      return 'An unspecified system malfunction has occurred.';
  }
}

/**
 * Get system alert message based on failure type
 *
 * @param {string} failureType - The failure type
 * @returns {string} Alert message
 */
function getSystemAlert(failureType) {
  switch (failureType) {
    case 'hull_breach':
      return 'ALERT: Hull breach detected. Emergency bulkheads activated.';
    case 'engine_failure':
      return 'ALERT: Main engine offline. Ship propulsion systems non-functional.';
    case 'life_support':
      return 'ALERT: Life support critical. Emergency oxygen reserves activated.';
    default:
      return 'ALERT: System malfunction detected.';
  }
}

/**
 * Get action button text based on selected repair option
 *
 * @param {string} optionName - The selected repair option name
 * @returns {string} Button text
 */
function getActionButtonText(optionName) {
  switch (optionName) {
    case 'emergency_restart':
      return 'Attempt Emergency Restart';
    case 'call_for_help':
      return 'Call for Professional Help';
    case 'jury_rig':
      return 'Attempt Jury-Rig Repair';
    default:
      return 'Proceed';
  }
}
