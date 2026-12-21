import { useGame } from '@context/GameContext.jsx';
import {
  COMBAT_CONFIG,
  FACTION_CONFIG,
  FAILURE_CONFIG,
  THREAT_ESCALATION_DEFAULT,
} from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { COMBAT_DISPLAY_EVENTS } from '@game/state/managers/combat.js';
import { COLE_FAVOR_PREVIEW_EVENTS } from '@game/state/managers/debt.js';
import { TAKEN_COSTS_EVENTS } from '@game/state/managers/outcome.js';
import { jobsFailedByPercentLoss } from '@game/utils/cargo-space.js';
import { quirkText, upgradeText } from '@game/utils/display-names.js';
import { enginePenalty } from '@game/utils/encounter-odds.js';
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useLocale, useT } from '@hooks/useLocale.js';
import { unitList } from '@i18n/index.js';
import { withElements } from '@i18n/with-elements.jsx';

import {
  conditionPercent,
  getConditionClass,
} from '@components/condition-class.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPiratePortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import { COMBAT_DISPLAY_THRESHOLDS } from '@components/ui-config.js';

import {
  failedJobsPreview,
  getThreatLevelColor,
  previewStandingChange,
} from './dangerDisplayUtils';
import { OptionHeader, OutcomeLine } from './OptionCard.jsx';
import { useOptionChoice } from './useOptionChoice.js';

import styles from './CombatPanel.module.css';

// Effects that change how a fight goes; the rest belong to Ship Status
const COMBAT_EFFECT_KEYS = [
  'evasiveChance',
  'distressChance',
  'combatHullDamage',
  'luckyNegate',
];

/**
 * CombatPanel - React component for combat resolution
 *
 * Displays combat options (evasive, return fire, dump cargo, distress)
 * with current ship status affecting outcomes, success probabilities
 * with modifier breakdown, and potential outcomes for each choice.
 *
 * Architecture: danger-system
 * Validates: Requirements 3.1, 12.1, 12.2, 12.4, 12.5
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').PirateEncounter} props.combat - The combat encounter object
 * @param {(choice: string) => void} props.onChoice - Callback when player makes a choice
 * @param {import('@hooks/useEncounterOrchestration.js').CombatContext|null} [props.fleeContext] - Set when combat follows a failed flee
 */
