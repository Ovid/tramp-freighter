/**
 * @fileoverview The warning shown before a jump into a risky system, or in a
 * ship that may not survive it.
 */

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { useGame } from '@context/GameContext';
import { DANGER_CONFIG } from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { goodName } from '@game/utils/display-names.js';
import { restrictedGoods } from '@game/utils/restricted-goods.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { isTopFocusTrap, useFocusTrap } from '@hooks/useFocusTrap';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { ArrivalConditions } from '@components/ArrivalConditions.jsx';
import { firstClickOnly } from '@components/first-click.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import styles from './DangerWarningDialog.module.css';

/**
 * The line for each factor the pirate odds can apply, in the order shown.
 * tone is the line's extra class, named here so the unused-class check sees it.
 * @type {{id: import('@game/state/game-state').PirateOddsFactor, icon: string, tone?: string, key: import('@i18n/index.js').MessageKey}[]}
 */
const FACTOR_LINES = [
  { id: 'cargo', icon: '📦', key: 'danger.warning.cargoFactor' },
  {
    id: 'illegalCargo',
    icon: '⚠️',
    tone: styles.warning,
    key: 'danger.warning.illegalCargoFactor',
  },
  {
    id: 'engine',
    icon: '⚠️',
    tone: styles.warning,
    key: 'danger.warning.engineFactor',
  },
  {
    id: 'ship',
    icon: '📡',
    tone: styles.positive,
    key: 'danger.warning.shipFactor',
  },
  {
    id: 'authoritiesGood',
    icon: '🛡️',
    tone: styles.positive,
    key: 'danger.warning.authorityGoodFactor',
  },
  {
    id: 'authoritiesPoor',
    icon: '🛡️',
    tone: styles.warning,
    key: 'danger.warning.authorityPoorFactor',
  },
  {
    id: 'outlawsGood',
    icon: '🏴‍☠️',
    tone: styles.positive,
    key: 'danger.warning.outlawGoodFactor',
  },
  {
    id: 'outlawsPoor',
    icon: '🏴‍☠️',
    tone: styles.warning,
    key: 'danger.warning.outlawPoorFactor',
  },
];

/**
 * @param {Object} props
 * @param {number} props.destinationSystemId
 * @param {string} props.destinationSystemName
 * @param {import('@game/state/game-state').JumpForecast|null} [props.forecast]
 * @param {boolean} [props.showDanger] - False leaves only the ship's part
 * @param {() => void} props.onProceed
 * @param {() => void} props.onCancel - Also runs on Escape
 */
