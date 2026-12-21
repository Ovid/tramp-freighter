import { useGame } from '@context/GameContext.jsx';
import {
  COMBAT_CONFIG,
  FACTION_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
  THREAT_ESCALATION_DEFAULT,
} from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { COMBAT_DISPLAY_EVENTS } from '@game/state/managers/combat.js';
import { NEGOTIATION_ODDS_EVENTS } from '@game/state/managers/negotiation.js';
import { TAKEN_COSTS_EVENTS } from '@game/state/managers/outcome.js';
import { hasTradeCargo as hasTradeCargoFor } from '@game/utils/cargo-space.js';
import { quirkText, upgradeText } from '@game/utils/display-names.js';
import { counterProposalCredits } from '@game/utils/pirate-rules.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { counterProposalFailureText } from '@hooks/encounter-outcome-display.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { getConditionClass } from '@components/condition-class.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPiratePortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import { creditDemandRangeText } from '@features/danger/dangerDisplayUtils.js';

import { ConditionStatus } from './ConditionStatus.jsx';
import {
  getThreatLevelColor,
  previewStandingChange,
} from './dangerDisplayUtils';
import { OptionHeader, ProbabilityRow } from './OptionCard.jsx';
import { useOptionChoice } from './useOptionChoice.js';

import styles from './PirateEncounterPanel.module.css';

// Fight resolves as return fire and Flee as evasive maneuvers
const { RETURN_FIRE, EVASIVE } = COMBAT_CONFIG;

/**
 * PirateEncounterPanel - React component for pirate encounter resolution
 *
 * Displays pirate threat level and ship status, shows tactical options
 * (fight, flee, negotiate, surrender) with clear success probabilities
 * and consequences for each option.
 *
 * Architecture: danger-system
 * Validates: Requirements 2.2, 2.11, 2.12, 12.1, 12.2, 12.4, 12.5
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').PirateEncounter} props.encounter - The pirate encounter object
 * @param {(choice: string) => void} props.onChoice - Callback when player makes a choice
 * @param {boolean} [props.escalated] - Whether a failed negotiation escalated it
 */
