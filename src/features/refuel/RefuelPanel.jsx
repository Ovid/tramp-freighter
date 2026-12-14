import { useState } from 'react';

import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';
import { TRADE_CONFIG } from '@components/ui-config.js';

import { calculateMaxRefuel } from './refuelUtils';

import styles from './RefuelPanel.module.css';

/**
 * RefuelPanel - React component for refueling the ship
 *
 * Manages local state for the refuel amount slider and displays real-time
 * cost calculations and validation messages. Uses the Bridge Pattern to
 * subscribe to fuel and credit changes and trigger refuel actions.
 *
 * React Migration Spec - Requirements 8.2, 27.1, 27.2, 27.3, 27.4, 27.5
 *
 * @param {Object} props
 * @param {() => void} props.onClose - Callback to close the panel
 */
export function RefuelPanel({ onClose }) {
  // Subscribe to game state changes
  const fuel = useGameEvent(EVENT_NAMES.FUEL_CHANGED);
  const fuelCapacity = useGameEvent(EVENT_NAMES.FUEL_CAPACITY_CHANGED);
  const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystem = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);

  // Get action methods
  const { refuel, validateRefuel, getFuelPrice, getBestServiceDiscount } =
    useGameAction();
  const fuelPrice = getFuelPrice(currentSystem);

  const bestDiscount = getBestServiceDiscount('refuel');

  // Derive effective price once, accounting for any NPC discount
  const effectiveFuelPrice =
    bestDiscount.discount > 0
      ? fuelPrice * (1 - bestDiscount.discount)
      : fuelPrice;

  const maxRefuel = calculateMaxRefuel(
    fuel,
    credits,
    effectiveFuelPrice,
    fuelCapacity
  );

  // Slider amount (UI-only state), starting at the quick-buy amount or the
  // most the player can take, whichever is less
  const [amount, setAmount] = useState(() =>
    Math.max(0, Math.min(TRADE_CONFIG.QUICK_BUY_QUANTITY, maxRefuel))
  );

  // The game prices the refuel, so the panel shows exactly what it charges
  const finalValidation = validateRefuel(
    fuel,
    amount,
    credits,
    effectiveFuelPrice
  );
  const finalTotalCost = finalValidation.cost;
  const totalCost = validateRefuel(fuel, amount, credits, fuelPrice).cost;

  /**
   * Handle slider value changes
   * @param {import('react').ChangeEvent<HTMLInputElement>} e - Change event from range input
   */
  const handleAmountChange = (e) => {
    setAmount(Number(e.target.value));
  };

  /**
   * Set slider to maximum refuelable amount
   */
  const handleMaxClick = () => {
    setAmount(maxRefuel);
  };

  /**
   * Confirm refuel transaction and reset slider
   */
  const handleConfirm = () => {
    if (finalValidation.valid && amount > 0) {
      refuel(amount, bestDiscount.discount);
      // Reset amount after successful refuel
      setAmount(0);
    }
  };

  // Determine validation message
  /** @type {string|null} */
  let validationMessage = '';
  let validationClass = validationStyles.validationMessage;

  if (amount <= 0) {
    validationMessage = 'Enter an amount to refuel';
    validationClass = `${validationStyles.validationMessage} ${validationStyles.info}`;
  } else if (!finalValidation.valid) {
    validationMessage = finalValidation.reason;
    validationClass = `${validationStyles.validationMessage} ${validationStyles.error}`;
  }

  return (
    <div id="refuel-panel" className={`${styles.panel} ${styles.visible}`}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close refuel panel"
      >
        ×
      </button>
      <h2>Refuel</h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_refuel')}
        className={portraitStyles.sceneBanner}
      />

      <div className={styles.refuelContent}>
        <div className={`${styles.refuelSection} ${styles.refuelStatus}`}>
          <h3>Current Status</h3>
          <div className={styles.infoRow}>
            <span className={styles.label}>Current Fuel:</span>
            <span className={styles.value}>
              {fuel} / {fuelCapacity}
            </span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.label}>Price per fuel:</span>
            <span className={styles.value}>{formatCredits(fuelPrice)}</span>
          </div>
        </div>

        <div className={`${styles.refuelSection} ${styles.refuelControls}`}>
          <h3>Refuel Amount</h3>
          <div className={styles.refuelInputGroup}>
            <label htmlFor="refuel-amount">Amount:</label>
            <input
              id="refuel-amount"
              type="range"
              min="0"
              max={maxRefuel}
              value={amount}
              onChange={handleAmountChange}
            />
            <span className={styles.value}>{amount} fuel</span>
          </div>

          <div className={styles.refuelButtons}>
            <button
              type="button"
              className={styles.refuelPresetBtn}
              onClick={handleMaxClick}
            >
              Max ({maxRefuel} fuel)
            </button>
          </div>

          <div className={styles.refuelCostDisplay}>
            <div className={styles.costRow}>
              <span className={styles.costLabel}>Total Cost:</span>
              <span className={styles.costValue}>
                {formatCredits(finalTotalCost)}
              </span>
            </div>
            {bestDiscount.discount > 0 && (
              <div>
                <span>
                  Discount ({toPercent(bestDiscount.discount)}% from{' '}
                  {bestDiscount.npcName}):
                </span>
                <span>-{formatCredits(totalCost - finalTotalCost)}</span>
              </div>
            )}
          </div>

          {validationMessage && (
            <div className={validationClass} role="alert">
              {validationMessage}
            </div>
          )}
        </div>

        <div className={styles.refuelActions}>
          <button
            className={buttonStyles.stationBtn}
            onClick={handleConfirm}
            disabled={!finalValidation.valid || amount <= 0}
          >
            Confirm Refuel
          </button>
          <button
            className={`${buttonStyles.stationBtn} ${buttonStyles.secondary}`}
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
