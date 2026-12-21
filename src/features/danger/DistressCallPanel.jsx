import { useGame } from '@context/GameContext.jsx';
import {
  DISTRESS_CONFIG,
  FACTION_CONFIG,
  KARMA_CONFIG,
} from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { conditionPercent } from '@components/condition-class.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import {
  CONDITION_DISPLAY_THRESHOLDS,
  KARMA_DISPLAY_THRESHOLDS,
} from '@components/ui-config.js';

import {
  getKarmaClass,
  getReputationClass,
  getReputationTier,
  previewStandingChange,
} from './dangerDisplayUtils';
import { useOptionChoice } from './useOptionChoice.js';

import styles from './DistressCallPanel.module.css';

/**
 * DistressCallPanel - React component for distress call moral choice resolution
 *
 * Displays distress call description and shows moral choice options (respond, ignore, loot)
 * with clear costs and consequences for each choice. Provides feedback on karma and
 * reputation effects to help players make informed moral decisions.
 *
 * Architecture: danger-system
 * Validates: Requirements 7.2, 7.6, 12.1, 12.5
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').DistressCall} props.distressCall - The distress call encounter object
 * @param {(choice: string) => void} props.onChoice - Callback when player makes a moral choice
 */
export function DistressCallPanel({ distressCall, onChoice }) {
  const t = useT();
  // Subscribe to relevant game events for moral choice context
  const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const { lifeSupport } = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const karma = useInGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // The hold space the salvage preview reads
  useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  useInGameEvent(EVENT_NAMES.CARGO_CAPACITY_CHANGED);
  // Any delay lowers passenger satisfaction, and with it their fare
  const passengerDelayWarning = missions.active.some(
    (job) => job.type === 'passenger'
  ) && (
    <div className={styles.costItem}>
      <span className={styles.costLabel}>
        {t('danger.distress.passengersLabel')}
      </span>
      <span className={styles.costValue}>{t('danger.distress.lowerFare')}</span>
    </div>
  );

  // Fuel and life support above drive the re-render these checks need
  const game = useGame();
  const respondCheck = game.validateDistressChoice('respond');
  const salvageQty = game.previewSalvageFit(
    DISTRESS_CONFIG.LOOT.SALVAGE_PARTS_QTY,
    DISTRESS_CONFIG.LOOT.DAYS_COST
  );
  const salvageText =
    salvageQty === 0
      ? t('danger.distress.salvageNone')
      : salvageQty === 1
        ? t('danger.distress.salvageOnePart')
        : t('danger.distress.salvageParts', { qty: salvageQty });

  const {
    selected: selectedChoice,
    select: handleChoiceSelect,
    confirm: handleConfirm,
    cancel: handleCancel,
  } = useOptionChoice(onChoice);

  // Determine distress call severity and type for display
  const severity = 'moderate';
  const callType = distressCall.type || 'general';
  const severityColor = getDistressSeverityColor(severity);

  return (
    <div
      id="distress-call-panel"
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="distress-call-title"
    >
      <button
        className={styles.closeBtn}
        onClick={() => onChoice('ignore')}
        aria-label={t('danger.distress.ignoreLabel')}
      >
        ×
      </button>
      <h2 id="distress-call-title">{t('danger.distress.title')}</h2>

      <div className={styles.distressContent}>
        {/* Distress Call Information Section */}
        <div className={`${styles.distressSection} ${styles.callInfo}`}>
          <h3>{t('danger.distress.signalHeading')}</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPortraitUrl('encounter', 'distress')} />
            <div className={styles.callDetails}>
              <div className={styles.signalHeader}>
                <div className={styles.signalStrength}>
                  <span className={styles.signalLabel}>
                    {t('danger.distress.signalStrengthLabel')}
                  </span>
                  <span
                    className={styles.signalValue}
                    style={{ color: severityColor }}
                  >
                    {t('danger.distress.severity', { severity })}
                  </span>
                </div>
                <div className={styles.callType}>
                  <span className={styles.typeLabel}>
                    {t('danger.distress.typeLabel')}
                  </span>
                  <span className={styles.typeValue}>
                    {t('danger.distress.callType', { type: callType })}
                  </span>
                </div>
              </div>
              <div className={styles.distressMessage}>
                <div className={styles.messageHeader}>
                  {t('danger.distress.transmissionLabel')}
                </div>
                <div className={styles.messageText}>
                  {t('danger.distress.description')}
                </div>
              </div>
              <div className={styles.signalAnalysis}>
                <div className={styles.analysisItem}>
                  <span className={styles.analysisLabel}>
                    {t('danger.distress.vesselTypeLabel')}
                  </span>
                  <span className={styles.analysisValue}>
                    {t('danger.distress.vesselType')}
                  </span>
                </div>
                <div className={styles.analysisItem}>
                  <span className={styles.analysisLabel}>
                    {t('danger.distress.crewLabel')}
                  </span>
                  <span className={styles.analysisValue}>
                    {t('danger.distress.crew')}
                  </span>
                </div>
                <div className={styles.analysisItem}>
                  <span className={styles.analysisLabel}>
                    {t('danger.distress.signalAgeLabel')}
                  </span>
                  <span className={styles.analysisValue}>
                    {t('danger.distress.signalAge')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Player Resources Section */}
        <div className={`${styles.distressSection} ${styles.playerResources}`}>
          <h3>{t('danger.distress.resourcesHeading')}</h3>
          <div className={styles.resourcesGrid}>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>
                {t('danger.combat.fuelLabel')}
              </span>
              <span
                className={`${styles.resourceValue} ${styles[getResourceClass(fuel)]}`}
              >
                {fuel}
              </span>
              <span className={styles.resourceImpact}>
                {game.hasRespondFuel()
                  ? t('danger.distress.fuelEnough')
                  : t('danger.distress.fuelShort')}
              </span>
            </div>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>
                {t('danger.combat.lifeSupportLabel')}
              </span>
              <span
                className={`${styles.resourceValue} ${styles[getResourceClass(lifeSupport)]}`}
              >
                {t('common.percent', { value: conditionPercent(lifeSupport) })}
              </span>
              <span className={styles.resourceImpact}>
                {game.hasRespondLifeSupport()
                  ? t('danger.distress.lifeSupportEnough')
                  : t('danger.distress.lifeSupportShort')}
              </span>
            </div>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>
                {t('danger.distress.creditsLabel')}
              </span>
              <span className={styles.resourceValue}>
                {formatCredits(credits)}
              </span>
              <span className={styles.resourceImpact}>
                {t('danger.distress.potentialReward', {
                  credits: formatCredits(
                    DISTRESS_CONFIG.RESPOND.CREDITS_REWARD
                  ),
                })}
              </span>
            </div>
            <div className={styles.resourceItem}>
              <span className={styles.resourceLabel}>
                {t('danger.distress.karmaLabel')}
              </span>
              <span
                className={`${styles.resourceValue} ${styles[getKarmaClass(karma)]}`}
              >
                {karma > 0 ? '+' : ''}
                {karma}
              </span>
              <span className={styles.resourceImpact}>
                {t('danger.distress.karmaDescription', {
                  tier: getKarmaTier(karma),
                })}
              </span>
            </div>
          </div>

          {/* Moral Standing Display */}
          <div className={styles.moralStanding}>
            <h4>{t('danger.distress.reputationHeading')}</h4>
            <div className={styles.reputationGrid}>
              <div className={styles.repItem}>
                <span className={styles.repLabel}>
                  {t('danger.distress.civiliansLabel')}
                </span>
                <span
                  className={`${styles.repValue} ${styles[getReputationClass(factions.civilians)]}`}
                >
                  {getReputationTier(factions.civilians)}
                </span>
              </div>
              <div className={styles.repItem}>
                <span className={styles.repLabel}>
                  {t('danger.distress.outlawsLabel')}
                </span>
                <span
                  className={`${styles.repValue} ${styles[getReputationClass(factions.outlaws)]}`}
                >
                  {getReputationTier(factions.outlaws)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Moral Choice Options Section */}
        <div className={`${styles.distressSection} ${styles.choiceOptions}`}>
          <h3>{t('danger.distress.responseHeading')}</h3>
          <div className={styles.choicesList}>
            {/* Respond Option */}
            <button
              className={[
                styles.moralChoice,
                selectedChoice === 'respond' && styles.selected,
                respondCheck.valid ? styles.available : styles.unavailable,
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={!respondCheck.valid}
              onClick={() => handleChoiceSelect('respond')}
            >
              <div className={styles.choiceHeader}>
                <span className={styles.choiceName}>
                  {t('danger.distress.respondName')}
                </span>
                <span className={`${styles.choiceType} ${styles.moralGood}`}>
                  {t('danger.distress.respondType')}
                </span>
              </div>
              <div className={styles.choiceDescription}>
                {t('danger.distress.respondQuote')}
              </div>
              <div className={styles.choiceAnalysis}>
                <div className={styles.costsSection}>
                  <h5>{t('danger.distress.resourceCostsHeading')}</h5>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      {t('danger.distress.timeDelayLabel')}
                    </span>
                    <span className={styles.costValue}>
                      {t('danger.distress.daysDelay', {
                        days: DISTRESS_CONFIG.RESPOND.DAYS_COST,
                      })}
                    </span>
                  </div>
                  {passengerDelayWarning}
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      {t('danger.distress.fuelCostLabel')}
                    </span>
                    <span className={styles.costValue}>
                      {t('danger.distress.fuelCost', {
                        fuel: DISTRESS_CONFIG.RESPOND.FUEL_COST,
                      })}
                    </span>
                  </div>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      {t('danger.distress.lifeSupportCostLabel')}
                    </span>
                    <span className={styles.costValue}>
                      {t('danger.distress.percentCost', {
                        value: DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST,
                      })}
                    </span>
                  </div>
                </div>
                <div className={styles.rewardsSection}>
                  <h5>{t('danger.distress.rewardsHeading')}</h5>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      {t('danger.distress.creditsLabel')}
                    </span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {t('danger.distress.creditsGain', {
                        credits: formatCredits(
                          DISTRESS_CONFIG.RESPOND.CREDITS_REWARD
                        ),
                      })}
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      {t('danger.distress.civilianRepLabel')}
                    </span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {previewStandingChange(
                        factions.civilians,
                        DISTRESS_CONFIG.RESPOND.REP_REWARD,
                        FACTION_CONFIG
                      )}
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      {t('danger.distress.karmaShortLabel')}
                    </span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {previewStandingChange(
                        karma,
                        DISTRESS_CONFIG.RESPOND.KARMA_REWARD,
                        KARMA_CONFIG
                      )}
                    </span>
                  </div>
                </div>
              </div>
              {!respondCheck.valid && (
                <div className={styles.choiceRestriction}>
                  <span className={styles.restrictionText}>
                    {respondCheck.reason}
                  </span>
                </div>
              )}
            </button>

            {/* Ignore Option */}
            <button
              className={`${styles.moralChoice} ${styles.available}${selectedChoice === 'ignore' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleChoiceSelect('ignore')}
            >
              <div className={styles.choiceHeader}>
                <span className={styles.choiceName}>
                  {t('danger.distress.ignoreName')}
                </span>
                <span className={`${styles.choiceType} ${styles.moralNeutral}`}>
                  {t('danger.distress.ignoreType')}
                </span>
              </div>
              <div className={styles.choiceDescription}>
                {t('danger.distress.ignoreQuote')}
              </div>
              <div className={styles.choiceAnalysis}>
                <div className={styles.costsSection}>
                  <h5>{t('danger.distress.consequencesHeading')}</h5>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      {t('danger.distress.karmaShortLabel')}
                    </span>
                    <span className={`${styles.costValue} ${styles.negative}`}>
                      {previewStandingChange(
                        karma,
                        DISTRESS_CONFIG.IGNORE.KARMA_PENALTY,
                        KARMA_CONFIG
                      )}
                    </span>
                  </div>
                </div>
                <div className={styles.rewardsSection}>
                  <h5>{t('danger.distress.benefitsHeading')}</h5>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      {t('danger.distress.resourcesLabel')}
                    </span>
                    <span className={`${styles.rewardValue} ${styles.neutral}`}>
                      {t('danger.distress.noCost')}
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      {t('danger.distress.timeLabel')}
                    </span>
                    <span className={`${styles.rewardValue} ${styles.neutral}`}>
                      {t('danger.distress.noDelay')}
                    </span>
                  </div>
                </div>
              </div>
            </button>

            {/* Loot Option */}
            <button
              className={`${styles.moralChoice} ${styles.available}${selectedChoice === 'loot' ? ` ${styles.selected}` : ''}`}
              onClick={() => handleChoiceSelect('loot')}
            >
              <div className={styles.choiceHeader}>
                <span className={styles.choiceName}>
                  {t('danger.distress.lootName')}
                </span>
                <span className={`${styles.choiceType} ${styles.moralEvil}`}>
                  {t('danger.distress.lootType')}
                </span>
              </div>
              <div className={styles.choiceDescription}>
                {t('danger.distress.lootQuote')}
              </div>
              <div className={styles.choiceAnalysis}>
                <div className={styles.costsSection}>
                  <h5>{t('danger.distress.moralCostsHeading')}</h5>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      {t('danger.distress.timeDelayLabel')}
                    </span>
                    <span className={styles.costValue}>
                      {t('danger.distress.daysDelay', {
                        days: DISTRESS_CONFIG.LOOT.DAYS_COST,
                      })}
                    </span>
                  </div>
                  {passengerDelayWarning}
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      {t('danger.distress.karmaShortLabel')}
                    </span>
                    <span className={`${styles.costValue} ${styles.negative}`}>
                      {previewStandingChange(
                        karma,
                        DISTRESS_CONFIG.LOOT.KARMA_PENALTY,
                        KARMA_CONFIG
                      )}
                    </span>
                  </div>
                  <div className={styles.costItem}>
                    <span className={styles.costLabel}>
                      {t('danger.distress.civilianRepLabel')}
                    </span>
                    <span className={`${styles.costValue} ${styles.negative}`}>
                      {previewStandingChange(
                        factions.civilians,
                        DISTRESS_CONFIG.LOOT.REP_PENALTY,
                        FACTION_CONFIG
                      )}
                    </span>
                  </div>
                </div>
                <div className={styles.rewardsSection}>
                  <h5>{t('danger.distress.materialGainsHeading')}</h5>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      {t('danger.distress.salvageLabel')}
                    </span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {salvageText}
                    </span>
                  </div>
                  <div className={styles.rewardItem}>
                    <span className={styles.rewardLabel}>
                      {t('danger.distress.outlawRepLabel')}
                    </span>
                    <span
                      className={`${styles.rewardValue} ${styles.positive}`}
                    >
                      {previewStandingChange(
                        factions.outlaws,
                        DISTRESS_CONFIG.LOOT.OUTLAW_REP_GAIN,
                        FACTION_CONFIG
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.choiceWarning}>
                <span className={styles.warningText}>
                  {t('danger.distress.lootWarning')}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={styles.distressActions}>
          {selectedChoice && (
            <>
              <button
                className={`${styles.distressBtn} ${styles.primary}`}
                onClick={handleConfirm}
              >
                {t('danger.distress.confirm', { choice: selectedChoice })}
              </button>
              <button
                className={`${styles.distressBtn} ${styles.secondary}`}
                onClick={handleCancel}
              >
                {t('danger.distress.reconsider')}
              </button>
            </>
          )}
          {!selectedChoice && (
            <div className={styles.selectionPrompt}>
              {t('danger.distress.prompt')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Get color for distress call severity display based on urgency level.
 * Colors follow the game's visual hierarchy: green (routine) to red (critical).
 *
 * @param {keyof typeof DISTRESS_CONFIG.SEVERITY_COLORS} severity - The distress call severity level
 * @returns {string} CSS color value for the severity level
 */
function getDistressSeverityColor(severity) {
  return (
    DISTRESS_CONFIG.SEVERITY_COLORS[severity] ||
    DISTRESS_CONFIG.SEVERITY_COLORS.unknown
  );
}

/**
 * Get CSS class for resource display based on percentage value.
 * Thresholds reflect resource availability for distress response operations.
 *
 * @param {number} resource - The resource value (0-100 percentage)
 * @returns {string} CSS class name for styling the resource display
 */
function getResourceClass(resource) {
  const thresholds = CONDITION_DISPLAY_THRESHOLDS;
  if (resource >= thresholds.EXCELLENT) return 'abundant';
  if (resource >= thresholds.FAIR) return 'adequate';
  if (resource >= thresholds.POOR) return 'limited';
  return 'critical';
}

/**
 * The player's moral standing, as the tier its description is chosen by.
 *
 * @param {number} karma - Current karma value
 * @returns {'saint' | 'good' | 'neutral' | 'selfish' | 'villain'}
 */
function getKarmaTier(karma) {
  const thresholds = KARMA_DISPLAY_THRESHOLDS;
  if (karma >= thresholds.SAINT) return 'saint';
  if (karma >= thresholds.GOOD) return 'good';
  if (karma >= thresholds.BAD) return 'neutral';
  if (karma >= thresholds.VILLAIN) return 'selfish';
  return 'villain';
}
