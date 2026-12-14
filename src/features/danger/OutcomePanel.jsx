import { useMemo } from 'react';

import { FACTION_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@components/portraits/Portrait.jsx';
import {
  getPiratePortraitUrl,
  getPortraitUrl,
} from '@components/portraits/portrait-url.js';
import panelStyles from '@components/styles/panel.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import { getKarmaClass, getReputationClass } from './dangerDisplayUtils';

import styles from './OutcomePanel.module.css';

/**
 * OutcomePanel - React component for displaying encounter outcomes
 *
 * Displays encounter outcome with explanation and karma/reputation changes.
 * Provides feedback on why specific outcomes occurred.
 *
 * Architecture: danger-system
 * Validates: Requirements 9.9, 12.6
 *
 * @param {Object} props
 * @param {import('@hooks/encounter-outcome-display.js').DisplayOutcome} props.outcome - The encounter outcome object
 * @param {() => void} props.onClose - Callback to close the panel
 * @param {() => void} props.onContinue - Callback to continue after reviewing outcome
 * @param {import('@hooks/useEncounterOrchestration.js').EncounterData|null} [props.encounter] - The resolved encounter, as
 *   `{ type, encounter }`, so the result shows who the player just faced
 */
export function OutcomePanel({ outcome, onClose, onContinue, encounter }) {
  // Subscribe to current karma and faction reputation for display
  const karma = useGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED) || {};

  // Process outcome data for display
  const outcomeAnalysis = useMemo(() => {
    if (!outcome) return null;

    return {
      success: outcome.success || false,
      badge: outcome.badge,
      encounterType: outcome.encounterType || 'unknown',
      choiceMade: outcome.choiceMade || 'unknown',
      explanation: outcome.explanation || 'Encounter resolved.',
      consequences: outcome.consequences || {},
      karmaChanges: outcome.karmaChanges || [],
      reputationChanges: outcome.reputationChanges || [],
      resourceChanges: outcome.resourceChanges || {},
    };
  }, [outcome]);

  if (!outcomeAnalysis) {
    return null;
  }

  // A result scene shows what happened; without one, show who it was
  const portraitSrc = outcome.outcomeKey
    ? getPortraitUrl('scene', `outcome_${outcome.outcomeKey}`)
    : getEncounterPortraitUrl(encounter);

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    }
  };

  return (
    <div
      id="outcome-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-panel-title"
    >
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close encounter outcome"
      >
        ×
      </button>
      <h2 id="outcome-panel-title">Encounter Outcome</h2>

      <div className={styles.outcomeContent}>
        {/* Outcome Summary Section */}
        <div className={`${styles.outcomeSection} ${styles.outcomeSummary}`}>
          <h3>Result</h3>
          <div className={portraitStyles.portraitRow}>
            {portraitSrc && <Portrait src={portraitSrc} />}
            <div className={styles.outcomeResult}>
              <div className={styles.resultHeader}>
                <span className={styles.encounterType}>
                  {formatEncounterType(outcomeAnalysis.encounterType)}
                </span>
                {outcomeAnalysis.badge ? (
                  <span className={`${styles.resultStatus} ${styles.neutral}`}>
                    {outcomeAnalysis.badge}
                  </span>
                ) : (
                  <span
                    className={`${styles.resultStatus} ${outcomeAnalysis.success ? styles.success : styles.failure}`}
                  >
                    {outcomeAnalysis.success ? 'Success' : 'Failure'}
                  </span>
                )}
              </div>
              {/* The ship's luck undid the failure; the player chose nothing */}
              {outcomeAnalysis.choiceMade !== 'lucky' && (
                <div className={styles.choiceMade}>
                  <span className={styles.choiceLabel}>Your Choice:</span>
                  <span className={styles.choiceValue}>
                    {formatChoiceName(outcomeAnalysis.choiceMade)}
                  </span>
                </div>
              )}
              <div className={styles.outcomeExplanation}>
                {outcomeAnalysis.explanation}
              </div>
            </div>
          </div>
        </div>

        {/* Consequences Section - only render when there's content */}
        {(Object.keys(outcomeAnalysis.resourceChanges).length > 0 ||
          outcomeAnalysis.karmaChanges.length > 0 ||
          outcomeAnalysis.reputationChanges.length > 0) && (
          <div
            className={`${styles.outcomeSection} ${styles.consequencesSection}`}
          >
            <h3>Consequences</h3>
            <div className={styles.consequencesGrid}>
              {/* Resource Changes */}
              {Object.keys(outcomeAnalysis.resourceChanges).length > 0 && (
                <div className={styles.consequenceCategory}>
                  <h4>Ship & Resources</h4>
                  <div className={styles.changesList}>
                    {Object.entries(outcomeAnalysis.resourceChanges).map(
                      ([resource, change]) => (
                        <div key={resource} className={styles.changeItem}>
                          <span className={styles.changeLabel}>
                            {formatResourceName(resource)}:
                          </span>
                          <span
                            className={`${styles.changeValue} ${isGain(resource, change) ? styles.positive : styles.negative}`}
                          >
                            {formatResourceChange(resource, change)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Karma Changes */}
              {outcomeAnalysis.karmaChanges.length > 0 && (
                <div className={styles.consequenceCategory}>
                  <h4>Moral Standing</h4>
                  <div className={styles.changesList}>
                    {outcomeAnalysis.karmaChanges.map((change, index) => (
                      <ChangeRow
                        key={index}
                        kind={styles.karma}
                        label="Karma:"
                        change={change}
                      />
                    ))}
                    <div className={styles.currentKarma}>
                      <span className={styles.currentLabel}>
                        Current Karma:
                      </span>
                      <span
                        className={`${styles.currentValue} ${styles[getKarmaClass(karma)]}`}
                      >
                        {karma}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Reputation Changes */}
              {outcomeAnalysis.reputationChanges.length > 0 && (
                <div className={styles.consequenceCategory}>
                  <h4>Faction Standing</h4>
                  <div className={styles.changesList}>
                    {outcomeAnalysis.reputationChanges.map((change, index) => (
                      <ChangeRow
                        key={index}
                        kind={styles.reputation}
                        label={`${formatFactionName(change.faction)}:`}
                        change={change}
                      />
                    ))}
                    {/* Current Faction Standings */}
                    <div className={styles.currentStandings}>
                      <h5>Current Standing:</h5>
                      {FACTION_CONFIG.FACTIONS.map((faction) => (
                        <div key={faction} className={styles.currentStanding}>
                          <span className={styles.factionName}>
                            {formatFactionName(faction)}:
                          </span>
                          <span
                            className={`${styles.factionValue} ${
                              styles[getReputationClass(factions[faction])]
                            }`}
                          >
                            {factions[faction] ?? 0}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Additional Consequences */}
        {outcomeAnalysis.consequences.additionalEffects && (
          <div
            className={`${styles.outcomeSection} ${styles.additionalEffects}`}
          >
            <h3>Additional Effects</h3>
            <div className={styles.effectsList}>
              {outcomeAnalysis.consequences.additionalEffects.map(
                (effect, index) => (
                  <div key={index} className={styles.effectItem}>
                    <span className={styles.effectIcon} aria-hidden="true">
                      •
                    </span>
                    <span className={styles.effectText}>{effect}</span>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className={styles.outcomeActions}>
          <button
            className={`${styles.outcomeBtn} ${styles.primary}`}
            onClick={handleContinue}
          >
            Continue
          </button>
          {onClose && (
            <button
              className={`${styles.outcomeBtn} ${styles.secondary}`}
              onClick={onClose}
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * One signed karma or reputation change; the panel's title already names
 * the encounter that caused it.
 *
 * @param {Object} props
 * @param {string} props.kind - This panel's class for the change, such as `styles.karma`
 * @param {string} props.label
 * @param {{amount: number}} props.change
 */
function ChangeRow({ kind, label, change }) {
  return (
    <div className={`${styles.changeItem} ${kind}`}>
      <span className={styles.changeLabel}>{label}</span>
      <span
        className={`${styles.changeValue} ${change.amount >= 0 ? styles.positive : styles.negative}`}
      >
        {change.amount >= 0 ? '+' : ''}
        {change.amount}
      </span>
    </div>
  );
}

/**
 * Format encounter type for display
 *
 * @param {string} encounterType - The encounter type identifier
 * @returns {string} Formatted display name
 */
function formatEncounterType(encounterType) {
  switch (encounterType) {
    case 'pirate':
      return 'Pirate Encounter';
    case 'inspection':
      return 'Customs Inspection';
    case 'mechanical_failure':
      return 'Mechanical Failure';
    case 'distress_call':
      return 'Distress Call';
    default:
      return 'Encounter';
  }
}

/**
 * Format choice name for display
 *
 * @param {string} choice - The choice identifier
 * @returns {string} Formatted display name
 */
function formatChoiceName(choice) {
  return choice
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format resource name for display
 *
 * @param {string} resource - The resource identifier
 * @returns {string} Formatted display name
 */
function formatResourceName(resource) {
  switch (resource) {
    case 'hull':
      return 'Hull Integrity';
    case 'engine':
      return 'Engine Condition';
    case 'fuel':
      return 'Fuel';
    case 'lifeSupport':
      return 'Life Support';
    case 'credits':
      return 'Credits';
    case 'debt':
      return 'Added to Debt';
    case 'cargo':
      return 'Cargo';
    case 'days':
      return 'Time Delay';
    default:
      return resource.charAt(0).toUpperCase() + resource.slice(1);
  }
}

// More debt is a loss even though the number goes up
/**
 * @param {string} resource
 * @param {number} change
 */
function isGain(resource, change) {
  return resource === 'debt' ? change <= 0 : change >= 0;
}

/**
 * Format resource change for display
 *
 * @param {string} resource - The resource type
 * @param {number} change - The change amount
 * @returns {string} Formatted change display
 */
function formatResourceChange(resource, change) {
  if (resource === 'credits' || resource === 'debt') {
    return `${change >= 0 ? '+' : '-'}${formatCredits(Math.abs(change))}`;
  }

  if (resource === 'days') {
    const days = Math.abs(change);
    return `${change >= 0 ? '+' : ''}${days} day${days !== 1 ? 's' : ''}`;
  }

  if (resource === 'cargo') {
    const percent = Math.abs(change);
    if (percent >= 100) return 'All cargo lost';
    return `-${percent}% cargo`;
  }

  if (resource === 'fuel') {
    return `${change >= 0 ? '+' : ''}${change} fuel`;
  }

  // Percentages of a whole: hull, engine, life support
  return `${change >= 0 ? '+' : ''}${change}%`;
}

/**
 * Format faction name for display
 *
 * @param {string} faction - The faction identifier
 * @returns {string} Formatted display name
 */
function formatFactionName(faction) {
  switch (faction) {
    case 'authorities':
      return 'Authorities';
    case 'traders':
      return 'Traders';
    case 'outlaws':
      return 'Outlaws';
    case 'civilians':
      return 'Civilians';
    default:
      return faction.charAt(0).toUpperCase() + faction.slice(1);
  }
}

// The same faces the encounter panels show; a mechanical failure has none
/** @param {import('@game/state/game-state').EncounterData|null|undefined} encounter */
function getEncounterPortraitUrl(encounter) {
  switch (encounter?.type) {
    case 'pirate':
      return getPiratePortraitUrl(encounter.encounter.threatLevel);
    case 'inspection':
      return getPortraitUrl('encounter', 'inspection');
    case 'distress_call':
      return getPortraitUrl('encounter', 'distress');
    default:
      return null;
  }
}