export function DangerWarningDialog({
  destinationSystemId,
  destinationSystemName,
  forecast = null,
  showDanger = true,
  onProceed,
  onCancel,
}) {
  const t = useT();
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef);

  // Other panels stand down on Escape while a modal overlay is open, so this
  // dialog has to handle it itself, unless a dialog stacked over it has it.
  useEffect(() => {
    /** @param {KeyboardEvent} e */
    const handleKeyDown = (e) => {
      // A held key repeats into whatever opens after this closes
      if (e.key === 'Escape' && !e.repeat && isTopFocusTrap(dialogRef)) {
        // Closing can remove the overlay before the next document listener
        // checks for it
        e.stopImmediatePropagation();
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  const game = useGame();
  // Subscriptions re-render the dialog when the odds' inputs change
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);

  const dangerZone = useDangerZone(destinationSystemId);

  const { pirateChance, pirateFactors, inspectionChance } =
    game.previewEncounterChances(destinationSystemId);
  const restricted = restrictedGoods(cargo, dangerZone, destinationSystemId);

  const handleProceedClick = () => {
    onProceed();
  };

  const shipAtRisk =
    forecast !== null &&
    Object.values(forecast.systems).some(({ critical }) => critical);
  const zoneColor = getZoneColor(dangerZone);

  // The backdrop keeps stars from being clicked mid-decision, and is
  // deliberately not click-to-dismiss. Portalled so that dialogs sharing a
  // z-index paint in the order their focus traps stack.
  return createPortal(
    <div className={modalStyles.modalOverlay} data-modal-overlay>
      <div
        ref={dialogRef}
        id="danger-warning-dialog"
        className={styles.panel}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="danger-warning-title"
        aria-describedby={shipAtRisk ? 'danger-warning-ship-text' : undefined}
      >
        <button
          className={styles.closeBtn}
          onClick={onCancel}
          aria-label={t('danger.warning.closeLabel')}
        >
          ×
        </button>
        <h2 id="danger-warning-title">{t('danger.warning.title')}</h2>

        <div className={styles.warningContent}>
          {shipAtRisk && (
            <section
              className={styles.warningSection}
              aria-labelledby="danger-warning-ship"
            >
              <h3 id="danger-warning-ship">
                {t('danger.warning.shipHeading')}
              </h3>
              <div id="danger-warning-ship-text">
                <p>
                  {t(
                    forecast.fatal
                      ? 'danger.warning.shipFatal'
                      : 'danger.warning.shipCritical'
                  )}
                </p>
                <ArrivalConditions forecast={forecast} criticalOnly />
              </div>
            </section>
          )}

          {showDanger && (
            <>
              <div
                className={`${styles.warningSection} ${styles.destinationInfo}`}
              >
                <h3>{t('danger.warning.destinationHeading')}</h3>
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
                        {t('danger.warning.securityLabel')}
                      </span>
                      <span
                        className={`${styles.classificationValue} ${styles[dangerZone]}`}
                        style={{ color: zoneColor }}
                      >
                        {t('danger.warning.zoneName', { zone: dangerZone })}
                      </span>
                    </div>
                    <div className={styles.zoneDescription}>
                      {t('danger.warning.zoneDescription', {
                        zone: dangerZone,
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`${styles.warningSection} ${styles.riskAssessment}`}
              >
                <h3>{t('danger.warning.riskHeading')}</h3>
                <div className={styles.riskGrid}>
                  <div className={styles.riskItem}>
                    <div className={styles.riskHeader}>
                      <span className={styles.riskLabel}>
                        {t('danger.warning.pirateLabel')}
                      </span>
                      <span
                        className={`${styles.riskValue} ${styles[getRiskLevel(pirateChance)]}`}
                      >
                        {t('common.percent', {
                          value: toPercent(pirateChance),
                        })}
                      </span>
                    </div>
                    <div className={styles.riskDescription}>
                      {t('danger.warning.pirateDescription')}
                    </div>
                  </div>

                  <div className={styles.riskItem}>
                    <div className={styles.riskHeader}>
                      <span className={styles.riskLabel}>
                        {t('danger.warning.inspectionLabel')}
                      </span>
                      <span
                        className={`${styles.riskValue} ${styles[getRiskLevel(inspectionChance)]}`}
                      >
                        {t('common.percent', {
                          value: toPercent(inspectionChance),
                        })}
                      </span>
                    </div>
                    <div className={styles.riskDescription}>
                      {t('danger.warning.inspectionDescription')}
                    </div>
                  </div>
                </div>

                {pirateFactors.length > 0 && (
                  <div className={styles.riskFactors}>
                    <h4>{t('danger.warning.modifiersHeading')}</h4>
                    <div className={styles.factorsList}>
                      {FACTOR_LINES.filter(({ id }) =>
                        pirateFactors.includes(id)
                      ).map(({ id, icon, tone, key }) => (
                        <div
                          key={id}
                          className={
                            tone ? `${styles.factor} ${tone}` : styles.factor
                          }
                        >
                          <span
                            className={styles.factorIcon}
                            aria-hidden="true"
                          >
                            {icon}
                          </span>
                          <span className={styles.factorText}>{t(key)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {restricted.length > 0 && (
                <section
                  className={styles.warningSection}
                  aria-labelledby="danger-warning-restricted"
                >
                  <h3 id="danger-warning-restricted">
                    {t('danger.warning.restrictedHeading')}
                  </h3>
                  <div className={styles.factorsList}>
                    {restricted.map((good) => (
                      <div
                        key={good}
                        className={`${styles.factor} ${styles.warning}`}
                      >
                        <span className={styles.factorIcon} aria-hidden="true">
                          🚫
                        </span>
                        <span className={styles.factorText}>
                          {t('danger.warning.restrictedGood', {
                            good: goodName(good),
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {dangerZone !== 'safe' && (
                <div
                  className={`${styles.warningSection} ${styles.safetyRecommendations}`}
                >
                  <h3>{t('danger.warning.recommendationsHeading')}</h3>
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
                            {t('danger.warning.dangerousRec')}
                          </span>
                        </div>
                        <div className={styles.recommendation}>
                          <span className={styles.recIcon} aria-hidden="true">
                            🔧
                          </span>
                          <span className={styles.recText}>
                            {t('danger.warning.conditionRec')}
                          </span>
                        </div>
                      </>
                    )}
                    {dangerZone === 'contested' && (
                      <div
                        className={`${styles.recommendation} ${styles.warning}`}
                      >
                        <span className={styles.recIcon} aria-hidden="true">
                          ⚠️
                        </span>
                        <span className={styles.recText}>
                          {t('danger.warning.contestedRec')}
                        </span>
                      </div>
                    )}
                    <div className={styles.recommendation}>
                      <span className={styles.recIcon} aria-hidden="true">
                        💰
                      </span>
                      <span className={styles.recText}>
                        {t('danger.warning.cargoRec')}
                      </span>
                    </div>
                    <div className={styles.recommendation}>
                      <span className={styles.recIcon} aria-hidden="true">
                        🛣️
                      </span>
                      <span className={styles.recText}>
                        {t('danger.warning.routeRec', {
                          routes: t('hud.quickAccess.systemInfo'),
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className={styles.warningActions}>
          <button
            className={`${styles.warningBtn} ${styles.primary}`}
            // A small screen can put this where the jump button was
            onClick={firstClickOnly(handleProceedClick)}
          >
            {shipAtRisk || (showDanger && dangerZone === 'dangerous')
              ? t('danger.warning.acceptRisk')
              : t('danger.warning.proceed')}
          </button>
          <button
            className={`${styles.warningBtn} ${styles.secondary}`}
            data-autofocus={forecast?.fatal ? true : undefined}
            onClick={onCancel}
          >
            {t('danger.warning.cancel')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * The colour a danger zone's name is shown in.
 *
 * @param {string} dangerZone
 * @returns {string}
 */
function getZoneColor(dangerZone) {
  switch (dangerZone) {
    case 'safe':
      return 'var(--color-success)';
    case 'contested':
      return '#ffaa00';
    case 'dangerous':
      return '#ff6b6b';
    default:
      return '#ffffff';
  }
}

/**
 * The CSS class an encounter chance is shown in.
 *
 * @param {number} probability - 0 to 1
 * @returns {string}
 */
function getRiskLevel(probability) {
  const { HIGH, MODERATE, LOW } = DANGER_CONFIG.RISK_LEVEL_THRESHOLDS;
  if (probability >= HIGH) return 'high';
  if (probability >= MODERATE) return 'moderate';
  if (probability >= LOW) return 'low';
  return 'minimal';
}
