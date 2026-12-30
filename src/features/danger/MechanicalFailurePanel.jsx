/**
 * @fileoverview The panel for a ship system that fails in flight, and the ways
 * to deal with it. MechanicalFailureManager resolves the choice.
 */

import { useGame } from '@context/GameContext.jsx';
import { FAILURE_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { TAKEN_COSTS_EVENTS } from '@game/state/managers/outcome.js';
import { jobsFailedByPercentLoss } from '@game/utils/cargo-space.js';
import {
  callForHelpCosts,
  emergencyRestartCosts,
  hullBreachCosts,
  juryRigCosts,
  lifeSupportEmergencyCosts,
} from '@game/utils/encounter-costs.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useLocale, useT } from '@hooks/useLocale.js';
import { unitList } from '@i18n/index.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';

import { ConditionStatus } from './ConditionStatus.jsx';
import { failedJobsPreview } from './dangerDisplayUtils.js';
import { OptionHeader, OutcomeLine, ProbabilityRow } from './OptionCard.jsx';

import styles from './MechanicalFailurePanel.module.css';
import cardStyles from './OptionCard.module.css';

/**
 * @param {Object} props
 * @param {import('@game/state/game-state').MechanicalFailureEncounter} props.failure
 * @param {(choice: string) => void} props.onChoice - Gets 'acknowledge' for a
 *   failure with no repair options, or 'lucky' for one the ship's luck undid
 */
export function MechanicalFailurePanel({ failure, onChoice }) {
  const t = useT();
  const list = unitList(useLocale());
  const { hull, engine, lifeSupport } = useInGameEvent(
    EVENT_NAMES.SHIP_CONDITION_CHANGED
  );
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // A delay lowers passenger satisfaction, and with it their fare
  const passengersAboard = missions.active.some(
    (job) => job.type === 'passenger'
  );
  const game = useGame();
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  useGameEvents(COLE_FAVOR_PREVIEW_EVENTS);
  useGameEvents(TAKEN_COSTS_EVENTS);
  // Each line shows what it would take from what the ship has left
  const restartFailedCosts = emergencyRestartCosts(false);
  const restartWear = game.previewTakenCosts(restartFailedCosts).engine;
  const juryRigWear = game.previewTakenCosts(juryRigCosts(false)).engine;
  const passengers = passengersAboard ? 'yes' : 'no';
  const breachDamage = game.previewTakenCosts(hullBreachCosts()).hull;
  const emergencyDrain = game.previewTakenCosts(
    lifeSupportEmergencyCosts()
  ).lifeSupport;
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
  const helpPrice = callForHelpCosts();
  const callForHelpCheck = game.validateMechanicalFailureChoice(
    failure.type,
    'call_for_help'
  );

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
      <h2 id="mechanical-failure-title">{t('danger.failure.title')}</h2>

      <div className={styles.failureContent}>
        <div className={`${styles.failureSection} ${styles.failureStatus}`}>
          <h3>{t('danger.failure.systemHeading')}</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait
              src={getPortraitUrl('scene', `failure_${failure.type}`)}
            />
            <div className={styles.failureInfo}>
              <div className={styles.failureType}>
                <span className={styles.typeLabel}>
                  {t('danger.failure.typeLabel')}
                </span>
                <span className={styles.typeValue}>
                  {t('danger.failure.type', { type: failure.type })}
                </span>
              </div>
              <div className={styles.failureSeverity}>
                <span className={styles.severityLabel}>
                  {t('danger.failure.severityLabel')}
                </span>
                <span
                  className={`${styles.severityValue} ${styles[severity]}`}
                  style={{ color: severityColor }}
                >
                  {t('danger.failure.severity', { severity })}
                </span>
              </div>
              {failure.luckyNegated ? (
                <div className={styles.failureDescription}>
                  {t('danger.failure.luckyDescription')}
                </div>
              ) : (
                <>
                  <div className={styles.failureDescription}>
                    {t('danger.failure.description', { type: failure.type })}
                  </div>
                  <div className={styles.systemAlert}>
                    {t('danger.failure.alert', { type: failure.type })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className={`${styles.failureSection} ${styles.shipStatus}`}>
          <h3>{t('danger.failure.shipStatusHeading')}</h3>
          <div className={styles.statusGrid}>
            <ConditionStatus
              styles={styles}
              label={t('danger.combat.hullLabel')}
              value={hull}
            >
              <span className={styles.statusImpact}>
                {hull < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL
                  ? t('danger.failure.hullWeak')
                  : t('danger.failure.hullStable')}
              </span>
            </ConditionStatus>
            <ConditionStatus
              styles={styles}
              label={t('danger.combat.engineLabel')}
              value={engine}
            >
              <span className={styles.statusImpact}>
                {engine < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.ENGINE
                  ? t('danger.failure.engineCritical')
                  : t('danger.failure.engineOperational')}
              </span>
            </ConditionStatus>
            <ConditionStatus
              styles={styles}
              label={t('danger.combat.lifeSupportLabel')}
              value={lifeSupport}
            >
              <span className={styles.statusImpact}>
                {lifeSupport <
                SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.LIFE_SUPPORT
                  ? t('danger.failure.lifeSupportFailing')
                  : t('danger.failure.lifeSupportStable')}
              </span>
            </ConditionStatus>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>
                {t('danger.failure.creditsLabel')}
              </span>
              <span className={styles.statusValue}>
                {formatCredits(credits)}
              </span>
            </div>
          </div>
        </div>

        {!failure.luckyNegated && (
          <div className={`${styles.failureSection} ${styles.repairOptions}`}>
            <h3>{t('danger.failure.optionsHeading')}</h3>
            <div className={cardStyles.optionsList}>
              {failure.type === 'engine_failure' && (
                <>
                  <button
                    className={styles.repairOption}
                    onClick={() => onChoice('emergency_restart')}
                  >
                    <OptionHeader
                      name={t('danger.failure.restartName')}
                      type={t('danger.failure.restartType')}
                    />
                    <div className={cardStyles.optionDescription}>
                      {t('danger.failure.restartDescription')}
                    </div>
                    <div className={cardStyles.optionAnalysis}>
                      <ProbabilityRow
                        styles={styles}
                        label={t('danger.combat.successRateLabel')}
                      >
                        {t('common.percent', {
                          value: toPercent(
                            FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART
                              .CHANCE
                          ),
                        })}
                      </ProbabilityRow>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>
                          {t('danger.failure.engineWearLabel')}
                        </span>
                        <span className={styles.costValue}>
                          {t('danger.distress.percentCost', {
                            value: restartWear,
                          })}
                        </span>
                      </div>
                    </div>
                    <div className={cardStyles.optionOutcomes}>
                      <OutcomeLine
                        kind={cardStyles.success}
                        label={t('danger.combat.successLabel')}
                      >
                        {t('danger.failure.restartSuccess', {
                          engine: restartWear,
                        })}
                      </OutcomeLine>
                      <OutcomeLine
                        kind={cardStyles.failure}
                        label={t('danger.combat.failureLabel')}
                      >
                        {t('danger.failure.repairFailed', {
                          days: restartFailedCosts.days,
                          passengers,
                          engine: restartWear,
                        })}
                      </OutcomeLine>
                    </div>
                  </button>

                  <button
                    className={[
                      styles.repairOption,
                      !callForHelpCheck.valid && styles.disabled,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    disabled={!callForHelpCheck.valid}
                    onClick={() => onChoice('call_for_help')}
                  >
                    <OptionHeader
                      name={t('danger.failure.helpName')}
                      type={t('danger.failure.helpType')}
                    />
                    <div className={cardStyles.optionDescription}>
                      {t('danger.failure.helpDescription')}
                    </div>
                    <div className={cardStyles.optionAnalysis}>
                      <div className={styles.guaranteedSuccess}>
                        <span className={cardStyles.probLabel}>
                          {t('danger.combat.successRateLabel')}
                        </span>
                        <span
                          className={`${cardStyles.probValue} ${cardStyles.guaranteed}`}
                        >
                          {t('common.percent', { value: 100 })}
                        </span>
                      </div>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>
                          {t('danger.failure.serviceCostLabel')}
                        </span>
                        <span className={styles.costValue}>
                          {formatCredits(helpPrice.credits)}
                        </span>
                      </div>
                      <div className={styles.delayDisplay}>
                        <span className={styles.delayLabel}>
                          {t('danger.distress.timeDelayLabel')}
                        </span>
                        <span className={styles.delayValue}>
                          {t('common.days', {
                            count: helpPrice.days,
                          })}
                        </span>
                      </div>
                      {passengersAboard && (
                        <div className={styles.delayDisplay}>
                          <span className={styles.delayLabel}>
                            {t('danger.distress.passengersLabel')}
                          </span>
                          <span className={styles.delayValue}>
                            {t('danger.distress.lowerFare')}
                          </span>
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
                    <div className={cardStyles.optionOutcomes}>
                      <OutcomeLine
                        kind={cardStyles.guaranteed}
                        label={t('danger.combat.guaranteedLabel')}
                      >
                        {t('danger.failure.helpOutcome', {
                          days: helpPrice.days,
                          credits: formatCredits(helpPrice.credits),
                        })}
                      </OutcomeLine>
                    </div>
                  </button>

                  <button
                    className={styles.repairOption}
                    onClick={() => onChoice('jury_rig')}
                  >
                    <OptionHeader
                      name={t('danger.failure.juryRigName')}
                      type={t('danger.failure.juryRigType')}
                    />
                    <div className={cardStyles.optionDescription}>
                      {t('danger.failure.juryRigDescription')}
                    </div>
                    <div className={cardStyles.optionAnalysis}>
                      <ProbabilityRow
                        styles={styles}
                        label={t('danger.combat.successRateLabel')}
                      >
                        {t('common.percent', {
                          value: toPercent(
                            FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE
                          ),
                        })}
                      </ProbabilityRow>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>
                          {t('danger.failure.engineWearLabel')}
                        </span>
                        <span className={styles.costValue}>
                          {t('danger.distress.percentCost', {
                            value: juryRigWear,
                          })}
                        </span>
                      </div>
                    </div>
                    <div className={cardStyles.optionOutcomes}>
                      <OutcomeLine
                        kind={cardStyles.success}
                        label={t('danger.combat.successLabel')}
                      >
                        {t('danger.failure.juryRigSuccess', {
                          days: juryRigCosts(true).days,
                          passengers,
                          engine: juryRigWear,
                        })}
                      </OutcomeLine>
                      <OutcomeLine
                        kind={cardStyles.failure}
                        label={t('danger.combat.failureLabel')}
                      >
                        {t('danger.failure.repairFailed', {
                          days: juryRigCosts(false).days,
                          passengers,
                          engine: juryRigWear,
                        })}
                      </OutcomeLine>
                    </div>
                  </button>
                </>
              )}

              {failure.type === 'hull_breach' && (
                <div
                  className={`${styles.repairOption} ${styles.hullBreachInfo}`}
                >
                  <OptionHeader
                    name={t('danger.failure.breachName')}
                    type={t('danger.failure.breachType')}
                  />
                  <div className={cardStyles.optionDescription}>
                    {t('danger.failure.breachDescription')}
                  </div>
                  <div className={cardStyles.optionOutcomes}>
                    <OutcomeLine
                      kind={cardStyles.damage}
                      label={t('danger.failure.immediateEffectsLabel')}
                    >
                      {t('danger.failure.breachEffects', {
                        hull: breachDamage,
                      })}
                    </OutcomeLine>
                    {jobsLostToBreach.length > 0 && (
                      <OutcomeLine
                        kind={cardStyles.damage}
                        label={t('danger.combat.jobsFailedLabel')}
                      >
                        {list.format(jobsLostToBreach)}
                      </OutcomeLine>
                    )}
                    <OutcomeLine
                      kind={cardStyles.warning}
                      label={t('danger.failure.recommendationLabel')}
                    >
                      {t('danger.failure.breachRecommendation')}
                    </OutcomeLine>
                  </div>
                </div>
              )}

              {failure.type === 'life_support' && (
                <div
                  className={`${styles.repairOption} ${styles.lifeSupportInfo}`}
                >
                  <OptionHeader
                    name={t('danger.failure.lifeSupportName')}
                    type={t('danger.failure.lifeSupportType')}
                  />
                  <div className={cardStyles.optionDescription}>
                    {t('danger.failure.lifeSupportDescription')}
                  </div>
                  <div className={cardStyles.optionOutcomes}>
                    <OutcomeLine
                      kind={cardStyles.damage}
                      label={t('danger.failure.immediateEffectsLabel')}
                    >
                      {t('danger.failure.lifeSupportEffects', {
                        lifeSupport: emergencyDrain,
                      })}
                    </OutcomeLine>
                    <OutcomeLine
                      kind={cardStyles.critical}
                      label={t('danger.failure.actionRequiredLabel')}
                    >
                      {t('danger.failure.lifeSupportAction')}
                    </OutcomeLine>
                    <OutcomeLine
                      kind={cardStyles.warning}
                      label={t('danger.failure.riskLabel')}
                    >
                      {t('danger.failure.lifeSupportRisk')}
                    </OutcomeLine>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* An engine failure's cards are its only buttons */}
        {(failure.luckyNegated || failure.type !== 'engine_failure') && (
          <div className={styles.failureActions}>
            <button
              className={`${styles.failureBtn} ${styles.primary}`}
              onClick={() =>
                onChoice(failure.luckyNegated ? 'lucky' : 'acknowledge')
              }
            >
              {failure.luckyNegated
                ? t('danger.failure.continue')
                : t('danger.failure.acknowledge')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The severity shown for a failure, which is fixed by its type and is not
 * the encounter's own `severity`, a condition percentage.
 *
 * @param {string} failureType
 * @returns {string}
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
 * The CSS colour a failure's severity is shown in.
 *
 * @param {string} severity
 * @returns {string}
 */
function getFailureSeverityColor(severity) {
  switch (severity) {
    case 'minor':
      return 'var(--color-warning)';
    case 'moderate':
      return 'var(--color-danger)';
    case 'serious':
      return 'var(--color-serious)';
    case 'critical':
      return 'var(--color-critical)';
    case 'emergency':
      return 'var(--color-critical)';
    default:
      return 'var(--color-white)';
  }
}
