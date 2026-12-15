import { useGame } from '@context/GameContext.jsx';
import {
  FACTION_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
} from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { hasTradeCargo as hasTradeCargoFor } from '@game/utils/cargo-space.js';
import {
  counterProposalCredits,
  creditDemandRangeText,
  pirateCargoValue,
} from '@game/utils/danger-utils.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { counterProposalFailureText } from '@hooks/encounter-outcome-display.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPiratePortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';

import {
  getKarmaClass,
  getReputationClass,
  getReputationTier,
  previewStandingChange,
} from './dangerDisplayUtils';
import { OptionHeader, OutcomeLine, ProbabilityRow } from './OptionCard.jsx';
import { useOptionChoice } from './useOptionChoice.js';

import styles from './NegotiationPanel.module.css';

/**
 * NegotiationPanel - React component for pirate negotiation resolution
 *
 * Displays contextual dialogue options with conditional options (medicine claim, intel offer).
 * Shows success probabilities and consequences for each negotiation choice.
 * Provides clear feedback on potential outcomes and karma/reputation effects.
 *
 * Architecture: danger-system
 * Validates: Requirements 4.1, 4.5, 4.8, 4.11, 12.1, 12.5
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').PirateEncounter} props.encounter - The pirate encounter object
 * @param {(choice: string) => void} props.onChoice - Callback when player makes a negotiation choice
 */
