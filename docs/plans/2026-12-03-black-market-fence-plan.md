# Black-Market Fence Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Let a player with outlaw standing above 0 sell a good that is restricted at the current station to a fence for more than market price. Each fence sale costs authority standing.

**Architecture:** Two pure functions in `src/game/utils/black-market.js` hold the markup and the authority cost. `TradingManager` gains `getFenceQuote` and `fenceGood`. `fenceGood` shares a private sale routine with `sellGood`, so withholding, stats, achievements and market surplus behave the same. The trade panel shows Fence buttons beside Sell when a quote exists. The dead black-market pricing code is deleted.

**Tech Stack:** JS + JSDoc (checked by `tsc`), React 18, Vitest, fast-check, Testing Library.

**Design:** `docs/plans/2026-12-03-black-market-fence-design.md`. Read it first.

---

## Ground rules for the implementer

- **TDD.** One failing test at a time: RED, then GREEN, then refactor. Never write two failing tests at once.
- **Running tests.**
  - Single file: `npm test -- <path>`.
  - Full suite: `npm test`.
  - Before the final commit: `make all`, not `npm run all`.
- **Lint.**
  - No magic numbers: put numbers in `src/game/constants.js`.
  - No `../` imports in `src`.
  - No `Math.random`.
  - No `game.getState()` in UI code.
  - `npm run lint` fails on any warning.
- **Commits.** Plain `-m` strings only: no heredocs, no `$(...)`, no backticks. End every message with `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- **Comments** explain why, never what. Never mention task numbers in comments.
- **Test fixture facts** (verified):
  - Sol (system `0`) is a safe-zone core system. Electronics and parts are restricted there.
  - Luyten's Star (system `34`) is contested. Electronics are legal there.
  - `createRealGame({ seed })` from `tests/test-utils.js` starts a real game.
  - Setting `game.state.player.debt = 0` turns off Cole's withholding.
  - `game.updateLocation(id)` snapshots that system's prices.
  - `game.state.player.factions.outlaws` and `game.state.player.factions.authorities` are plain numbers, clamped to −100..100.

---

### Task 1: Fence constants and `fenceMultiplier`

**Files:**
- Modify: `src/game/constants.js`. Add `BLACK_MARKET_CONFIG` just after `RESTRICTED_GOODS_CONFIG` (~line 1761).
- Create: `src/game/utils/black-market.js`
- Test: `tests/property/fence-pricing.property.test.js`

**Step 1: Write the failing property test**

```js
/**
 * Property-based tests for black-market fence pricing
 *
 * Feature: black-market-fence, Property 1: Fence markup
 * Validates: docs/plans/2026-12-03-black-market-fence-design.md (Rules: Markup)
 */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';

import { BLACK_MARKET_CONFIG } from '@game/constants.js';
import { fenceMultiplier } from '@game/utils/black-market.js';

const { FENCE_MIN_MULTIPLIER, FENCE_MAX_MULTIPLIER } = BLACK_MARKET_CONFIG;

describe('Fence markup', () => {
  it('is null at 0 or below, never falls as standing rises, and stays within [min, max]', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.integer({ min: -100, max: 100 }),
        (a, b) => {
          const [low, high] = a <= b ? [a, b] : [b, a];
          const lowM = fenceMultiplier(low);
          const highM = fenceMultiplier(high);

          if (low <= 0) expect(lowM).toBeNull();
          if (high <= 0) {
            expect(highM).toBeNull();
            return;
          }
          expect(highM).toBeGreaterThanOrEqual(FENCE_MIN_MULTIPLIER);
          expect(highM).toBeLessThanOrEqual(FENCE_MAX_MULTIPLIER);
          if (lowM !== null) expect(highM).toBeGreaterThanOrEqual(lowM);
        }
      ),
      { numRuns: 200 }
    );
  });

  it('reaches the maximum at +100', () => {
    expect(fenceMultiplier(100)).toBeCloseTo(FENCE_MAX_MULTIPLIER);
  });
});
```

**Step 2: Run it and confirm it fails**

Run: `npm test -- tests/property/fence-pricing.property.test.js`
Expected: FAIL. The import fails because `black-market.js` doesn't exist yet.

**Step 3: Write the minimal implementation**

In `src/game/constants.js`, after `RESTRICTED_GOODS_CONFIG`:

```js
/**
 * Black-market fence: sells goods restricted at the current station for more
 * than market price. Outlaw standing sets the markup, and every sale costs
 * authority standing, so leaning outlaw pays but wears down the standing that
 * keeps customs and pirates away.
 */
