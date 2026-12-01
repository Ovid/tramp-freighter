import { useEffect, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  COMMODITY_TYPES,
  EVENT_NAMES,
  NEW_GAME_DEFAULTS,
  RESTRICTED_GOODS_CONFIG,
  TRADE_CONFIG,
} from '@game/constants.js';
import {
  capitalizeFirst,
  formatCargoDisplayName,
} from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { useGameEvent } from '@hooks/useGameEvent';
import { useNPCActions } from '@hooks/useNPCActions';
import { useShipActions } from '@hooks/useShipActions';
import { useStarData } from '@hooks/useStarData';
import { useTradeActions } from '@hooks/useTradeActions';

import { isGoodRestrictedInZone } from '@features/danger/inspectionUtils.js';
import { GoodIcon } from '@features/portraits/GoodIcon.jsx';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import {
  calculateProfit,
  formatCargoAge,
  formatProfitText,
} from './tradeUtils';

/**
 * TradePanel - React component for trading goods at stations
 *
 * Displays market goods with current prices and cargo stacks with profit calculations.
 * Handles buy/sell transactions through GameCoordinator.
 *
 * Architecture: react-migration
 * Validates: Requirements 8.1, 26.1, 26.2, 26.3, 26.5
 *
 * @param {Object} props
 * @param {Callback} props.onClose - Callback to close the panel
 */