export function NegotiationPanel({ encounter, onChoice }) {
  const t = useT();
  // Subscribe to relevant game events for negotiation context
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const karma = useInGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const intelligence = useInGameEvent(EVENT_NAMES.INTELLIGENCE_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  const {
    selected: selectedOption,
    select: handleOptionSelect,
    confirm: handleConfirm,
    cancel: handleCancel,
  } = useOptionChoice(onChoice);

  const game = useGame();

  // Read each render, so the odds follow every karma change
  const negotiationAnalysis = game.getNegotiationOdds();

  // Check for conditional options availability
  const hasMedicine = cargo.some((item) => item.good === 'medicine');
  const hasIntelligence = intelligence && Object.keys(intelligence).length > 0;
  const demandPercent =
    encounter.demandPercent ?? PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
  const hasTradeCargo = hasTradeCargoFor(cargo, demandPercent);
  const counterTakesCargo = hasTradeCargoFor(
    cargo,
    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT
  );

  // Determine negotiation context for display
  const demandText = hasTradeCargo
    ? t('danger.negotiation.cargoDemand', { percent: demandPercent })
    : creditDemandRangeText();
  const pirateDescription = hasTradeCargo
    ? t('danger.negotiation.cargoDescription', { percent: demandPercent })
    : t('danger.negotiation.creditsDescription');
  const counterSuccessText = counterTakesCargo
    ? t('danger.negotiation.counterCargo', {
        percent: NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT,
        demand: demandPercent,
      })
    : t('danger.negotiation.counterCredits', {
        credits: formatCredits(counterProposalCredits()),
      });

  return (
    <div
      id="negotiation-panel"
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="negotiation-panel-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('flee')}
        aria-label={t('danger.negotiation.fleeLabel')}
      >
        ×
      </button>
      <h2 id="negotiation-panel-title">{t('danger.negotiation.title')}</h2>

      <div className={styles.negotiationContent}>
        {/* Negotiation Context Section */}
        <div
          className={`${styles.negotiationSection} ${styles.contextSection}`}
        >
          <h3>{t('danger.negotiation.situationHeading')}</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPiratePortraitUrl(encounter.threatLevel)} />
            <div className={styles.contextInfo}>
              <div className={styles.pirateDemand}>
                <span className={styles.demandLabel}>
                  {t('danger.negotiation.demandLabel')}
                </span>
                <span className={styles.demandValue}>{demandText}</span>
              </div>
              <div className={styles.situationDescription}>
                {pirateDescription}
              </div>
              <div className={styles.negotiationPrompt}>
                {t('danger.negotiation.prompt')}
              </div>
            </div>
          </div>
        </div>

        {/* Player Status Section */}
        <div className={`${styles.negotiationSection} ${styles.statusSection}`}>
          <h3>{t('danger.negotiation.positionHeading')}</h3>
          <div className={styles.statusGrid}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>
                {t('danger.negotiation.cargoValueLabel')}
              </span>
              <span className={styles.statusValue}>
                {formatCredits(pirateCargoValue(cargo, missions.active))}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>
                {t('danger.distress.karmaShortLabel')}
              </span>
              <span
                className={`${styles.statusValue} ${styles[getKarmaClass(karma)]}`}
              >
                {karma > 0 ? '+' : ''}
                {karma}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>
                {t('danger.negotiation.outlawStandingLabel')}
              </span>
              <span
                className={`${styles.statusValue} ${styles[getReputationClass(factions.outlaws)]}`}
              >
                {getReputationTier(factions.outlaws)}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>
                {t('danger.negotiation.intelLabel')}
              </span>
              <span className={styles.statusValue}>
                {hasIntelligence
                  ? t('danger.negotiation.intelYes')
                  : t('danger.negotiation.intelNone')}
              </span>
            </div>
          </div>
        </div>

        {/* Negotiation Options Section */}
        <div
          className={`${styles.negotiationSection} ${styles.optionsSection}`}
        >
          <h3>{t('danger.negotiation.optionsHeading')}</h3>
          <div className={styles.optionsList}>
            {/* Counter-Proposal Option */}
            <button
              className={`${styles.negotiationOption}${selectedOption === 'counter_proposal' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('counter_proposal')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.negotiation.counterName')}
                type={t('danger.negotiation.counterType')}
              />
              <div className={styles.optionDialogue}>
                {t('danger.negotiation.counterQuote')}
              </div>
              <div className={styles.optionAnalysis}>
                <ProbabilityRow
                  styles={styles}
                  label={t('danger.inspection.successChanceLabel')}
                >
                  {t('common.percent', {
                    value: toPercent(
                      negotiationAnalysis.counterProposal.finalChance
                    ),
                  })}
                </ProbabilityRow>
                {negotiationAnalysis.counterProposal.modifiers.map((mod) => (
                  <div
                    key={mod.name}
                    className={`${styles.modifierDisplay} ${styles[mod.type]}`}
                  >
                    <span className={styles.modifierLabel}>
                      {t('danger.label', { label: mod.name })}
                    </span>
                    <span className={styles.modifierValue}>
                      {t('danger.signedPercent', {
                        value: toPercent(mod.value),
                      })}
                    </span>
                  </div>
                ))}
              </div>
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.success}
                  label={t('danger.combat.successLabel')}
                >
                  {counterSuccessText}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label={t('danger.combat.failureLabel')}
                >
                  {counterProposalFailureText(encounter.threatLevel)}
                </OutcomeLine>
              </div>
            </button>

            {/* Medicine Claim Option - Only if player has medicine */}
            {hasMedicine && (
              <button
                className={`${styles.negotiationOption} ${styles.conditional}${selectedOption === 'medicine_claim' ? ` ${styles.selected}` : ''}`}
                onClick={() => handleOptionSelect('medicine_claim')}
              >
                <OptionHeader
                  styles={styles}
                  name={t('danger.negotiation.medicineName')}
                  type={t('danger.negotiation.medicineType')}
                />
                <div className={styles.optionDialogue}>
                  {t('danger.negotiation.medicineQuote')}
                </div>
                <div className={styles.optionAnalysis}>
                  <ProbabilityRow
                    styles={styles}
                    label={t('danger.negotiation.sympathyChanceLabel')}
                  >
                    {t('common.percent', {
                      value: toPercent(
                        negotiationAnalysis.medicineClaim.finalChance
                      ),
                    })}
                  </ProbabilityRow>
                  <div className={styles.conditionalNote}>
                    <span className={styles.conditionLabel}>
                      {t('danger.negotiation.requiresLabel')}
                    </span>
                    <span className={styles.requirementText}>
                      {t('danger.negotiation.medicineRequirement')}
                    </span>
                  </div>
                </div>
                <div className={styles.optionOutcomes}>
                  <OutcomeLine
                    styles={styles}
                    kind={styles.success}
                    label={t('danger.combat.successLabel')}
                  >
                    {t('danger.negotiation.medicineSuccess')}
                  </OutcomeLine>
                  <OutcomeLine
                    styles={styles}
                    kind={styles.failure}
                    label={t('danger.combat.failureLabel')}
                  >
                    {t('danger.negotiation.medicineFailure')}
                  </OutcomeLine>
                </div>
              </button>
            )}

            {/* Intel Offer Option - Only if player has intelligence */}
            {hasIntelligence && (
              <button
                className={`${styles.negotiationOption} ${styles.conditional}${selectedOption === 'intel_offer' ? ` ${styles.selected}` : ''}`}
                onClick={() => handleOptionSelect('intel_offer')}
              >
                <OptionHeader
                  styles={styles}
                  name={t('danger.negotiation.intelName')}
                  type={t('danger.negotiation.intelType')}
                />
                <div className={styles.optionDialogue}>
                  {t('danger.negotiation.intelQuote')}
                </div>
                <div className={styles.optionAnalysis}>
                  <ProbabilityRow
                    styles={styles}
                    label={t('danger.negotiation.acceptanceChanceLabel')}
                  >
                    {t('common.percent', {
                      value: toPercent(
                        negotiationAnalysis.intelOffer.finalChance
                      ),
                    })}
                  </ProbabilityRow>
                  <div className={styles.conditionalNote}>
                    <span className={styles.conditionLabel}>
                      {t('danger.negotiation.requiresLabel')}
                    </span>
                    <span className={styles.requirementText}>
                      {t('danger.negotiation.intelRequirement')}
                    </span>
                  </div>
                </div>
                <div className={styles.optionOutcomes}>
                  <OutcomeLine
                    styles={styles}
                    kind={styles.success}
                    label={t('danger.combat.successLabel')}
                  >
                    {t('danger.negotiation.intelSuccess', {
                      rep: previewStandingChange(
                        factions.outlaws,
                        NEGOTIATION_CONFIG.INTEL_OFFER.OUTLAW_REP_GAIN,
                        FACTION_CONFIG
                      ),
                    })}
                  </OutcomeLine>
                  <OutcomeLine
                    styles={styles}
                    kind={styles.failure}
                    label={t('danger.combat.failureLabel')}
                  >
                    {t('danger.negotiation.intelFailure', {
                      threat: toPercent(
                        NEGOTIATION_CONFIG.INTEL_OFFER
                          .SUSPICIOUS_STRENGTH_INCREASE
                      ),
                    })}
                  </OutcomeLine>
                  <OutcomeLine
                    styles={styles}
                    kind={styles.warning}
                    label={t('danger.failure.riskLabel')}
                  >
                    {t('danger.negotiation.intelRisk', {
                      rep: NEGOTIATION_CONFIG.INTEL_OFFER.SUCCESS_REP_PENALTY,
                    })}
                  </OutcomeLine>
                </div>
              </button>
            )}

            {/* Accept Demand Option */}
            <button
              className={`${styles.negotiationOption}${selectedOption === 'accept_demand' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('accept_demand')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.negotiation.acceptName')}
                type={t('danger.inspection.cooperateType')}
              />
              <div className={styles.optionDialogue}>
                {hasTradeCargo
                  ? t('danger.negotiation.acceptCargoQuote')
                  : t('danger.negotiation.acceptCreditsQuote')}
              </div>
              <div className={styles.optionAnalysis}>
                <div
                  className={`${styles.probabilityDisplay}${hasTradeCargo ? ` ${styles.guaranteed}` : ''}`}
                >
                  <span className={styles.probLabel}>
                    {t('danger.combat.successRateLabel')}
                  </span>
                  <span
                    className={`${styles.probValue}${hasTradeCargo ? ` ${styles.guaranteed}` : ''}`}
                  >
                    {hasTradeCargo
                      ? t('common.percent', { value: 100 })
                      : t('danger.negotiation.varies')}
                  </span>
                </div>
              </div>
              <div className={styles.optionOutcomes}>
                {hasTradeCargo ? (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.guaranteed}
                    label={t('danger.combat.guaranteedLabel')}
                  >
                    {t('danger.negotiation.acceptOutcome', {
                      percent: demandPercent,
                    })}
                  </OutcomeLine>
                ) : (
                  <>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.guaranteed}
                      label={t('danger.negotiation.creditDemandLabel')}
                    >
                      {creditDemandRangeText()}
                    </OutcomeLine>
                    <OutcomeLine
                      styles={styles}
                      kind={styles.failure}
                      label={t('danger.negotiation.cantPayLabel')}
                    >
                      {t('danger.negotiation.cantPayOutcome')}
                    </OutcomeLine>
                  </>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={styles.negotiationActions}>
          {selectedOption && (
            <>
              <button
                className={`${styles.negotiationBtn} ${styles.primary}`}
                onClick={handleConfirm}
              >
                {t('danger.negotiation.say', { option: selectedOption })}
              </button>
              <button
                className={`${styles.negotiationBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                {t('danger.distress.reconsider')}
              </button>
            </>
          )}
          {!selectedOption && (
            <div className={styles.selectionPrompt}>
              {t('danger.negotiation.selectPrompt')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
