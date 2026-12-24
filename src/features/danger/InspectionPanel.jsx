/**
 * @fileoverview The customs inspection panel: what the inspector may find, and
 * what cooperating, bribing, or fleeing would cost. InspectionManager resolves
 * the choice.
 */

import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { FACTION_CONFIG, INSPECTION_CONFIG } from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { INSPECTION_CHOICE_EVENTS } from '@game/state/managers/inspection.js';
import { TAKEN_COSTS_EVENTS } from '@game/state/managers/outcome.js';
import { goodName } from '@game/utils/display-names.js';
import { bribeFailureCredits } from '@game/utils/inspection-rules.js';
import { isRestrictedStack } from '@game/utils/restricted-goods.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useLocale, useT } from '@hooks/useLocale.js';
import { unitList } from '@i18n/index.js';

import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';

import {
  failedJobsPreview,
  getReputationClass,
  getReputationTier,
  previewStandingChange,
} from './dangerDisplayUtils';
import {
  calculateInspectionAnalysis,
  cooperateRepPreview,
  fineDebtPreview,
} from './inspectionUtils.js';
import { OptionHeader, OutcomeLine, ProbabilityRow } from './OptionCard.jsx';

import styles from './InspectionPanel.module.css';

/**
 * The jobs whose cargo is among `stacks`, since losing it fails the job, in
 * the order the game fails them
 *
 * @param {import('@game/state/game-state').CargoStack[]} stacks
 * @param {import('@game/state/game-state').Mission[]|undefined} activeJobs
 * @returns {import('@game/state/game-state').Mission[]}
 */
function jobsCarriedIn(stacks, activeJobs) {
  const ids = new Set(stacks.map((stack) => stack.missionId).filter(Boolean));
  return (activeJobs ?? []).filter((job) => ids.has(job.id));
}

/**
 * @param {Object} props
 * @param {import('@game/state/game-state').InspectionEncounter} props.inspection
 * @param {(choice: string) => void} props.onChoice
 */
