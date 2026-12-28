/**
 * @fileoverview The full report on the ship: condition, upgrades, and quirks.
 * The HUD's short version is ShipStatus.jsx.
 */

import { useGame } from '@context/GameContext';
import { EVENT_NAMES } from '@game/event-names.js';
import { quirkText, upgradeText } from '@game/utils/display-names.js';
import { formatShipEffects } from '@game/utils/ship-effects.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { getConditionClass } from '@components/condition-class.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import conditionBarStyles from '@components/styles/condition-bar.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import styles from './ShipStatusPanel.module.css';

/** @param {import('@game/state/game-state').ShipEffects|undefined} effects */
const renderEffects = (effects) =>
  formatShipEffects(effects).map((line) => (
    <div className={styles.quirkEffect} key={line}>
      {line}
    </div>
  ));

/**
 * @param {Object} props
 * @param {() => void} props.onClose
 */
export function ShipStatusPanel({ onClose }) {
  const t = useT();
  const game = useGame();

  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const shipCondition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);

  /**
   * @param {string} label
   * @param {number} value - 0 to 100
   * @param {string | undefined} fillClass - A CSS Module class, which the
   *   module types as possibly missing
   * @returns {JSX.Element}
   */
  const renderConditionBar = (label, value, fillClass) => {
    return (
      <div className={styles.shipStatusConditionItem} key={label}>
        <div className={styles.infoLabel}>{label}</div>
        <div className={styles.conditionBar}>
          <div
            className={`${styles.conditionFill} ${fillClass} ${conditionBarStyles[getConditionClass(value)]}`}
            style={{ width: `${value}%` }}
          >
            <span className={styles.conditionValue}>
              {t('common.percent', { value: Math.round(value) })}
            </span>
          </div>
        </div>
      </div>
    );
  };

  /**
   * @param {string} quirkId
   * @returns {JSX.Element|null}
   */
  const renderQuirk = (quirkId) => {
    const quirk = game.getQuirkDefinition(quirkId);

    if (!quirk) {
      return null;
    }
    const text = quirkText(quirkId);

    return (
      <div className={styles.quirkItem} key={quirkId}>
        <div className={styles.quirkHeader}>
          <Portrait
            src={getPortraitUrl('icon', `quirk_${quirkId}`)}
            className={styles.quirkPortrait}
          />
          <span className={styles.quirkName}>{text.name}</span>
        </div>
        <div className={styles.quirkDescription}>{text.description}</div>
        {renderEffects(quirk.effects)}
        <div className={styles.quirkFlavor}>{text.flavor}</div>
      </div>
    );
  };

  /**
   * @param {string} upgradeId
   * @returns {JSX.Element|null}
   */
  const renderUpgrade = (upgradeId) => {
    const upgrade = game.getUpgradeDefinition(upgradeId);

    if (!upgrade) {
      return null;
    }
    const text = upgradeText(upgradeId);

    return (
      <div className={styles.quirkItem} key={upgradeId}>
        <div className={styles.quirkHeader}>
          <Portrait
            src={getPortraitUrl('icon', `upgrade_${upgradeId}`)}
            className={styles.quirkPortrait}
          />
          <span className={styles.quirkName}>{text.name}</span>
        </div>
        <div className={styles.quirkDescription}>{text.description}</div>
        {renderEffects(upgrade.effects)}
        {text.tradeoff && (
          <div className={styles.quirkFlavor}>
            {t('shipStatus.panel.tradeoff', { tradeoff: text.tradeoff })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div id="ship-status-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('shipStatus.panel.close')}
      >
        ×
      </button>
      <h2>
        <Portrait
          src={getPortraitUrl('ship', 'tanaka_mk3')}
          className={portraitStyles.portraitThumb}
        />
        {t('shipStatus.panel.title', { shipName })}
      </h2>
      <p className={styles.gameMode}>
        {t('shipStatus.panel.mode', {
          mode: t(`gameMode.${game.getGameMode()}`),
        })}
      </p>

      <div className={styles.shipStatusSection}>
        <h3>{t('shipStatus.panel.condition')}</h3>
        <div className={styles.shipStatusConditions}>
          {renderConditionBar(
            t('shipStatus.panel.hull'),
            shipCondition.hull,
            conditionBarStyles.hullBar
          )}
          {renderConditionBar(
            t('shipStatus.panel.engine'),
            shipCondition.engine,
            conditionBarStyles.engineBar
          )}
          {renderConditionBar(
            t('shipStatus.panel.lifeSupport'),
            shipCondition.lifeSupport,
            conditionBarStyles.lifeSupportBar
          )}
        </div>
      </div>

      <div className={styles.shipStatusSection}>
        <h3>{t('shipStatus.panel.upgrades')}</h3>
        <div className={styles.shipQuirksList}>
          {upgrades.length === 0 ? (
            <div className={styles.shipQuirksEmpty}>
              {t('shipStatus.panel.noUpgrades')}
            </div>
          ) : (
            upgrades.map((upgradeId) => renderUpgrade(upgradeId))
          )}
        </div>
      </div>

      <div className={styles.shipStatusSection}>
        <h3>{t('shipStatus.panel.quirks')}</h3>
        <div className={styles.shipQuirksList}>
          {quirks.length === 0 ? (
            <div className={styles.shipQuirksEmpty}>
              {t('shipStatus.panel.noQuirks')}
            </div>
          ) : (
            quirks.map((quirkId) => renderQuirk(quirkId))
          )}
        </div>
      </div>
    </div>
  );
}