export function CombatPanel({ combat, onChoice, fleeContext }) {
  const t = useT();
  const list = unitList(useLocale());
  // Subscribe to relevant game events for ship status and modifiers
  const game = useGame();
  const { hull, engine, lifeSupport } = useInGameEvent(
    EVENT_NAMES.SHIP_CONDITION_CHANGED
  );
  const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  useGameEvents(COMBAT_DISPLAY_EVENTS);
  useGameEvents(COLE_FAVOR_PREVIEW_EVENTS);
  useGameEvents(TAKEN_COSTS_EVENTS);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const dumpCheck = game.validateCombatChoice('dump_cargo');
  const previewCole = (/** @type {boolean} */ mandatory) =>
    game.previewColeFavorFailure(mandatory);
  // A failed Return Fire takes the whole hold
  const jobsLostToBoarding = jobsFailedByPercentLoss(
    cargo,
    missions.active,
    FAILURE_CONFIG.DAMAGE_AMOUNTS.TOTAL_CARGO_LOSS_PERCENT
  );
  const jobsLostToDump = jobsFailedByPercentLoss(
    cargo,
    missions.active,
    COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT
  );

  const combatItems = [
    ...upgrades.map((id) => ({
      kind: 'upgrade',
      id,
      def: getUpgradeDefinition(id),
    })),
    ...quirks.map((id) => ({
      kind: 'quirk',
      id,
      def: game.getQuirkDefinition(id),
    })),
  ]
    .map(({ kind, id, def }) => ({
      kind,
      id,
      name: kind === 'upgrade' ? upgradeText(id).name : quirkText(id).name,
      lines: formatShipEffects(def?.effects, COMBAT_EFFECT_KEYS),
    }))
    .filter((item) => item.lines.length > 0);

  const {
    selected: selectedOption,
    select: handleOptionSelect,
    confirm: handleConfirm,
    cancel: handleCancel,
  } = useOptionChoice(onChoice);

  const combatAnalysis = game.getCombatOdds(combat);

  // Hull upgrades and quirks change the damage each outcome deals; each
  // line shows what it would take from what the ship has left
  const hullDamage = game.getCombatHullDamage();
  /** @param {number} damage */
  const hullTaken = (damage) => game.previewTakenCosts({ hull: damage }).hull;
  const evasiveWin = game.previewTakenCosts({
    fuel: COMBAT_CONFIG.EVASIVE.SUCCESS_FUEL_COST,
    engine: COMBAT_CONFIG.EVASIVE.SUCCESS_ENGINE_COST,
  });
  const returnFireLoss = game.previewTakenCosts({
    hull: hullDamage.returnFire.failure,
    credits: COMBAT_CONFIG.RETURN_FIRE.FAILURE_CREDITS_LOSS,
  });
  const dumpFuel = game.previewTakenCosts({
    fuel: combatAnalysis.dumpCargo.fuelCost,
  }).fuel;

  const threatLevel = combat.threatLevel || THREAT_ESCALATION_DEFAULT;

  return (
    <div
      id="combat-panel"
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="combat-panel-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('flee')}
        aria-label={t('danger.combat.fleeLabel')}
      >
        ×
      </button>
      <h2 id="combat-panel-title">{t('danger.combat.title')}</h2>

      <div className={styles.combatContent}>
        {/* Flee failed alert — shown when evasion was attempted and failed */}
        {fleeContext?.fleeAttemptFailed && (
          <div className={styles.fleeFailedAlert} role="alert">
            <div className={styles.fleeFailedTitle}>
              {t('danger.combat.fleeFailedTitle')}
            </div>
            <div className={styles.fleeFailedBody}>
              <p>{t('danger.combat.fleeFailed')}</p>
              {fleeContext.hullDamage > 0 && (
                <p className={styles.fleeFailedDamage}>
                  {withElements(t, 'danger.combat.fleeFailedDamage', {
                    damage: (
                      <strong>
                        {t('common.percent', {
                          value: -fleeContext.hullDamage,
                        })}
                      </strong>
                    ),
                  })}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Combat Status Section */}
        <div className={`${styles.combatSection} ${styles.combatStatus}`}>
          <h3>{t('danger.combat.statusHeading')}</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPiratePortraitUrl(combat.threatLevel)} />
            <div className={styles.combatInfo}>
              <div className={styles.combatThreat}>
                <span className={styles.threatLabel}>
                  {t('danger.combat.threatLabel')}
                </span>
                <span
                  className={styles.threatValue}
                  style={{ color: getThreatLevelColor(threatLevel) }}
                >
                  {t('danger.threatLevel', { level: threatLevel })}
                </span>
              </div>
              <div className={styles.combatDescription}>
                {t('danger.combat.statusDescription')}
              </div>
            </div>
          </div>
        </div>

        {/* Ship Condition Section */}
        <div className={`${styles.combatSection} ${styles.shipCondition}`}>
          <h3>{t('danger.combat.conditionHeading')}</h3>
          <div className={styles.conditionGrid}>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>
                {t('danger.combat.hullLabel')}
              </span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(hull)]}`}
              >
                {t('common.percent', { value: conditionPercent(hull) })}
              </span>
              <span className={styles.conditionImpact}>
                {hull < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL
                  ? t('danger.combat.hullReduced')
                  : t('danger.combat.hullNormal')}
              </span>
            </div>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>
                {t('danger.combat.engineLabel')}
              </span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(engine)]}`}
              >
                {t('common.percent', { value: conditionPercent(engine) })}
              </span>
              <span className={styles.conditionImpact}>
                {enginePenalty(engine) !== 0
                  ? t('danger.combat.engineReduced')
                  : t('danger.combat.engineNormal')}
              </span>
            </div>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>
                {t('danger.combat.fuelLabel')}
              </span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(fuel)]}`}
              >
                {fuel}
              </span>
              <span className={styles.conditionImpact}>
                {fuel < COMBAT_DISPLAY_THRESHOLDS.LOW_FUEL
                  ? t('danger.combat.fuelLow')
                  : t('danger.combat.fuelNormal')}
              </span>
            </div>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>
                {t('danger.combat.lifeSupportLabel')}
              </span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(lifeSupport)]}`}
              >
                {t('common.percent', { value: conditionPercent(lifeSupport) })}
              </span>
              <span className={styles.conditionImpact}>
                {lifeSupport < COMBAT_DISPLAY_THRESHOLDS.LOW_LIFE_SUPPORT
                  ? t('danger.combat.lifeSupportLow')
                  : t('danger.combat.lifeSupportNormal')}
              </span>
            </div>
          </div>

          {/* Combat Modifiers Display */}
          {combatItems.length > 0 && (
            <div className={styles.combatModifiers}>
              <h4>{t('danger.combat.modifiersHeading')}</h4>
              <div className={styles.modifiersGrid}>
                {combatItems.map((item) => (
                  <div
                    key={item.id}
                    className={`${styles.modifierItem} ${styles[item.kind]}`}
                  >
                    <span className={styles.modifierName}>{item.name}</span>
                    <span className={styles.modifierEffects}>
                      {list.format(item.lines)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Combat Options Section */}
        <div className={`${styles.combatSection} ${styles.combatOptions}`}>
          <h3>{t('danger.combat.optionsHeading')}</h3>
          <div className={styles.optionsList}>
            {/* Evasive Maneuvers Option */}
            <button
              className={`${styles.combatOption}${selectedOption === 'evasive' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('evasive')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.combat.evasiveName')}
                type={t('danger.combat.evasiveType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.combat.evasiveDescription')}
              </div>
              <ProbabilityBreakdown
                baseChance={COMBAT_CONFIG.EVASIVE.BASE_CHANCE}
                odds={combatAnalysis.evasive}
              />
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.success}
                  label={t('danger.combat.successLabel')}
                >
                  {t('danger.combat.evasiveSuccess', {
                    fuel: evasiveWin.fuel,
                    engine: evasiveWin.engine,
                  })}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label={t('danger.combat.failureLabel')}
                >
                  {t('danger.combat.hullDamageOutcome', {
                    damage: hullTaken(hullDamage.evasive.failure),
                  })}
                </OutcomeLine>
              </div>
            </button>

            {/* Return Fire Option */}
            <button
              className={`${styles.combatOption}${selectedOption === 'return_fire' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('return_fire')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.combat.returnFireName')}
                type={t('danger.combat.returnFireType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.combat.returnFireDescription')}
              </div>
              <ProbabilityBreakdown
                baseChance={COMBAT_CONFIG.RETURN_FIRE.BASE_CHANCE}
                odds={combatAnalysis.returnFire}
              />
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.success}
                  label={t('danger.combat.successLabel')}
                >
                  {t('danger.combat.returnFireSuccess', {
                    hull: hullTaken(hullDamage.returnFire.success),
                    rep: previewStandingChange(
                      factions.outlaws,
                      COMBAT_CONFIG.RETURN_FIRE.SUCCESS_OUTLAW_REP,
                      FACTION_CONFIG
                    ),
                  })}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label={t('danger.combat.failureLabel')}
                >
                  {jobsLostToBoarding.length > 0
                    ? t('danger.combat.returnFireFailureJobs', {
                        hull: returnFireLoss.hull,
                        credits: formatCredits(returnFireLoss.credits),
                        jobs: list.format(
                          failedJobsPreview(
                            jobsLostToBoarding,
                            factions,
                            previewCole
                          )
                        ),
                      })
                    : t('danger.combat.returnFireFailure', {
                        hull: returnFireLoss.hull,
                        credits: formatCredits(returnFireLoss.credits),
                      })}
                </OutcomeLine>
              </div>
            </button>

            {/* Dump Cargo Option */}
            <button
              className={`${styles.combatOption}${selectedOption === 'dump_cargo' ? ` ${styles.selected}` : ''}`}
              disabled={!dumpCheck.valid}
              onClick={() => handleOptionSelect('dump_cargo')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.combat.dumpCargoName')}
                type={t('danger.combat.dumpCargoType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.combat.dumpCargoDescription')}
              </div>
              <div className={styles.optionAnalysis}>
                <div className={styles.probabilityBreakdown}>
                  <div className={styles.guaranteedSuccess}>
                    <span className={styles.breakdownLabel}>
                      {t('danger.combat.successRateLabel')}
                    </span>
                    <span
                      className={`${styles.breakdownValue} ${styles.guaranteed}`}
                    >
                      {t('common.percent', { value: 100 })}
                    </span>
                  </div>
                  <div className={styles.cargoCost}>
                    <span className={styles.breakdownLabel}>
                      {t('danger.combat.cargoLostLabel')}
                    </span>
                    <span className={styles.breakdownValue}>
                      {t('danger.combat.cargoLostValue', {
                        percent: COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT,
                        fuel: dumpFuel,
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.guaranteed}
                  label={t('danger.combat.guaranteedLabel')}
                >
                  {t('danger.combat.dumpCargoOutcome', {
                    percent: COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT,
                  })}
                </OutcomeLine>
                {jobsLostToDump.length > 0 && (
                  <OutcomeLine
                    styles={styles}
                    kind={styles.failure}
                    label={t('danger.combat.jobsFailedLabel')}
                  >
                    {list.format(
                      failedJobsPreview(jobsLostToDump, factions, previewCole)
                    )}
                  </OutcomeLine>
                )}
              </div>
              {!dumpCheck.valid && (
                <div className={styles.optionDisabledReason}>
                  {dumpCheck.reason}
                </div>
              )}
            </button>

            {/* Distress Call Option */}
            <button
              className={`${styles.combatOption}${selectedOption === 'distress_call' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('distress_call')}
            >
              <OptionHeader
                styles={styles}
                name={t('danger.combat.distressName')}
                type={t('danger.combat.distressType')}
              />
              <div className={styles.optionDescription}>
                {t('danger.combat.distressDescription')}
              </div>
              <ProbabilityBreakdown
                baseChance={COMBAT_CONFIG.DISTRESS_CALL.BASE_CHANCE}
                odds={combatAnalysis.distressCall}
              />
              <div className={styles.optionOutcomes}>
                <OutcomeLine
                  styles={styles}
                  kind={styles.success}
                  label={t('danger.combat.successLabel')}
                >
                  {t('danger.combat.distressSuccess', {
                    rep: previewStandingChange(
                      factions.authorities,
                      COMBAT_CONFIG.DISTRESS_CALL.SUCCESS_REP_GAIN,
                      FACTION_CONFIG
                    ),
                  })}
                </OutcomeLine>
                <OutcomeLine
                  styles={styles}
                  kind={styles.failure}
                  label={t('danger.combat.failureLabel')}
                >
                  {t('danger.combat.distressFailure', {
                    damage: hullTaken(hullDamage.distressCall.failure),
                  })}
                </OutcomeLine>
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={styles.combatActions}>
          {selectedOption && (
            <>
              <button
                className={`${styles.combatBtn} ${styles.primary}`}
                onClick={handleConfirm}
              >
                {t('danger.combat.execute', { option: selectedOption })}
              </button>
              <button
                className={`${styles.combatBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                {t('danger.combat.changeOption')}
              </button>
            </>
          )}
          {!selectedOption && (
            <div className={styles.selectionPrompt}>
              {t('danger.combat.selectPrompt')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Success odds for one combat option: base rate, each modifier, final rate.
 *
 * @param {Object} props
 * @param {number} props.baseChance - The option's unmodified success chance
 * @param {import('@game/state/managers/combat.js').Odds} props.odds - The option's entry from getCombatOdds
 */
function ProbabilityBreakdown({ baseChance, odds }) {
  const t = useT();
  return (
    <div className={styles.optionAnalysis}>
      <div className={styles.probabilityBreakdown}>
        <div className={styles.baseChance}>
          <span className={styles.breakdownLabel}>
            {t('danger.combat.baseRateLabel')}
          </span>
          <span className={styles.breakdownValue}>
            {t('common.percent', { value: toPercent(baseChance) })}
          </span>
        </div>
        {odds.modifiers.map((mod) => (
          <div
            key={mod.name}
            className={`${styles.modifierBreakdown} ${styles[mod.type]}`}
          >
            <span className={styles.breakdownLabel}>
              {t('danger.label', { label: mod.name })}
            </span>
            <span className={styles.breakdownValue}>
              {t('danger.signedPercent', { value: toPercent(mod.value) })}
            </span>
          </div>
        ))}
        <div className={styles.finalChance}>
          <span className={styles.breakdownLabel}>
            {t('danger.combat.finalRateLabel')}
          </span>
          <span className={`${styles.breakdownValue} ${styles.final}`}>
            {t('common.percent', { value: toPercent(odds.finalChance) })}
          </span>
        </div>
      </div>
    </div>
  );
}
