import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { useGame } from '@context/GameContext';
import { DANGER_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { isRestrictedStack } from '@game/utils/danger-utils.js';
import { getShipEffect } from '@game/utils/ship-effects.js';
import { formatCargoDisplayName, toPercent } from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { useFocusTrap } from '@hooks/useFocusTrap';
import { useInGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import styles from './DangerWarningDialog.module.css';

const POOR_ENGINE_THRESHOLD =
  DANGER_CONFIG.ENGINE_CONDITION_MODIFIER.POOR_CONDITION_THRESHOLD;

/**
 * DangerWarningDialog - React component for danger zone warnings
 *
 * Displays danger zone classification, pirate and inspection probabilities,
 * and provides proceed/cancel options for dangerous system jumps.
 *
 * Architecture: danger-system
 * Validates: Requirements 1.3, 12.3
 *
 * @param {Object} props
 * @param {number} props.destinationSystemId - The destination system ID
 * @param {string} props.destinationSystemName - The destination system name
 * @param {() => void} props.onProceed - Callback when player chooses to proceed
 * @param {() => void} props.onCancel - Callback when player chooses to cancel
 */
export function DangerWarningDialog({
  destinationSystemId,
  destinationSystemName,
  onProceed,
  onCancel,
}) {
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef);

  // Other panels stand down on Escape while a modal overlay is open, so this
  // dialog has to handle it itself.
  useEffect(() => {
    /** @param {KeyboardEvent} e */
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const game = useGame();
  // Subscriptions re-render the dialog when the odds' inputs change
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const shipCondition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  // Get danger zone classification using Bridge Pattern
  const dangerZone = useDangerZone(destinationSystemId);

  const { pirateChance, inspectionChance } =
    game.previewEncounterChances(destinationSystemId);
  const restrictedCargo = (cargo ?? []).filter((stack) =>
    isRestrictedStack(stack, dangerZone, destinationSystemId)
  );
  const shipLowersPirateChance =
    getShipEffect('pirateEncounterChance', quirks, upgrades) < 1;

  const handleProceedClick = () => {
    onProceed();
  };

  // Get zone display properties
  const zoneInfo = getZoneDisplayInfo(dangerZone);

  // Backdrop blocks the starmap so stars can't be clicked mid-decision.
  // Deliberately not click-to-dismiss: the player picks Proceed or Cancel.
  // Portalled so DOM order (paint order at a shared z-index) matches the
  // order focus traps stack in, as NarrativeEventPanel and Modal are.
  return createPortal(
    <div className={modalStyles.modalOverlay} data-modal-overlay>
      <div
        ref={dialogRef}
        id="danger-warning-dialog"
        className={styles.panel}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="danger-warning-title"
      >
        <button
          className={styles.closeBtn}
          onClick={onCancel}
          aria-label="Close jump warning"
        >
          ×
        </button>
        <h2 id="danger-warning-title">Jump Warning</h2>

        <div className={styles.warningContent}>
          {/* Destination Info Section */}
          <div className={`${styles.warningSection} ${styles.destinationInfo}`}>
            <h3>Destination</h3>
            <div className={portraitStyles.portraitRow}>
              <Portrait
                src={getPortraitUrl('scene', `warning_${dangerZone}`)}
              />
              <div className={styles.destinationDetails}>
                <div className={styles.destinationName}>
                  {destinationSystemName}
                </div>
                <div className={styles.dangerClassification}>
                  <span className={styles.classificationLabel}>
                    Security Level:
                  </span>
                  <span
                    className={`${styles.classificationValue} ${styles[dangerZone]}`}
                    style={{ color: zoneInfo.color }}
                  >
                    {zoneInfo.name}
                  </span>
                </div>
                <div className={styles.zoneDescription}>
                  {zoneInfo.description}
                </div>
              </div>
            </div>
          </div>

          {/* Risk Assessment Section */}
          <div className={`${styles.warningSection} ${styles.riskAssessment}`}>
            <h3>Risk Assessment</h3>
            <div className={styles.riskGrid}>
              <div className={styles.riskItem}>
                <div className={styles.riskHeader}>
                  <span className={styles.riskLabel}>Pirate Encounters</span>
                  <span
                    className={`${styles.riskValue} ${styles[getRiskLevel(pirateChance)]}`}
                  >
                    {toPercent(pirateChance)}%
                  </span>
                </div>
                <div className={styles.riskDescription}>
                  Probability of hostile pirate encounters during jump
                </div>
              </div>

              <div className={styles.riskItem}>
                <div className={styles.riskHeader}>
                  <span className={styles.riskLabel}>Customs Inspections</span>
                  <span
                    className={`${styles.riskValue} ${styles[getRiskLevel(inspectionChance)]}`}
                  >
                    {toPercent(inspectionChance)}%
                  </span>
                </div>
                <div className={styles.riskDescription}>
                  Probability of customs inspection upon arrival
                </div>
              </div>
            </div>

            {/* Risk Factors */}
            {(cargo?.length > 0 ||
              (shipCondition?.engine != null &&
                shipCondition.engine < POOR_ENGINE_THRESHOLD) ||
              shipLowersPirateChance ||
              (factions?.authorities && factions.authorities !== 0) ||
              (factions?.outlaws && factions.outlaws !== 0)) && (
              <div className={styles.riskFactors}>
                <h4>Risk Modifiers</h4>
                <div className={styles.factorsList}>
                  {cargo?.length > 0 && (
                    <div className={styles.factor}>
                      <span className={styles.factorIcon} aria-hidden="true">
                        📦
                      </span>
                      <span className={styles.factorText}>
                        Cargo value affects pirate encounter chance
                      </span>
                    </div>
                  )}
                  {shipCondition?.engine != null &&
                    shipCondition.engine < POOR_ENGINE_THRESHOLD && (
                      <div className={`${styles.factor} ${styles.warning}`}>
                        <span className={styles.factorIcon} aria-hidden="true">
                          ⚠️
                        </span>
                        <span className={styles.factorText}>
                          Poor engine condition increases pirate risk
                        </span>
                      </div>
                    )}
                  {shipLowersPirateChance && (
                    <div className={`${styles.factor} ${styles.positive}`}>
                      <span className={styles.factorIcon} aria-hidden="true">
                        📡
                      </span>
                      <span className={styles.factorText}>
                        Your ship reduces pirate encounter chance
                      </span>
                    </div>
                  )}
                  {factions?.authorities > 0 && (
                    <div className={`${styles.factor} ${styles.positive}`}>
                      <span className={styles.factorIcon} aria-hidden="true">
                        🛡️
                      </span>
                      <span className={styles.factorText}>
                        Good authority standing reduces inspection risk
                      </span>
                    </div>
                  )}
                  {factions?.authorities < 0 && (
                    <div className={`${styles.factor} ${styles.warning}`}>
                      <span className={styles.factorIcon} aria-hidden="true">
                        🛡️
                      </span>
                      <span className={styles.factorText}>
                        Poor authority standing increases inspection risk
                      </span>
                    </div>
                  )}
                  {factions?.outlaws > 0 && (
                    <div className={`${styles.factor} ${styles.positive}`}>
                      <span className={styles.factorIcon} aria-hidden="true">
                        🏴‍☠️
                      </span>
                      <span className={styles.factorText}>
                        Outlaw reputation may deter some pirates
                      </span>
                    </div>
                  )}
                  {factions?.outlaws < 0 && (
                    <div className={`${styles.factor} ${styles.warning}`}>
                      <span className={styles.factorIcon} aria-hidden="true">
                        🏴‍☠️
                      </span>
                      <span className={styles.factorText}>
                        Poor outlaw standing increases pirate aggression
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {restrictedCargo.length > 0 && (
            <section
              className={styles.warningSection}
              aria-labelledby="danger-warning-restricted"
            >
              <h3 id="danger-warning-restricted">Restricted at destination</h3>
              <div className={styles.factorsList}>
                {restrictedCargo.map((stack, index) => (
                  <div
                    key={`${stack.good}-${index}`}
                    className={`${styles.factor} ${styles.warning}`}
                  >
                    <span className={styles.factorIcon} aria-hidden="true">
                      🚫
                    </span>
                    <span className={styles.factorText}>
                      {formatCargoDisplayName(stack.good)}: customs may seize it
                      if you are inspected
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Safety Recommendations */}
          {dangerZone !== 'safe' && (
            <div
              className={`${styles.warningSection} ${styles.safetyRecommendations}`}
            >
              <h3>Safety Recommendations</h3>
              <div className={styles.recommendationsList}>
                {dangerZone === 'dangerous' && (
                  <>
                    <div
                      className={`${styles.recommendation} ${styles.critical}`}
                    >
                      <span className={styles.recIcon} aria-hidden="true">
                        ⚠️
                      </span>
                      <span className={styles.recText}>
                        Dangerous zone - high pirate activity expected
                      </span>
                    </div>
                    <div className={styles.recommendation}>
                      <span className={styles.recIcon} aria-hidden="true">
                        🔧
                      </span>
                      <span className={styles.recText}>
                        Ensure ship systems are in good condition
                      </span>
                    </div>
                  </>
                )}
                {dangerZone === 'contested' && (
                  <div className={`${styles.recommendation} ${styles.warning}`}>
                    <span className={styles.recIcon} aria-hidden="true">
                      ⚠️
                    </span>
                    <span className={styles.recText}>
                      Contested zone - moderate risk of encounters
                    </span>
                  </div>
                )}
                <div className={styles.recommendation}>
                  <span className={styles.recIcon} aria-hidden="true">
                    💰
                  </span>
                  <span className={styles.recText}>
                    Consider cargo value vs. risk tolerance
                  </span>
                </div>
                <div className={styles.recommendation}>
                  <span className={styles.recIcon} aria-hidden="true">
                    🛣️
                  </span>
                  <span className={styles.recText}>
                    For a safer route, open System Info and compare your
                    wormhole connections
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className={styles.warningActions}>
          <button
            className={`${styles.warningBtn} ${styles.primary}`}
            onClick={handleProceedClick}
          >
            {dangerZone === 'dangerous' ? 'Accept Risk & Proceed' : 'Proceed'}
          </button>
          <button
            className={`${styles.warningBtn} ${styles.secondary}`}
            onClick={onCancel}
          >
            Cancel Jump
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Get display information for a danger zone classification.
 * Provides consistent naming, colors, and descriptions for each zone type.
 * Used to inform players about the risk level of their destination.
 *
 * @param {string} dangerZone - The danger zone type (safe, contested, dangerous)
 * @returns Display info with name, color, and description properties
 */
function getZoneDisplayInfo(dangerZone) {
  switch (dangerZone) {
    case 'safe':
      return {
        name: 'Safe',
        color: '#00ff88',
        description:
          'Core systems with strong law enforcement presence and minimal pirate activity.',
      };
    case 'contested':
      return {
        name: 'Contested',
        color: '#ffaa00',
        description:
          'Systems with mixed control, moderate pirate activity, and regular patrols.',
      };
    case 'dangerous':
      return {
        name: 'Dangerous',
        color: '#ff6b6b',
        description:
          'Frontier systems with high pirate activity and limited law enforcement.',
      };
    default:
      return {
        name: 'Unknown',
        color: '#ffffff',
        description: 'System classification unknown.',
      };
  }
}

/**
 * Get risk level classification for probability display.
 * Converts numeric probabilities to categorical risk levels for better UX.
 * Thresholds are tuned to provide meaningful risk assessment to players.
 *
 * @param {number} probability - The probability value (0-1 range)
 * @returns {string} Risk level class name for CSS styling
 */
function getRiskLevel(probability) {
  const { HIGH, MODERATE, LOW } = DANGER_CONFIG.RISK_LEVEL_THRESHOLDS;
  if (probability >= HIGH) return 'high';
  if (probability >= MODERATE) return 'moderate';
  if (probability >= LOW) return 'low';
  return 'minimal';
}
