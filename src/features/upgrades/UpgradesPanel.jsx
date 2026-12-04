import { useState } from 'react';

import { EVENT_NAMES, SHIP_CONFIG } from '@game/constants';
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { Modal } from '@components/Modal';
import validationStyles from '@components/styles/validation.module.css';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import {
  calculateCreditsAfterPurchase,
  getAvailableUpgrades,
  getInstalledUpgrades,
} from './upgradesUtils';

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
 * @param {Callback} props.onClose - Callback to close the panel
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
      <div key={upgradeId} className="upgrade-card">
        <div className="upgrade-header">
          <div className="upgrade-name-container">
            <Portrait
              src={getPortraitUrl('icon', `upgrade_${upgradeId}`)}
              className="portrait-thumb"
            />
            <span className="upgrade-name">{upgrade.name}</span>
            {hasTradeoff && (
              <span className="upgrade-warning-symbol" aria-hidden="true">
                {' '}
                ⚠
              </span>
            )}
          </div>
          {upgrade.cost != null && (
            <span className="upgrade-cost">{formatCredits(upgrade.cost)}</span>
          )}
        </div>

        <div className="upgrade-description">{upgrade.description}</div>

        {effectsText.length > 0 && (
          <div className="upgrade-effects">
            <div className="upgrade-effects-label">Effects:</div>
            <ul className="upgrade-effects-list">
              {effectsText.map((effect, index) => (
                <li key={index}>{effect}</li>
              ))}
            </ul>
          </div>
        )}

        {hasTradeoff && (
          <div className="upgrade-tradeoff">
            <div className="upgrade-tradeoff-label">Tradeoff:</div>
            <div className="upgrade-tradeoff-text">{upgrade.tradeoff}</div>
          </div>
        )}

        {!isInstalled && (
          <>
            <div className="upgrade-actions">
              <button
                className="upgrade-purchase-btn"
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
        <div className="upgrade-confirmation-section">
          {effectsText.map((effect, index) => (
            <div key={index} className="upgrade-effect-item">
              • {effect}
            </div>
          ))}
          {hasTradeoff && (
            <div className="upgrade-effect-item upgrade-tradeoff-item">
              <span aria-hidden="true">⚠ </span>
              {upgrade.tradeoff}
            </div>
          )}
        </div>

        <div className="upgrade-confirmation-section upgrade-cost-display">
          <div className="cost-row">
            <span className="cost-label">Current Credits:</span>
            <span className="cost-value">{formatCredits(credits)}</span>
          </div>
          <div className="cost-row">
            <span className="cost-label">Cost:</span>
            <span className="cost-value">-{formatCredits(upgrade.cost)}</span>
          </div>
          <div className="cost-row total-row">
            <span className="cost-label">After Purchase:</span>
            <span className="cost-value">{formatCredits(creditsAfter)}</span>
          </div>
        </div>

        <div className="upgrade-warning">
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

        <div className="modal-actions">
          <button className="modal-cancel" onClick={handleCancelPurchase}>
            Cancel
          </button>
          <button className="modal-confirm" onClick={handleConfirmPurchase}>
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
    <div id="upgrades-panel" className="panel-base visible">
      <button className="close-btn" onClick={onClose} aria-label="Close">
        ×
      </button>
      <h2>
        Ship Upgrades - <span>{currentSystemName}</span>
      </h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_upgrades')}
        className="scene-banner"
      />

      <div className="upgrades-content">
        {/* Credits Display */}
        <div className="upgrades-credits">
          Credits:{' '}
          <span id="upgrades-credits-value">{formatCredits(credits)}</span>
        </div>

        {/* Available Upgrades Section */}
        <div className="upgrades-section">
          <h3>Available Upgrades</h3>
          <div id="available-upgrades-list" className="upgrades-list">
            {sortedAvailableUpgrades.length === 0 ? (
              <div className="upgrades-empty">All upgrades installed</div>
            ) : (
              sortedAvailableUpgrades.map((upgradeId) =>
                renderUpgradeCard(upgradeId, false)
              )
            )}
          </div>
        </div>

        {/* Installed Upgrades Section */}
        <div className="upgrades-section">
          <h3>Installed Upgrades</h3>
          <div id="installed-upgrades-list" className="upgrades-list">
            {installedUpgradeIds.length === 0 ? (
              <div className="upgrades-empty">No upgrades installed</div>
            ) : (
              installedUpgradeIds.map((upgradeId) =>
                renderUpgradeCard(upgradeId, true)
              )
            )}
          </div>
        </div>
      </div>

      <div className="upgrades-actions">
        <button className="station-btn secondary" onClick={onClose}>
          Back to Station
        </button>
      </div>

      {renderConfirmationDialog()}
    </div>
  );
}