export const BLACK_MARKET_CONFIG = {
  FENCE_MIN_MULTIPLIER: 1.2, // Markup just above neutral outlaw standing
  FENCE_MAX_MULTIPLIER: 2.0, // Markup at +100 outlaw standing
  FENCE_UNITS_PER_AUTHORITY_POINT: 5, // Units fenced per point of authority lost
};
```

Create `src/game/utils/black-market.js`:

```js
import { BLACK_MARKET_CONFIG, FACTION_CONFIG } from '@game/constants.js';

/**
 * The price multiplier a fence pays, or null when outlaws don't know the
 * player well enough to deal at all.
 *
 * @param {number} outlawRep - Outlaw faction standing, -100 to 100
 * @returns {number|null}
 */
export function fenceMultiplier(outlawRep) {
  if (outlawRep <= 0) return null;
  const { FENCE_MIN_MULTIPLIER: min, FENCE_MAX_MULTIPLIER: max } =
    BLACK_MARKET_CONFIG;
  return min + (outlawRep / FACTION_CONFIG.MAX) * (max - min);
}
```

**Step 4: Run it and confirm it passes**

Run: `npm test -- tests/property/fence-pricing.property.test.js`
Expected: PASS.

**Step 5: Commit**

```bash
git add src/game/constants.js src/game/utils/black-market.js tests/property/fence-pricing.property.test.js
git commit -m "feat(trade): fence markup grows with outlaw standing" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: `fenceAuthorityCost`

**Files:**
- Modify: `src/game/utils/black-market.js`
- Test: `tests/property/fence-pricing.property.test.js`

**Step 1: Write the failing property test.** Add this `describe` block and the new import:

```js
import { fenceAuthorityCost, fenceMultiplier } from '@game/utils/black-market.js';

describe('Fence authority cost', () => {
  // Feature: black-market-fence, Property 2: Fence authority cost
  it('is at least 1, never falls as units rise, and rounds up', () => {
    const per = BLACK_MARKET_CONFIG.FENCE_UNITS_PER_AUTHORITY_POINT;
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        fc.integer({ min: 0, max: 1000 }),
        (units, extra) => {
          const cost = fenceAuthorityCost(units);
          expect(cost).toBeGreaterThanOrEqual(1);
          expect(cost).toBe(Math.ceil(units / per));
          expect(fenceAuthorityCost(units + extra)).toBeGreaterThanOrEqual(cost);
        }
      ),
      { numRuns: 200 }
    );
  });
});
```

**Step 2: Run it.** Expected: FAIL, because `fenceAuthorityCost` is not exported.

**Step 3: Implement** in `black-market.js`:

```js
/**
 * Authority standing lost for fencing `units`, rounded up so even one unit
 * is noticed.
 *
 * @param {number} units - Units fenced, a positive whole number
 * @returns {number}
 */
export function fenceAuthorityCost(units) {
  return Math.ceil(units / BLACK_MARKET_CONFIG.FENCE_UNITS_PER_AUTHORITY_POINT);
}
```

**Step 4: Run it.** Expected: PASS.

**Step 5: Commit** with `-m "feat(trade): fence sales cost authority standing by units sold"` and the co-author line.

---

### Task 3: Refactor `sellGood` around a shared sale routine (no behaviour change)

**Files:**
- Modify: `src/game/state/managers/trading.js`. This changes `getStackSalePrice` (~l.192-201) and `sellGood` (~l.215-257).

**Step 1:** Run `npm test -- tests/unit/zara-sell-bonus.test.js tests/unit/trading-manager-coverage.test.js` and confirm it is green. These tests are the safety net for the refactor.

**Step 2:** Extract the "imported" test and the sale body. Change `getStackSalePrice` to:

