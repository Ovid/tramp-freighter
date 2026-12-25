/**
 * @fileoverview The trade panel: buying, selling, hiding, and fencing goods.
 * TradingManager decides what may be bought, sold, or fenced, and at what
 * price; ShipManager decides what may be hidden.
 */

import { useEffect, useRef, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import {
  BLACK_MARKET_CONFIG,
  COMMODITY_TYPES,
} from '@game/constants/economy.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { ACTIVE_EVENT_DISPLAY_EVENTS } from '@game/state/managers/events.js';
import { TRADE_DISPLAY_EVENTS } from '@game/state/managers/trading.js';
import { totalUnits } from '@game/utils/cargo-space.js';
import { goodName, starName } from '@game/utils/display-names.js';
import { isRestrictedGood } from '@game/utils/restricted-goods.js';
import {
  eventTimeLeft,
  formatCredits,
  keyedCredits,
  toPercent,
} from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';
import { withElements } from '@i18n/with-elements.jsx';

import { firstClickOnly } from '@components/first-click.js';
import { messageText } from '@components/message-text.js';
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
 * Rows reuse their buttons, so a held Enter would press the next row's.
 *
 * @param {import('react').KeyboardEvent} e
 */
const dropHeldEnter = (e) => {
  if (e.repeat && e.key === 'Enter') e.preventDefault();
};

/**
 * Throws if the current system isn't in the star data. Opening it records the
 * system's prices as seen today.
 *
 * @param {Object} props
 * @param {() => void} props.onClose
 */
export function TradePanel({ onClose }) {
  const t = useT();
  const starData = useStarData();

  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  useGameEvents(TRADE_DISPLAY_EVENTS);
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const currentDay = useInGameEvent(EVENT_NAMES.TIME_CHANGED);
  const cargoCapacity = useInGameEvent(EVENT_NAMES.CARGO_CAPACITY_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const hiddenCargo = useInGameEvent(EVENT_NAMES.HIDDEN_CARGO_CHANGED);
  useGameEvents(ACTIVE_EVENT_DISPLAY_EVENTS);
  const game = useGame();

  const tradeBonus = game.getBestServiceDiscount('trade');

  useEffect(() => {
    game.recordVisitedPrices();
  }, [game]);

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

  const cargoUsed = game.getCargoUsed();
  const cargoRemaining = game.getCargoRemaining();

  const hasSmugglersPanel = upgrades.includes('smuggler_panels');
  const hiddenCargoUsed = totalUnits(hiddenCargo);
  const hiddenCargoCapacity = game.getHiddenCargoCapacity();
  const hiddenCargoRemaining = game.getHiddenCargoRemaining();

  const [hiddenCargoCollapsed, setHiddenCargoCollapsed] = useState(false);

  const preferences = useInGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
  const restrictedExplained = Boolean(preferences.restrictedExplained);

  // The last trade's message, a refusal or a receipt, kept until the next
  // trade or panel close. A refusal means the game turned down an enabled
  // button, so it must not pass silently or time out.
  const [tradeFeedback, setTradeFeedback] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );

  /**
   * @param {{success: boolean} & import('@components/message-text.js').RefusalLike} outcome
   * @param {import('@components/message-text.js').StoredMessage} [successMessage]
   */
  const reportTrade = (
    outcome,
    successMessage = /** @type {import('@components/message-text.js').StoredMessage} */ (
      null
    )
  ) => setTradeFeedback(outcome.success ? successMessage : outcome);

  // Set once a run of quick clicks has removed a row, so the rest of the run
  // can't act on the row that takes its place
  const rowGone = useRef(false);

  /**
   * For a button that removes its row only sometimes, which firstClickOnly
   * can't guard: the next row's button may be one that doesn't.
   *
   * @param {import('react').MouseEvent} click
   * @param {boolean} removesRow
   * @param {() => void} action
   */
  const clickRow = (click, removesRow, action) => {
    if (click.detail <= 1) rowGone.current = false;
    if (rowGone.current) return;
    rowGone.current = removesRow;
    action();
  };

  const currentSystemPrices = game.getCurrentSystemPrices();

  /**
   * @param {number} stackIndex
   * @param {number} quantity
   */
  const handleSellStack = (stackIndex, quantity) => {
    const saleOutcome = game.sellGood(stackIndex, quantity);

    reportTrade(
      saleOutcome,
      saleOutcome.success && saleOutcome.withheld > 0
        ? {
            key: 'trade.feedback.saleWithheld',
            params: {
              revenue: keyedCredits(saleOutcome.totalRevenue),
              ...withholdingParams(saleOutcome),
            },
          }
        : null
    );
  };

  /**
   * @param {number} stackIndex
   * @param {number} quantity
   */
  const handleFenceStack = (stackIndex, quantity) => {
    const outcome = game.fenceGood(stackIndex, quantity);
    reportTrade(
      outcome,
      outcome.success
        ? {
            key: 'trade.feedback.fenced',
            params: {
              revenue: keyedCredits(outcome.totalRevenue),
              authority: authorityLoss(outcome.authorityCost),
              cut: Math.max(0, outcome.withheld),
              ...withholdingParams(outcome),
            },
          }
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
    <div id="trade-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('trade.panel.close')}
      >
        ×
      </button>
      <h2>{t('trade.panel.title', { system: starName(system.id) })}</h2>
      <Portrait
        src={getPortraitUrl(
          'scene',
          showEvent ? `event_${event.type}` : 'service_trade'
        )}
        className={portraitStyles.sceneBanner}
      />
      {showEvent && (
        <p className={styles.tradeEvent}>
          <strong>
            {t('trade.panel.eventName', { name: eventType.name })}
          </strong>{' '}
          {t('trade.panel.eventDetail', {
            description: eventType.description,
            timeLeft,
          })}
        </p>
      )}

      <div className={styles.tradeContent}>
        <div className={styles.tradeSection}>
          <h3>{t('trade.panel.marketGoods')}</h3>
          <div id="market-goods" className={styles.goodsList}>
            {COMMODITY_TYPES.map((goodType) => {
              const price = currentSystemPrices[goodType];
              // Every market prices every commodity
              if (price === undefined) {
                throw new Error(`No market price for ${goodType}`);
              }

              const maxQuantity = game.getMaxBuyQuantity(goodType);
              const validation = game.validateBuy(goodType, 1);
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
                      {goodName(goodType)}
                    </div>
                    <div className={styles.goodPrice}>
                      {t('cargo.perUnit', { price: formatCredits(price) })}
                      {isRestricted && (
                        <span className={styles.restrictedBadgeWrapper}>
                          <span
                            className={styles.restrictedBadge}
                            title={t('trade.panel.restrictedTooltip')}
                            aria-label={t('trade.panel.restrictedLabel', {
                              tooltip: t('trade.panel.restrictedTooltip'),
                            })}
                          >
                            {t('trade.panel.restricted')}
                          </span>
                          {showHint && (
                            <span className={styles.restrictedHint}>
                              {t('trade.panel.restrictedTooltip')}
                              <button
                                className={styles.restrictedHintDismiss}
                                onClick={() =>
                                  game.setPreference(
                                    'restrictedExplained',
                                    true
                                  )
                                }
                                aria-label={t('trade.panel.dismissHint')}
                              >
                                {t('trade.panel.gotIt')}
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
                      onClick={() => reportTrade(game.buyGood(goodType, 1))}
                    >
                      {t('trade.panel.buy', { count: 1 })}
                    </button>
                    <button
                      className={styles.buyBtn}
                      disabled={
                        !game.validateBuy(
                          goodType,
                          TRADE_CONFIG.QUICK_BUY_QUANTITY
                        ).valid
                      }
                      onClick={() =>
                        reportTrade(
                          game.buyGood(
                            goodType,
                            TRADE_CONFIG.QUICK_BUY_QUANTITY
                          )
                        )
                      }
                    >
                      {t('trade.panel.buy', {
                        count: TRADE_CONFIG.QUICK_BUY_QUANTITY,
                      })}
                    </button>
                    <button
                      className={styles.buyBtn}
                      disabled={!game.validateBuy(goodType, maxQuantity).valid}
                      onClick={() =>
                        reportTrade(game.buyGood(goodType, maxQuantity))
                      }
                    >
                      {t('trade.panel.buyMax')}
                    </button>
                  </div>

                  {!validation.valid && (
                    <div
                      className={`${validationStyles.validationMessage} ${validationStyles.error} ${styles.buyRefusal}`}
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

        <div className={styles.tradeSection}>
          <h3>{t('trade.panel.yourCargo')}</h3>
          <div className={styles.cargoCapacityDisplay}>
            <span className={styles.capacityLabel}>{t('cargo.capacity')}</span>
            <span>
              {withElements(t, 'cargo.usedOfCapacity', {
                used: <span className={styles.cargoUsed}>{cargoUsed}</span>,
                capacity: (
                  <span className={styles.cargoCapacity}>{cargoCapacity}</span>
                ),
              })}
            </span>
            <span className={styles.capacityRemaining}>
              {withElements(t, 'trade.panel.remaining', {
                remaining: (
                  <span className={styles.cargoRemaining}>
                    {cargoRemaining}
                  </span>
                ),
              })}
            </span>
          </div>
          {tradeFeedback && (
            <div
              className={`${validationStyles.validationMessage} ${validationStyles.warning}`}
              role="status"
            >
              {messageText(t, tradeFeedback)}
            </div>
          )}
          {tradeBonus.discount > 0 && (
            <div>
              {t('trade.panel.importBonus', {
                npc: tradeBonus.npcName,
                percent: toPercent(tradeBonus.discount),
              })}
            </div>
          )}
          <div
            id="cargo-stacks"
            className={styles.cargoList}
            role="presentation"
            onKeyDown={dropHeldEnter}
          >
            {cargo.length === 0 ? (
              <div className={styles.cargoEmpty}>{t('cargo.empty')}</div>
            ) : (
              cargo.map((stack, index) => {
                const currentPrice = game.getStackSalePrice(stack);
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
                        <span>{t('trade.panel.jobCargo')}</span>
                      ) : (
                        hasMarket && (
                          <>
                            <button
                              className={styles.sellBtn}
                              disabled={!game.validateSell(index, 1).valid}
                              onClick={(click) =>
                                clickRow(click, stack.qty === 1, () =>
                                  handleSellStack(index, 1)
                                )
                              }
                            >
                              {t('trade.panel.sell', { count: 1 })}
                            </button>
                            <button
                              className={styles.sellBtn}
                              disabled={
                                !game.validateSell(index, stack.qty).valid
                              }
                              onClick={firstClickOnly(() =>
                                handleSellStack(index, stack.qty)
                              )}
                            >
                              {t('trade.panel.sellAll', { count: stack.qty })}
                            </button>
                            {[
                              // One authority point covers this many units, so
                              // fencing fewer would cost more standing per unit
                              ...(stack.qty > FENCE_UNITS_PER_AUTHORITY_POINT
                                ? [
                                    {
                                      label: t('trade.panel.fence', {
                                        count: FENCE_UNITS_PER_AUTHORITY_POINT,
                                      }),
                                      quantity: FENCE_UNITS_PER_AUTHORITY_POINT,
                                    },
                                  ]
                                : []),
                              {
                                label: t('trade.panel.fenceAll', {
                                  count: stack.qty,
                                }),
                                quantity: stack.qty,
                              },
                            ].map(({ label, quantity }) => {
                              const quote = game.getFenceQuote(index, quantity);
                              const fence = () =>
                                handleFenceStack(index, quantity);
                              return (
                                quote && (
                                  <FenceButton
                                    key={label}
                                    label={label}
                                    total={quantity * quote.pricePerUnit}
                                    authorityCost={quote.authorityCost}
                                    onFence={(click) =>
                                      clickRow(
                                        click,
                                        quantity === stack.qty,
                                        fence
                                      )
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
                            !game.validateMoveToHidden(
                              index,
                              Math.min(stack.qty, hiddenCargoRemaining)
                            ).valid
                          }
                          onClick={firstClickOnly(() =>
                            // Move what fits rather than failing outright
                            reportTrade(
                              game.moveToHiddenCargo(
                                index,
                                Math.min(stack.qty, hiddenCargoRemaining)
                              )
                            )
                          )}
                        >
                          {t('trade.panel.moveToHidden')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {hasSmugglersPanel && (
          <div
            id="hidden-cargo-section"
            className={`${styles.tradeSection} ${styles.hiddenCargoSection}`}
          >
            <div className={styles.hiddenCargoHeader}>
              <h3>{t('trade.panel.hiddenCargo')}</h3>
              <button
                id="toggle-hidden-cargo-btn"
                className={styles.toggleHiddenCargoBtn}
                onClick={() => setHiddenCargoCollapsed(!hiddenCargoCollapsed)}
                aria-expanded={!hiddenCargoCollapsed}
                aria-controls="hidden-cargo-content"
              >
                {hiddenCargoCollapsed
                  ? t('trade.panel.show')
                  : t('trade.panel.hide')}
              </button>
            </div>
            <div
              id="hidden-cargo-content"
              className={`${styles.hiddenCargoContent}${
                hiddenCargoCollapsed ? ` ${styles.collapsed}` : ''
              }`}
            >
              <div className={styles.cargoCapacityDisplay}>
                <span className={styles.capacityLabel}>
                  {t('trade.panel.hiddenCapacity')}
                </span>
                <span>
                  {t('cargo.usedOfCapacityUnits', {
                    used: hiddenCargoUsed,
                    capacity: hiddenCargoCapacity,
                  })}
                </span>
              </div>
              <div
                id="hidden-cargo-stacks"
                className={styles.cargoList}
                role="presentation"
                onKeyDown={dropHeldEnter}
              >
                {hiddenCargo.length === 0 ? (
                  <div className={styles.cargoEmpty}>
                    {t('trade.panel.noHiddenCargo')}
                  </div>
                ) : (
                  hiddenCargo.map((stack, index) => (
                    <div key={index} className={styles.cargoStack}>
                      <CargoStackInfo
                        stack={stack}
                        currentPrice={game.getStackSalePrice(stack)}
                        starData={starData}
                        currentDay={currentDay}
                      />

                      <div className={styles.stackActions}>
                        <button
                          className={styles.transferBtn}
                          disabled={
                            !game.validateMoveToRegular(
                              index,
                              Math.min(stack.qty, cargoRemaining)
                            ).valid
                          }
                          onClick={firstClickOnly(() =>
                            reportTrade(
                              game.moveToRegularCargo(
                                index,
                                Math.min(stack.qty, cargoRemaining)
                              )
                            )
                          )}
                        >
                          {t('trade.panel.moveToRegular')}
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
 * A cargo stack's name, purchase details, and sale outlook. The regular and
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
  const t = useT();
  let detailsText = formatStackQtyAndPrice(stack);
  // Job cargo was never bought, so it has no price, place, or date
  if (
    !stack.missionId &&
    stack.buySystem !== undefined &&
    stack.buyDate !== undefined
  ) {
    const purchaseSystem = starData.find((s) => s.id === stack.buySystem);
    detailsText = t('trade.stack.details', {
      qty: stack.qty,
      price: formatCredits(stack.buyPrice ?? 0),
      system: purchaseSystem
        ? starName(purchaseSystem.id)
        : t('trade.stack.unknownSystem'),
      age: formatCargoAge(currentDay, stack.buyDate),
    });
  }
  const profit = calculateProfit(stack, currentPrice);

  return (
    <div className={styles.stackInfo}>
      <div className={styles.stackName}>
        <GoodIcon good={stack.good} />
        {goodName(stack.good)}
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
 */
function withholdingParams({ withheld, playerReceives }) {
  return {
    withheld: keyedCredits(withheld),
    receives: keyedCredits(playerReceives),
  };
}

/**
 * Returns the standing loss to show: 0, never "-0", when standing is already
 * at its minimum and a fence sale costs nothing.
 *
 * @param {number} authorityCost
 */
function authorityLoss(authorityCost) {
  return Math.max(0, authorityCost);
}

/**
 * A fence sale button that names what the player earns and what it costs.
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {number} props.total - Credits the fence pays in all
 * @param {number} props.authorityCost - Authority standing lost
 * @param {import('react').MouseEventHandler} props.onFence
 */
function FenceButton({ label, total, authorityCost, onFence }) {
  const t = useT();
  const params = {
    label,
    credits: formatCredits(total),
    authority: authorityLoss(authorityCost),
  };
  return (
    <button
      className={`${styles.sellBtn} ${styles.fenceBtn}`}
      onClick={onFence}
      aria-label={t('trade.fence.buttonLabel', params)}
    >
      {t('trade.fence.button', params)}
    </button>
  );
}
