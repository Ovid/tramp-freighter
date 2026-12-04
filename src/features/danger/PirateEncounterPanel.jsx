import { useMemo, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  COMBAT_CONFIG,
  EVENT_NAMES,
  FACTION_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
  THREAT_ESCALATION_DEFAULT,
} from '@game/constants.js';
import { hasTradeCargo as hasTradeCargoFor } from '@game/utils/cargo-space.js';
import {
  counterProposalCredits,
  creditDemandRangeText,
} from '@game/utils/danger-utils.js';
import {
  formatCargoDisplayName as formatModifierName,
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
 * @param {Callback} props.onChoice - Callback when player makes a choice
 * @param {Callback} props.onClose - Callback to close the panel
 * @param {boolean} [props.escalated] - Whether a failed negotiation escalated it
 */
export function PirateEncounterPanel({
  encounter,
  onChoice,
  onClose: _onClose,
  escalated = false,
}) {
  // Subscribe to relevant game events for ship status display
  const game = useGame();
  const { hull, engine, lifeSupport } =
    useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED) ?? {};
  const fuel = useGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const upgrades = useGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  const karma = useGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);

  // Determine if ship has trade cargo for pirate tribute
  const demandPercent =
    encounter.demandPercent ?? PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
  const hasTradeCargo = hasTradeCargoFor(cargo, demandPercent);
  const counterTakesCargo = hasTradeCargoFor(
    cargo,
    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT
  );

  // Local state for selected tactical option
  const [selectedOption, setSelectedOption] = useState(
    /** @type {string|null} */ (null)
  );

  // The deps are the values the odds depend on, so they refresh whenever
  // the ship or karma changes mid-encounter
  const probabilities = useMemo(() => {
    const combatOdds = game.getCombatOdds(encounter);
    const negotiationOdds = game.getNegotiationOdds();
    return {
      evasive: combatOdds.evasive.finalChance,
      returnFire: combatOdds.returnFire.finalChance,
      counterProposal: negotiationOdds.counterProposal.finalChance,
      medicineClaim: negotiationOdds.medicineClaim.finalChance,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, encounter, engine, upgrades, quirks, karma]);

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

  // Determine threat level display
  const threatLevel = encounter.threatLevel || THREAT_ESCALATION_DEFAULT;
  const threatColor = getThreatLevelColor(threatLevel);

  return (
    <div
      id="pirate-encounter-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pirate-encounter-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('flee')}
        aria-label="Flee encounter"
      >
        ×
      </button>
      <h2 id="pirate-encounter-title">Pirate Encounter</h2>

      <div className={styles.encounterContent}>
        {/* Threat Assessment Section */}
        <div
          className={`${styles.encounterSection} ${styles.threatAssessment}`}
        >
          <h3>Threat Assessment</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPiratePortraitUrl(threatLevel)} />
            <div className={styles.threatInfo}>
              <div className={styles.threatLevel}>
                <span className={styles.threatLabel}>Threat Level:</span>
                <span
                  className={`${styles.threatValue} ${styles[threatLevel]}`}
                  style={{ color: threatColor }}
                >
                  {threatLevel.charAt(0).toUpperCase() + threatLevel.slice(1)}
                </span>
              </div>
              <div className={styles.pirateDescription}>
                {hasTradeCargo
                  ? `Pirates are demanding ${demandPercent}% of your cargo as tribute.`
                  : 'You have too little trade cargo, so the pirates are demanding credits.'}
              </div>
            </div>
          </div>
        </div>

        {/* Ship Status Section */}
        <div className={`${styles.encounterSection} ${styles.shipStatus}`}>
          <h3>Ship Status</h3>
          <div className={styles.statusGrid}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Hull:</span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(hull)]}`}
              >
                {Math.round(hull ?? 100)}%
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Engine:</span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(engine)]}`}
              >
                {Math.round(engine ?? 100)}%
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Fuel:</span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(fuel)]}`}
              >
                {Math.round(fuel ?? 100)}%
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Life Support:</span>
              <span
                className={`${styles.statusValue} ${styles[getConditionClass(lifeSupport)]}`}
              >
                {Math.round(lifeSupport ?? 100)}%
              </span>
            </div>
          </div>

          {/* Active Modifiers Display */}
          {(upgrades?.length > 0 || quirks?.length > 0) && (
            <div className={styles.activeModifiers}>
              <h4>Active Modifiers</h4>
              <div className={styles.modifiersList}>
                {upgrades?.map((upgrade) => (
                  <span
                    key={upgrade}
                    className={`${styles.modifier} ${styles.upgrade}`}
                  >
                    {formatModifierName(upgrade)}
                  </span>
                ))}
                {quirks?.map((quirk) => (
                  <span
                    key={quirk}
                    className={`${styles.modifier} ${styles.quirk}`}
                  >
                    {formatModifierName(quirk)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tactical Options Section */}
        <div className={`${styles.encounterSection} ${styles.tacticalOptions}`}>
          <h3>Tactical Options</h3>
          <div className={styles.optionsList}>
            {/* Fight Option */}
            <button
              className={`${styles.tacticalOption}${selectedOption === 'fight' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('fight')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Fight</span>
                <span className={styles.optionType}>Combat</span>
              </div>
              <div className={styles.optionDescription}>
                Engage the pirates in direct combat using your ship's weapons.
              </div>
              <div className={styles.optionProbabilities}>
                <div className={styles.probabilityItem}>
                  <span className={styles.probLabel}>Return Fire Success:</span>
                  <span className={styles.probValue}>
                    {toPercent(probabilities.returnFire)}%
                  </span>
                </div>
              </div>
              <div className={styles.optionConsequences}>
                <div className={`${styles.consequence} ${styles.success}`}>
                  {`Success: Minor hull damage (-${hullDamage.returnFire.success}%), drive off pirates, ${previewStandingChange(factions?.outlaws || 0, RETURN_FIRE.SUCCESS_OUTLAW_REP, FACTION_CONFIG)} outlaw reputation`}
                </div>
                <div className={`${styles.consequence} ${styles.failure}`}>
                  {`Failure: Heavy hull damage (-${hullDamage.returnFire.failure}%), lose all cargo and ${formatCredits(RETURN_FIRE.FAILURE_CREDITS_LOSS)}`}
                </div>
              </div>
            </button>

            {/* Flee Option */}
            <button
              className={`${styles.tacticalOption}${selectedOption === 'flee' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('flee')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Flee</span>
                <span className={styles.optionType}>Evasion</span>
              </div>
              <div className={styles.optionDescription}>
                Attempt to escape using evasive maneuvers and engine power.
              </div>
              <div className={styles.optionProbabilities}>
                <div className={styles.probabilityItem}>
                  <span className={styles.probLabel}>Evasive Success:</span>
                  <span className={styles.probValue}>
                    {toPercent(probabilities.evasive)}%
                  </span>
                </div>
              </div>
              <div className={styles.optionConsequences}>
                <div className={`${styles.consequence} ${styles.success}`}>
                  {`Success: Escape safely, -${EVASIVE.SUCCESS_FUEL_COST}% fuel, -${EVASIVE.SUCCESS_ENGINE_COST}% engine condition`}
                </div>
                <div className={`${styles.consequence} ${styles.failure}`}>
                  {`Failure: Hull damage (-${hullDamage.evasive.failure}%)`}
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
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Negotiate</span>
                <span className={styles.optionType}>Dialogue</span>
              </div>
              <div className={styles.optionDescription}>
                Attempt to resolve the situation through conversation and
                bargaining.
              </div>
              <div className={styles.optionProbabilities}>
                <div className={styles.probabilityItem}>
                  <span className={styles.probLabel}>Counter-Proposal:</span>
                  <span className={styles.probValue}>
                    {toPercent(probabilities.counterProposal)}%
                  </span>
                </div>
                {cargo?.some((item) => item.good === 'medicine') && (
                  <div className={styles.probabilityItem}>
                    <span className={styles.probLabel}>Medicine Sympathy:</span>
                    <span className={styles.probValue}>
                      {toPercent(probabilities.medicineClaim)}%
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.optionConsequences}>
                <div className={`${styles.consequence} ${styles.success}`}>
                  {counterTakesCargo
                    ? `Success: Reduced payment (${NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT}% cargo instead of ${demandPercent}%)`
                    : `Success: Reduced credit demand (${formatCredits(counterProposalCredits())})`}
                </div>
                <div className={`${styles.consequence} ${styles.failure}`}>
                  Failure: Pirates become more aggressive (+
                  {toPercent(
                    NEGOTIATION_CONFIG.COUNTER_PROPOSAL
                      .FAILURE_STRENGTH_INCREASE
                  )}
                  % strength)
                </div>
              </div>
              {escalated && (
                <div className={styles.optionDisabledReason}>
                  They're done talking.
                </div>
              )}
            </button>

            {/* Surrender Option */}
            <button
              className={`${styles.tacticalOption}${selectedOption === 'surrender' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('surrender')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Surrender</span>
                <span className={styles.optionType}>Compliance</span>
              </div>
              <div className={styles.optionDescription}>
                {hasTradeCargo
                  ? "Accept the pirates' demands and pay their tribute for safe passage."
                  : 'You have too little trade cargo. Pirates will demand credits instead.'}
              </div>
              <div className={styles.optionProbabilities}>
                <div className={styles.probabilityItem}>
                  <span className={styles.probLabel}>Success Rate:</span>
                  <span className={styles.probValue}>
                    {hasTradeCargo ? '100%' : 'Varies'}
                  </span>
                </div>
              </div>
              <div className={styles.optionConsequences}>
                {hasTradeCargo ? (
                  <div className={`${styles.consequence} ${styles.guaranteed}`}>
                    Guaranteed: Pay {demandPercent}% of cargo, safe passage
                  </div>
                ) : (
                  <>
                    <div
                      className={`${styles.consequence} ${styles.guaranteed}`}
                    >
                      Credit demand: {creditDemandRangeText()}
                    </div>
                    <div className={`${styles.consequence} ${styles.failure}`}>
                      If you can't pay: pirates may kidnap a passenger or damage
                      the ship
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
                Confirm{' '}
                {selectedOption.charAt(0).toUpperCase() +
                  selectedOption.slice(1)}
              </button>
              <button
                className={`${styles.encounterBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                Change Option
              </button>
            </>
          )}
          {!selectedOption && (
            <div className={styles.selectionPrompt}>
              Select a tactical option to proceed
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Get color for threat level display based on pirate encounter strength.
 * Colors follow the game's danger hierarchy to provide immediate visual feedback.
 *
 * @param {string} threatLevel - The threat level (weak, moderate, strong, dangerous)
 * @returns {string} CSS color value for the threat level
 */
function getThreatLevelColor(threatLevel) {
  switch (threatLevel) {
    case 'weak':
      return '#00ff88'; // Green - easy encounter
    case 'moderate':
      return '#ffaa00'; // Orange - standard threat
    case 'strong':
      return '#ff6b6b'; // Red - serious danger
    case 'dangerous':
      return '#ff0000'; // Bright red - extreme threat
    default:
      return '#ffffff'; // White - unknown threat
  }
}