```js
  getStackSalePrice(stack) {
    const marketPrice = this.getCurrentSystemPrices()[stack.good];
    if (!this._isImportedStack(stack) || !Number.isFinite(marketPrice)) {
      return marketPrice;
    }
    const { discount } = this.capabilities.getBestServiceDiscount('trade');
    return Math.floor(marketPrice * (1 + discount));
  }

  /**
   * Whether a stack was brought in from another system. Trade bonuses and
   * fences pay only for these, so buying and reselling here can't loop.
   *
   * @param {import('@game/state/game-state').CargoStack} stack
   * @returns {boolean}
   */
  _isImportedStack(stack) {
    return (
      stack.buySystem !== undefined &&
      stack.buySystem !== this.capabilities.getCurrentSystem() &&
      !stack.missionId
    );
  }
```

Move everything in `sellGood` after `const stack = ...` into a new method. `sellGood` becomes:

```js
  sellGood(stackIndex, quantity) {
    const validation = this.validateSell(stackIndex, quantity);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }
    return this._completeSale(stackIndex, quantity, this.getSalePrice(stackIndex));
  }

  /**
   * Pays `unitPrice` for `quantity` units of an already validated stack, with
   * withholding, stats, achievements and market surplus applied the same way
   * for every kind of sale.
   *
   * @param {number} stackIndex - Index of the stack in the ship's cargo
   * @param {number} quantity - Units to sell, already validated
   * @param {number} unitPrice - Credits per unit, computed by this manager
   * @returns {{success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number}}
   */
  _completeSale(stackIndex, quantity, unitPrice) {
    const cargo = this.capabilities.getShipCargo();
    const stack = cargo[stackIndex];
    const totalRevenue = quantity * unitPrice;
    const profitMargin = unitPrice - stack.buyPrice;
    // ...the rest of the old sellGood body, unchanged, ending in the same
    // return object with success: true
  }
```

Keep the existing comments (for example "Apply Cole's lien withholding before crediting player") with the code they describe.

**Step 3:** Run the full suite with `npm test`. Expected: all green, and no test changes needed.

**Step 4: Commit** with `-m "refactor(trade): share the sale routine and the imported-stack test"` and the co-author line.

---

### Task 4: Give `TradingManager` faction capabilities

**Files:**
- Modify: `src/game/state/capabilities.js`, the `TradingCapabilities` typedef (~l.364-391).
- Modify: `src/game/state/game-coordinator.js`, the `new TradingManager({...})` call (~l.170-197).

This is wiring only. Task 5's first test exercises it.

In the typedef, beside `getDangerZone`, add:

```js
 * @property {function(string): number} getFactionRep
 * @property {function(string, number, string): void} modifyFactionRep
```

In the coordinator, beside `getDangerZone`, add:

```js
      getFactionRep: (faction) => this.dangerManager.getFactionRep(faction),
      modifyFactionRep: (faction, amount, reason) =>
        this.dangerManager.modifyFactionRep(faction, amount, reason),
```

The capability closures run later, so the `dangerManager` construction order doesn't matter.

Run `npm run typecheck` (or the `tsc` script in `package.json`). Expected: clean. Don't commit yet; this goes in with Task 5.

---

### Task 5: `getFenceQuote`

**Files:**
- Modify: `src/game/state/managers/trading.js`
- Create: `tests/unit/trading-fence.test.js`

Shared fixture, at the top of the new test file:

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BLACK_MARKET_CONFIG } from '@game/constants.js';
import { fenceMultiplier } from '@game/utils/black-market.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0; // safe core system: electronics restricted
const LUYTENS_STAR = 34; // contested: electronics legal

describe('Fence quotes and sales', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'fence' });
    game.state.player.debt = 0; // no withholding unless a test wants it
    game.state.player.factions.outlaws = 50;
    game.state.player.factions.authorities = 0;
    game.updateLocation(SOL);
    game.updateCargo([
      { good: 'electronics', qty: 12, buyPrice: 10, buySystem: LUYTENS_STAR },
    ]);
  });

  afterEach(() => vi.restoreAllMocks());

  // tests go here
});
```

Add one test at a time. Each goes RED, then GREEN, before the next.

**5a. RED: a quote for an imported restricted stack**

```js
  it('quotes the sale price times the markup, and the authority cost', () => {
    const expected = Math.floor(game.getSalePrice(0) * fenceMultiplier(50));
    expect(game.tradingManager.getFenceQuote(0, 12)).toEqual({
      pricePerUnit: expected,
      authorityCost: Math.ceil(12 / BLACK_MARKET_CONFIG.FENCE_UNITS_PER_AUTHORITY_POINT),
    });
  });
