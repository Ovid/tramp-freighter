import { useGame } from '@context/GameContext.jsx';
import { FAILURE_CONFIG, SHIP_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { jobsFailedByPercentLoss } from '@game/utils/cargo-space.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';

import { ConditionStatus } from './ConditionStatus.jsx';
import { failedJobsPreview } from './dangerDisplayUtils.js';
import { OptionHeader, OutcomeLine, ProbabilityRow } from './OptionCard.jsx';
import { useOptionChoice } from './useOptionChoice.js';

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
 * @param {(choice: string) => void} props.onChoice - Callback when player makes a repair choice
 */
export function MechanicalFailurePanel({ failure, onChoice }) {
  // Subscribe to relevant game events for repair context
  const { hull, engine, lifeSupport } = useInGameEvent(
    EVENT_NAMES.SHIP_CONDITION_CHANGED
  );
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // The delay lowers passenger satisfaction, and with it their fare
  const passengersAboard = missions.active.some(
    (job) => job.type === 'passenger'
  );
  const game = useGame();
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  useGameEvents(COLE_FAVOR_PREVIEW_EVENTS);
  // A hull breach empties the hold
  const jobsLostToBreach = failedJobsPreview(
    jobsFailedByPercentLoss(
      cargo,
      missions.active,
      FAILURE_CONFIG.DAMAGE_AMOUNTS.TOTAL_CARGO_LOSS_PERCENT
    ),
    factions,
    (mandatory) => game.previewColeFavorFailure(mandatory)
  );
  /** @param {string} choice */
  const checkChoice = (choice) =>
    game.validateMechanicalFailureChoice(failure.type, choice);
  const callForHelpCheck = checkChoice('call_for_help');

  const {
    selected: selectedOption,
    select: handleOptionSelect,
    confirm: handleConfirm,
    cancel: handleCancel,
  } = useOptionChoice(onChoice);

  // Determine failure severity for display
  const severity = getFailureSeverity(failure.type);
  const severityColor = getFailureSeverityColor(severity);

  return (
    <div
      id="mechanical-failure-panel"
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mechanical-failure-title"
    >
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
            <ConditionStatus
              styles={styles}
              label="Hull Integrity:"
              value={hull}
            >
              <span className={styles.statusImpact}>
                {hull < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL
                  ? 'Structural weakness detected'
                  : 'Hull stable'}
              </span>
            </ConditionStatus>
            <ConditionStatus
              styles={styles}
              label="Engine Status:"
              value={engine}
            >
              <span className={styles.statusImpact}>
                {engine < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.ENGINE
                  ? 'Critical engine condition'
                  : 'Engine operational'}
              </span>
            </ConditionStatus>
            <ConditionStatus
              styles={styles}
              label="Life Support:"
              value={lifeSupport}
            >
              <span className={styles.statusImpact}>
                {lifeSupport <
                SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.LIFE_SUPPORT
                  ? 'Life support failing'
                  : 'Environment stable'}
              </span>
            </ConditionStatus>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Credits Available:</span>
              <span className={styles.statusValue}>
                {formatCredits(credits)}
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
                    <OptionHeader
                      styles={styles}
                      name="Emergency Restart"
                      type="Quick Fix"
                    />
                    <div className={styles.optionDescription}>
                      Attempt to restart the engine using emergency protocols.
                      Risky but fast.
                    </div>
                    <div className={styles.optionAnalysis}>
                      <ProbabilityRow styles={styles} label="Success Rate:">
                        {toPercent(
                          FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.CHANCE
                        )}
                        %
                      </ProbabilityRow>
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
                      <OutcomeLine
                        styles={styles}
                        kind={styles.success}
                        label="Success:"
                      >
                        Engine restarted, -
                        {
                          FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART
                            .ENGINE_COST
                        }
                        % engine condition
                      </OutcomeLine>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.failure}
                        label="Failure:"
                      >
                        Engine still failed, -
                        {
                          FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART
                            .ENGINE_COST
                        }
                        % engine condition
                      </OutcomeLine>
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
                    <OptionHeader
                      styles={styles}
                      name="Call for Help"
                      type="Professional Repair"
                    />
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
                      <OutcomeLine
                        styles={styles}
                        kind={styles.guaranteed}
                        label="Guaranteed:"
                      >
                        Engine fully repaired, +
                        {FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.DAYS_DELAY}{' '}
                        days delay, -
                        {formatCredits(
                          FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                            .CREDITS_COST
                        )}
                      </OutcomeLine>
                    </div>
                  </button>

                  {/* Jury-Rig Repair Option */}
                  <button
                    className={`${styles.repairOption}${selectedOption === 'jury_rig' ? ` ${styles.selected}` : ''}`}
                    onClick={() => handleOptionSelect('jury_rig')}
                  >
                    <OptionHeader
                      styles={styles}
                      name="Jury-Rig Repair"
                      type="Field Repair"
                    />
                    <div className={styles.optionDescription}>
                      Attempt a makeshift repair using available parts and
                      tools.
                    </div>
                    <div className={styles.optionAnalysis}>
                      <ProbabilityRow styles={styles} label="Success Rate:">
                        {toPercent(
                          FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE
                        )}
                        %
                      </ProbabilityRow>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>Engine Wear:</span>
                        <span className={styles.costValue}>
                          -{FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST}%
                        </span>
                      </div>
                    </div>
                    <div className={styles.optionOutcomes}>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.success}
                        label="Success:"
                      >
                        Engine operational, -
                        {FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST}%
                        engine condition
                      </OutcomeLine>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.failure}
                        label="Failure:"
                      >
                        Repair failed, -
                        {FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST}%
                        engine condition
                      </OutcomeLine>
                    </div>
                  </button>
                </>
              )}

              {/* Hull Breach - No repair options, just consequences */}
              {failure.type === 'hull_breach' && (
                <div
                  className={`${styles.repairOption} ${styles.hullBreachInfo}`}
                >
                  <OptionHeader
                    styles={styles}
                    name="Hull Breach Damage"
                    type="Automatic"
                  />
                  <div className={styles.optionDescription}>
                    The hull breach has caused immediate damage and vented the
                    hold to space.
                  </div>
                  <div className={styles.optionOutcomes}>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.damage}
                      label="Immediate Effects:"
                    >
                      -{FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE}% hull integrity,
                      the hold's cargo lost to space
                    </OutcomeLine>
                    {jobsLostToBreach.length > 0 && (
                      <OutcomeLine
                        styles={styles}
                        kind={styles.damage}
                        label="Jobs failed:"
                      >
                        {jobsLostToBreach.join(', ')}
                      </OutcomeLine>
                    )}
                    <OutcomeLine
                      styles={styles}
                      kind={styles.warning}
                      label="Recommendation:"
                    >
                      Seek repairs at the nearest station to prevent further
                      deterioration
                    </OutcomeLine>
                  </div>
                </div>
              )}

              {/* Life Support Emergency - No repair options, just consequences */}
              {failure.type === 'life_support' && (
                <div
                  className={`${styles.repairOption} ${styles.lifeSupportInfo}`}
                >
                  <OptionHeader
                    styles={styles}
                    name="Life Support Emergency"
                    type="Critical"
                  />
                  <div className={styles.optionDescription}>
                    Life support systems are failing. Emergency protocols
                    activated.
                  </div>
                  <div className={styles.optionOutcomes}>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.critical}
                      label="Immediate Action Required:"
                    >
                      Proceed to nearest station immediately for life support
                      repairs
                    </OutcomeLine>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.warning}
                      label="Risk:"
                    >
                      Continued operation without repair may result in crew
                      casualties
                    </OutcomeLine>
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
      return 'A breach in the hull has been detected. Structural integrity is compromised and the hold is open to space.';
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
