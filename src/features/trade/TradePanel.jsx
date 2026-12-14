import { useEffect, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  BLACK_MARKET_CONFIG,
  COMMODITY_TYPES,
  NEW_GAME_DEFAULTS,
  RESTRICTED_GOODS_CONFIG,
} from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { isRestrictedGood } from '@game/utils/danger-utils.js';
import {
  capitalizeFirst,
  eventTimeLeft,
  formatCargoDisplayName,
  formatCredits,
  toPercent,
} from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { useGameEvent } from '@hooks/useGameEvent';
import { useNPCActions } from '@hooks/useNPCActions';
import { useShipActions } from '@hooks/useShipActions';
import { useStarData } from '@hooks/useStarData';
import { useTradeActions } from '@hooks/useTradeActions';

import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';
import { TRADE_CONFIG } from '@components/ui-config.js';
import { formatStackQtyAndPrice } from '@features/cargo/cargoUtils.js';

import {
  calculateProfit,
  formatCargoAge,
  formatProfitText,
} from './tradeUtils';

import styles from './TradePanel.module.css';

const { FENCE_UNITS_PER_AUTHORITY_POINT } = BLACK_MARKET_CONFIG;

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
 * @param {() => void} props.onClose - Callback to close the panel
 */
export function TradePanel({ onClose }) {
  const starData = useStarData();

  // Subscribe to relevant game events
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  // Unread below, but the trade checks depend on credits and on passenger
  // space, and outlaw standing decides whether Fence shows, so these changes
  // have to re-render the panel
  useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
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
    fenceGood,
    getFenceQuote,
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
  const timeLeft = eventTimeLeft(event, currentDay);
  const showEvent = eventType && timeLeft;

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
  const [tradeFeedback, setTradeFeedback] = useState(
    /** @type {string|null|undefined} */ (null)
  );

  /**
   * @param {{success: boolean, reason?: string|null}} outcome
   * @param {string|null} [successMessage]
   */
  const reportTrade = (
    outcome,
    successMessage = /** @type {string|null} */ (null)
  ) => setTradeFeedback(outcome.success ? successMessage : outcome.reason);

  // Get locked prices for current system (prevents intra-system arbitrage)
  const currentSystemPrices = getCurrentSystemPrices();

  /**
   * @param {number} stackIndex
   * @param {number} quantity
   */
  const handleSellStack = (stackIndex, quantity) => {
    const saleOutcome = sellGood(stackIndex, quantity);

    reportTrade(
      saleOutcome,
      saleOutcome.success && saleOutcome.withheld > 0
        ? `Revenue: ${formatCredits(saleOutcome.totalRevenue)} · ${formatWithholding(saleOutcome)}`
        : null
    );
  };

  /**
   * @param {number} stackIndex
   * @param {number} quantity
   */
  const handleFenceStack = (stackIndex, quantity) => {
    const outcome = fenceGood(stackIndex, quantity);
    reportTrade(
      outcome,
      outcome.success
        ? `Fenced for ${formatCredits(outcome.totalRevenue)}${formatAuthorityLoss(outcome.authorityCost)}` +
            (outcome.withheld > 0 ? ` · ${formatWithholding(outcome)}` : '')
        : null
    );
  };

  // The restriction explanation shows once, beside the first restricted good
  const hintedGood = restrictedExplained
    ? null
    : COMMODITY_TYPES.find((goodType) =>
        isRestrictedGood(goodType, dangerZone, currentSystemId)
      );

  return (
    <div id="trade-panel" className={`${styles.panel} ${styles.visible}`}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close trade panel"
      >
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
        className={portraitStyles.sceneBanner}
      />
      {showEvent && (
        <p className={styles.tradeEvent}>
          <strong>{eventType.name}:</strong> {eventType.description} ({timeLeft}
          )
        </p>
      )}

      <div className={styles.tradeContent}>
        {/* Market Goods Section */}
        <div className={styles.tradeSection}>
          <h3>Market Goods</h3>
          <div id="market-goods" className={styles.goodsList}>
            {COMMODITY_TYPES.map((goodType) => {
              const price = currentSystemPrices[goodType];

              const maxQuantity = getMaxBuyQuantity(goodType);
              const validation = validateBuy(goodType, 1);
              const isRestricted = isRestrictedGood(
                goodType,
                dangerZone,
                currentSystemId
              );
              const showHint = goodType === hintedGood;

              return (
                <div key={goodType} className={styles.goodItem}>
                  <div className={styles.goodInfo}>
                    <div className={styles.goodName}>
                      <GoodIcon good={goodType} />
                      {capitalizeFirst(goodType)}
                    </div>
                    <div className={styles.goodPrice}>
                      {formatCredits(price)}/unit
                      {isRestricted && (
                        <span className={styles.restrictedBadgeWrapper}>
                          <span
                            className={styles.restrictedBadge}
                            title={RESTRICTED_GOODS_CONFIG.RESTRICTED_TOOLTIP}
                            aria-label={`Restricted: ${RESTRICTED_GOODS_CONFIG.RESTRICTED_TOOLTIP}`}
                          >
                            RESTRICTED
                          </span>
                          {showHint && (
                            <span className={styles.restrictedHint}>
                              {RESTRICTED_GOODS_CONFIG.RESTRICTED_TOOLTIP}
                              <button
                                className={styles.restrictedHintDismiss}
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

                  <div className={styles.goodActions}>
                    <button
                      className={styles.buyBtn}
                      disabled={!validation.valid}
                      onClick={() => reportTrade(buyGood(goodType, 1))}
                    >
                      Buy 1
                    </button>
                    <button
                      className={styles.buyBtn}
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
                      className={styles.buyBtn}
                      disabled={!validateBuy(goodType, maxQuantity).valid}
                      onClick={() =>
                        reportTrade(buyGood(goodType, maxQuantity))
                      }
                    >
                      Buy Max
                    </button>
                  </div>

                  {!validation.valid && (
                    <div
                      className={`${validationStyles.validationMessage} ${validationStyles.error}`}
                      role="alert"
                    >
                      {validation.reason}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Cargo Section */}
        <div className={styles.tradeSection}>
          <h3>Your Cargo</h3>
          <div className={styles.cargoCapacityDisplay}>
            <span className={styles.capacityLabel}>Capacity:</span>
            <span id="trade-cargo-used" className={styles.cargoUsed}>
              {cargoUsed}
            </span>{' '}
            /
            <span id="trade-cargo-capacity" className={styles.cargoCapacity}>
              {safeCargoCapacity}
            </span>
            <span className={styles.capacityRemaining}>
              (
              <span
                id="trade-cargo-remaining"
                className={styles.cargoRemaining}
              >
                {cargoRemaining}
              </span>{' '}
              remaining)
            </span>
          </div>
          {tradeFeedback && (
            <div
              className={`${validationStyles.validationMessage} ${validationStyles.warning}`}
              role="status"
            >
              {tradeFeedback}
            </div>
          )}
          {tradeBonus.discount > 0 && (
            <div>
              {`${tradeBonus.npcName} pays +${toPercent(tradeBonus.discount)}% for imports`}
            </div>
          )}
          <div id="cargo-stacks" className={styles.cargoList}>
            {safeCargo.length === 0 ? (
              <div className={styles.cargoEmpty}>No cargo</div>
            ) : (
              safeCargo.map((stack, index) => {
                const currentPrice = getStackSalePrice(stack);
                // Untagged mission cargo from old saves has no market price
                const hasMarket = Number.isFinite(currentPrice);

                return (
                  <div key={index} className={styles.cargoStack}>
                    <CargoStackInfo
                      stack={stack}
                      currentPrice={currentPrice}
                      starData={starData}
                      currentDay={currentDay}
                    />

                    <div className={styles.stackActions}>
                      {stack.missionId ? (
                        <span>Job Cargo</span>
                      ) : (
                        hasMarket && (
                          <>
                            <button
                              className={styles.sellBtn}
                              disabled={!validateSell(index, 1).valid}
                              onClick={() => handleSellStack(index, 1)}
                            >
                              Sell 1
                            </button>
                            <button
                              className={styles.sellBtn}
                              disabled={!validateSell(index, stack.qty).valid}
                              onClick={() => handleSellStack(index, stack.qty)}
                            >
                              Sell All ({stack.qty})
                            </button>
                            {[
                              // One authority point buys this many units, so a
                              // partial fence pays the same rate as a full one;
                              // a 1-unit button would cost five times as much
                              ...(stack.qty > FENCE_UNITS_PER_AUTHORITY_POINT
                                ? [
                                    {
                                      label: `Fence ${FENCE_UNITS_PER_AUTHORITY_POINT}`,
                                      quantity: FENCE_UNITS_PER_AUTHORITY_POINT,
                                    },
                                  ]
                                : []),
                              {
                                label: `Fence All (${stack.qty})`,
                                quantity: stack.qty,
                              },
                            ].map(({ label, quantity }) => {
                              const quote = getFenceQuote(index, quantity);
                              return (
                                quote && (
                                  <FenceButton
                                    key={label}
                                    label={label}
                                    total={quantity * quote.pricePerUnit}
                                    authorityCost={quote.authorityCost}
                                    onFence={() =>
                                      handleFenceStack(index, quantity)
                                    }
                                  />
                                )
                              );
                            })}
                          </>
                        )
                      )}
                      {/* Mission cargo too: smuggling contracts is the point */}
                      {hasSmugglersPanel && (
                        <button
                          className={styles.transferBtn}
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
            className={`${styles.tradeSection} ${styles.hiddenCargoSection}`}
          >
            <div className={styles.hiddenCargoHeader}>
              <h3>Hidden Cargo</h3>
              <button
                id="toggle-hidden-cargo-btn"
                className={styles.toggleHiddenCargoBtn}
                onClick={() => setHiddenCargoCollapsed(!hiddenCargoCollapsed)}
                aria-expanded={!hiddenCargoCollapsed}
                aria-controls="hidden-cargo-content"
              >
                {hiddenCargoCollapsed ? 'Show' : 'Hide'}
              </button>
            </div>
            <div
              id="hidden-cargo-content"
              className={`${styles.hiddenCargoContent}${
                hiddenCargoCollapsed ? ` ${styles.collapsed}` : ''
              }`}
            >
              <div className={styles.cargoCapacityDisplay}>
                <span className={styles.capacityLabel}>Hidden Capacity:</span>
                <span id="hidden-cargo-used">{hiddenCargoUsed}</span> /
                <span id="hidden-cargo-capacity">{hiddenCargoCapacity}</span>
                <span className={styles.capacityUnits}>units</span>
              </div>
              <div id="hidden-cargo-stacks" className={styles.cargoList}>
                {safeHiddenCargo.length === 0 ? (
                  <div className={styles.cargoEmpty}>No hidden cargo</div>
                ) : (
                  safeHiddenCargo.map((stack, index) => (
                    <div key={index} className={styles.cargoStack}>
                      <CargoStackInfo
                        stack={stack}
                        currentPrice={getStackSalePrice(stack)}
                        starData={starData}
                        currentDay={currentDay}
                      />

                      <div className={styles.stackActions}>
                        <button
                          className={styles.transferBtn}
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
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * A cargo stack's name, purchase details and sale outlook. The regular and
 * hidden holds both render it, so the two lists cannot describe a stack
 * differently.
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').CargoStack} props.stack
 * @param {number|undefined} props.currentPrice
 * @param {import('@game/state/game-state').StarSystem[]} props.starData
 * @param {number} props.currentDay
 */
function CargoStackInfo({ stack, currentPrice, starData, currentDay }) {
  let detailsText = formatStackQtyAndPrice(stack);
  // Job cargo was never bought, so it has no price, place or date
  if (!stack.missionId) {
    if (stack.buySystem !== undefined && stack.buyDate !== undefined) {
      const purchaseSystem = starData.find((s) => s.id === stack.buySystem);
      const systemName = purchaseSystem
        ? purchaseSystem.name
        : 'Unknown System';
      detailsText += ` in ${systemName} (${formatCargoAge(currentDay, stack.buyDate)})`;
    }
  }
  const profit = calculateProfit(stack, currentPrice);

  return (
    <div className={styles.stackInfo}>
      <div className={styles.stackName}>
        <GoodIcon good={stack.good} />
        {formatCargoDisplayName(stack.good)}
      </div>
      <div className={styles.stackDetails}>{detailsText}</div>
      {!stack.missionId && (
        <div className={`${styles.stackProfit} ${styles[profit.direction]}`}>
          {formatProfitText(currentPrice, profit)}
        </div>
      )}
    </div>
  );
}

/**
 * Cole's cut of a sale. Players expect the cut to pay down the debt, so the
 * receipt says it doesn't.
 *
 * @param {{withheld: number, playerReceives: number}} sale
 * @returns {string}
 */
function formatWithholding({ withheld, playerReceives }) {
  return `Cole's cut: -${formatCredits(withheld)} · You receive: ${formatCredits(playerReceives)} (does not reduce your debt)`;
}

/**
 * At -100 there is no standing left to lose, so a fence sale costs nothing and
 * a "−0 Authorities" would only confuse.
 *
 * @param {number} authorityCost
 * @returns {string}
 */
function formatAuthorityLoss(authorityCost) {
  return authorityCost > 0 ? ` · −${authorityCost} Authorities` : '';
}

/**
 * A fence sale button that names what the player earns and what it costs.
 *
 * @param {Object} props
 * @param {string} props.label - "Fence 5" or "Fence All (n)"
 * @param {number} props.total - Credits the fence pays in all
 * @param {number} props.authorityCost - Authority standing lost
 * @param {() => void} props.onFence
 */
function FenceButton({ label, total, authorityCost, onFence }) {
  const credits = formatCredits(total);
  const lossDescription =
    authorityCost > 0 ? `, losing ${authorityCost} authority standing` : '';
  return (
    <button
      className={`${styles.sellBtn} ${styles.fenceBtn}`}
      onClick={onFence}
      aria-label={`${label} to a fence for ${credits}${lossDescription}`}
    >
      {label} · {credits}
      {formatAuthorityLoss(authorityCost)}
    </button>
  );
}