```

Run `npm test -- tests/unit/trading-fence.test.js`. Expected: FAIL, because `getFenceQuote` is not a function.

GREEN: add to `TradingManager`, and import `fenceAuthorityCost` and `fenceMultiplier` from `@game/utils/black-market.js`:

```js
  /**
   * What a fence here would pay for `quantity` units of a stack, and the
   * authority standing it costs, or null when no fence will deal.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @param {number} quantity - Units to fence
   * @returns {{pricePerUnit: number, authorityCost: number} | null}
   */
  getFenceQuote(stackIndex, quantity) {
    if (!this.validateSell(stackIndex, quantity).valid) return null;
    const stack = this.capabilities.getShipCargo()[stackIndex];
    const multiplier = fenceMultiplier(this.capabilities.getFactionRep('outlaws'));
    if (
      multiplier === null ||
      !this._isImportedStack(stack) ||
      !this.isGoodRestricted(stack.good, this.capabilities.getCurrentSystem())
    ) {
      return null;
    }
    return {
      pricePerUnit: Math.floor(this.getStackSalePrice(stack) * multiplier),
      authorityCost: fenceAuthorityCost(quantity),
    };
  }
```

Notes on the edge cases this covers:
- `isGoodRestricted` applies the same zone and core-system rules as the inspection check (`DangerManager.countRestrictedGoods`).
- The hidden compartment is never indexed here, so hidden stacks are excluded without an extra check.
- Mission cargo is excluded twice over: `validateSell` refuses it, and so does `_isImportedStack`.

Run the test again. Expected: PASS. Then commit Tasks 4 and 5a together with `-m "feat(trade): quote what a fence pays for an imported restricted stack"` and the co-author line.

**5b–5e.** Add each test below one at a time. Run each and confirm it passes. If one fails, fix `getFenceQuote` before adding the next.

```js
  it('has no quote where the good is not restricted', () => {
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: 10, buySystem: LUYTENS_STAR },
    ]);
    expect(game.tradingManager.getFenceQuote(0, 5)).toBeNull();
  });

  it('has no quote at 0 outlaw standing or below', () => {
    game.state.player.factions.outlaws = 0;
    expect(game.tradingManager.getFenceQuote(0, 1)).toBeNull();
  });

  it('has no quote for a stack bought at this station', () => {
    // Prices are locked for the visit, so buy-here-fence-here would be free money
    game.updateCargo([
      { good: 'electronics', qty: 5, buyPrice: 10, buySystem: SOL },
    ]);
    expect(game.tradingManager.getFenceQuote(0, 5)).toBeNull();
  });

  it('has no quote for mission cargo', () => {
    game.updateCargo([
      { good: 'electronics', qty: 5, buyPrice: 0, buySystem: LUYTENS_STAR, missionId: 'm1' },
    ]);
    expect(game.tradingManager.getFenceQuote(0, 5)).toBeNull();
  });
```

Commit with `-m "test(trade): fence quote refusals"` and the co-author line.

**5f. Property 3: the fence pays at least the sale price.** Append to `tests/property/fence-pricing.property.test.js`:

```js
import { STAR_DATA } from '@game/data/star-data.js';
import { createRealGame } from '../test-utils.js';

