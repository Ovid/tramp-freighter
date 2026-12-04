import { useMemo, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  BASE_PRICES,
  EVENT_NAMES,
  FACTION_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
} from '@game/constants.js';
import { hasTradeCargo as hasTradeCargoFor } from '@game/utils/cargo-space.js';
import {
  counterProposalCredits,
  creditDemandRangeText,
} from '@game/utils/danger-utils.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import panelStyles from '@components/styles/panel.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPiratePortraitUrl } from '@features/portraits/portrait-url.js';

import {
  getKarmaClass,
  getReputationClass,
  getReputationTier,
  previewStandingChange,
} from './dangerDisplayUtils';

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
 * @param {Callback} props.onChoice - Callback when player makes a negotiation choice
 * @param {Callback} props.onClose - Callback to close the panel
 */
export function NegotiationPanel({ encounter, onChoice, onClose: _onClose }) {
  // Subscribe to relevant game events for negotiation context
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const karma = useGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const intelligence = useGameEvent(EVENT_NAMES.INTELLIGENCE_CHANGED);

  // Local state for selected negotiation option
  const [selectedOption, setSelectedOption] = useState(
    /** @type {string|null} */ (null)
  );

  const game = useGame();

  // Karma is the only input the odds depend on, so they refresh when it changes
  const negotiationAnalysis = useMemo(
    () => game.getNegotiationOdds(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game, karma]
  );

  // Check for conditional options availability
  const hasMedicine = cargo?.some((item) => item.good === 'medicine') || false;
  const hasIntelligence = intelligence && Object.keys(intelligence).length > 0;
  const demandPercent =
    encounter.demandPercent ?? PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
  const hasTradeCargo = hasTradeCargoFor(cargo, demandPercent);
  const counterTakesCargo = hasTradeCargoFor(
    cargo,
    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT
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

  // Determine negotiation context for display
  const demandText = hasTradeCargo
    ? `${demandPercent}% of cargo`
    : creditDemandRangeText();
  const pirateDescription = hasTradeCargo
    ? `The pirates are demanding ${demandPercent}% of your cargo as tribute.`
    : 'You have too little trade cargo, so the pirates are demanding credits.';
  const counterSuccessText = counterTakesCargo
    ? `Pay only ${NEGOTIATION_CONFIG.COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT}% of cargo instead of ${demandPercent}%`
    : `Reduced credit demand (${formatCredits(counterProposalCredits())})`;

  return (
    <div
      id="negotiation-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="negotiation-panel-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('flee')}
        aria-label="Flee negotiation"
      >
        ×
      </button>
      <h2 id="negotiation-panel-title">Negotiation</h2>

      <div className={styles.negotiationContent}>
        {/* Negotiation Context Section */}
        <div
          className={`${styles.negotiationSection} ${styles.contextSection}`}
        >
          <h3>Situation</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPiratePortraitUrl(encounter.threatLevel)} />
            <div className={styles.contextInfo}>
              <div className={styles.pirateDemand}>
                <span className={styles.demandLabel}>Pirate Demand:</span>
                <span className={styles.demandValue}>{demandText}</span>
              </div>
              <div className={styles.situationDescription}>
                {pirateDescription}
              </div>
              <div className={styles.negotiationPrompt}>
                "Perhaps we can come to a more... reasonable arrangement?"
              </div>
            </div>
          </div>
        </div>

        {/* Player Status Section */}
        <div className={`${styles.negotiationSection} ${styles.statusSection}`}>
          <h3>Your Position</h3>
          <div className={styles.statusGrid}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Est. market value:</span>
              <span className={styles.statusValue}>
                {formatCredits(calculateCargoValue(cargo))}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Karma:</span>
              <span
                className={`${styles.statusValue} ${styles[getKarmaClass(karma)]}`}
              >
                {karma > 0 ? '+' : ''}
                {karma || 0}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Outlaw Standing:</span>
              <span
                className={`${styles.statusValue} ${styles[getReputationClass(factions?.outlaws)]}`}
              >
                {getReputationTier(factions?.outlaws || 0)}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Available Intel:</span>
              <span className={styles.statusValue}>
                {hasIntelligence ? 'Yes' : 'None'}
              </span>
            </div>
          </div>
        </div>

        {/* Negotiation Options Section */}
        <div
          className={`${styles.negotiationSection} ${styles.optionsSection}`}
        >
          <h3>Dialogue Options</h3>
          <div className={styles.optionsList}>
            {/* Counter-Proposal Option */}
            <button
              className={`${styles.negotiationOption}${selectedOption === 'counter_proposal' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('counter_proposal')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Counter-Proposal</span>
                <span className={styles.optionType}>Bargaining</span>
              </div>
              <div className={styles.optionDialogue}>
                "Look, I understand you need to make a living, but that's a
                steep price. How about we settle for something more reasonable?"
              </div>
              <div className={styles.optionAnalysis}>
                <div className={styles.probabilityDisplay}>
                  <span className={styles.probLabel}>Success Chance:</span>
                  <span className={styles.probValue}>
                    {toPercent(negotiationAnalysis.counterProposal.finalChance)}
                    %
                  </span>
                </div>
                {negotiationAnalysis.counterProposal.modifiers.map((mod) => (
                  <div
                    key={mod.name}
                    className={`${styles.modifierDisplay} ${styles[mod.type]}`}
                  >
                    <span className={styles.modifierLabel}>{mod.name}:</span>
                    <span className={styles.modifierValue}>
                      {mod.value > 0 ? '+' : ''}
                      {toPercent(mod.value)}%
                    </span>
                  </div>
                ))}
              </div>
              <div className={styles.optionOutcomes}>
                <div className={`${styles.outcome} ${styles.success}`}>
                  <span className={styles.outcomeLabel}>Success:</span>
                  <span className={styles.outcomeText}>
                    {counterSuccessText}
                  </span>
                </div>
                <div className={`${styles.outcome} ${styles.failure}`}>
                  <span className={styles.outcomeLabel}>Failure:</span>
                  <span className={styles.outcomeText}>
                    Pirates become more aggressive (+
                    {toPercent(
                      NEGOTIATION_CONFIG.COUNTER_PROPOSAL
                        .FAILURE_STRENGTH_INCREASE
                    )}
                    % threat), combat likely
                  </span>
                </div>
              </div>
            </button>

            {/* Medicine Claim Option - Only if player has medicine */}
            {hasMedicine && (
              <button
                className={`${styles.negotiationOption} ${styles.conditional}${selectedOption === 'medicine_claim' ? ` ${styles.selected}` : ''}`}
                onClick={() => handleOptionSelect('medicine_claim')}
              >
                <div className={styles.optionHeader}>
                  <span className={styles.optionName}>Medicine Claim</span>
                  <span className={styles.optionType}>Humanitarian</span>
                </div>
                <div className={styles.optionDialogue}>
                  "Wait! I'm carrying medical supplies for civilians in the
                  outer systems. People will die if these don't get through."
                </div>
                <div className={styles.optionAnalysis}>
                  <div className={styles.probabilityDisplay}>
                    <span className={styles.probLabel}>Sympathy Chance:</span>
                    <span className={styles.probValue}>
                      {toPercent(negotiationAnalysis.medicineClaim.finalChance)}
                      %
                    </span>
                  </div>
                  <div className={styles.conditionalNote}>
                    <span className={styles.conditionLabel}>Requires:</span>
                    <span className={styles.requirementText}>
                      Medicine in cargo
                    </span>
                  </div>
                </div>
                <div className={styles.optionOutcomes}>
                  <div className={`${styles.outcome} ${styles.success}`}>
                    <span className={styles.outcomeLabel}>Success:</span>
                    <span className={styles.outcomeText}>
                      Pirates show sympathy, allow free passage
                    </span>
                  </div>
                  <div className={`${styles.outcome} ${styles.failure}`}>
                    <span className={styles.outcomeLabel}>Failure:</span>
                    <span className={styles.outcomeText}>
                      Pirates don't believe you, demand original tribute
                    </span>
                  </div>
                </div>
              </button>
            )}

            {/* Intel Offer Option - Only if player has intelligence */}
            {hasIntelligence && (
              <button
                className={`${styles.negotiationOption} ${styles.conditional}${selectedOption === 'intel_offer' ? ` ${styles.selected}` : ''}`}
                onClick={() => handleOptionSelect('intel_offer')}
              >
                <div className={styles.optionHeader}>
                  <span className={styles.optionName}>Intelligence Offer</span>
                  <span className={styles.optionType}>Information</span>
                </div>
                <div className={styles.optionDialogue}>
                  "I might have information about other ships in the area...
                  valuable cargo routes, if you're interested in a trade."
                </div>
                <div className={styles.optionAnalysis}>
                  <div className={styles.probabilityDisplay}>
                    <span className={styles.probLabel}>Acceptance Chance:</span>
                    <span className={styles.probValue}>
                      {toPercent(negotiationAnalysis.intelOffer.finalChance)}%
                    </span>
                  </div>
                  <div className={styles.conditionalNote}>
                    <span className={styles.conditionLabel}>Requires:</span>
                    <span className={styles.requirementText}>
                      Market intelligence data
                    </span>
                  </div>
                </div>
                <div className={styles.optionOutcomes}>
                  <div className={`${styles.outcome} ${styles.success}`}>
                    <span className={styles.outcomeLabel}>Success:</span>
                    <span className={styles.outcomeText}>
                      Pirates accept intel, allow passage,{' '}
                      {previewStandingChange(
                        factions?.outlaws || 0,
                        NEGOTIATION_CONFIG.INTEL_OFFER.OUTLAW_REP_GAIN,
                        FACTION_CONFIG
                      )}{' '}
                      outlaw reputation
                    </span>
                  </div>
                  <div className={`${styles.outcome} ${styles.failure}`}>
                    <span className={styles.outcomeLabel}>Failure:</span>
                    <span className={styles.outcomeText}>
                      Pirates suspicious of intel quality, +
                      {toPercent(
                        NEGOTIATION_CONFIG.INTEL_OFFER
                          .SUSPICIOUS_STRENGTH_INCREASE
                      )}
                      % threat
                    </span>
                  </div>
                  <div className={`${styles.outcome} ${styles.warning}`}>
                    <span className={styles.outcomeLabel}>Risk:</span>
                    <span className={styles.outcomeText}>
                      If discovered later:{' '}
                      {NEGOTIATION_CONFIG.INTEL_OFFER.SUCCESS_REP_PENALTY}{' '}
                      reputation with authorities
                    </span>
                  </div>
                </div>
              </button>
            )}

            {/* Accept Demand Option */}
            <button
              className={`${styles.negotiationOption}${selectedOption === 'accept_demand' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleOptionSelect('accept_demand')}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionName}>Accept Demand</span>
                <span className={styles.optionType}>Compliance</span>
              </div>
              <div className={styles.optionDialogue}>
                {hasTradeCargo
                  ? '"Alright, you\'ve got me. I\'ll pay your tribute. Just let me get on with my business."'
                  : '"Nothing aboard worth your while, but I can pay in credits..."'}
              </div>
              <div className={styles.optionAnalysis}>
                <div
                  className={`${styles.probabilityDisplay}${hasTradeCargo ? ` ${styles.guaranteed}` : ''}`}
                >
                  <span className={styles.probLabel}>Success Rate:</span>
                  <span
                    className={`${styles.probValue}${hasTradeCargo ? ` ${styles.guaranteed}` : ''}`}
                  >
                    {hasTradeCargo ? '100%' : 'Varies'}
                  </span>
                </div>
              </div>
              <div className={styles.optionOutcomes}>
                {hasTradeCargo ? (
                  <div className={`${styles.outcome} ${styles.guaranteed}`}>
                    <span className={styles.outcomeLabel}>Guaranteed:</span>
                    <span className={styles.outcomeText}>
                      Pay {demandPercent}% of cargo, safe passage
                    </span>
                  </div>
                ) : (
                  <>
                    <div className={`${styles.outcome} ${styles.guaranteed}`}>
                      <span className={styles.outcomeLabel}>
                        Credit demand:
                      </span>
                      <span className={styles.outcomeText}>
                        {creditDemandRangeText()}
                      </span>
                    </div>
                    <div className={`${styles.outcome} ${styles.failure}`}>
                      <span className={styles.outcomeLabel}>If can't pay:</span>
                      <span className={styles.outcomeText}>
                        Pirates may kidnap a passenger or damage the ship
                      </span>
                    </div>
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
                Say: "{getOptionDialogue(selectedOption)}"
              </button>
              <button
                className={`${styles.negotiationBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                Reconsider
              </button>
            </>
          )}
          {!selectedOption && (
            <div className={styles.selectionPrompt}>
              Choose your words carefully - your life may depend on it
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Calculate total cargo value for display
 *
 * @param {import('@game/state/game-state').CargoStack[]|null|undefined} cargo - Current cargo array
 * @returns {number} Total cargo value in credits
 */
function calculateCargoValue(cargo) {
  if (!cargo || cargo.length === 0) return 0;
  return cargo.reduce((total, item) => {
    // Estimate value based on quantity and typical prices
    const estimatedPrice = getEstimatedPrice(item.good);
    return total + (item.qty || 0) * estimatedPrice;
  }, 0);
}

/**
 * Get estimated price for a commodity (simplified for display)
 *
 * @param {string} good - Commodity type
 * @returns {number} Estimated price per unit
 */
function getEstimatedPrice(good) {
  return (
    /** @type {Record<string, number|undefined>} */ (BASE_PRICES)[good] ||
    NEGOTIATION_CONFIG.UNKNOWN_GOOD_PRICE
  );
}

/**
 * Get shortened dialogue text for button display
 *
 * @param {string} optionName - The selected option name
 * @returns {string} Shortened dialogue for button
 */
function getOptionDialogue(optionName) {
  switch (optionName) {
    case 'counter_proposal':
      return 'How about something more reasonable?';
    case 'medicine_claim':
      return "I'm carrying medical supplies...";
    case 'intel_offer':
      return 'I have information you might want...';
    case 'accept_demand':
      return "Alright, you've got me.";
    default:
      return 'Continue negotiation';
  }
}
