import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { FACTION_CONFIG, INSPECTION_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { INSPECTION_CHOICE_EVENTS } from '@game/state/managers/inspection.js';
import {
  bribeFailureCredits,
  isRestrictedStack,
} from '@game/utils/danger-utils.js';
import {
  formatCargoDisplayName,
  formatCredits,
  pluralizeUnit,
  toPercent,
} from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';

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
  debtNote,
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
 * @param {(choice: string) => void} props.onChoice - Callback when player makes an inspection choice
 */
export function InspectionPanel({ inspection, onChoice }) {
  // Subscribe to relevant game events for inspection context
  const game = useGame();
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const hiddenCargo = useInGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED);
  useGameEvents(INSPECTION_CHOICE_EVENTS);
  useGameEvents(COLE_FAVOR_PREVIEW_EVENTS);
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystem = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  // Get danger zone from the single source of truth
  const dangerZone = game.getDangerZone(currentSystem);
  const bribeCheck = game.validateInspectionChoice('bribe');
  const hiddenCargoChance = game.getHiddenCargoDiscoveryChance(currentSystem);

  // Calculate inspection analysis and restricted goods
  const inspectionAnalysis = useMemo(
    () => calculateInspectionAnalysis(cargo, currentSystem, dangerZone),
    [cargo, currentSystem, dangerZone]
  );

  // Standing stops at ±100, so each line shows the change that would happen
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

  // The fine lands before the jobs fail, so its unpaid rest is debt that
  // lets a failed mandatory favor raise heat even from no debt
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
  // Found hidden cargo fails both holds' jobs in one pass, so each hidden
  // job's cost follows the restricted jobs before it. Those are listed
  // above, so this line names only the rest.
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
  let cooperateLabel = 'Guaranteed Success';
  if (inspectionAnalysis.restrictedItems.length > 0) {
    cooperateLabel = 'Compliance — fines apply for restricted goods';
  } else if (hiddenCargo.length) {
    cooperateLabel = 'Compliance — hidden cargo may be found';
  }

  // Determine inspection severity for display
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
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('flee')}
        aria-label="Flee inspection"
      >
        ×
      </button>
      <h2 id="inspection-panel-title">Customs Inspection</h2>

      <div className={styles.inspectionContent}>
        {/* Inspection Status Section */}
        <div
          className={`${styles.inspectionSection} ${styles.inspectionStatus}`}
        >
          <h3>Inspection Status</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPortraitUrl('encounter', 'inspection')} />
            <div className={styles.inspectionInfo}>
              <div className={styles.inspectionSeverity}>
                <span className={styles.severityLabel}>Inspection Type:</span>
                <span
                  className={`${styles.severityValue} ${styles[severity]}`}
                  style={{ color: severityColor }}
                >
                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                </span>
              </div>
              <div className={styles.inspectionDescription}>
                Customs officials are conducting a standard cargo inspection.
                Cooperation is expected.
              </div>
              <div className={styles.inspectorDialogue}>
                "Please prepare your cargo manifest for inspection. Any
                restricted items must be declared."
              </div>
            </div>
          </div>
        </div>

        {/* Cargo Manifest Section */}
        <div className={`${styles.inspectionSection} ${styles.cargoManifest}`}>
          <h3>Cargo Manifest</h3>
          <div className={styles.manifestContent}>
            {/* Regular Cargo Display */}
            <div className={styles.regularCargo}>
              <h4>Declared Cargo</h4>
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
                            {formatCargoDisplayName(item.good)}
                          </span>
                          <span className={styles.itemQuantity}>
                            {pluralizeUnit(item.qty)}
                          </span>
                        </div>
                        <div className={styles.itemStatus}>
                          {isRestricted ? (
                            <span className={styles.statusRestricted}>
                              RESTRICTED
                            </span>
                          ) : (
                            <span className={styles.statusLegal}>Legal</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={styles.emptyCargo}>
                  <span className={styles.emptyMessage}>No declared cargo</span>
                </div>
              )}
            </div>

            {/* Hidden Cargo Indicator (not shown to inspector) */}
            {hiddenCargo && hiddenCargo.length > 0 && (
              <div className={styles.hiddenCargoIndicator}>
                <div className={styles.hiddenStatus}>
                  <span className={styles.hiddenLabel}>
                    Hidden Compartments:
                  </span>
                  <span className={styles.hiddenCount}>
                    {hiddenCargo.length} concealed item
                    {hiddenCargo.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className={styles.discoveryRisk}>
                  <span className={styles.riskLabel}>Discovery Risk:</span>
                  <span className={styles.riskValue}>
                    {toPercent(hiddenCargoChance)}%
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Inspection Summary */}
          <div className={styles.inspectionSummary}>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Restricted Items:</span>
              <span
                className={`${styles.summaryValue} ${inspectionAnalysis.restrictedItems.length > 0 ? styles.warning : styles.clear}`}
              >
                {inspectionAnalysis.restrictedUnits}
              </span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Security Level:</span>
              <span className={styles.summaryValue}>
                {getSecurityLevelName(inspectionAnalysis.securityLevel)}
              </span>
            </div>
            <div className={styles.summaryItem}>
              <span className={styles.summaryLabel}>Authority Standing:</span>
              <span
                className={`${styles.summaryValue} ${styles[getReputationClass(factions.authorities)]}`}
              >
                {getReputationTier(factions.authorities, 'authority')}
              </span>
            </div>
          </div>
        </div>

        {/* Inspection Options Section */}
        <div
          className={`${styles.inspectionSection} ${styles.inspectionOptions}`}
        >
          <h3>Response Options</h3>
          <div className={styles.optionsList}>
            {/* Cooperate Option */}
            <button
              className={styles.inspectionOption}
              onClick={() => onChoice('cooperate')}
            >
              <OptionHeader
                styles={styles}
                name="Cooperate"
                type="Compliance"
              />
              <div className={styles.optionDescription}>
                Comply fully with the inspection and declare all cargo honestly.
              </div>
              <div className={styles.optionAnalysis}>
                <div className={styles.guaranteedOutcome}>
                  <span className={styles.outcomeLabel}>Outcome:</span>
                  <span
                    className={`${styles.outcomeValue} ${cooperateLabel === 'Guaranteed Success' ? styles.guaranteed : styles.warning}`}
                  >
                    {cooperateLabel}
                  </span>
                </div>
                {inspectionAnalysis.restrictedItems.length > 0 && (
                  <div className={styles.violationWarning}>
                    <span className={styles.warningLabel}>
                      Restricted Goods Detected:
                    </span>
                    <span className={styles.warningText}>
                      {inspectionAnalysis.restrictedItems
                        .map(formatCargoDisplayName)
                        .join(', ')}
                    </span>
                  </div>
                )}
                {hiddenCargo && hiddenCargo.length > 0 && (
                  <div className={styles.hiddenRisk}>
                    <span className={styles.riskLabel}>
                      Hidden Cargo Discovery:
                    </span>
                    <span className={styles.riskValue}>
                      {toPercent(hiddenCargoChance)}% chance
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.base}
                  label="Base Result:"
                >
                  {cooperateRep.cooperation} authority reputation for
                  cooperation
                </OutcomeLine>
                {inspectionAnalysis.restrictedItems.length > 0 && (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.penalty}
                    label="Restricted Goods:"
                  >
                    {formatCredits(INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE)}{' '}
                    fine, {cooperateRep.restricted} authority reputation, goods
                    confiscated{debtNote(fineDebt.restricted)}
                  </OutcomeLine>
                )}
                {jobsLostToConfiscation.length > 0 && (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.penalty}
                    label="Jobs failed:"
                  >
                    {jobsLostToConfiscation.join(', ')}
                  </OutcomeLine>
                )}
                {hiddenCargo && hiddenCargo.length > 0 && (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.risk}
                    label="If Hidden Cargo Found:"
                  >
                    {formatCredits(INSPECTION_CONFIG.COOPERATE.HIDDEN_FINE)}{' '}
                    fine, {cooperateRep.hiddenAuthority} authority reputation,{' '}
                    {cooperateRep.hiddenOutlaw} outlaw reputation, hidden cargo
                    confiscated
                    {jobsLostIfHiddenFound.length > 0 &&
                      `, jobs failed: ${jobsLostIfHiddenFound.join(', ')}`}
                    {debtNote(fineDebt.hidden)}
                  </OutcomeLine>
                )}
              </div>
            </button>

            {/* Bribe Option */}
            <button
              className={`${styles.inspectionOption}${bribeCheck.valid ? '' : ` ${styles.disabled}`}`}
              disabled={!bribeCheck.valid}
              onClick={() => onChoice('bribe')}
            >
              <OptionHeader
                styles={styles}
                name="Attempt Bribery"
                type="Corruption"
              />
              <div className={styles.optionDescription}>
                Offer credits to the inspector to avoid a thorough inspection.
              </div>
              <div className={styles.optionAnalysis}>
                <ProbabilityRow styles={styles} label="Success Chance:">
                  {toPercent(INSPECTION_CONFIG.BRIBE.BASE_CHANCE)}%
                </ProbabilityRow>
                <div className={styles.costDisplay}>
                  <span className={styles.costLabel}>Attempt Cost:</span>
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
                  label="Success:"
                >
                  Avoid inspection, pay{' '}
                  {formatCredits(INSPECTION_CONFIG.BRIBE.COST)}, {bribeRep}{' '}
                  authority reputation
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label="Failure:"
                >
                  Pay {formatCredits(bribeFailureCredits())}, then a full
                  inspection, with Cooperate&apos;s fines and confiscation,{' '}
                  {bribeRep} authority reputation
                  {debtNote(fineDebt.bribeFailure)}
                </OutcomeLine>
              </div>
            </button>

            {/* Flee Option */}
            <button
              className={styles.inspectionOption}
              onClick={() => onChoice('flee')}
            >
              <OptionHeader styles={styles} name="Flee" type="Evasion" />
              <div className={styles.optionDescription}>
                Attempt to escape the inspection by fleeing the area.
              </div>
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.guaranteed}
                  label="Immediate Result:"
                >
                  {fleeRep} authority reputation for resisting inspection
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label="Emergency Burn:"
                >
                  -{INSPECTION_CONFIG.FLEE.FUEL_COST} fuel, -
                  {INSPECTION_CONFIG.FLEE.HULL_COST}% hull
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