describe('Fence quote against the sale price', () => {
  // Feature: black-market-fence, Property 3: Fence pays at least the sale price
  it('is never below the normal sale price when a quote exists', () => {
    const game = createRealGame({ seed: 'fence-property' });
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.constantFrom('electronics', 'parts', 'medicine', 'tritium'),
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        (outlaws, good, here, boughtAt) => {
          game.state.player.factions.outlaws = outlaws;
          game.updateLocation(here);
          game.updateCargo([{ good, qty: 3, buyPrice: 1, buySystem: boughtAt }]);
          const quote = game.tradingManager.getFenceQuote(0, 3);
          if (quote) {
            expect(quote.pricePerUnit).toBeGreaterThanOrEqual(game.getSalePrice(0));
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

Run it and confirm it passes. Commit with `-m "test(trade): fence never pays below the sale price"` and the co-author line.

---

### Task 6: `fenceGood`

**Files:**
- Modify: `src/game/state/managers/trading.js`
- Test: `tests/unit/trading-fence.test.js`

**6a. RED**

```js
  it('fenceGood pays the quote and lowers authority standing by its cost', () => {
    const quote = game.tradingManager.getFenceQuote(0, 12);
    const credits = game.getPlayer().credits;
    const earned = game.state.stats.creditsEarned;

    const result = game.tradingManager.fenceGood(0, 12);

    expect(result).toMatchObject({
      success: true,
      totalRevenue: 12 * quote.pricePerUnit,
      authorityCost: quote.authorityCost,
    });
    expect(game.getPlayer().credits).toBe(credits + 12 * quote.pricePerUnit);
    expect(game.state.player.factions.authorities).toBe(-quote.authorityCost);
    expect(game.state.ship.cargo).toHaveLength(0);
    // Fencing must not raise outlaw standing, or a better price buys more
    // fencing, which buys a better price
    expect(game.state.player.factions.outlaws).toBe(50);
    expect(game.state.stats.creditsEarned).toBe(earned + 12 * quote.pricePerUnit);
  });
```

Expected: FAIL, because `fenceGood` is not a function.

GREEN:

```js
  /**
   * Sells to a fence at the quoted price and charges the quoted authority
   * standing. The price is computed here, never taken from a caller.
   *
   * @param {number} stackIndex - Index of the stack in the ship's cargo
   * @param {number} quantity - Units to fence
   * @returns {{success: false, reason: string|null} | {success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number, authorityCost: number}}
   */
  fenceGood(stackIndex, quantity) {
    const validation = this.validateSell(stackIndex, quantity);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }
    const quote = this.getFenceQuote(stackIndex, quantity);
    if (!quote) {
      return { success: false, reason: 'No fence here will buy this' };
    }
    const sale = this._completeSale(stackIndex, quantity, quote.pricePerUnit);
    this.capabilities.modifyFactionRep(
      'authorities',
      -quote.authorityCost,
      'fence sale'
    );
    return { ...sale, authorityCost: quote.authorityCost };
  }
```

Run it and confirm it passes. Commit with `-m "feat(trade): sell to a fence at the quoted price"` and the co-author line.

**6b–6d.** Add these one at a time and confirm each passes.

```js
  it('fenceGood applies Cole withholding like a normal sale', () => {
    game.state.player.debt = 10000;
    const quote = game.tradingManager.getFenceQuote(0, 12);
    const { withheld } = game.calculateTradeWithholding(12 * quote.pricePerUnit);
    expect(withheld).toBeGreaterThan(0);

    const result = game.tradingManager.fenceGood(0, 12);

    expect(result).toMatchObject({ success: true, withheld });
  });

  it('fenceGood rejects an invalid quantity and changes nothing', () => {
    const credits = game.getPlayer().credits;
    expect(game.tradingManager.fenceGood(0, 13)).toEqual({
      success: false,
      reason: 'Not enough quantity in stack',
    });
    expect(game.getPlayer().credits).toBe(credits);
    expect(game.state.player.factions.authorities).toBe(0);
  });

  it('fenceGood refuses without a quote and changes nothing', () => {
    game.state.player.factions.outlaws = 0;
    expect(game.tradingManager.fenceGood(0, 1)).toMatchObject({ success: false });
    expect(game.state.ship.cargo[0].qty).toBe(12);
    expect(game.state.player.factions.authorities).toBe(0);
  });
```

If debt 10000 isn't enough to trigger withholding, check `DebtManager.calculateWithholding` and raise the debt until it is. Don't weaken the assertion.

Commit with `-m "test(trade): fence sales withhold for Cole and refuse cleanly"` and the co-author line.

---

### Task 7: Coordinator facade and `useTradeActions`

**Files:**
- Modify: `src/game/state/game-coordinator.js`. Add the facade next to `sellGood` (~l.1684).
- Modify: `src/hooks/useTradeActions.js`
- Test: `tests/unit/trading-fence.test.js`

**RED:** change the calls in `trading-fence.test.js` from `game.tradingManager.getFenceQuote` and `game.tradingManager.fenceGood` to `game.getFenceQuote` and `game.fenceGood`. UI code reaches the game only through the facade, so the tests should use it too. Run the file. Expected: FAIL, because `game.getFenceQuote` is not a function.

**GREEN:** in the coordinator:

```js
  /** @type {TradingManager['getFenceQuote']} */
  getFenceQuote(stackIndex, quantity) {
    return this.tradingManager.getFenceQuote(stackIndex, quantity);
  }

  /** @type {TradingManager['fenceGood']} */
  fenceGood(stackIndex, quantity) {
    return this.tradingManager.fenceGood(stackIndex, quantity);
  }
```

In `useTradeActions.js`:
- Add `@property {GameCoordinator['fenceGood']} fenceGood` and `@property {GameCoordinator['getFenceQuote']} getFenceQuote` to the typedef.
- Add these to the memo object:

```js
      fenceGood: (stackIndex, quantity) => game.fenceGood(stackIndex, quantity),
      getFenceQuote: (stackIndex, quantity) =>
        game.getFenceQuote(stackIndex, quantity),
```

Run the file and confirm it passes. Then update `tests/unit/domain-action-hooks.test.jsx`:
- It compares the hook's keys against an exact `EXPECTED_METHODS` list (~l.113-120). Add `'fenceGood'` and `'getFenceQuote'` to that list.
- Add both as `vi.fn()` on its mock game (~l.39).
- Add one delegation test each, following the `sellGood` test (~l.143).

Run it and confirm it passes.

Commit with `-m "feat(trade): expose fence quotes and sales to the UI"` and the co-author line.

---

### Task 8: Fence buttons in `TradePanel`

**Files:**
- Modify: `src/features/trade/TradePanel.jsx`
- Modify: `css/panel/trade.css`
- Modify: `src/game/constants.js`, `RESTRICTED_GOODS_CONFIG.RESTRICTED_TOOLTIP`
- Create: `tests/unit/trade-panel-fence.test.jsx`

**8a. RED: the button shows with price and cost**

```jsx
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { formatCredits } from '@game/utils/string-utils.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const LUYTENS_STAR = 34;

const renderAtSol = (outlaws) => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const game = createRealGame({ seed: 'fence-panel' });
  game.state.player.debt = 0;
  game.state.player.factions.outlaws = outlaws;
  game.updateLocation(SOL);
  game.updateCargo([
    { good: 'electronics', qty: 10, buyPrice: 10, buySystem: LUYTENS_STAR, buyDate: 0 },
  ]);
  render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });
  return game;
};

describe('TradePanel fence buttons', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('names the price and the authority cost of fencing the whole stack', () => {
    const game = renderAtSol(50);
    const quote = game.getFenceQuote(0, 10);
    const total = formatCredits(10 * quote.pricePerUnit);

    const button = screen.getByRole('button', { name: /^Fence All/ });

    expect(button.textContent).toContain(total);
    expect(button.textContent).toContain(`−${quote.authorityCost} Authorities`);
    expect(button.getAttribute('aria-label')).toBe(
      `Fence All (10) to a fence for ${total}, losing ${quote.authorityCost} authority standing`
    );
  });
});
```

Run `npm test -- tests/unit/trade-panel-fence.test.jsx`. Expected: FAIL, because there is no such button.

GREEN, in `TradePanel.jsx`:

1. Add `fenceGood` and `getFenceQuote` to the `useTradeActions()` destructure. Import `BLACK_MARKET_CONFIG` from `@game/constants.js` and read `const { FENCE_UNITS_PER_AUTHORITY_POINT } = BLACK_MARKET_CONFIG;` at module level.
2. In the "Unread below" subscriptions, add `useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);`. Extend the comment to say outlaw standing decides whether Fence shows.
3. Next to `handleSellStack`:

```jsx
  /**
   * @param {number} stackIndex
   * @param {number} quantity
   */
  const handleFenceStack = (stackIndex, quantity) => {
    const outcome = fenceGood(stackIndex, quantity);
    reportTrade(
      outcome,
      outcome.success
        ? `Fenced for ${formatCredits(outcome.totalRevenue)} · −${outcome.authorityCost} Authorities` +
            (outcome.withheld > 0
              ? ` · Cole's cut: -${formatCredits(outcome.withheld)} · You receive: ${formatCredits(outcome.playerReceives)}`
              : '')
        : null
    );
  };
```

4. Inside the `hasMarket && (<>...</>)` fragment, after the two Sell buttons:

```jsx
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
                              { label: `Fence All (${stack.qty})`, quantity: stack.qty },
                            ].map(({ label, quantity }) => {
                              const quote = getFenceQuote(index, quantity);
                              return (
                                quote && (
                                  <FenceButton
                                    key={label}
                                    label={label}
                                    total={quantity * quote.pricePerUnit}
                                    authorityCost={quote.authorityCost}
                                    onFence={() => handleFenceStack(index, quantity)}
                                  />
                                )
                              );
                            })}
```

5. At the bottom of the file, next to `CargoStackInfo`:

```jsx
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
  return (
    <button
      className="sell-btn fence-btn"
      onClick={onFence}
      aria-label={`${label} to a fence for ${credits}, losing ${authorityCost} authority standing`}
    >
      {label} · {credits} · −{authorityCost} Authorities
    </button>
  );
}
```

Run the test and confirm it passes. Commit with `-m "feat(trade): Fence buttons name the price and the authority cost"` and the co-author line.

**8b. The button appears and disappears live** (add the test, confirm it passes):

```jsx
  it('appears and disappears as outlaw standing crosses 0, without reopening the panel', () => {
    const game = renderAtSol(0);
    expect(screen.queryByRole('button', { name: /^Fence/ })).toBeNull();

    act(() => game.modifyFactionRep('outlaws', 10, 'test'));

    expect(screen.getAllByRole('button', { name: /^Fence/ })).toHaveLength(2);

    act(() => game.modifyFactionRep('outlaws', -10, 'test'));

    expect(screen.queryByRole('button', { name: /^Fence/ })).toBeNull();
  });
