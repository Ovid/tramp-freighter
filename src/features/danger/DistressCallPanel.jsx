import { useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  DISTRESS_CONFIG,
  EVENT_NAMES,
  FACTION_CONFIG,
  KARMA_CONFIG,
  SHIP_CONFIG,
} from '@game/constants.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import panelStyles from '@components/styles/panel.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import {
  getKarmaClass,
  getReputationClass,
  getReputationTier,
  previewStandingChange,
} from './dangerDisplayUtils';

import styles from './DistressCallPanel.module.css';

/**
 * DistressCallPanel - React component for distress call moral choice resolution
 *
 * Displays distress call description and shows moral choice options (respond, ignore, loot)
 * with clear costs and consequences for each choice. Provides feedback on karma and
 * reputation effects to help players make informed moral decisions.
 *
 * Architecture: danger-system
 * Validates: Requirements 7.2, 7.6, 12.1, 12.5
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').DistressCall} props.distressCall - The distress call encounter object
 * @param {Callback} props.onChoice - Callback when player makes a moral choice
 * @param {Callback} props.onClose - Callback to close the panel
 */
export function DistressCallPanel({
  distressCall,
  onChoice,
  onClose: _onClose,
}) {
  // Subscribe to relevant game events for moral choice context
  const fuel = useGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const { lifeSupport } =
    useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED) ?? {};
  const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const karma = useGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // Any delay lowers passenger satisfaction, and with it their fare
  const passengerDelayWarning = missions?.active.some(
    (job) => job.type === 'passenger'
  ) && (
    <div className={styles.costItem}>
      <span className={styles.costLabel}>Passengers:</span>
      <span className={styles.costValue}>Lower fare</span>
    </div>
  );

  // Fuel and life support above drive the re-render this check needs
  const respondCheck = useGame().validateDistressChoice('respond');

  // Local state for selected moral choice
  const [selectedChoice, setSelectedChoice] = useState(
    /** @type {string|null} */ (null)
  );

  /** @param {string} choice */
  const handleChoiceSelect = (choice) => {
    setSelectedChoice(choice);
  };

  const handleConfirm = () => {
    if (selectedChoice && onChoice) {
      onChoice(selectedChoice);
    }
  };

  const handleCancel = () => {
    setSelectedChoice(null);
  };

  // Determine distress call severity and type for display
  const severity = 'moderate';
  const callType = distressCall.type || 'general';
  const severityColor = getDistressSeverityColor(severity);

  return (
    <div
      id="distress-call-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="distress-call-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('ignore')}
        aria-label="Ignore distress call"
      >
        ×
      </button>
      <h2 id="distress-call-title">Distress Call</h2>

      <div className={styles.distressContent}>
        {/* Distress Call Information Section */}
        <div className={`${styles.distressSection} ${styles.callInfo}`}>
          <h3>Emergency Signal</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPortraitUrl('encounter', 'distress')} />
            <div className={styles.callDetails}>
              <div className={styles.signalHeader}>
                <div className={styles.signalStrength}>
                  <span className={styles.signalLabel}>Signal Strength:</span>
                  <span
                    className={styles.signalValue}
                    style={{ color: severityColor }}
                  >
                    {severity.charAt(0).toUpperCase() + severity.slice(1)}
                  </span>
                </div>
                <div className={styles.callType}>
                  <span className={styles.typeLabel}>Emergency Type:</span>
                  <span className={styles.typeValue}>
                    {formatCallType(callType)}
                  </span>
                </div>
              </div>
              <div className={styles.distressMessage}>
                <div className={styles.messageHeader}>Transmission:</div>
                <div className={styles.messageText}>
                  {distressCall.description ||
                    '"Mayday, mayday! This is civilian transport vessel requesting immediate assistance. We have suffered critical system failures and are stranded. Please respond if you can hear this transmission."'}
                </div>
              </div>
              <div className={styles.signalAnalysis}>
                <div className={styles.analysisItem}>
                  <span className={styles.analysisLabel}>Vessel Type:</span>
                  <span className={styles.analysisValue}>
                    Civilian Transport
                  </span>
                </div>
                <div className={styles.analysisItem}>
                  <span className={styles.analysisLabel}>Estimated Crew:</span>
                  <span className={styles.analysisValue}>3-5 persons</span>
                </div>
                <div className={styles.analysisItem}>
                  <span className={styles.analysisLabel}>
                    Time Since Signal:
                  </span>
                  <span className={styles.analysisValue}>2.3 hours</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Player Resources Section */}
        <div className={`${styles.distressSection} ${styles.playerResources}`}>
          <h3>Your Resources</h3>
          <div className={styles.resourcesGrid}>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>Fuel Reserves:</span>
              <span
                className={`${styles.resourceValue} ${styles[getResourceClass(fuel ?? 100)]}`}
              >
                {Math.round(fuel ?? 100)}%
              </span>
              <span className={styles.resourceImpact}>
                {(fuel ?? 100) >= DISTRESS_CONFIG.RESPOND.FUEL_COST
                  ? 'Sufficient for rescue'
                  : 'Insufficient fuel reserves'}
              </span>
            </div>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>Life Support:</span>
              <span
                className={`${styles.resourceValue} ${styles[getResourceClass(lifeSupport ?? 100)]}`}
              >
                {Math.round(lifeSupport ?? 100)}%
              </span>
              <span className={styles.resourceImpact}>
                {(lifeSupport ?? 100) >=
                DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST
                  ? 'Can support additional crew'
                  : 'Limited life support capacity'}
              </span>
            </div>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>Credits:</span>
              <span className={styles.resourceValue}>
                {formatCredits(credits ?? 0)}
              </span>
              <span className={styles.resourceImpact}>
                Potential reward:{' '}
                {formatCredits(DISTRESS_CONFIG.RESPOND.CREDITS_REWARD)}
              </span>
            </div>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>Current Karma:</span>
              <span
                className={`${styles.resourceValue} ${styles[getKarmaClass(karma ?? 0)]}`}
              >
                {(karma ?? 0) > 0 ? '+' : ''}
                {karma ?? 0}
              </span>
              <span className={styles.resourceImpact}>
                {getKarmaDescription(karma ?? 0)}
              </span>
            </div>
          </div>

          {/* Moral Standing Display */}
          <div className={styles.moralStanding}>
            <h4>Reputation Standing</h4>
            <div className={styles.reputationGrid}>
              <div className={styles.repItem}>
                <span className={styles.repLabel}>Civilians:</span>
                <span
                  className={`${styles.repValue} ${styles[getReputationClass(factions?.civilians ?? 0)]}`}
                >
                  {getReputationTier(factions?.civilians ?? 0)}
                </span>
              </div>
              <div className={styles.repItem}>
                <span className={styles.repLabel}>Outlaws:</span>
                <span
                  className={`${styles.repValue} ${styles[getReputationClass(factions?.outlaws ?? 0)]}`}
                >
                  {getReputationTier(factions?.outlaws ?? 0)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Moral Choice Options Section */}
        <div className={`${styles.distressSection} ${styles.choiceOptions}`}>
          <h3>Your Response</h3>
          <div className={styles.choicesList}>
            {/* Respond Option */}
            <button
              className={[
                styles.moralChoice,
                selectedChoice === 'respond' && styles.selected,
                respondCheck.valid ? styles.available : styles.unavailable,
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={!respondCheck.valid}
              onClick={() => handleChoiceSelect('respond')}
            >
              <div className={styles.choiceHeader}>
                <span className={styles.choiceName}>
                  Respond to Distress Call
                </span>
                <span className={`${styles.choiceType} ${styles.moralGood}`}>
                  Heroic
                </span>
              </div>
              <div className={styles.choiceDescription}>
                "We hear your distress call and are moving to assist. Hold
                tight, help is on the way."
              </div>
              <div className={styles.choiceAnalysis}>
                <div className={styles.costsSection}>
                  <h5>Resource Costs:</h5>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>Time Delay:</span>
                    <span className={styles.costValue}>
                      +{DISTRESS_CONFIG.RESPOND.DAYS_COST} days
                    </span>
                  </div>
                  {passengerDelayWarning}
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>Fuel Consumption:</span>
                    <span className={styles.costValue}>
                      -{DISTRESS_CONFIG.RESPOND.FUEL_COST}%
                    </span>
                  </div>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      Life Support Strain:
                    </span>
                    <span className={styles.costValue}>
                      -{DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST}%
                    </span>
                  </div>
                </div>
                <div className={styles.rewardsSection}>
                  <h5>Rewards:</h5>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>Credits:</span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      +{formatCredits(DISTRESS_CONFIG.RESPOND.CREDITS_REWARD)}
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      Civilian Reputation:
                    </span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {previewStandingChange(
                        factions?.civilians || 0,
                        DISTRESS_CONFIG.RESPOND.REP_REWARD,
                        FACTION_CONFIG
                      )}
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>Karma:</span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {previewStandingChange(
                        karma || 0,
                        DISTRESS_CONFIG.RESPOND.KARMA_REWARD,
                        KARMA_CONFIG
                      )}
                    </span>
                  </div>
                </div>
              </div>
              {!respondCheck.valid && (
                <div className={styles.choiceRestriction}>
                  <span className={styles.restrictionText}>
                    {respondCheck.reason}
                  </span>
                </div>
              )}
            </button>

            {/* Ignore Option */}
            <button
              className={`${styles.moralChoice} ${styles.available}${selectedChoice === 'ignore' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleChoiceSelect('ignore')}
            >
              <div className={styles.choiceHeader}>
                <span className={styles.choiceName}>Ignore the Call</span>
                <span className={`${styles.choiceType} ${styles.moralNeutral}`}>
                  Pragmatic
                </span>
              </div>
              <div className={styles.choiceDescription}>
                "We cannot afford to get involved. Continue on our planned
                course."
              </div>
              <div className={styles.choiceAnalysis}>
                <div className={styles.costsSection}>
                  <h5>Consequences:</h5>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>Karma:</span>
                    <span className={`${styles.costValue} ${styles.negative}`}>
                      {previewStandingChange(
                        karma || 0,
                        DISTRESS_CONFIG.IGNORE.KARMA_PENALTY,
                        KARMA_CONFIG
                      )}
                    </span>
                  </div>
                </div>
                <div className={styles.rewardsSection}>
                  <h5>Benefits:</h5>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>Resources:</span>
                    <span className={`${styles.rewardValue} ${styles.neutral}`}>
                      No cost
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>Time:</span>
                    <span className={`${styles.rewardValue} ${styles.neutral}`}>
                      No delay
                    </span>
                  </div>
                </div>
              </div>
            </button>

            {/* Loot Option */}
            <button
              className={`${styles.moralChoice} ${styles.available}${selectedChoice === 'loot' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleChoiceSelect('loot')}
            >
              <div className={styles.choiceHeader}>
                <span className={styles.choiceName}>Salvage the Wreck</span>
                <span className={`${styles.choiceType} ${styles.moralEvil}`}>
                  Predatory
                </span>
              </div>
              <div className={styles.choiceDescription}>
                "Looks like they won't be needing their cargo anymore. Might as
                well make this trip profitable."
              </div>
              <div className={styles.choiceAnalysis}>
                <div className={styles.costsSection}>
                  <h5>Moral Costs:</h5>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>Time Delay:</span>
                    <span className={styles.costValue}>
                      +{DISTRESS_CONFIG.LOOT.DAYS_COST} day
                    </span>
                  </div>
                  {passengerDelayWarning}
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>Karma:</span>
                    <span className={`${styles.costValue} ${styles.negative}`}>
                      {previewStandingChange(
                        karma || 0,
                        DISTRESS_CONFIG.LOOT.KARMA_PENALTY,
                        KARMA_CONFIG
                      )}
                    </span>
                  </div>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      Civilian Reputation:
                    </span>
                    <span className={`${styles.costValue} ${styles.negative}`}>
                      {previewStandingChange(
                        factions?.civilians || 0,
                        DISTRESS_CONFIG.LOOT.REP_PENALTY,
                        FACTION_CONFIG
                      )}
                    </span>
                  </div>
                </div>
                <div className={styles.rewardsSection}>
                  <h5>Material Gains:</h5>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>Salvaged Cargo:</span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      Random goods
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      Outlaw Reputation:
                    </span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {previewStandingChange(
                        factions?.outlaws || 0,
                        DISTRESS_CONFIG.LOOT.OUTLAW_REP_GAIN,
                        FACTION_CONFIG
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.choiceWarning}>
                <span className={styles.warningText}>
                  ⚠ This action will be remembered by the sector
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={styles.distressActions}>
          {selectedChoice && (
            <>
              <button
                className={`${styles.distressBtn} ${styles.primary}`}
                onClick={handleConfirm}
              >
                {getChoiceActionText(selectedChoice)}
              </button>
              <button
                className={`${styles.distressBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                Reconsider
              </button>
            </>
          )}
          {!selectedChoice && (
            <div className={styles.selectionPrompt}>
              The distress signal continues to broadcast. What will you do?
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Get color for distress call severity display based on urgency level.
 * Colors follow the game's visual hierarchy: green (routine) to red (critical).
 *
 * @param {keyof typeof DISTRESS_CONFIG.SEVERITY_COLORS} severity - The distress call severity level
 * @returns {string} CSS color value for the severity level
 */
function getDistressSeverityColor(severity) {
  return (
    DISTRESS_CONFIG.SEVERITY_COLORS[severity] ||
    DISTRESS_CONFIG.SEVERITY_COLORS.unknown
  );
}

/**
 * Get CSS class for resource display based on percentage value.
 * Thresholds reflect resource availability for distress response operations.
 *
 * @param {number} resource - The resource value (0-100 percentage)
 * @returns {string} CSS class name for styling the resource display
 */
function getResourceClass(resource) {
  const thresholds = SHIP_CONFIG.UI_CONDITION_DISPLAY_THRESHOLDS;
  if (resource >= thresholds.EXCELLENT) return 'abundant';
  if (resource >= thresholds.FAIR) return 'adequate';
  if (resource >= thresholds.POOR) return 'limited';
  return 'critical';
}

/**
 * Get karma description for display in resource impact text.
 * Provides context about the player's moral standing.
 *
 * @param {number} karma - Current karma value
 * @returns {string} Human-readable karma description
 */
function getKarmaDescription(karma) {
  const thresholds = KARMA_CONFIG.DISPLAY_THRESHOLDS;
  if (karma >= thresholds.SAINT) return 'Renowned for heroic deeds';
  if (karma >= thresholds.GOOD) return 'Known for helping others';
  if (karma >= thresholds.BAD) return 'Morally neutral reputation';
  if (karma >= thresholds.VILLAIN) return 'Reputation for selfishness';
  return 'Feared as ruthless and cruel';
}

/**
 * Format call type for display in emergency signal header.
 * Converts internal call type identifiers to user-facing descriptions.
 *
 * @param {string} callType - The distress call type identifier
 * @returns {string} Formatted call type for display
 */
function formatCallType(callType) {
  switch (callType) {
    case 'mechanical':
      return 'Mechanical Failure';
    case 'medical':
      return 'Medical Emergency';
    case 'pirate':
      return 'Pirate Attack';
    case 'navigation':
      return 'Navigation Failure';
    case 'general':
      return 'General Distress';
    default:
      return 'Unknown Emergency';
  }
}

/**
 * Get action button text based on selected moral choice.
 * Provides clear, action-oriented button labels for each choice.
 *
 * @param {string} choice - The selected moral choice
 * @returns {string} Button text for the choice
 */
function getChoiceActionText(choice) {
  switch (choice) {
    case 'respond':
      return 'Launch Rescue Operation';
    case 'ignore':
      return 'Continue on Course';
    case 'loot':
      return 'Salvage the Wreck';
    default:
      return 'Confirm Choice';
  }
}
