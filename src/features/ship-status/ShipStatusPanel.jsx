import { useGame } from '@context/GameContext';
import { EVENT_NAMES } from '@game/event-names.js';
import { formatShipEffects } from '@game/utils/ship-effects.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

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
 * ShipStatusPanel - React component for displaying ship status
 *
 * Displays ship name, condition (hull, engine, life support), upgrades, and quirks.
 * Provides a comprehensive view of the ship's current state and personality.
 *
 * Architecture: react-migration
 * Validates: Requirements 8.7
 *
 * @param {Object} props
 * @param {() => void} props.onClose - Callback to close the panel
 */
export function ShipStatusPanel({ onClose }) {
  const t = useT();
  // Access GameCoordinator
  const game = useGame();

  // Subscribe to game events
  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const shipCondition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);

  /**
   * Render a single condition bar
   *
   * @param {string} label - Condition label (Hull, Engine, Life Support)
   * @param {number} value - Condition value (0-100)
   * @param {string | undefined} fillClass - A CSS Module class, which the
   *   module types as possibly missing
   * @returns {JSX.Element} Condition bar element
   */
  const renderConditionBar = (label, value, fillClass) => {
    return (
      <div className={styles.shipStatusConditionItem} key={label}>
        <div className={styles.infoLabel}>{label}</div>
        <div className={styles.conditionBar}>
          <div
            className={`${styles.conditionFill} ${fillClass}`}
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
   * Render a single quirk item
   *
   * @param {string} quirkId - Quirk identifier
   * @returns {JSX.Element|null} Quirk item element
   */
  const renderQuirk = (quirkId) => {
    const quirk = game.getQuirkDefinition(quirkId);

    if (!quirk) {
      return null;
    }

    return (
      <div className={styles.quirkItem} key={quirkId}>
        <div className={styles.quirkHeader}>
          <Portrait
            src={getPortraitUrl('icon', `quirk_${quirkId}`)}
            className={styles.quirkPortrait}
          />
          <span className={styles.quirkName}>{quirk.name}</span>
        </div>
        <div className={styles.quirkDescription}>{quirk.description}</div>
        {renderEffects(quirk.effects)}
        <div className={styles.quirkFlavor}>{quirk.flavor}</div>
      </div>
    );
  };

  /**
   * Render a single upgrade item
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {JSX.Element|null} Upgrade item element
   */
  const renderUpgrade = (upgradeId) => {
    const upgrade = game.getUpgradeDefinition(upgradeId);

    if (!upgrade) {
      return null;
    }

    return (
      <div className={styles.quirkItem} key={upgradeId}>
        <div className={styles.quirkHeader}>
          <Portrait
            src={getPortraitUrl('icon', `upgrade_${upgradeId}`)}
            className={styles.quirkPortrait}
          />
          <span className={styles.quirkName}>{upgrade.name}</span>
        </div>
        <div className={styles.quirkDescription}>{upgrade.description}</div>
        {renderEffects(upgrade.effects)}
        {upgrade.tradeoff && (
          <div className={styles.quirkFlavor}>Tradeoff: {upgrade.tradeoff}</div>
        )}
      </div>
    );
  };

  return (
    <div id="ship-status-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close ship status panel"
      >
        ×
      </button>
      <h2>
        <Portrait
          src={getPortraitUrl('ship', 'tanaka_mk3')}
          className={portraitStyles.portraitThumb}
        />
        SHIP STATUS — {shipName}
      </h2>

      {/* Ship Condition Section */}
      <div className={styles.shipStatusSection}>
        <h3>Condition</h3>
        <div className={styles.shipStatusConditions}>
          {renderConditionBar(
            'Hull',
            shipCondition.hull,
            conditionBarStyles.hullBar
          )}
          {renderConditionBar(
            'Engine',
            shipCondition.engine,
            conditionBarStyles.engineBar
          )}
          {renderConditionBar(
            'Life Support',
            shipCondition.lifeSupport,
            conditionBarStyles.lifeSupportBar
          )}
        </div>
      </div>

      {/* Upgrades Section */}
      <div className={styles.shipStatusSection}>
        <h3>Upgrades</h3>
        <div className={styles.shipQuirksList}>
          {upgrades.length === 0 ? (
            <div className={styles.shipQuirksEmpty}>No upgrades installed</div>
          ) : (
            upgrades.map((upgradeId) => renderUpgrade(upgradeId))
          )}
        </div>
      </div>

      {/* Quirks Section */}
      <div className={styles.shipStatusSection}>
        <h3>Ship Quirks</h3>
        <div className={styles.shipQuirksList}>
          {quirks.length === 0 ? (
            <div className={styles.shipQuirksEmpty}>No quirks</div>
          ) : (
            quirks.map((quirkId) => renderQuirk(quirkId))
          )}
        </div>
      </div>
    </div>
  );
}