export function InspectionPanel({ inspection, onChoice }) {
  const t = useT();
  const list = unitList(useLocale());
  const game = useGame();
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const hiddenCargo = useInGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED);
  useGameEvents(INSPECTION_CHOICE_EVENTS);
  useGameEvents(COLE_FAVOR_PREVIEW_EVENTS);
  useGameEvents(TAKEN_COSTS_EVENTS);
  // What the burn would take from what the ship has left
  const fleeBurn = game.previewTakenCosts({
    fuel: INSPECTION_CONFIG.FLEE.FUEL_COST,
    hull: INSPECTION_CONFIG.FLEE.HULL_COST,
  });
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystem = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  const dangerZone = game.getDangerZone(currentSystem);
  const bribeCheck = game.validateInspectionChoice('bribe');
  const hiddenCargoChance = game.getHiddenCargoDiscoveryChance(currentSystem);

  const inspectionAnalysis = useMemo(
    () => calculateInspectionAnalysis(cargo, currentSystem, dangerZone),
    [cargo, currentSystem, dangerZone]
  );

  const authorityRep = factions.authorities;
  const cooperateRep = cooperateRepPreview(
    authorityRep,
    factions.outlaws,
    inspectionAnalysis.restrictedItems.length > 0
  );
  const fineDebt = fineDebtPreview(
    credits,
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

  // The fine lands before the jobs fail, so its unpaid rest already counts
  // as debt when they do
  const previewCole =
    (/** @type {number} */ addedDebt) => (/** @type {boolean} */ mandatory) =>
      game.previewColeFavorFailure(mandatory, addedDebt);
  const restrictedStacks = cargo.filter((stack) =>
    isRestrictedStack(stack, dangerZone, currentSystem)
  );
  const confiscatedJobs = jobsCarriedIn(restrictedStacks, missions.active);
  const jobsLostToConfiscation = failedJobsPreview(
    confiscatedJobs,
    factions,
    previewCole(fineDebt.restricted)
  );
  // Found hidden cargo fails both holds' jobs in one pass, so the costs are
  // worked out together before dropping the jobs the confiscation line names
  const jobsLostIfFound = jobsCarriedIn(
    [...restrictedStacks, ...hiddenCargo],
    missions.active
  );
  const alreadyListed = jobsLostIfFound.map((job) =>
    confiscatedJobs.includes(job)
  );
  const jobsLostIfHiddenFound = failedJobsPreview(
    jobsLostIfFound,
    factions,
    previewCole(fineDebt.restricted + fineDebt.hidden)
  ).filter((_, i) => !alreadyListed[i]);

  // Finding hidden cargo fails the inspection too, so it rules out a
  // guaranteed success just as restricted goods do
  let cooperateOutcome = 'guaranteed';
  if (inspectionAnalysis.restrictedItems.length > 0) {
    cooperateOutcome = 'restricted';
  } else if (hiddenCargo.length) {
    cooperateOutcome = 'hidden';
  }

  const severity = inspection.severity || 'routine';
  const severityColor = getInspectionSeverityColor(severity);

  return (
    <div
      id="inspection-panel"
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspection-panel-title"
    >
      <h2 id="inspection-panel-title">{t('danger.inspection.title')}</h2>

      <div className={styles.inspectionContent}>
        <div
          className={`${styles.inspectionSection} ${styles.inspectionStatus}`}
        >
          <h3>{t('danger.inspection.statusHeading')}</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPortraitUrl('encounter', 'inspection')} />
            <div className={styles.inspectionInfo}>
              <div className={styles.inspectionSeverity}>
                <span className={styles.severityLabel}>
                  {t('danger.inspection.typeLabel')}
                </span>
                <span
                  className={`${styles.severityValue} ${styles[severity]}`}
                  style={{ color: severityColor }}
                >
                  {t('danger.inspection.severity', { severity })}
                </span>
              </div>
              <div className={styles.inspectionDescription}>
                {t('danger.inspection.description')}
              </div>
              <div className={styles.inspectorDialogue}>
                {t('danger.inspection.dialogue')}
              </div>
            </div>
          </div>
        </div>

        <div className={`${styles.inspectionSection} ${styles.cargoManifest}`}>
          <h3>{t('danger.inspection.manifestHeading')}</h3>
          <div className={styles.manifestContent}>
            <div className={styles.regularCargo}>
              <h4>{t('danger.inspection.declaredHeading')}</h4>
              {cargo && cargo.length > 0 ? (
                <div className={styles.cargoList}>
                  {cargo.map((item, index) => {
                    const isRestricted =
                      inspectionAnalysis.restrictedItems.includes(item.good);
                    return (
                      <div
                        key={`${item.good}-${item.qty}-${index}`}
                        className={`${styles.cargoItem} ${isRestricted ? styles.restricted : styles.legal}`}
                      >
                        <div className={styles.itemInfo}>
                          <span className={styles.itemName}>
                            <GoodIcon good={item.good} />
                            {goodName(item.good)}
                          </span>
                          <span className={styles.itemQuantity}>
                            {t('cargo.units', { count: item.qty })}
                          </span>
                        </div>
                        <div className={styles.itemStatus}>
                          {isRestricted ? (
                            <span className={styles.statusRestricted}>
                              {t('danger.inspection.restricted')}
                            </span>
                          ) : (
                            <span className={styles.statusLegal}>
                              {t('danger.inspection.legal')}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={styles.emptyCargo}>
                  <span className={styles.emptyMessage}>
                    {t('danger.inspection.noCargo')}
                  </span>
                </div>
              )}
            </div>

            {/* For the player only: the inspector does not see this */}
            {hiddenCargo && hiddenCargo.length > 0 && (
              <div className={styles.hiddenCargoIndicator}>
                <div className={styles.hiddenStatus}>
                  <span className={styles.hiddenLabel}>
                    {t('danger.inspection.hiddenLabel')}
                  </span>
                  <span className={styles.hiddenCount}>
                    {t('danger.inspection.concealedItems', {
                      count: hiddenCargo.length,
                    })}
                  </span>
                </div>
                <div className={styles.discoveryRisk}>
                  <span className={styles.riskLabel}>
                    {t('danger.inspection.discoveryRiskLabel')}
                  </span>
                  <span className={styles.riskValue}>
                    {t('common.percent', {
                      value: toPercent(hiddenCargoChance),
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className={styles.inspectionSummary}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>
                {t('danger.inspection.restrictedItemsLabel')}
              </span>
              <span
                className={`${styles.summaryValue} ${inspectionAnalysis.restrictedItems.length > 0 ? styles.warning : styles.clear}`}
              >
                {inspectionAnalysis.restrictedUnits}
              </span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>
                {t('danger.warning.securityLabel')}
              </span>
              <span className={styles.summaryValue}>
                {t('danger.inspection.securityLevel', {
                  level: getSecurityLevel(inspectionAnalysis.securityLevel),
                })}
              </span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>
                {t('danger.inspection.authorityStandingLabel')}
              </span>
              <span
                className={`${styles.summaryValue} ${styles[getReputationClass(factions.authorities)]}`}
              >
                {getReputationTier(factions.authorities, 'authority')}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`${styles.inspectionSection} ${styles.inspectionOptions}`}
        >
          <h3>{t('danger.inspection.optionsHeading')}</h3>
          <div className={styles.optionsList}>
            <button
              className={styles.inspectionOption}
              onClick={() => onChoice('cooperate')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.inspection.cooperateName')}
                type={t('danger.inspection.cooperateType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.inspection.cooperateDescription')}
              </div>
              <div className={styles.optionAnalysis}>
                <div className={styles.guaranteedOutcome}>
                  <span className={styles.outcomeLabel}>
                    {t('danger.inspection.outcomeLabel')}
                  </span>
                  <span
                    className={`${styles.outcomeValue} ${cooperateOutcome === 'guaranteed' ? styles.guaranteed : styles.warning}`}
                  >
                    {t('danger.inspection.cooperateOutcome', {
                      outcome: cooperateOutcome,
                    })}
                  </span>
                </div>
                {inspectionAnalysis.restrictedItems.length > 0 && (
                  <div className={styles.violationWarning}>
                    <span className={styles.warningLabel}>
                      {t('danger.inspection.detectedLabel')}
                    </span>
                    <span className={styles.warningText}>
                      {list.format(
                        inspectionAnalysis.restrictedItems.map(goodName)
                      )}
                    </span>
                  </div>
                )}
                {hiddenCargo && hiddenCargo.length > 0 && (
                  <div className={styles.hiddenRisk}>
                    <span className={styles.riskLabel}>
                      {t('danger.inspection.hiddenDiscoveryLabel')}
                    </span>
                    <span className={styles.riskValue}>
                      {t('danger.inspection.chance', {
                        value: toPercent(hiddenCargoChance),
                      })}
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.base}
                  label={t('danger.inspection.baseResultLabel')}
                >
                  {t('danger.inspection.cooperateRep', {
                    rep: cooperateRep.cooperation,
                  })}
                </OutcomeLine>
                {inspectionAnalysis.restrictedItems.length > 0 && (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.penalty}
                    label={t('danger.inspection.restrictedGoodsLabel')}
                  >
                    {t('danger.inspection.restrictedPenalty', {
                      fine: formatCredits(
                        INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE
                      ),
                      rep: cooperateRep.restricted,
                      ...debtParams(fineDebt.restricted),
                    })}
                  </OutcomeLine>
                )}
                {jobsLostToConfiscation.length > 0 && (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.penalty}
                    label={t('danger.combat.jobsFailedLabel')}
                  >
                    {list.format(jobsLostToConfiscation)}
                  </OutcomeLine>
                )}
                {hiddenCargo && hiddenCargo.length > 0 && (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.risk}
                    label={t('danger.inspection.hiddenFoundLabel')}
                  >
                    {t('danger.inspection.hiddenPenalty', {
                      fine: formatCredits(
                        INSPECTION_CONFIG.COOPERATE.HIDDEN_FINE
                      ),
                      authorityRep: cooperateRep.hiddenAuthority,
                      outlawRep: cooperateRep.hiddenOutlaw,
                      hasJobs: jobsLostIfHiddenFound.length > 0 ? 'yes' : 'no',
                      jobs: list.format(jobsLostIfHiddenFound),
                      ...debtParams(fineDebt.hidden),
                    })}
                  </OutcomeLine>
                )}
              </div>
            </button>

            <button
              className={`${styles.inspectionOption}${bribeCheck.valid ? '' : ` ${styles.disabled}`}`}
              disabled={!bribeCheck.valid}
              onClick={() => onChoice('bribe')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.inspection.bribeName')}
                type={t('danger.inspection.bribeType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.inspection.bribeDescription')}
              </div>
              <div className={styles.optionAnalysis}>
                <ProbabilityRow
                  styles={styles}
                  label={t('danger.inspection.successChanceLabel')}
                >
                  {t('common.percent', {
                    value: toPercent(INSPECTION_CONFIG.BRIBE.BASE_CHANCE),
                  })}
                </ProbabilityRow>
                <div className={styles.costDisplay}>
                  <span className={styles.costLabel}>
                    {t('danger.inspection.attemptCostLabel')}
                  </span>
                  <span className={styles.costValue}>
                    {formatCredits(INSPECTION_CONFIG.BRIBE.COST)}
                  </span>
                </div>
                {!bribeCheck.valid && (
                  <div className={styles.insufficientFunds}>
                    <span className={styles.errorText}>
                      {bribeCheck.reason}
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.success}
                  label={t('danger.combat.successLabel')}
                >
                  {t('danger.inspection.bribeSuccess', {
                    cost: formatCredits(INSPECTION_CONFIG.BRIBE.COST),
                    rep: bribeRep,
                  })}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label={t('danger.combat.failureLabel')}
                >
                  {t('danger.inspection.bribeFailure', {
                    cost: formatCredits(bribeFailureCredits()),
                    rep: bribeRep,
                    ...debtParams(fineDebt.bribeFailure),
                  })}
                </OutcomeLine>
              </div>
            </button>

            <button
              className={styles.inspectionOption}
              onClick={() => onChoice('flee')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.inspection.fleeName')}
                type={t('danger.inspection.fleeType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.inspection.fleeDescription')}
              </div>
              <div className={styles.optionAnalysis}>
                <ProbabilityRow
                  styles={styles}
                  label={t('danger.inspection.successChanceLabel')}
                >
                  {t('common.percent', {
                    value: toPercent(game.getInspectionFleeChance()),
                  })}
                </ProbabilityRow>
              </div>
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.guaranteed}
                  label={t('danger.inspection.immediateLabel')}
                >
                  {t('danger.inspection.fleeRep', { rep: fleeRep })}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label={t('danger.inspection.burnLabel')}
                >
                  {t('danger.inspection.fleeCost', {
                    fuel: fleeBurn.fuel,
                    hull: fleeBurn.hull,
                  })}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.success}
                  label={t('danger.combat.successLabel')}
                >
                  {t('danger.inspection.fleeSuccess')}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label={t('danger.combat.failureLabel')}
                >
                  {t('danger.inspection.fleeFailure', {
                    fine: formatCredits(INSPECTION_CONFIG.FLEE.FAILURE_FINE),
                    ...debtParams(fineDebt.fleeFailure),
                  })}
                </OutcomeLine>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The CSS colour an inspection's severity is shown in.
 *
 * @param {string} severity
 * @returns {string}
 */
function getInspectionSeverityColor(severity) {
  switch (severity) {
    case 'routine':
      return 'var(--color-success)';
    case 'thorough':
      return '#ffaa00';
    case 'intensive':
      return '#ff6b6b';
    default:
      return '#ffffff';
  }
}

/**
 * The security tier a security multiplier falls in
 *
 * @param {number} securityLevel
 * @returns {'maximum' | 'high' | 'standard' | 'minimal' | 'low'}
 */
function getSecurityLevel(securityLevel) {
  const { MAXIMUM, HIGH, STANDARD, MINIMAL } =
    INSPECTION_CONFIG.SECURITY_LEVEL_THRESHOLDS;
  if (securityLevel >= MAXIMUM) return 'maximum';
  if (securityLevel >= HIGH) return 'high';
  if (securityLevel >= STANDARD) return 'standard';
  if (securityLevel >= MINIMAL) return 'minimal';
  return 'low';
}

/**
 * The parameters a fine line's message takes for the part of the fine that
 * goes onto the debt
 *
 * @param {number} debt - Credits the fine adds to the debt
 */
function debtParams(debt) {
  return { hasDebt: debt > 0 ? 'yes' : 'no', debt: formatCredits(debt) };
}
