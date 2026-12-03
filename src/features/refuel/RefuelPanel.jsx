import { useState } from 'react';

import { EVENT_NAMES, TRADE_CONFIG } from '@game/constants.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import { calculateMaxRefuel } from './refuelUtils';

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
 * @param {Callback} props.onClose - Callback to close the panel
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
  let validationClass = 'validation-message';

  if (amount <= 0) {
    validationMessage = 'Enter an amount to refuel';
    validationClass = 'validation-message info';
  } else if (!finalValidation.valid) {
    validationMessage = finalValidation.reason;
    validationClass = 'validation-message error';
  }

  return (
    <div id="refuel-panel" className="visible">
      <button className="close-btn" onClick={onClose} aria-label="Close">
        ×
      </button>
      <h2>Refuel</h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_refuel')}
        className="scene-banner"
      />

      <div className="refuel-content">
        <div className="refuel-section refuel-status">
          <h3>Current Status</h3>
          <div className="info-row">
            <span className="label">Current Fuel:</span>
            <span className="value">{Math.round(fuel)}%</span>
          </div>
          <div className="info-row">
            <span className="label">Price per %:</span>
            <span className="value">{formatCredits(fuelPrice)}</span>
          </div>
        </div>

        <div className="refuel-section refuel-controls">
          <h3>Refuel Amount</h3>
          <div className="refuel-input-group">
            <label htmlFor="refuel-amount">Amount:</label>
            <input
              id="refuel-amount"
              type="range"
              min="0"
              max={maxRefuel}
              value={amount}
              onChange={handleAmountChange}
            />
            <span className="value">{amount}%</span>
          </div>

          <div className="refuel-buttons">
            <button
              type="button"
              className="refuel-preset-btn"
              onClick={handleMaxClick}
            >
              Max ({maxRefuel}%)
            </button>
          </div>

          <div className="refuel-cost-display">
            <div className="cost-row">
              <span className="cost-label">Total Cost:</span>
              <span className="cost-value">
                {formatCredits(finalTotalCost)}
              </span>
            </div>
            {bestDiscount.discount > 0 && (
              <div className="discount-row">
                <span className="discount-label">
                  Discount ({toPercent(bestDiscount.discount)}% from{' '}
                  {bestDiscount.npcName}):
                </span>
                <span className="discount-value">
                  -{formatCredits(totalCost - finalTotalCost)}
                </span>
              </div>
            )}
          </div>

          {validationMessage && (
            <div className={validationClass} role="alert">
              {validationMessage}
            </div>
          )}
        </div>

        <div className="refuel-actions">
          <button
            className="station-btn"
            onClick={handleConfirm}
            disabled={!finalValidation.valid || amount <= 0}
          >
            Confirm Refuel
          </button>
          <button className="station-btn secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
