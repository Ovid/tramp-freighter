/**
 * @fileoverview The upgrades panel, where the player buys permanent
 * improvements to the ship.
 */

import { useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { starName, upgradeText } from '@game/utils/display-names.js';
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';

import { firstClickOnly } from '@components/first-click.js';
import { messageText } from '@components/message-text.js';
import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';

import {
  calculateCreditsAfterPurchase,
  getAvailableUpgrades,
  getInstalledUpgrades,
} from './upgradesUtils';

import styles from './UpgradesPanel.module.css';

// Indexed only by ids drawn from its own keys
/** @type {Record<string, (typeof SHIP_CONFIG.UPGRADES)[keyof typeof SHIP_CONFIG.UPGRADES]>} */
const SHOP_UPGRADES = SHIP_CONFIG.UPGRADES;

/**
 * Throws if the current system isn't in the star data.
 *
 * @param {Object} props
 * @param {() => void} props.onClose
 * @returns {JSX.Element}
 */
export function UpgradesPanel({ onClose }) {
  const t = useT();
  const starData = useStarData();
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const game = useGame();
  const [pendingUpgradeId, setPendingUpgradeId] = useState(
    /** @type {string|null} */ (null)
  );
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [purchaseError, setPurchaseError] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );

  const installedUpgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);

  const availableUpgradeIds = getAvailableUpgrades({
    ship: { upgrades: installedUpgrades },
  });
  const installedUpgradeIds = getInstalledUpgrades({
    ship: { upgrades: installedUpgrades },
  });

  /** @param {string} upgradeId */
  const handlePurchaseClick = (upgradeId) => {
    setPendingUpgradeId(upgradeId);
    setPurchaseError(null);
    setShowConfirmation(true);
  };

  const handleConfirmPurchase = () => {
    if (!pendingUpgradeId) return;

    const purchaseOutcome = game.purchaseUpgrade(pendingUpgradeId);

    if (purchaseOutcome.success) {
      setShowConfirmation(false);
      setPendingUpgradeId(null);
    } else {
      setPurchaseError(purchaseOutcome);
    }
  };

  const handleCancelPurchase = () => {
    setShowConfirmation(false);
    setPendingUpgradeId(null);
  };

  /**
   * @param {string} upgradeId
   * @param {boolean} isInstalled
   */
  const renderUpgradeCard = (upgradeId, isInstalled) => {
    // Quest rewards are kept out of the shop list but still belong in Installed
    const upgrade = getUpgradeDefinition(upgradeId);
    if (!upgrade) return null;

    const effectsText = formatShipEffects(upgrade.effects);
    const text = upgradeText(upgradeId);
    const hasTradeoff = text.tradeoff !== null;
    const validation = game.validateUpgradePurchase(upgradeId);

    return (
      <div key={upgradeId} className={styles.upgradeCard}>
        <div className={styles.upgradeHeader}>
          <div className={styles.upgradeNameContainer}>
            <Portrait
              src={getPortraitUrl('icon', `upgrade_${upgradeId}`)}
              className={portraitStyles.portraitThumb}
            />
            <span className={styles.upgradeName}>{text.name}</span>
            {hasTradeoff && (
              <span className={styles.upgradeWarningSymbol} aria-hidden="true">
                {' '}
                ⚠
              </span>
            )}
          </div>
          {upgrade.cost != null && (
            <span className={styles.upgradeCost}>
              {formatCredits(upgrade.cost)}
            </span>
          )}
        </div>

        <div className={styles.upgradeDescription}>{text.description}</div>

        {effectsText.length > 0 && (
          <div className={styles.upgradeEffects}>
            <div className={styles.upgradeEffectsLabel}>
              {t('upgrades.panel.effects')}
            </div>
            <ul className={styles.upgradeEffectsList}>
              {effectsText.map((effect, index) => (
                <li key={index}>{effect}</li>
              ))}
            </ul>
          </div>
        )}

        {hasTradeoff && (
          <div className={styles.upgradeTradeoff}>
            <div className={styles.upgradeTradeoffLabel}>
              {t('upgrades.panel.tradeoff')}
            </div>
            <div className={styles.upgradeTradeoffText}>{text.tradeoff}</div>
          </div>
        )}

        {!isInstalled && (
          <>
            <div className={styles.upgradeActions}>
              <button
                className={styles.upgradePurchaseBtn}
                onClick={() => handlePurchaseClick(upgradeId)}
                disabled={!validation.valid}
              >
                {t('upgrades.panel.purchase')}
              </button>
            </div>
            {!validation.valid && (
              <div
                className={`${validationStyles.validationMessage} ${validationStyles.error}`}
              >
                {validation.reason}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const renderConfirmationDialog = () => {
    if (!showConfirmation || !pendingUpgradeId) return null;

    const upgrade = SHOP_UPGRADES[pendingUpgradeId];
    if (!upgrade) return null;

    const effectsText = formatShipEffects(upgrade.effects);
    const text = upgradeText(pendingUpgradeId);
    const hasTradeoff = text.tradeoff !== null;
    const creditsAfter = calculateCreditsAfterPurchase(
      pendingUpgradeId,
      credits
    );

    return (
      <Modal
        isOpen
        onClose={handleCancelPurchase}
        title={text.name}
        showCloseButton={false}
      >
        <div className={styles.upgradeConfirmationSection}>
          {effectsText.map((effect, index) => (
            <div key={index} className={styles.upgradeEffectItem}>
              • {effect}
            </div>
          ))}
          {hasTradeoff && (
            <div
              className={`${styles.upgradeEffectItem} ${styles.upgradeTradeoffItem}`}
            >
              <span aria-hidden="true">⚠ </span>
              {text.tradeoff}
            </div>
          )}
        </div>

        <div
          className={`${styles.upgradeConfirmationSection} ${styles.upgradeCostDisplay}`}
        >
          <div className={styles.costRow}>
            <span className={styles.costLabel}>
              {t('upgrades.panel.currentCredits')}
            </span>
            <span className={styles.costValue}>{formatCredits(credits)}</span>
          </div>
          <div className={styles.costRow}>
            <span className={styles.costLabel}>{t('upgrades.panel.cost')}</span>
            <span className={styles.costValue}>
              -{formatCredits(upgrade.cost)}
            </span>
          </div>
          <div className={`${styles.costRow} ${styles.totalRow}`}>
            <span className={styles.costLabel}>
              {t('upgrades.panel.afterPurchase')}
            </span>
            <span className={styles.costValue}>
              {formatCredits(creditsAfter)}
            </span>
          </div>
        </div>

        <div className={styles.upgradeWarning}>
          {t('upgrades.panel.permanent')}
        </div>

        {purchaseError && (
          <div
            className={`${validationStyles.validationMessage} ${validationStyles.error}`}
            role="alert"
          >
            {messageText(t, purchaseError)}
          </div>
        )}

        <div className={modalStyles.modalActions}>
          <button
            className={modalStyles.modalCancel}
            onClick={handleCancelPurchase}
          >
            {t('common.cancel')}
          </button>
          <button
            className={modalStyles.modalConfirm}
            // A small screen can put this where Purchase was
            onClick={firstClickOnly(handleConfirmPurchase)}
          >
            {t('upgrades.panel.confirm')}
          </button>
        </div>
      </Modal>
    );
  };

  const sortedAvailableUpgrades = Object.entries(SHOP_UPGRADES)
    .filter(([id]) => availableUpgradeIds.includes(id))
    .sort(([, a], [, b]) => a.cost - b.cost)
    .map(([id]) => id);

  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  const currentSystemName = starName(currentSystem.id);

  return (
    <div id="upgrades-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('upgrades.panel.close')}
      >
        ×
      </button>
      <h2>{t('upgrades.panel.title', { system: currentSystemName })}</h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_upgrades')}
        className={portraitStyles.sceneBanner}
      />

      <div className={styles.upgradesContent}>
        <div className={styles.upgradesCredits}>
          {t('upgrades.panel.credits')}{' '}
          <span id="upgrades-credits-value">{formatCredits(credits)}</span>
        </div>

        <div className={styles.upgradesSection}>
          <h3>{t('upgrades.panel.available')}</h3>
          <div id="available-upgrades-list" className={styles.upgradesList}>
            {sortedAvailableUpgrades.length === 0 ? (
              <div className={styles.upgradesEmpty}>
                {t('upgrades.panel.allInstalled')}
              </div>
            ) : (
              sortedAvailableUpgrades.map((upgradeId) =>
                renderUpgradeCard(upgradeId, false)
              )
            )}
          </div>
        </div>

        <div className={styles.upgradesSection}>
          <h3>{t('upgrades.panel.installed')}</h3>
          <div id="installed-upgrades-list" className={styles.upgradesList}>
            {installedUpgradeIds.length === 0 ? (
              <div className={styles.upgradesEmpty}>
                {t('upgrades.panel.noneInstalled')}
              </div>
            ) : (
              installedUpgradeIds.map((upgradeId) =>
                renderUpgradeCard(upgradeId, true)
              )
            )}
          </div>
        </div>
      </div>

      <div className={styles.upgradesActions}>
        <button className={buttonStyles.stationBtn} onClick={onClose}>
          {t('upgrades.panel.back')}
        </button>
      </div>

      {renderConfirmationDialog()}
    </div>
  );
}