```

If it fails, the `FACTION_REP_CHANGED` subscription from step 2 is missing or wrong. The two buttons are Fence 5 and Fence All (10).

**8b′. A partial fence pays the full-sale rate** (add the test, confirm it passes):

```jsx
  it('offers a 5-unit fence that costs one authority point', () => {
    renderAtSol(50);
    expect(
      screen.getByRole('button', { name: /^Fence 5 / }).getAttribute('aria-label')
    ).toMatch(/losing 1 authority standing$/);
  });
```

**8c. The sale result names the authority loss:**

```jsx
  it('reports the authority loss after a fence sale', () => {
    const game = renderAtSol(50);
    const { authorityCost } = game.getFenceQuote(0, 10);

    fireEvent.click(screen.getByRole('button', { name: /^Fence All/ }));

    expect(screen.getByRole('status').textContent).toContain(
      `−${authorityCost} Authorities`
    );
  });
```

**8d. Tooltip and wrapping.** These are not test-driven: the tooltip test only checks that the text is truthy, and CSS has no unit test.

- `RESTRICTED_TOOLTIP` becomes `'Regulated in this zone. Risk of fines and confiscation during customs inspections. Fences here pay more if outlaws know you, and the authorities notice.'`
- In `css/panel/trade.css`, add `flex-wrap: wrap;` to `.stack-actions` (~l.267), then add:

```css
/* A fence sale costs standing, so it shouldn't look like a plain sale */
.fence-btn {
  color: #ff6b6b;
  border-color: #ff6b6b;
}

