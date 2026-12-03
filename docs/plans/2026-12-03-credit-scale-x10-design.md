# Credit Scale ×10 Design

## Goal

Prices feel too low. Multiply every credit amount in the game by 10. Relative
balance stays identical; only the numbers get bigger. Layout must survive the
extra digits.

## Decisions

- **Scope: whole economy.** Scaling commodity prices alone breaks the game
  (500 starting credits buys ~5 tritium). Every credit-denominated value
  scales together.
- **Old saves: ignored.** No migration, no version bump. Old saves load at the
  old scale. Acceptable because existing saves are dev/test only.
- **Approach: hand-edit literals.** Multiply each money value in place
  (`grain: 10` → `grain: 100`). Rejected: a `CREDIT_SCALE` constant (permanent
  indirection to support a one-off change) and a display-only multiplier
  (every amount ends in 0; inputs need inverse conversion).

## What scales

**Rule:** scale a value only if its unit is credits — an amount, a per-unit
price, or a threshold/divisor measured in credits.

### Scale ×10 (`src/game/constants.js`)

- `BASE_PRICES`
- `INTELLIGENCE_CONFIG.PRICES`
- `FUEL_PRICING_CONFIG.*.PRICE_PER_PERCENT`
- `REPAIR_CONFIG.COST_PER_PERCENT`
- `UPGRADES.*.cost`
- `STARTING_CREDITS`, `STARTING_DEBT`
- `COLE_DEBT_CONFIG`: `PAYMENT_TIERS`, `HEAT_CREDITS_PER_POINT`,
  `REP_PER_CREDIT_DIVISOR`, and any other credit amounts
- Mission fees: `CARGO_RUN_BASE_FEE`, `CARGO_RUN_ILLEGAL_BASE_FEE`,
  `PASSENGER_BASE_FEE`
- `VICTORY_CREDITS`, `STAGE_*_REWARD_CREDITS`
- `EMERGENCY_LOAN_AMOUNT`
- Fines and bribes: `RESTRICTED_FINE`, `HIDDEN_FINE`, `BRIBE.COST`,
  `FAILURE_ADDITIONAL_FINE`
- `PIRATE_CREDIT_DEMAND_CONFIG` min/max demand
- `FAILURE_CREDITS_LOSS`, `CALL_FOR_HELP.CREDITS_COST`, distress
  `CREDITS_REWARD`
- `UNKNOWN_GOOD_PRICE`
- Pirate cargo-value thresholds (`LOW_VALUE_THRESHOLD`, `HIGH_VALUE_THRESHOLD`)
- `ACHIEVEMENTS_CONFIG.THRESHOLDS.TRADING_TIER_*`
- `FEES` (line ~1235) — if they are credits; check each such value's unit

### Do NOT scale

- Ratios/multipliers: `EVENT_PREMIUM`, `REWARD_MARKUP`,
  `EARLY_REPAYMENT_FEE_RATE`, `CHEAP_FUEL_PRICE_MULTIPLIER`, etc.
- Percentages and condition costs: `WORMHOLE_FUEL_BASE_COST` (fuel %, not
  credits), `ENGINE_COST`, `HULL_COST`, `FUEL_COST`, `LIFE_SUPPORT_COST`
- Days, reputation, karma, cargo units (`MARKET_CAPACITY`)

### Outside constants

- `src/game/data/narrative-events.js`: `debt_above: 8000` → `80000`.
  `debt_below: 1` stays (means "debt cleared").
- Dialogue/UI text naming amounts:
  - "ten thousand credits" → "a hundred thousand credits"
    (`marcus-cole.js`, `InstructionsModal.jsx`)
  - Tanaka's "one thousand" / "three thousand credits" must match the
    scaled `STAGE_*_REWARD_CREDITS`
  - `₡500` in `npc-data.js`
- Comments citing amounts: `npc.js` (500 credits), `repair.js` (₡5),
  `distress.js` (₡500)
- Dev tooling: credit amounts in `DevAdminPanel.jsx` and mocks in
  `panelPreviewData.js`, so previews show realistic magnitudes

## Layout

Every amount gains a digit, often a comma. Realistic maxima after the change:

| Value | Before | After |
|---|---|---|
| Debt (HUD, Finance) | 10,000 | 100,000 |
| Lifetime earnings (Epilogue) | ~500,000 | ~5,000,000 |
| Upgrade costs | 6,000 | 60,000 |
| Commodity prices (Trade) | 2 digits | 3–4 digits |

Formatting already uses `toLocaleString()`. The risk is fixed widths:

- `css/hud.css` widths (lines ~125, 209, 433 `6rem`), mobile HUD at the 600px
  breakpoint
- `css/panel/cargo-manifest.css` `width: 5em` value column
- `css/panel/cargo-storage.css` `min-width: 2ch`
- Trade panel price/quantity columns on mobile
- Upgrade cards (`minmax(400px, 1fr)`) with "-₡60,000" lines
- Inspection and mechanical-failure buttons with amounts in their labels

Fix only what visibly overflows, wraps badly, or truncates. Expected fixes are
widening or switching to `min-width`, not redesign.

## Verification

1. Push `panelPreviewData.js` mocks to worst case (credits 1,234,567, debt
   100,000, event-priced goods). Screenshot every money-bearing panel via
   `DevPanelPreview` at desktop and ~375px mobile.
2. Fix overflows found.
3. Play a few jumps (trade, refuel, repair) to confirm balance feels unchanged.

## Testing

- One new test pinning the ratio: starting credits buy the same number of
  units of the cheapest good as before. Catches scaling prices without cash
  (or vice versa).
- Update tests that hard-code amounts; constant-reading tests need nothing.
- `make all` passes.

## Out of scope

Save migration, a `CREDIT_SCALE` constant, any rebalancing.
