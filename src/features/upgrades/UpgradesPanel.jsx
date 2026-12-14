import { useState } from 'react';

import { SHIP_CONFIG } from '@game/constants';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import modalStyles from '@components/styles/modal.module.css';
import panelStyles from '@components/styles/panel.module.css';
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
 * UpgradesPanel component for purchasing ship upgrades.
 *
 * Displays available and installed upgrades with their effects, costs,
 * and tradeoffs. Provides confirmation dialog for permanent upgrades.
 *
 * React Migration Spec: Requirements 8.4
 *
 * @param {Object} props - Component props
 * @param {() => void} props.onClose - Callback to close the panel
 * @returns {JSX.Element} Upgrades panel component
 */
export function UpgradesPanel({ onClose }) {
  const starData = useStarData();
  const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const { purchaseUpgrade, validateUpgradePurchase } = useGameAction();

  const [pendingUpgradeId, setPendingUpgradeId] = useState(
    /** @type {string|null} */ (null)
  );
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [purchaseError, setPurchaseError] = useState(
    /** @type {string|null} */ (null)
  );

  // Subscribe to upgrades changes to get current upgrade state
  const installedUpgrades = useGameEvent(EVENT_NAMES.UPGRADES_CHANGED);

  // Calculate available and installed upgrades from events
  const availableUpgradeIds = getAvailableUpgrades({
    ship: { upgrades: installedUpgrades || [] },
  });
  const installedUpgradeIds = getInstalledUpgrades({
    ship: { upgrades: installedUpgrades || [] },
  });

  /** @param {string} upgradeId */
  const handlePurchaseClick = (upgradeId) => {
    setPendingUpgradeId(upgradeId);
    setPurchaseError(null);
    setShowConfirmation(true);
  };

  const handleConfirmPurchase = () => {
    if (!pendingUpgradeId) return;

    const purchaseOutcome = purchaseUpgrade(pendingUpgradeId);

    if (purchaseOutcome.success) {
      setShowConfirmation(false);
      setPendingUpgradeId(null);
    } else {
      setPurchaseError(purchaseOutcome.reason);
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
    const hasTradeoff = upgrade.tradeoff && upgrade.tradeoff !== 'None';
    const validation = validateUpgradePurchase(upgradeId);

    return (
      <div key={upgradeId} className={styles.upgradeCard}>
        <div className={styles.upgradeHeader}>
          <div className={styles.upgradeNameContainer}>
            <Portrait
              src={getPortraitUrl('icon', `upgrade_${upgradeId}`)}
              className={portraitStyles.portraitThumb}
            />
            <span className={styles.upgradeName}>{upgrade.name}</span>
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

        <div className={styles.upgradeDescription}>{upgrade.description}</div>

        {effectsText.length > 0 && (
          <div className={styles.upgradeEffects}>
            <div className={styles.upgradeEffectsLabel}>Effects:</div>
            <ul className={styles.upgradeEffectsList}>
              {effectsText.map((effect, index) => (
                <li key={index}>{effect}</li>
              ))}
            </ul>
          </div>
        )}

        {hasTradeoff && (
          <div className={styles.upgradeTradeoff}>
            <div className={styles.upgradeTradeoffLabel}>Tradeoff:</div>
            <div className={styles.upgradeTradeoffText}>{upgrade.tradeoff}</div>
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
                Purchase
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
    const hasTradeoff = upgrade.tradeoff && upgrade.tradeoff !== 'None';
    const creditsAfter = calculateCreditsAfterPurchase(
      pendingUpgradeId,
      credits
    );

    return (
      <Modal
        isOpen
        onClose={handleCancelPurchase}
        title={upgrade.name}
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
              {upgrade.tradeoff}
            </div>
          )}
        </div>

        <div
          className={`${styles.upgradeConfirmationSection} ${styles.upgradeCostDisplay}`}
        >
          <div className={styles.costRow}>
            <span className={styles.costLabel}>Current Credits:</span>
            <span className={styles.costValue}>{formatCredits(credits)}</span>
          </div>
          <div className={styles.costRow}>
            <span className={styles.costLabel}>Cost:</span>
            <span className={styles.costValue}>
              -{formatCredits(upgrade.cost)}
            </span>
          </div>
          <div className={`${styles.costRow} ${styles.totalRow}`}>
            <span className={styles.costLabel}>After Purchase:</span>
            <span className={styles.costValue}>
              {formatCredits(creditsAfter)}
            </span>
          </div>
        </div>

        <div className={styles.upgradeWarning}>
          ⚠ Upgrades are permanent and cannot be removed
        </div>

        {purchaseError && (
          <div
            className={`${validationStyles.validationMessage} ${validationStyles.error}`}
            role="alert"
          >
            {purchaseError}
          </div>
        )}

        <div className={modalStyles.modalActions}>
          <button
            className={modalStyles.modalCancel}
            onClick={handleCancelPurchase}
          >
            Cancel
          </button>
          <button
            className={modalStyles.modalConfirm}
            onClick={handleConfirmPurchase}
          >
            Confirm Purchase
          </button>
        </div>
      </Modal>
    );
  };

  // Sort available upgrades by cost (cheapest first)
  const sortedAvailableUpgrades = [...availableUpgradeIds].sort(
    (a, b) => SHOP_UPGRADES[a].cost - SHOP_UPGRADES[b].cost
  );

  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  const currentSystemName = currentSystem.name;

  return (
    <div
      id="upgrades-panel"
      className={`${styles.panel} ${panelStyles.visible}`}
    >
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close upgrades panel"
      >
        ×
      </button>
      <h2>
        Ship Upgrades - <span>{currentSystemName}</span>
      </h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_upgrades')}
        className={portraitStyles.sceneBanner}
      />

      <div className={styles.upgradesContent}>
        {/* Credits Display */}
        <div className={styles.upgradesCredits}>
          Credits:{' '}
          <span id="upgrades-credits-value">{formatCredits(credits)}</span>
        </div>

        {/* Available Upgrades Section */}
        <div className={styles.upgradesSection}>
          <h3>Available Upgrades</h3>
          <div id="available-upgrades-list" className={styles.upgradesList}>
            {sortedAvailableUpgrades.length === 0 ? (
              <div className={styles.upgradesEmpty}>All upgrades installed</div>
            ) : (
              sortedAvailableUpgrades.map((upgradeId) =>
                renderUpgradeCard(upgradeId, false)
              )
            )}
          </div>
        </div>

        {/* Installed Upgrades Section */}
        <div className={styles.upgradesSection}>
          <h3>Installed Upgrades</h3>
          <div id="installed-upgrades-list" className={styles.upgradesList}>
            {installedUpgradeIds.length === 0 ? (
              <div className={styles.upgradesEmpty}>No upgrades installed</div>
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
          Back to Station
        </button>
      </div>

      {renderConfirmationDialog()}
    </div>
  );
}
