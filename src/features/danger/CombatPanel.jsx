import { useMemo, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  COMBAT_CONFIG,
  EVENT_NAMES,
  FACTION_CONFIG,
  SHIP_CONFIG,
} from '@game/constants.js';
import { jobsFailedByPercentLoss } from '@game/utils/cargo-space.js';
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
import {
  formatCredits,
  getConditionClass,
  toPercent,
} from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import panelStyles from '@components/styles/panel.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPiratePortraitUrl } from '@features/portraits/portrait-url.js';

import { previewStandingChange } from './dangerDisplayUtils';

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
 * @param {Callback} props.onChoice - Callback when player makes a choice
 * @param {Callback} props.onClose - Callback to close the panel
 * @param {import('@hooks/useEncounterOrchestration.js').CombatContext|null} [props.fleeContext] - Set when combat follows a failed flee
 */
export function CombatPanel({
  combat,
  onChoice,
  onClose: _onClose,
  fleeContext,
}) {
  // Subscribe to relevant game events for ship status and modifiers
  const game = useGame();
  const { hull, engine, lifeSupport } =
    useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED) ?? {};
  const fuel = useGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const upgrades = useGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  const karma = useGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // Reads the hold, so the cargo subscription above keeps it current
  const dumpCheck = game.validateCombatChoice('dump_cargo');
  const jobsLostToDump = jobsFailedByPercentLoss(
    cargo,
    missions?.active,
    COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT
  );

  const combatItems = [
    ...(upgrades ?? []).map((id) => ({
      kind: 'upgrade',
      id,
      def: getUpgradeDefinition(id),
    })),
    ...(quirks ?? []).map((id) => ({
      kind: 'quirk',
      id,
      def: game.getQuirkDefinition(id),
    })),
  ]
    .map(({ kind, id, def }) => ({
      kind,
      id,
      name: def?.name ?? id,
      lines: formatShipEffects(def?.effects, COMBAT_EFFECT_KEYS),
    }))
    .filter((item) => item.lines.length > 0);

  // Local state for selected combat option
  const [selectedOption, setSelectedOption] = useState(
    /** @type {string|null} */ (null)
  );

  // The deps are the values the odds depend on, so the breakdown refreshes
  // whenever the ship or karma changes mid-encounter
  const combatAnalysis = useMemo(
    () => game.getCombatOdds(combat),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game, combat, engine, upgrades, quirks, karma]
  );

  // Hull upgrades and quirks change the damage each outcome deals
  const hullDamage = useMemo(
    () => game.getCombatHullDamage(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game, upgrades, quirks]
  );

  /** @param {string} option */
  const handleOptionSelect = (option) => {
    setSelectedOption(option);
  };

  const handleConfirm = () => {
    if (selectedOption && onChoice) {
      onChoice(selectedOption);
    }
  };

  const handleCancel = () => {
    setSelectedOption(null);
  };

  // Determine combat intensity for display
  const intensity = 'moderate';
  const intensityColor = getCombatIntensityColor(intensity);

  return (
    <div
      id="combat-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="combat-panel-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('flee')}
        aria-label="Flee combat"
      >
        ×
      </button>
      <h2 id="combat-panel-title">Combat Resolution</h2>

      <div className={styles.combatContent}>
        {/* Flee failed alert — shown when evasion was attempted and failed */}
        {fleeContext?.fleeAttemptFailed && (
          <div className={styles.fleeFailedAlert} role="alert">
            <div className={styles.fleeFailedTitle}>
              EVASION FAILED — YOU COULD NOT FLEE
            </div>
            <div className={styles.fleeFailedBody}>
              <p>{fleeContext.description}</p>
              {fleeContext.hullDamage > 0 && (
                <p className={styles.fleeFailedDamage}>
                  Hull took <strong>-{fleeContext.hullDamage}%</strong> damage
                  during the failed escape attempt. You are still engaged —
                  choose how to fight back.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Combat Status Section */}
        <div className={`${styles.combatSection} ${styles.combatStatus}`}>
          <h3>Combat Status</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPiratePortraitUrl(combat.threatLevel)} />
            <div className={styles.combatInfo}>
              <div className={styles.combatIntensity}>
                <span className={styles.intensityLabel}>Combat Intensity:</span>
                <span
                  className={`${styles.intensityValue} ${styles[intensity]}`}
                  style={{ color: intensityColor }}
                >
                  {intensity.charAt(0).toUpperCase() + intensity.slice(1)}
                </span>
              </div>
              <div className={styles.combatDescription}>
                You are engaged in combat. Choose your tactical response
                carefully.
              </div>
            </div>
          </div>
        </div>

        {/* Ship Condition Section */}
        <div className={`${styles.combatSection} ${styles.shipCondition}`}>
          <h3>Ship Condition</h3>
          <div className={styles.conditionGrid}>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>Hull Integrity:</span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(hull)]}`}
              >
                {Math.round(hull ?? 100)}%
              </span>
              <span className={styles.conditionImpact}>
                {(hull ?? 100) < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL
                  ? 'Reduced maneuverability'
                  : 'Normal operation'}
              </span>
            </div>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>Engine Status:</span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(engine)]}`}
              >
                {Math.round(engine ?? 100)}%
              </span>
              <span className={styles.conditionImpact}>
                {(engine ?? 100) < COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD
                  ? 'Reduced evasion capability'
                  : 'Full power available'}
              </span>
            </div>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>Fuel Reserves:</span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(fuel)]}`}
              >
                {Math.round(fuel ?? 100)}%
              </span>
              <span className={styles.conditionImpact}>
                {fuel < COMBAT_CONFIG.DISPLAY_THRESHOLDS.LOW_FUEL
                  ? 'Limited maneuvering'
                  : 'Sufficient for combat'}
              </span>
            </div>
            <div className={styles.conditionItem}>
              <span className={styles.conditionLabel}>Life Support:</span>
              <span
                className={`${styles.conditionValue} ${styles[getConditionClass(lifeSupport)]}`}
              >
                {Math.round(lifeSupport ?? 100)}%
              </span>
              <span className={styles.conditionImpact}>
                {lifeSupport < COMBAT_CONFIG.DISPLAY_THRESHOLDS.LOW_LIFE_SUPPORT
                  ? 'Emergency protocols active'
                  : 'Stable environment'}
              </span>
            </div>
          </div>

          {/* Combat Modifiers Display */}
          {combatItems.length > 0 && (
            <div className={styles.combatModifiers}>
              <h4>Combat Modifiers</h4>
              <div className={styles.modifiersGrid}>
                {combatItems.map((item) => (
                  <div
                    key={item.id}
                    className={`${styles.modifierItem} ${styles[item.kind]}`}
                  >
                    <span className={styles.modifierName}>{item.name}</span>
                    <span className={styles.modifierEffects}>
                      {item.lines.join(', ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Combat Options Section */}
        <div className={`${styles.combatSection} ${styles.combatOptions}`}>
          <h3>Combat Options</h3>
          <div className={styles.optionsList}>
            {/* Evasive Maneuvers Option */}
            <button
              className={`${styles.combatOption}${selectedOption === 'evasive' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('evasive')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Evasive Maneuvers</span>
                <span className={styles.optionType}>Defensive</span>
              </div>
              <div className={styles.optionDescription}>
                Use your ship's agility and engine power to avoid enemy fire and
                escape.
              </div>
              <ProbabilityBreakdown
                baseChance={COMBAT_CONFIG.EVASIVE.BASE_CHANCE}
                odds={combatAnalysis.evasive}
              />
              <div className={styles.optionOutcomes}>
                <div className={`${styles.outcome} ${styles.success}`}>
                  <span className={styles.outcomeLabel}>Success:</span>
                  <span className={styles.outcomeText}>
                    Escape combat, -{COMBAT_CONFIG.EVASIVE.SUCCESS_FUEL_COST}%
                    fuel, -{COMBAT_CONFIG.EVASIVE.SUCCESS_ENGINE_COST}% engine
                    condition
                  </span>
                </div>
                <div className={`${styles.outcome} ${styles.failure}`}>
                  <span className={styles.outcomeLabel}>Failure:</span>
                  <span className={styles.outcomeText}>
                    Take hull damage (-
                    {hullDamage.evasive.failure}
                    %)
                  </span>
                </div>
              </div>
            </button>

            {/* Return Fire Option */}
            <button
              className={`${styles.combatOption}${selectedOption === 'return_fire' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('return_fire')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Return Fire</span>
                <span className={styles.optionType}>Offensive</span>
              </div>
              <div className={styles.optionDescription}>
                Engage the enemy directly with your ship's weapons systems.
              </div>
              <ProbabilityBreakdown
                baseChance={COMBAT_CONFIG.RETURN_FIRE.BASE_CHANCE}
                odds={combatAnalysis.returnFire}
              />
              <div className={styles.optionOutcomes}>
                <div className={`${styles.outcome} ${styles.success}`}>
                  <span className={styles.outcomeLabel}>Success:</span>
                  <span className={styles.outcomeText}>
                    Drive off enemy, -{hullDamage.returnFire.success}% hull,{' '}
                    {previewStandingChange(
                      factions?.outlaws || 0,
                      COMBAT_CONFIG.RETURN_FIRE.SUCCESS_OUTLAW_REP,
                      FACTION_CONFIG
                    )}{' '}
                    outlaw reputation
                  </span>
                </div>
                <div className={`${styles.outcome} ${styles.failure}`}>
                  <span className={styles.outcomeLabel}>Failure:</span>
                  <span className={styles.outcomeText}>
                    Heavy damage (-
                    {hullDamage.returnFire.failure}% hull), lose cargo and{' '}
                    {formatCredits(
                      COMBAT_CONFIG.RETURN_FIRE.FAILURE_CREDITS_LOSS
                    )}
                  </span>
                </div>
              </div>
            </button>

            {/* Dump Cargo Option */}
            <button
              className={`${styles.combatOption}${selectedOption === 'dump_cargo' ? ` ${styles.selected}` : ''}`}
              disabled={!dumpCheck.valid}
              onClick={() => handleOptionSelect('dump_cargo')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Dump Cargo</span>
                <span className={styles.optionType}>Sacrifice</span>
              </div>
              <div className={styles.optionDescription}>
                Jettison cargo to distract the enemy and facilitate escape.
              </div>
              <div className={styles.optionAnalysis}>
                <div className={styles.probabilityBreakdown}>
                  <div className={styles.guaranteedSuccess}>
                    <span className={styles.breakdownLabel}>Success Rate:</span>
                    <span
                      className={`${styles.breakdownValue} ${styles.guaranteed}`}
                    >
                      100%
                    </span>
                  </div>
                  <div className={styles.cargoCost}>
                    <span className={styles.breakdownLabel}>Cargo Lost:</span>
                    <span className={styles.breakdownValue}>
                      {COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT}% of cargo,{' '}
                      {combatAnalysis.dumpCargo.fuelCost}% fuel
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.optionOutcomes}>
                <div className={`${styles.outcome} ${styles.guaranteed}`}>
                  <span className={styles.outcomeLabel}>Guaranteed:</span>
                  <span className={styles.outcomeText}>
                    Escape combat, lose{' '}
                    {COMBAT_CONFIG.DUMP_CARGO.CARGO_LOSS_PERCENT}% of cargo, no
                    hull damage
                  </span>
                </div>
                {jobsLostToDump.length > 0 && (
                  <div className={`${styles.outcome} ${styles.failure}`}>
                    <span className={styles.outcomeLabel}>Jobs failed:</span>
                    <span className={styles.outcomeText}>
                      {jobsLostToDump.join(', ')}
                    </span>
                  </div>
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
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Distress Call</span>
                <span className={styles.optionType}>Emergency</span>
              </div>
              <div className={styles.optionDescription}>
                Broadcast an emergency signal hoping for rescue or intervention.
              </div>
              <ProbabilityBreakdown
                baseChance={COMBAT_CONFIG.DISTRESS_CALL.BASE_CHANCE}
                odds={combatAnalysis.distressCall}
              />
              <div className={styles.optionOutcomes}>
                <div className={`${styles.outcome} ${styles.success}`}>
                  <span className={styles.outcomeLabel}>Success:</span>
                  <span className={styles.outcomeText}>
                    Rescue arrives, escape combat,{' '}
                    {previewStandingChange(
                      factions?.authorities || 0,
                      COMBAT_CONFIG.DISTRESS_CALL.SUCCESS_REP_GAIN,
                      FACTION_CONFIG
                    )}{' '}
                    authority reputation
                  </span>
                </div>
                <div className={`${styles.outcome} ${styles.failure}`}>
                  <span className={styles.outcomeLabel}>Failure:</span>
                  <span className={styles.outcomeText}>
                    No response, take hull damage (-
                    {hullDamage.distressCall.failure}%)
                  </span>
                </div>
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
                Execute {formatOptionName(selectedOption)}
              </button>
              <button
                className={`${styles.combatBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                Change Option
              </button>
            </>
          )}
          {!selectedOption && (
            <div className={styles.selectionPrompt}>
              Select a combat option to proceed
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
  return (
    <div className={styles.optionAnalysis}>
      <div className={styles.probabilityBreakdown}>
        <div className={styles.baseChance}>
          <span className={styles.breakdownLabel}>Base Success Rate:</span>
          <span className={styles.breakdownValue}>
            {toPercent(baseChance)}%
          </span>
        </div>
        {odds.modifiers.map((mod) => (
          <div
            key={mod.name}
            className={`${styles.modifierBreakdown} ${styles[mod.type]}`}
          >
            <span className={styles.breakdownLabel}>{mod.name}:</span>
            <span className={styles.breakdownValue}>
              {mod.value > 0 ? '+' : ''}
              {toPercent(mod.value)}%
            </span>
          </div>
        ))}
        <div className={styles.finalChance}>
          <span className={styles.breakdownLabel}>Final Success Rate:</span>
          <span className={`${styles.breakdownValue} ${styles.final}`}>
            {toPercent(odds.finalChance)}%
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Get color for combat intensity display based on threat level.
 * Colors follow the game's visual hierarchy: green (safe) to red (critical).
 *
 * @param {string} intensity - The combat intensity level
 * @returns {string} CSS color value for the intensity level
 */
function getCombatIntensityColor(intensity) {
  switch (intensity) {
    case 'light':
      return '#00ff88'; // Green - minimal threat
    case 'moderate':
      return '#ffaa00'; // Orange - standard engagement
    case 'heavy':
      return '#ff6b6b'; // Red - serious threat
    case 'intense':
      return '#ff0000'; // Bright red - maximum danger
    default:
      return '#ffffff'; // White - unknown/default
  }
}

/**
 * Format option names from snake_case to human-readable format for button labels.
 * Converts internal action identifiers to user-facing text.
 *
 * @param {string} optionName - The option name in snake_case format
 * @returns {string} Formatted display name for UI buttons
 */
function formatOptionName(optionName) {
  return optionName
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