export function TradePanel({ onClose }) {
  const starData = useStarData();

  // Subscribe to relevant game events
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  // Unread below, but the trade checks depend on credits and on passenger
  // space, so these changes have to re-render the panel
  useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const currentDay = useGameEvent(EVENT_NAMES.TIME_CHANGED);
  const cargoCapacity = useGameEvent(EVENT_NAMES.CARGO_CAPACITY_CHANGED);
  const upgrades = useGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const hiddenCargo = useGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED);
  // The banner shows the current event, so re-render when events change
  useGameEvent(EVENT_NAMES.ACTIVE_EVENTS_CHANGED);
  const game = useGame();

  // Get trade actions from domain hook
  const {
    buyGood,
    validateBuy,
    getMaxBuyQuantity,
    sellGood,
    validateSell,
    getCargoUsed,
    getCargoRemaining,
    recordVisitedPrices,
    getCurrentSystemPrices,
    getStackSalePrice,
    dismissRestrictedHint,
  } = useTradeActions();

  const { getBestServiceDiscount } = useNPCActions();
  const tradeBonus = getBestServiceDiscount('trade');

  // Get ship actions for hidden cargo transfers
  const {
    moveToHiddenCargo,
    validateMoveToHidden,
    moveToRegularCargo,
    validateMoveToRegular,
    getHiddenCargoCapacity,
    getHiddenCargoRemaining,
  } = useShipActions();

  // Update price knowledge when panel opens (records "Visited" data)
  useEffect(() => {
    recordVisitedPrices();
  }, [recordVisitedPrices]);

  // Get current system
  const system = starData.find((s) => s.id === currentSystemId);

  const dangerZone = useDangerZone(currentSystemId);

  const event = game.getActiveEventForSystem(currentSystemId);
  const eventType = event && game.getEventType(event.type);
  const daysLeft = event ? event.endDay - currentDay : 0;
  const showEvent = eventType && daysLeft >= 0;

  if (!system) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  // Use Bridge Pattern events exclusively - no direct state access
  // Use centralized defaults to handle cases where events haven't fired yet
  const safeCargoCapacity =
    cargoCapacity ?? NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY;
  const safeUpgrades = upgrades ?? [];
  const safeHiddenCargo = hiddenCargo ?? [];
  const safeCargo = cargo ?? [];

  // Passenger space counts against the hold
  const cargoUsed = getCargoUsed();
  const cargoRemaining = getCargoRemaining();

  // Check for Smuggler's Panels upgrade
  const hasSmugglersPanel = safeUpgrades.includes('smuggler_panels');
  const hiddenCargoUsed = safeHiddenCargo.reduce(
    (sum, stack) => sum + stack.qty,
    0
  );
  const hiddenCargoCapacity = getHiddenCargoCapacity();
  const hiddenCargoRemaining = getHiddenCargoRemaining();

  // Local state for hidden cargo section toggle
  const [hiddenCargoCollapsed, setHiddenCargoCollapsed] = useState(false);

  // Whether the player has dismissed the RESTRICTED explanation
  const preferences = useGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
  const restrictedExplained = Boolean(preferences?.restrictedExplained);

  // The last trade's message: the game's reason for a refusal, or Cole's
  // withholding receipt. Persists until the next trade or panel close, with
  // no auto-dismiss timer. A refusal here means a button was on for a click
  // the game refused, so it has to show rather than pass silently.
  const [tradeFeedback, setTradeFeedback] = useState(null);

  const reportTrade = (outcome, successMessage = null) =>
    setTradeFeedback(outcome.success ? successMessage : outcome.reason);

  // Get locked prices for current system (prevents intra-system arbitrage)
  const currentSystemPrices = getCurrentSystemPrices();

  const handleSellStack = (stackIndex, quantity) => {
    const saleOutcome = sellGood(stackIndex, quantity);

    reportTrade(
      saleOutcome,
      saleOutcome.withheld > 0
        ? `Revenue: ₡${saleOutcome.totalRevenue.toLocaleString()} · Cole's cut: -₡${saleOutcome.withheld.toLocaleString()} · You receive: ₡${saleOutcome.playerReceives.toLocaleString()} (does not reduce your debt)`
        : null
    );
  };

  // The restriction explanation shows once, beside the first restricted good
  const hintedGood = restrictedExplained
    ? null
    : COMMODITY_TYPES.find((goodType) =>
        isGoodRestrictedInZone(goodType, dangerZone, currentSystemId)
      );

  return (
    <div id="trade-panel" className="visible">
      <button className="close-btn" onClick={onClose} aria-label="Close">
        ×
      </button>
      <h2>
        Trade - <span id="trade-system-name">{system.name}</span>
      </h2>
      <Portrait
        src={getPortraitUrl(
          'scene',
          showEvent ? `event_${event.type}` : 'service_trade'
        )}
        className="scene-banner"
      />
      {showEvent && (
        <p className="trade-event">
          <strong>{eventType.name}:</strong> {eventType.description}{' '}
          {daysLeft === 0
            ? '(final day)'
            : `(${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining)`}
        </p>
      )}

      <div className="trade-content">
        {/* Market Goods Section */}
        <div className="trade-section">
          <h3>Market Goods</h3>
          <div id="market-goods" className="goods-list">
            {COMMODITY_TYPES.map((goodType) => {
              const price = currentSystemPrices[goodType];

              const maxQuantity = getMaxBuyQuantity(goodType);
              const validation = validateBuy(goodType, 1);
              const isRestricted = isGoodRestrictedInZone(
                goodType,
                dangerZone,
                currentSystemId
              );
              const showHint = goodType === hintedGood;

              return (
                <div key={goodType} className="good-item">
                  <div className="good-info">
                    <div className="good-name">
                      <GoodIcon good={goodType} />
                      {capitalizeFirst(goodType)}
                    </div>
                    <div className="good-price">
                      {price} ₡/unit
                      {isRestricted && (
                        <span className="restricted-badge-wrapper">
                          <span
                            className="restricted-badge"
                            title={RESTRICTED_GOODS_CONFIG.RESTRICTED_TOOLTIP}
                            aria-label={`Restricted: ${RESTRICTED_GOODS_CONFIG.RESTRICTED_TOOLTIP}`}
                          >
                            RESTRICTED
                          </span>
                          {showHint && (
                            <span className="restricted-hint">
                              {RESTRICTED_GOODS_CONFIG.RESTRICTED_TOOLTIP}
                              <button
                                className="restricted-hint-dismiss"
                                onClick={dismissRestrictedHint}
                                aria-label="Dismiss restricted goods explanation"
                              >
                                Got it
                              </button>
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="good-actions">
                    <button
                      className="buy-btn"
                      disabled={!validation.valid}
                      onClick={() => reportTrade(buyGood(goodType, 1))}
                    >
                      Buy 1
                    </button>
                    <button
                      className="buy-btn"
                      disabled={
                        !validateBuy(goodType, TRADE_CONFIG.QUICK_BUY_QUANTITY)
                          .valid
                      }
                      onClick={() =>
                        reportTrade(
                          buyGood(goodType, TRADE_CONFIG.QUICK_BUY_QUANTITY)
                        )
                      }
                    >
                      Buy {TRADE_CONFIG.QUICK_BUY_QUANTITY}
                    </button>
                    <button
                      className="buy-btn"
                      disabled={!validateBuy(goodType, maxQuantity).valid}
                      onClick={() =>
                        reportTrade(buyGood(goodType, maxQuantity))
                      }
                    >
                      Buy Max
                    </button>
                  </div>

                  {!validation.valid && (
                    <div className="validation-message error" role="alert">
                      {validation.reason}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Cargo Section */}
        <div className="trade-section">
          <h3>Your Cargo</h3>
          <div className="cargo-capacity-display">
            <span className="capacity-label">Capacity:</span>
            <span id="trade-cargo-used">{cargoUsed}</span> /
            <span id="trade-cargo-capacity">{safeCargoCapacity}</span>
            <span className="capacity-remaining">
              (<span id="trade-cargo-remaining">{cargoRemaining}</span>{' '}
              remaining)
            </span>
          </div>
          {tradeFeedback && (
            <div className="validation-message warning" role="status">
              {tradeFeedback}
            </div>
          )}
          {tradeBonus.discount > 0 && (
            <div className="trade-bonus-note">
              {`${tradeBonus.npcName} pays +${Math.round(tradeBonus.discount * 100)}% for imports`}
            </div>
          )}
          <div id="cargo-stacks" className="cargo-list">
            {safeCargo.length === 0 ? (
              <div className="cargo-empty">No cargo</div>
            ) : (
              safeCargo.map((stack, index) => {
                const currentPrice = getStackSalePrice(stack);
                const profit = calculateProfit(stack, currentPrice);

                let detailsText = `Qty: ${stack.qty} | Bought at: ${stack.buyPrice ?? 0} ₡/unit`;

                if (
                  stack.buySystem !== undefined &&
                  stack.buyDate !== undefined
                ) {
                  const purchaseSystem = starData.find(
                    (s) => s.id === stack.buySystem
                  );

                  const ageText = formatCargoAge(currentDay, stack.buyDate);
                  const systemName = purchaseSystem
                    ? purchaseSystem.name
                    : 'Unknown System';
                  detailsText += ` in ${systemName} (${ageText})`;
                }

                // Untagged mission cargo from old saves has no market price
                const hasMarket = Number.isFinite(currentPrice);
                const profitText = formatProfitText(currentPrice, profit);

                return (
                  <div key={index} className="cargo-stack">
                    <div className="stack-info">
                      <div className="stack-name">
                        <GoodIcon good={stack.good} />
                        {formatCargoDisplayName(stack.good)}
                      </div>
                      <div className="stack-details">{detailsText}</div>
                      {!stack.missionId && (
                        <div className={`stack-profit ${profit.direction}`}>
                          {profitText}
                        </div>
                      )}
                    </div>

                    <div className="stack-actions">
                      {stack.missionId ? (
                        <span className="mission-cargo-label">Job Cargo</span>
                      ) : (
                        hasMarket && (
                          <>
                            <button
                              className="sell-btn"
                              disabled={!validateSell(index, 1).valid}
                              onClick={() => handleSellStack(index, 1)}
                            >
                              Sell 1
                            </button>
                            <button
                              className="sell-btn"
                              disabled={!validateSell(index, stack.qty).valid}
                              onClick={() => handleSellStack(index, stack.qty)}
                            >
                              Sell All ({stack.qty})
                            </button>
                          </>
                        )
                      )}
                      {/* Mission cargo too: smuggling contracts is the point */}
                      {hasSmugglersPanel && (
                        <button
                          className="transfer-btn"
                          disabled={
                            !validateMoveToHidden(
                              index,
                              Math.min(stack.qty, hiddenCargoRemaining)
                            ).valid
                          }
                          onClick={() =>
                            // Move what fits rather than failing outright
                            reportTrade(
                              moveToHiddenCargo(
                                index,
                                Math.min(stack.qty, hiddenCargoRemaining)
                              )
                            )
                          }
                        >
                          Move to Hidden
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Hidden Cargo Section */}
        {hasSmugglersPanel && (
          <div
            id="hidden-cargo-section"
            className="trade-section hidden-cargo-section"
          >
            <div className="hidden-cargo-header">
              <h3>Hidden Cargo</h3>
              <button
                id="toggle-hidden-cargo-btn"
                className="toggle-hidden-cargo-btn"
                onClick={() => setHiddenCargoCollapsed(!hiddenCargoCollapsed)}
                aria-expanded={!hiddenCargoCollapsed}
                aria-controls="hidden-cargo-content"
              >
                {hiddenCargoCollapsed ? 'Show' : 'Hide'}
              </button>
            </div>
            <div
              id="hidden-cargo-content"
              className={`hidden-cargo-content ${
                hiddenCargoCollapsed ? 'collapsed' : ''
              }`}
            >
              <div className="cargo-capacity-display">
                <span className="capacity-label">Hidden Capacity:</span>
                <span id="hidden-cargo-used">{hiddenCargoUsed}</span> /
                <span id="hidden-cargo-capacity">{hiddenCargoCapacity}</span>
                <span className="capacity-units">units</span>
              </div>
              <div id="hidden-cargo-stacks" className="cargo-list">
                {safeHiddenCargo.length === 0 ? (
                  <div className="cargo-empty">No hidden cargo</div>
                ) : (
                  safeHiddenCargo.map((stack, index) => {
                    const currentPrice = getStackSalePrice(stack);
                    const profit = calculateProfit(stack, currentPrice);

                    let detailsText = `Qty: ${stack.qty} | Bought at: ${stack.buyPrice ?? 0} ₡/unit`;

                    if (
                      stack.buySystem !== undefined &&
                      stack.buyDate !== undefined
                    ) {
                      const purchaseSystem = starData.find(
                        (s) => s.id === stack.buySystem
                      );
                      if (!purchaseSystem) {
                        throw new Error(
                          `Invalid hidden cargo stack: purchase system ID ${stack.buySystem} not found in star data`
                        );
                      }

                      const ageText = formatCargoAge(currentDay, stack.buyDate);
                      detailsText += ` in ${purchaseSystem.name} (${ageText})`;
                    }

                    const profitText = formatProfitText(currentPrice, profit);

                    return (
                      <div key={index} className="cargo-stack">
                        <div className="stack-info">
                          <div className="stack-name">
                            <GoodIcon good={stack.good} />
                            {formatCargoDisplayName(stack.good)}
                          </div>
                          <div className="stack-details">{detailsText}</div>
                          {!stack.missionId && (
                            <div className={`stack-profit ${profit.direction}`}>
                              {profitText}
                            </div>
                          )}
                        </div>

                        <div className="stack-actions">
                          <button
                            className="transfer-btn"
                            disabled={
                              !validateMoveToRegular(
                                index,
                                Math.min(stack.qty, cargoRemaining)
                              ).valid
                            }
                            onClick={() =>
                              reportTrade(
                                moveToRegularCargo(
                                  index,
                                  Math.min(stack.qty, cargoRemaining)
                                )
                              )
                            }
                          >
                            Move to Regular
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
