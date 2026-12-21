import { useGame } from '@context/GameContext.jsx';
import { FAILURE_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { TAKEN_COSTS_EVENTS } from '@game/state/managers/outcome.js';
import { jobsFailedByPercentLoss } from '@game/utils/cargo-space.js';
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
  const t = useT();
  const list = unitList(useLocale());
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
  useGameEvents(TAKEN_COSTS_EVENTS);
  // Each line shows what it would take from what the ship has left
  const { ENGINE_FAILURE, HULL_BREACH } = FAILURE_CONFIG;
  const restartWear = game.previewTakenCosts({
    engine: ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST,
  }).engine;
  const juryRigWear = game.previewTakenCosts({
    engine: ENGINE_FAILURE.JURY_RIG.ENGINE_COST,
  }).engine;
  const breachDamage = game.previewTakenCosts({
    hull: HULL_BREACH.HULL_DAMAGE,
  }).hull;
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
      <h2 id="mechanical-failure-title">{t('danger.failure.title')}</h2>

      <div className={styles.failureContent}>
        {/* Failure Status Section */}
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

        {/* Ship Status Section */}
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

        {/* Repair Options Section */}
        {!failure.luckyNegated && (
          <div className={`${styles.failureSection} ${styles.repairOptions}`}>
            <h3>{t('danger.failure.optionsHeading')}</h3>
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
                      name={t('danger.failure.restartName')}
                      type={t('danger.failure.restartType')}
                    />
                    <div className={styles.optionDescription}>
                      {t('danger.failure.restartDescription')}
                    </div>
                    <div className={styles.optionAnalysis}>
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
                    <div className={styles.optionOutcomes}>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.success}
                        label={t('danger.combat.successLabel')}
                      >
                        {t('danger.failure.restartSuccess', {
                          engine: restartWear,
                        })}
                      </OutcomeLine>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.failure}
                        label={t('danger.combat.failureLabel')}
                      >
                        {t('danger.failure.restartFailure', {
                          engine: restartWear,
                        })}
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
                      name={t('danger.failure.helpName')}
                      type={t('danger.failure.helpType')}
                    />
                    <div className={styles.optionDescription}>
                      {t('danger.failure.helpDescription')}
                    </div>
                    <div className={styles.optionAnalysis}>
                      <div className={styles.guaranteedSuccess}>
                        <span className={styles.probLabel}>
                          {t('danger.combat.successRateLabel')}
                        </span>
                        <span
                          className={`${styles.probValue} ${styles.guaranteed}`}
                        >
                          {t('common.percent', { value: 100 })}
                        </span>
                      </div>
                      <div className={styles.costDisplay}>
                        <span className={styles.costLabel}>
                          {t('danger.failure.serviceCostLabel')}
                        </span>
                        <span className={styles.costValue}>
                          {formatCredits(
                            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                              .CREDITS_COST
                          )}
                        </span>
                      </div>
                      <div className={styles.delayDisplay}>
                        <span className={styles.delayLabel}>
                          {t('danger.distress.timeDelayLabel')}
                        </span>
                        <span className={styles.delayValue}>
                          {t('common.days', {
                            count:
                              FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                                .DAYS_DELAY,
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
                    <div className={styles.optionOutcomes}>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.guaranteed}
                        label={t('danger.combat.guaranteedLabel')}
                      >
                        {t('danger.failure.helpOutcome', {
                          days: FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                            .DAYS_DELAY,
                          credits: formatCredits(
                            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP
                              .CREDITS_COST
                          ),
                        })}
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
                      name={t('danger.failure.juryRigName')}
                      type={t('danger.failure.juryRigType')}
                    />
                    <div className={styles.optionDescription}>
                      {t('danger.failure.juryRigDescription')}
                    </div>
                    <div className={styles.optionAnalysis}>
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
                    <div className={styles.optionOutcomes}>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.success}
                        label={t('danger.combat.successLabel')}
                      >
                        {t('danger.failure.juryRigSuccess', {
                          engine: juryRigWear,
                        })}
                      </OutcomeLine>
                      <OutcomeLine
                        styles={styles}
                        kind={styles.failure}
                        label={t('danger.combat.failureLabel')}
                      >
                        {t('danger.failure.juryRigFailure', {
                          engine: juryRigWear,
                        })}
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
                    name={t('danger.failure.breachName')}
                    type={t('danger.failure.breachType')}
                  />
                  <div className={styles.optionDescription}>
                    {t('danger.failure.breachDescription')}
                  </div>
                  <div className={styles.optionOutcomes}>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.damage}
                      label={t('danger.failure.immediateEffectsLabel')}
                    >
                      {t('danger.failure.breachEffects', {
                        hull: breachDamage,
                      })}
                    </OutcomeLine>
                    {jobsLostToBreach.length > 0 && (
                      <OutcomeLine
                        styles={styles}
                        kind={styles.damage}
                        label={t('danger.combat.jobsFailedLabel')}
                      >
                        {list.format(jobsLostToBreach)}
                      </OutcomeLine>
                    )}
                    <OutcomeLine
                      styles={styles}
                      kind={styles.warning}
                      label={t('danger.failure.recommendationLabel')}
                    >
                      {t('danger.failure.breachRecommendation')}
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
                    name={t('danger.failure.lifeSupportName')}
                    type={t('danger.failure.lifeSupportType')}
                  />
                  <div className={styles.optionDescription}>
                    {t('danger.failure.lifeSupportDescription')}
                  </div>
                  <div className={styles.optionOutcomes}>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.critical}
                      label={t('danger.failure.actionRequiredLabel')}
                    >
                      {t('danger.failure.lifeSupportAction')}
                    </OutcomeLine>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.warning}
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

        {/* Action Buttons */}
        <div className={styles.failureActions}>
          {failure.luckyNegated ? (
            <button
              className={`${styles.failureBtn} ${styles.primary}`}
              onClick={() => onChoice('lucky')}
            >
              {t('danger.failure.continue')}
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
                    {t('danger.failure.confirm', { option: selectedOption })}
                  </button>
                  <button
                    className={`${styles.failureBtn} ${styles.secondary}`}
                    onClick={handleCancel}
                  >
                    {t('danger.distress.reconsider')}
                  </button>
                </>
              )}
              {failure.type === 'engine_failure' && !selectedOption && (
                <div className={styles.selectionPrompt}>
                  {t('danger.failure.prompt')}
                </div>
              )}
              {(failure.type === 'hull_breach' ||
                failure.type === 'life_support') && (
                <button
                  className={`${styles.failureBtn} ${styles.primary}`}
                  onClick={() => onChoice('acknowledge')}
                >
                  {t('danger.failure.acknowledge')}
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
