# Black-Market Fence: Outlaw Standing Pays, Authority Standing Pays For It

## Problem

High authority standing is better than outlaw standing on every count.

- Authority standing lowers both pirate odds (0.8x at +100) and inspection odds (0.6x at +100).
- Outlaw standing lowers only pirate odds (0.7x at +100).
- Nothing else in the game reads either reputation except flavour dialogue. Pirate threat tier and inspection severity are display-only.
- Restricted goods sell at the plain market price. The black-market pricing code (`calculateSellPrice`, `canSellGood`, `PRICE_MULTIPLIERS`, `RISK_FACTORS`) is dead; only tests call it.
- The only event that moves both reputations at once is hidden cargo being found (+5 outlaws, −20 authorities).

A rational player maximises authority standing and ignores outlaw standing. There is no choice to balance.

## Decision

Give outlaw standing a money payoff that authority standing can't match, and make collecting it cost authority standing.

- **Fence sales.** At a station where a good is restricted, a player with outlaw standing above 0 can sell that good to a fence for more than market price. The markup grows with outlaw standing.
- **Authority cost.** Every fence sale costs authority standing, scaled by the units sold. Leaning outlaw pays, and it wears down the standing that keeps customs and pirates away.

Rejected:

- **Zone-dependent protection.** It adds no reason to want outlaw standing.
- **Opposition alone.** It's a tax with no temptation, so authority still wins.
- **Smuggling jobs that scale with standing.** Possible later; not needed to create the trade-off.

## Rules

Starting numbers, to be tuned in playtesting. All live in a new `BLACK_MARKET_CONFIG` in `src/game/constants.js`.

| Constant | Value | Meaning |
|---|---|---|
| `FENCE_MIN_MULTIPLIER` | 1.2 | Markup just above neutral outlaw standing |
| `FENCE_MAX_MULTIPLIER` | 2.0 | Markup at +100 outlaw standing |
| `FENCE_UNITS_PER_AUTHORITY_POINT` | 5 | Units sold per point of authority standing lost |

- **Availability:**
  - The good is restricted at the current station (zone restrictions plus the core-system list, the same check inspections use).
  - Outlaw standing is above 0.
  - The stack is not mission cargo.
  - The stack is in the regular hold, not the hidden compartment.
  - The stack was brought in from another system. Use the same "imported" test as `getStackSalePrice`: `buySystem` is defined, differs from the current system, and the stack has no `missionId`. Without this, a player could buy a restricted good here and fence it here at once. Prices are locked for the visit, so that would be a risk-free loop paying 20–100%.
- **Markup:** `MIN + (outlaws / 100) × (MAX − MIN)`. That's 1.2x just above 0, 1.6x at +50 and 2.0x at +100.
- **Price per unit:** `Math.floor(normal sale price × markup)`. The normal sale price includes the existing trade-service discount on imported goods.
- **Authority cost:** `Math.ceil(units / FENCE_UNITS_PER_AUTHORITY_POINT)`, applied immediately with no detection roll. Selling 1–5 units costs −1, and 50 units cost −10.
- **Everything else behaves like a normal sale:**
  - Cole's lien withholding applies.
  - Stats and achievements count it.
  - The local market takes the surplus.
- **No outlaw gain from fencing.** Otherwise standing snowballs: a better price, so more fencing, so more standing. Outlaw standing still comes from the existing sources.

## Architecture

- **`src/game/utils/black-market.js`**, pure functions:
  - `fenceMultiplier(outlawRep)` returns `null` at 0 or below, and otherwise the markup.
  - `fenceAuthorityCost(units)` returns the round-up cost.
- **`TradingManager`:**
  - `getFenceQuote(stackIndex, quantity)` returns `{ pricePerUnit, authorityCost }`, or `null` when fencing is unavailable.
  - `fenceGood(stackIndex, quantity)` validates like `sellGood`, sells at the quoted price, and calls `modifyFactionRep('authorities', -authorityCost, ...)`. Its result reports the authority cost.
  - `sellGood` and `fenceGood` share one private sale routine that takes the unit price. The price is always computed inside the manager, never passed in by a caller.
  - Capabilities gain `getFactionRep` and `modifyFactionRep` if the trading manager doesn't already have them.
- **`GameCoordinator`:** facade methods. **`useTradeActions`:** `fenceGood`, `getFenceQuote`.
- **Deleted:**
  - `calculateSellPrice` and `canSellGood`.
  - `RESTRICTED_GOODS_CONFIG.PRICE_MULTIPLIERS` and `RISK_FACTORS`.
  - Their tests: `tests/property/restricted-goods-premium-pricing.property.test.js`, and the relevant cases in `trading-restricted-goods.test.js` and `trading-manager-coverage.test.js`.
  - The 1.5x "legal premium" would make contraband profitable without outlaw standing, so it goes too.

## UI

- **`TradePanel`:** when a quote exists, a restricted good's row shows **Fence** beside **Sell**.
  - The label reads like "Fence ₡1,840 · −2 Authorities" for that button's quantity.
  - Two buttons: **Fence 5**, shown when the stack holds more than 5, and **Fence All**. A 1-unit button would cost a full authority point per unit, five times the 1-per-5 rate, and the panel has no quantity input.
  - The accessible label spells out the cost.
  - The row wraps on narrow screens.
- The panel reads outlaw standing through `useGameEvent` on faction reputation changes, so the button appears and disappears live.
- The sale result names the authority loss, like debt withholding.
- `RESTRICTED_TOOLTIP` gains a sentence: fences here pay more if outlaws know you, and the authorities notice.

## Edge cases

- Invalid quantities are rejected by the shared sell validation.
- Outlaw standing of exactly 0 means no fence.
- Authority standing at −100 is clamped as usual, and fencing still works.
- Crossing −25 authority triggers the existing thorough inspections and wanted dialogue; nothing new is needed.
- No new saved state, so no migration.

## Testing

TDD, one failing test at a time.

- **Property tests:**
  - `fenceMultiplier` is null at 0 or below, never falls as standing rises, and stays within [1.2, 2.0].
  - `fenceAuthorityCost` is at least 1, never falls as units rise, and equals the round-up formula.
  - The fence price is at least the sale price whenever a quote exists.
- **Unit tests:**
  - `getFenceQuote` returns null when the good isn't restricted here, when outlaw standing is 0 or below, for mission cargo, and for a stack bought at this station.
  - `fenceGood` pays the quote, applies withholding and lowers authority standing by the quoted cost.
  - The existing `sellGood` tests pass unchanged.
- **Component test:** the Fence button shows and hides with outlaw standing, and its label and accessible name carry price and cost.
- **Integration test:** a large fence sale raises the next jump's inspection chance.

## Docs to update

`.kiro/specs/danger-system/{requirements,design,tasks}.md` describe the old 1.5x and 2x pricing. Update them to describe fence sales. Remove both backlog entries about this dead code from `docs/backlog.md`: "Black-market sale code is dead" and "Restricted-goods sale price and sale gating are never used".

## Out of scope

- Outlaw standing lowering hidden-cargo discovery.
- Smuggling job pay scaling with standing.
- New authority-only payoffs.
- Re-tuning pirate or inspection odds.
