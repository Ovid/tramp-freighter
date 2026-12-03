# Credit Scale ×10 Design

## Goal

Prices feel too low. Multiply every credit amount in the game by 10. Relative
balance stays identical; only the numbers get bigger. Layout must survive the
extra digits.

## Decisions

- **Scope: whole economy.** Scaling commodity prices alone breaks the game
  (500 starting credits buys ~5 tritium). Every credit-denominated value
  scales together.
- **Old saves: migrated.** The deployed build has outside players, so their
  saves must be migrated. If an old save loaded unchanged, its cash would buy a
  tenth as much, its debt would become easy to clear, and its cargo cost basis
  and price intel would be off by a factor of ten. See "Save migration".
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
  `REP_PER_CREDIT_DIVISOR`, `HEAT_BORROW_STEP`, `MIN_DRAW`, `DEFAULT_DRAW`,
  `DRAW_TIERS`, `REP_WITHHOLDING_THRESHOLD`
- Mission fees: `CARGO_RUN_BASE_FEE`, `CARGO_RUN_ILLEGAL_BASE_FEE`,
  `PASSENGER_BASE_FEE`, `PASSENGER_MARGIN_FLOOR` (a per-unit price margin)
- `VICTORY_CREDITS`, `STAGE_*_REWARD_CREDITS`
- `EMERGENCY_LOAN_AMOUNT`
- Fines and bribes: `RESTRICTED_FINE`, `HIDDEN_FINE`, `BRIBE.COST`,
  `FAILURE_ADDITIONAL_FINE`
- `PIRATE_CREDIT_DEMAND_CONFIG` min/max demand
- `FAILURE_CREDITS_LOSS`, `CALL_FOR_HELP.CREDITS_COST`, distress
  `CREDITS_REWARD`
- `UNKNOWN_GOOD_PRICE`
- Pirate cargo-value thresholds (`LOW_VALUE_THRESHOLD`, `HIGH_VALUE_THRESHOLD`)
- `THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS`, `CARGO_VALUE_STRONG` (hold
  value, read by `determineThreatLevel` in `danger-utils.js`)
- `ACHIEVEMENTS_CONFIG.THRESHOLDS.TRADING_TIER_*`
- `DOCKING_CONFIG.FEES` (credits charged per arrival)

### Do NOT scale

- Ratios/multipliers: `EVENT_PREMIUM`, `REWARD_MARKUP`,
  `EARLY_REPAYMENT_FEE_RATE`, `CHEAP_FUEL_PRICE_MULTIPLIER`, etc.
- Percentages and condition costs: `WORMHOLE_FUEL_BASE_COST` (fuel %, not
  credits), `ENGINE_COST`, `HULL_COST`, `FUEL_COST`, `LIFE_SUPPORT_COST`
- Days, reputation, karma, cargo units (`MARKET_CAPACITY`)

### Outside constants

- `src/game/data/narrative-events.js`: `debt_above: 8000` → `80000`.
  `debt_below: 1` stays (means "debt cleared"). Choice effects
  `costs: { credits: 50 }`, `20` and `10`, and `rewards: { credits: 500 }`,
  are scaled too.
- `paad/adrs/0006-cole-repayment-rep-per-500-repaid.md` names ₡500 and
  ₡10,000. Add a note that this change scaled the amounts by 10 and left the
  rule as it was.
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

## Save migration

Bump `SAVE_FORMAT_VERSION` to `6.0.0` and add a `['5.0.0', ...]` step to
`MIGRATIONS` in `state-validators.js`. Saves from before 5.0.0 run through the
existing chain and then this step. The step multiplies these saved credit
values by 10:

- `player.credits`, `player.debt`
- `player.finance`: `totalBorrowed`, `totalRepaid`, `lastCheckpointRepaid`
  (`totalRepaid` has to scale: per ADR 0006, reputation is
  `floor(totalRepaid / REP_PER_CREDIT_DIVISOR)` deltas)
- `buyPrice` on every cargo stack: `ship.cargo`, `ship.hiddenCargo`,
  `npcs[*].storedCargo`
- `npcs[*].loanAmount` (when not null)
- `world.priceKnowledge[*].prices[*]` (when `prices` is not null),
  `world.currentSystemPrices[*]`
- `rewards.credits` on missions in `missions.active`, `missions.board`, and
  `player.finance.pendingFavor.mission`
- `stats.creditsEarned`

Not scaled: `world.marketConditions` (units traded) and `activeEvents`
modifiers (multipliers). Every field may be missing in a raw save, so the step
skips anything that is absent and does not create it.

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

1. Screenshot every screen that shows money, at desktop width and at about
   375px:
   - Encounter panels (`DevPanelPreview` covers only these): set the
     `panelPreviewData.js` mocks to worst-case values, such as event-priced
     goods and the largest fines.
   - HUD, Trade, Finance, Upgrades, Cargo Manifest: in a live game, use
     DevAdminPanel to set credits to 1,234,567 and debt to 100,000, then open
     each screen.
   - Epilogue: it needs lifetime earnings of about 5,000,000. If DevAdminPanel
     can't set that, edit a save by hand.
2. Fix overflows found.
3. Play a few jumps (trade, refuel, repair) to confirm balance feels unchanged.

## Testing

- One new test pinning the ratio: starting credits buy the same number of
  units of the cheapest good as before. Catches scaling prices without cash
  (or vice versa).
- One test pinning threat level: a hold worth the old `CARGO_VALUE_STRONG`
  and `CARGO_VALUE_DANGEROUS` boundaries ×10 gets the same tier from
  `determineThreatLevel` as the old hold did. Catches scaling cargo prices
  without scaling the thresholds. The ratio test can't catch that.
- Migration tests: a 5.0.0 save comes out with every field listed under "Save
  migration" ×10 and `marketConditions` unchanged. A save with
  `finance`, `priceKnowledge[*].prices` or `pendingFavor` absent or null
  migrates without throwing.
- Update tests that hard-code amounts; constant-reading tests need nothing.
- `make all` passes.

## Out of scope

A `CREDIT_SCALE` constant, any rebalancing.
