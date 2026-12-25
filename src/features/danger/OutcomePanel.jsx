/**
 * @fileoverview The result screen every kind of encounter ends on. It draws
 * the shape encounter-outcome-display.js builds and works nothing out for
 * itself.
 */

import { useMemo } from 'react';

import { FACTION_CONFIG, FAILURE_CONFIG } from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import {
  getPiratePortraitUrl,
  getPortraitUrl,
} from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';

import { getKarmaClass, getReputationClass } from './dangerDisplayUtils';

import styles from './OutcomePanel.module.css';

/**
 * @param {Object} props
 * @param {import('@hooks/encounter-outcome-display.js').DisplayOutcome} props.outcome
 * @param {() => void} props.onClose
 * @param {() => void} props.onContinue
 * @param {import('@hooks/useEncounterOrchestration.js').EncounterData|null} [props.encounter] - The resolved encounter,
 *   pictured when the outcome has no scene of its own
 */
export function OutcomePanel({ outcome, onClose, onContinue, encounter }) {
  const t = useT();
  const karma = useInGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);

  const outcomeAnalysis = useMemo(() => {
    if (!outcome) return null;

    return {
      success: outcome.success || false,
      badge: outcome.badge,
      encounterType: outcome.encounterType || 'unknown',
      choiceMade: outcome.choiceMade || 'unknown',
      explanation: outcome.explanation,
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
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="outcome-panel-title"
    >
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('danger.outcome.closeLabel')}
      >
        ×
      </button>
      <h2 id="outcome-panel-title">{t('danger.outcome.title')}</h2>

      <div className={styles.outcomeContent}>
        <div className={`${styles.outcomeSection} ${styles.outcomeSummary}`}>
          <h3>{t('danger.outcome.resultHeading')}</h3>
          <div className={portraitStyles.portraitRow}>
            {portraitSrc && <Portrait src={portraitSrc} />}
            <div className={styles.outcomeResult}>
              <div className={styles.resultHeader}>
                <span className={styles.encounterType}>
                  {t('danger.outcome.encounterType', {
                    type: outcomeAnalysis.encounterType,
                  })}
                </span>
                {outcomeAnalysis.badge ? (
                  <span className={`${styles.resultStatus} ${styles.neutral}`}>
                    {outcomeAnalysis.badge}
                  </span>
                ) : (
                  <span
                    className={`${styles.resultStatus} ${outcomeAnalysis.success ? styles.success : styles.failure}`}
                  >
                    {outcomeAnalysis.success
                      ? t('danger.outcome.success')
                      : t('danger.outcome.failure')}
                  </span>
                )}
              </div>
              {/* The ship's luck undid the failure; the player chose nothing */}
              {outcomeAnalysis.choiceMade !== 'lucky' && (
                <div className={styles.choiceMade}>
                  <span className={styles.choiceLabel}>
                    {t('danger.outcome.choiceLabel')}
                  </span>
                  <span className={styles.choiceValue}>
                    {t('danger.outcome.choice', {
                      choice: outcomeAnalysis.choiceMade,
                    })}
                  </span>
                </div>
              )}
              <div className={styles.outcomeExplanation}>
                {outcomeAnalysis.explanation || t('danger.outcome.resolved')}
              </div>
            </div>
          </div>
        </div>

        {(Object.keys(outcomeAnalysis.resourceChanges).length > 0 ||
          outcomeAnalysis.karmaChanges.length > 0 ||
          outcomeAnalysis.reputationChanges.length > 0) && (
          <div
            className={`${styles.outcomeSection} ${styles.consequencesSection}`}
          >
            <h3>{t('danger.outcome.consequencesHeading')}</h3>
            <div className={styles.consequencesGrid}>
              {Object.keys(outcomeAnalysis.resourceChanges).length > 0 && (
                <div className={styles.consequenceCategory}>
                  <h4>{t('danger.outcome.resourcesHeading')}</h4>
                  <div className={styles.changesList}>
                    {Object.entries(outcomeAnalysis.resourceChanges).map(
                      ([resource, change]) => (
                        <div key={resource} className={styles.changeItem}>
                          <span className={styles.changeLabel}>
                            {t('danger.label', {
                              label: t('danger.outcome.resource', { resource }),
                            })}
                          </span>
                          <span
                            className={`${styles.changeValue} ${isGain(resource, change) ? styles.positive : styles.negative}`}
                          >
                            {formatResourceChange(t, resource, change)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {outcomeAnalysis.karmaChanges.length > 0 && (
                <div className={styles.consequenceCategory}>
                  <h4>{t('danger.outcome.moralHeading')}</h4>
                  <div className={styles.changesList}>
                    {outcomeAnalysis.karmaChanges.map((change, index) => (
                      <ChangeRow
                        key={index}
                        kind={styles.karma}
                        label={t('danger.distress.karmaShortLabel')}
                        change={change}
                      />
                    ))}
                    <div className={styles.currentKarma}>
                      <span className={styles.currentLabel}>
                        {t('danger.distress.karmaLabel')}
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

              {outcomeAnalysis.reputationChanges.length > 0 && (
                <div className={styles.consequenceCategory}>
                  <h4>{t('danger.outcome.factionHeading')}</h4>
                  <div className={styles.changesList}>
                    {outcomeAnalysis.reputationChanges.map((change, index) => (
                      <ChangeRow
                        key={index}
                        kind={styles.reputation}
                        label={t('danger.label', {
                          label: t('danger.outcome.faction', {
                            faction: change.faction,
                          }),
                        })}
                        change={change}
                      />
                    ))}
                    <div className={styles.currentStandings}>
                      <h5>{t('danger.outcome.currentStandingLabel')}</h5>
                      {FACTION_CONFIG.FACTIONS.map((faction) => (
                        <div key={faction} className={styles.currentStanding}>
                          <span className={styles.factionName}>
                            {t('danger.label', {
                              label: t('danger.outcome.faction', { faction }),
                            })}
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

        {outcomeAnalysis.consequences.additionalEffects && (
          <div
            className={`${styles.outcomeSection} ${styles.additionalEffects}`}
          >
            <h3>{t('danger.outcome.effectsHeading')}</h3>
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

        <div className={styles.outcomeActions}>
          <button
            className={`${styles.outcomeBtn} ${styles.primary}`}
            onClick={handleContinue}
          >
            {t('danger.failure.continue')}
          </button>
          {onClose && (
            <button
              className={`${styles.outcomeBtn} ${styles.secondary}`}
              onClick={onClose}
            >
              {t('danger.outcome.close')}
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
 * @param {string | undefined} props.kind - This panel's class for the change,
 *   such as `styles.karma`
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
 * Whether `change` is good for the player: more debt or a longer trip is a
 * loss even though the number goes up.
 *
 * @param {string} resource
 * @param {number} change
 */
function isGain(resource, change) {
  return resource === 'debt' || resource === 'days' ? change <= 0 : change >= 0;
}

/**
 * The text a resource change is shown as, in that resource's own units.
 *
 * @param {import('@i18n/index.js').Translator} t
 * @param {string} resource
 * @param {number} change
 * @returns {string}
 */
function formatResourceChange(t, resource, change) {
  if (resource === 'credits' || resource === 'debt') {
    return `${change >= 0 ? '+' : '-'}${formatCredits(Math.abs(change))}`;
  }

  if (resource === 'days') {
    return t('danger.outcome.daysChange', {
      sign: change >= 0 ? 'plus' : 'none',
      days: Math.abs(change),
    });
  }

  if (resource === 'cargo') {
    const percent = Math.abs(change);
    if (percent >= FAILURE_CONFIG.DAMAGE_AMOUNTS.TOTAL_CARGO_LOSS_PERCENT)
      return t('danger.outcome.holdEmptied');
    return t('danger.outcome.cargoChange', { percent });
  }

  if (resource === 'fuel') {
    return t('danger.outcome.fuelChange', { change });
  }

  // Percentages of a whole: hull, engine, and life support
  return t('danger.outcome.percentChange', { change });
}

/**
 * The face the encounter's own panel showed, or null for a mechanical
 * failure, which has none.
 *
 * @param {import('@game/state/game-state').EncounterData|null|undefined} encounter
 */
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