export function PirateEncounterPanel({
  encounter,
  onChoice,
  escalated = false,
}) {
  const t = useT();
  // Subscribe to relevant game events for ship status display
  const game = useGame();
  const { hull, engine, lifeSupport } = useInGameEvent(
    EVENT_NAMES.SHIP_CONDITION_CHANGED
  );
  const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  useGameEvents(COMBAT_DISPLAY_EVENTS);
  useGameEvents(NEGOTIATION_ODDS_EVENTS);
  useGameEvents(TAKEN_COSTS_EVENTS);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);

  // Determine if ship has trade cargo for pirate tribute
  const demandPercent =
    encounter.demandPercent ?? PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
  const hasTradeCargo = hasTradeCargoFor(cargo, demandPercent);
  const counterTakesCargo = hasTradeCargoFor(
    cargo,
    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT
  );

  const {
    selected: selectedOption,
    select: handleOptionSelect,
    confirm: handleConfirm,
    cancel: handleCancel,
  } = useOptionChoice(onChoice);

  const combatOdds = game.getCombatOdds(encounter);
  const negotiationOdds = game.getNegotiationOdds();
  const probabilities = {
    evasive: combatOdds.evasive.finalChance,
    returnFire: combatOdds.returnFire.finalChance,
    counterProposal: negotiationOdds.counterProposal.finalChance,
    medicineClaim: negotiationOdds.medicineClaim.finalChance,
  };

  // Hull upgrades and quirks change the damage each outcome deals; each
  // line shows what it would take from what the ship has left
  const hullDamage = game.getCombatHullDamage();
  const fightLoss = game.previewTakenCosts({
    hull: hullDamage.returnFire.failure,
    credits: RETURN_FIRE.FAILURE_CREDITS_LOSS,
  });
  const fleeWin = game.previewTakenCosts({
    fuel: EVASIVE.SUCCESS_FUEL_COST,
    engine: EVASIVE.SUCCESS_ENGINE_COST,
  });

  // Determine threat level display
  const threatLevel = encounter.threatLevel || THREAT_ESCALATION_DEFAULT;
  const threatColor = getThreatLevelColor(threatLevel);

  return (
    <div
      id="pirate-encounter-panel"
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pirate-encounter-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('flee')}
        aria-label={t('danger.pirate.fleeLabel')}
      >
        ×
      </button>
      <h2 id="pirate-encounter-title">{t('danger.pirate.title')}</h2>

      <div className={styles.encounterContent}>
        {/* Threat Assessment Section */}
        <div
          className={`${styles.encounterSection} ${styles.threatAssessment}`}
        >
          <h3>{t('danger.pirate.threatHeading')}</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPiratePortraitUrl(threatLevel)} />
            <div className={styles.threatInfo}>
              <div className={styles.threatLevel}>
                <span className={styles.threatLabel}>
                  {t('danger.combat.threatLabel')}
                </span>
                <span
                  className={`${styles.threatValue} ${styles[threatLevel]}`}
                  style={{ color: threatColor }}
                >
                  {t('danger.threatLevel', { level: threatLevel })}
                </span>
              </div>
              {encounter.threatCause === 'hull' && (
                <div className={styles.pirateDescription}>
                  {t('danger.pirate.hullCause')}
                </div>
              )}
              <div className={styles.pirateDescription}>
                {hasTradeCargo
                  ? t('danger.pirate.cargoDescription', {
                      percent: demandPercent,
                    })
                  : t('danger.negotiation.creditsDescription')}
              </div>
            </div>
          </div>
        </div>

        {/* Ship Status Section */}
        <div className={`${styles.encounterSection} ${styles.shipStatus}`}>
          <h3>{t('danger.failure.shipStatusHeading')}</h3>
          <div className={styles.statusGrid}>
            <ConditionStatus
              styles={styles}
              label={t('danger.pirate.hullLabel')}
              value={hull}
            />
            <ConditionStatus
              styles={styles}
              label={t('danger.pirate.engineLabel')}
              value={engine}
            />
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>
                {t('danger.pirate.fuelLabel')}
              </span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(fuel)]}`}
              >
                {fuel}
              </span>
            </div>
            <ConditionStatus
              styles={styles}
              label={t('danger.combat.lifeSupportLabel')}
              value={lifeSupport}
            />
          </div>

          {/* Active Modifiers Display */}
          {(upgrades.length > 0 || quirks.length > 0) && (
            <div className={styles.activeModifiers}>
              <h4>{t('danger.pirate.modifiersHeading')}</h4>
              <div className={styles.modifiersList}>
                {upgrades.map((upgrade) => (
                  <span
                    key={upgrade}
                    className={`${styles.modifier} ${styles.upgrade}`}
                  >
                    {upgradeText(upgrade).name}
                  </span>
                ))}
                {quirks.map((quirk) => (
                  <span
                    key={quirk}
                    className={`${styles.modifier} ${styles.quirk}`}
                  >
                    {quirkText(quirk).name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tactical Options Section */}
        <div className={`${styles.encounterSection} ${styles.tacticalOptions}`}>
          <h3>{t('danger.pirate.optionsHeading')}</h3>
          <div className={styles.optionsList}>
            {/* Fight Option */}
            <button
              className={`${styles.tacticalOption}${selectedOption === 'fight' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('fight')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.pirate.fightName')}
                type={t('danger.pirate.fightType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.pirate.fightDescription')}
              </div>
              <div className={styles.optionProbabilities}>
                <ProbabilityRow
                  styles={styles}
                  label={t('danger.pirate.returnFireChanceLabel')}
                >
                  {t('common.percent', {
                    value: toPercent(probabilities.returnFire),
                  })}
                </ProbabilityRow>
              </div>
              <div className={styles.optionConsequences}>
                <div className={`${styles.consequence} ${styles.success}`}>
                  {t('danger.pirate.fightSuccess', {
                    hull: game.previewTakenCosts({
                      hull: hullDamage.returnFire.success,
                    }).hull,
                    rep: previewStandingChange(
                      factions.outlaws,
                      RETURN_FIRE.SUCCESS_OUTLAW_REP,
                      FACTION_CONFIG
                    ),
                  })}
                </div>
                <div className={`${styles.consequence} ${styles.failure}`}>
                  {t('danger.pirate.fightFailure', {
                    hull: fightLoss.hull,
                    credits: formatCredits(fightLoss.credits),
                  })}
                </div>
              </div>
            </button>

            {/* Flee Option */}
            <button
              className={`${styles.tacticalOption}${selectedOption === 'flee' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('flee')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.inspection.fleeName')}
                type={t('danger.inspection.fleeType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.pirate.fleeDescription')}
              </div>
              <div className={styles.optionProbabilities}>
                <ProbabilityRow
                  styles={styles}
                  label={t('danger.pirate.evasiveChanceLabel')}
                >
                  {t('common.percent', {
                    value: toPercent(probabilities.evasive),
                  })}
                </ProbabilityRow>
              </div>
              <div className={styles.optionConsequences}>
                <div className={`${styles.consequence} ${styles.success}`}>
                  {t('danger.pirate.fleeSuccess', {
                    fuel: fleeWin.fuel,
                    engine: fleeWin.engine,
                  })}
                </div>
                <div className={`${styles.consequence} ${styles.failure}`}>
                  {t('danger.pirate.fleeFailure', {
                    hull: game.previewTakenCosts({
                      hull: hullDamage.evasive.failure,
                    }).hull,
                  })}
                </div>
              </div>
            </button>

            {/* Negotiate Option */}
            <button
              className={[
                styles.tacticalOption,
                selectedOption === 'negotiate' && styles.selected,
                escalated && styles.disabled,
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={escalated}
              onClick={() => handleOptionSelect('negotiate')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.pirate.negotiateName')}
                type={t('danger.pirate.negotiateType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.pirate.negotiateDescription')}
              </div>
              <div className={styles.optionProbabilities}>
                <ProbabilityRow
                  styles={styles}
                  label={t('danger.pirate.counterChanceLabel')}
                >
                  {t('common.percent', {
                    value: toPercent(probabilities.counterProposal),
                  })}
                </ProbabilityRow>
                {game.hasMedicineAboard() && (
                  <ProbabilityRow
                    styles={styles}
                    label={t('danger.pirate.medicineChanceLabel')}
                  >
                    {t('common.percent', {
                      value: toPercent(probabilities.medicineClaim),
                    })}
                  </ProbabilityRow>
                )}
              </div>
              <div className={styles.optionConsequences}>
                <div className={`${styles.consequence} ${styles.success}`}>
                  {counterTakesCargo
                    ? t('danger.pirate.counterCargo', {
                        percent:
                          NEGOTIATION_CONFIG.COUNTER_PROPOSAL
                            .SUCCESS_CARGO_PERCENT,
                        demand: demandPercent,
                      })
                    : t('danger.pirate.counterCredits', {
                        credits: formatCredits(counterProposalCredits()),
                      })}
                </div>
                {!counterTakesCargo && (
                  <div className={`${styles.consequence} ${styles.failure}`}>
                    {t('danger.pirate.cantPay')}
                  </div>
                )}
                <div className={`${styles.consequence} ${styles.failure}`}>
                  {t('danger.pirate.failureLine', {
                    text: counterProposalFailureText(threatLevel),
                  })}
                </div>
              </div>
              {escalated && (
                <div className={styles.optionDisabledReason}>
                  {t('danger.pirate.doneTalking')}
                </div>
              )}
            </button>

            {/* Surrender Option */}
            <button
              className={`${styles.tacticalOption}${selectedOption === 'surrender' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('surrender')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.pirate.surrenderName')}
                type={t('danger.inspection.cooperateType')}
              />
              <div className={styles.optionDescription}>
                {hasTradeCargo
                  ? t('danger.pirate.surrenderCargoDescription')
                  : t('danger.pirate.surrenderCreditsDescription')}
              </div>
              <div className={styles.optionProbabilities}>
                <ProbabilityRow
                  styles={styles}
                  label={t('danger.combat.successRateLabel')}
                >
                  {hasTradeCargo
                    ? t('common.percent', { value: 100 })
                    : t('danger.negotiation.varies')}
                </ProbabilityRow>
              </div>
              <div className={styles.optionConsequences}>
                {hasTradeCargo ? (
                  <div className={`${styles.consequence} ${styles.guaranteed}`}>
                    {t('danger.pirate.surrenderOutcome', {
                      percent: demandPercent,
                    })}
                  </div>
                ) : (
                  <>
                    <div
                      className={`${styles.consequence} ${styles.guaranteed}`}
                    >
                      {t('danger.pirate.creditDemand', {
                        range: creditDemandRangeText(),
                      })}
                    </div>
                    <div className={`${styles.consequence} ${styles.failure}`}>
                      {t('danger.pirate.cantPay')}
                    </div>
                  </>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={styles.encounterActions}>
          {selectedOption && (
            <>
              <button
                className={`${styles.encounterBtn} ${styles.primary}`}
                onClick={handleConfirm}
              >
                {t('danger.pirate.confirm', { option: selectedOption })}
              </button>
              <button
                className={`${styles.encounterBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                {t('danger.combat.changeOption')}
              </button>
            </>
          )}
          {!selectedOption && (
            <div className={styles.selectionPrompt}>
              {t('danger.pirate.selectPrompt')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