.fence-btn:hover {
  background-color: #ff6b6b;
  color: #000000;
}
```

Run `make lint-css` and `npm test -- tests/unit/trade-panel-fence.test.jsx tests/unit/trade-panel-a11y.test.jsx`. Expected: clean and green.

Commit with `-m "feat(trade): fence sales report the authority loss; tooltip mentions fences"` and the co-author line.

---

### Task 9: Integration test for inspection odds

**Files:**
- Create: `tests/integration/fence-sale.integration.test.js`

```js
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createRealGame } from '../test-utils.js';

const SOL = 0;
const LUYTENS_STAR = 34;

describe('Fence sales and customs', () => {
  afterEach(() => vi.restoreAllMocks());

  it('a large fence sale raises the next jump’s inspection chance', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'fence-integration' });
    game.state.player.debt = 0;
    game.state.player.factions.outlaws = 50;
    game.state.player.factions.authorities = 0;
    game.updateLocation(SOL);
    game.updateCargo([
      { good: 'electronics', qty: 50, buyPrice: 10, buySystem: LUYTENS_STAR },
    ]);
    // Electronics are legal at Luyten's Star, so selling them changes
    // nothing there but authority standing
    const before = game.calculateInspectionChance(LUYTENS_STAR);

    expect(game.fenceGood(0, 50).success).toBe(true);

    expect(game.state.player.factions.authorities).toBe(-10);
    expect(game.calculateInspectionChance(LUYTENS_STAR)).toBeGreaterThan(before);
  });
});
```

It should pass on the first run, because the behaviour already exists. To prove it can fail, temporarily comment out the `modifyFactionRep` call in `fenceGood`, confirm the test goes red, then restore it.

Commit with `-m "test(trade): fencing raises the next jump's inspection odds"` and the co-author line.

---

### Task 10: Delete the dead black-market code

**Files:**
- Modify: `src/game/state/managers/trading.js`. Delete `calculateSellPrice`, `canSellGood` and `isGoodRestrictedAnywhere`. The last one is called only by `calculateSellPrice` and by tests. Keep `isGoodRestricted`: `getFenceQuote` uses it.
- Modify: `src/game/constants.js`. Delete `RESTRICTED_GOODS_CONFIG.PRICE_MULTIPLIERS` and `RISK_FACTORS`. Rewrite the `RESTRICTED_GOODS_CONFIG` doc comment: restricted goods sell at market price anywhere, risk fines and confiscation in inspections where restricted, and fetch a fence's markup there (see `BLACK_MARKET_CONFIG`).
- Delete: `tests/property/restricted-goods-premium-pricing.property.test.js`
- Modify: `tests/unit/trading-restricted-goods.test.js`. Delete the `calculateSellPrice` and `canSellGood` describe blocks and their banner comments, plus the two header doc lines that name them.
- Modify: `tests/unit/trading-manager-coverage.test.js`. Delete the `isGoodRestrictedAnywhere`, `calculateSellPrice` and `canSellGood` describe blocks.

**Step 1:** Run `grep -rn "calculateSellPrice\|canSellGood\|isGoodRestrictedAnywhere\|PRICE_MULTIPLIERS\|RISK_FACTORS\|BLACK_MARKET_MULTIPLIER\|PREMIUM_MULTIPLIER\|CONFISCATION_RISK" src tests`. Expected: matches only in the places listed above.

**Step 2:** Make the deletions.

**Step 3:** Run the grep again. Expected: no output. Then run `npm test`. Expected: all green.

**Step 4: Commit** with `-m "refactor(trade): delete the dead black-market pricing code" -m "The 1.5x legal premium would make contraband profitable without outlaw standing, so it goes with the unused black-market multiplier."` and the co-author line.

---

### Task 11: Docs

**Files:**
- Modify: `.kiro/specs/danger-system/requirements.md`, ~l.222-224.
  - Requirement 10 ("premium prices where legal") becomes: "WHEN selling restricted goods in systems where they are legal, THE System SHALL pay the normal market price."
  - Requirement 12 ("black market contacts") becomes: "WHEN the player has outlaw standing above 0 and sells a good restricted at the current station that was bought at another system, THE System SHALL offer a fence sale at a markup of 1.2x to 2.0x by outlaw standing, costing one authority standing per 5 units, rounded up."
- Modify: `.kiro/specs/danger-system/design.md`.
  - In the `RESTRICTED_GOODS_CONFIG` block (~l.480-494), drop `PREMIUM_MULTIPLIER` and `BLACK_MARKET_MULTIPLIER` and point to `BLACK_MARKET_CONFIG`.
  - Replace the Property 16 text (~l.595-597) with the fence rule above, and say that the 1.5x legal premium was removed.
- Modify: `.kiro/specs/danger-system/tasks.md`, ~l.212-228. Add a note under task 15 that the premium and black-market pricing were replaced by fence sales (`docs/plans/2026-12-03-black-market-fence-design.md`). Leave the checked boxes as history.
- Modify: `docs/backlog.md`. Delete both entries: "Black-market sale code is dead" and "Restricted-goods sale price and sale gating are never used".

Commit with `-m "docs: danger-system spec and backlog describe fence sales"` and the co-author line.

---

### Task 12: Full verification

Run `make all`. Expected: lint, CSS lint, format, typecheck, build, tests, knip and dup all pass.

- If `knip` flags something, it's probably an export left behind by Task 10. Delete it; don't add an ignore rule.
- If `dup` flags the two Fence buttons, they already share `FenceButton`, so look for a different duplicate.
- If `make all` reformatted files, commit them with `-m "style: format"` and the co-author line.

Then use @superpowers:verification-before-completion before you report the work as done.
