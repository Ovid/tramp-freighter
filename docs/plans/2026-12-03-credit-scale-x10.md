# Credit Scale ×10 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Multiply every credit amount in the game by 10 without changing
balance. Migrate existing saves so they keep their old value. Keep the layout
working with the extra digits.

**Design:** `docs/plans/2026-12-03-credit-scale-x10-design.md`. Read it first.
It lists which values change and why, and it is the source of truth if this
plan and the design disagree.

**Architecture:** Change the literals in place. Credit values live in
`src/game/constants.js`, plus a few in narrative data, dialogue text and
comments. A new `5.0.0 → 6.0.0` step in the save migration chain
(`src/game/state/state-validators.js`) multiplies the credit fields stored in
saves by 10. Two guard tests pin the ratios that matter for balance.

**Tech Stack:** JS + JSDoc (checked by `tsc`), Vitest, React 18, Vite.

**Rules from CLAUDE.md that apply here:**
- Run single tests with `npm test -- <path>`. Without the `--`, extra flags are silently dropped.
- Run `make all` before the final commit, not `npm run all`: only `make` runs the CSS lint and the build.
- Numbers belong in `src/game/constants.js`. Lint rejects a numeric literal declared anywhere else.
- Commit messages are plain `-m` strings. Use several `-m` flags for a body. No heredocs, no `$(...)`. End every message with `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Comments explain why, not what. Never mention task numbers in comments.

---

### Before you start: keep a real old save

Task 7 loads a save made before this change, to test the migration against a
real save rather than one built from what a test-writer expects. The game has
no export feature: the save exists only in the browser's `localStorage`, under
the key `trampFreighterSave`. Do this before changing any code:

1. On `main`, run `npm run dev` and play until the save holds cargo, some debt
   repaid, and if possible an active mission.
2. In devtools, copy the value of `localStorage.trampFreighterSave` and save it
   to a file outside the repository. It contains no secrets, but it is the
   tester's own game.
3. Confirm the copied JSON has `"meta":{"version":"5.0.0"`.

If no browser can run `main`, skip this. Task 7 has a fallback.

---

### Task 1: Guard tests for the balance ratios

These tests pass on the current code. That is intended: they guard the
change rather than drive it. Each one is shown to fail on a half-done scaling
in Step 3.

**Files:**
- Create: `tests/unit/credit-scale.test.js`

**Step 1: Write the tests**

```js
import { describe, it, expect } from 'vitest';
import { determineThreatLevel } from '@game/utils/danger-utils.js';
import { BASE_PRICES, NEW_GAME_DEFAULTS } from '@game/constants.js';

// Credit values are scaled together. Scaling prices without cash, or cargo
// value without the thresholds that read it, would change balance even though
// every constant-reading test still passes.
describe('credit scale keeps balance ratios', () => {
  it('starting credits buy 50 units of the cheapest good', () => {
    const cheapest = Math.min(...Object.values(BASE_PRICES));
    expect(Math.floor(NEW_GAME_DEFAULTS.STARTING_CREDITS / cheapest)).toBe(50);
  });

  /** @param {number} qty */
  const tritiumHold = (qty) => ({
    ship: {
      cargo: [
        {
          good: 'tritium',
          qty,
          buyPrice: BASE_PRICES.tritium,
          buySystem: 0,
          buyDate: 0,
        },
      ],
      hull: 100,
    },
    player: { factions: { outlaws: 0 } },
  });

  it.each([
    [99, 'moderate'],
    [101, 'strong'],
    [199, 'strong'],
    [201, 'dangerous'],
  ])('a hold of %i tritium at base price is %s', (qty, tier) => {
    expect(determineThreatLevel(tritiumHold(qty))).toBe(tier);
  });
});
```

The quantities sit either side of the current boundaries: tritium costs 50,
so 99 units are 4,950 (under the 5,000 `strong` threshold) and 101 units are
5,050 (over it). Units 199 and 201 work the same way around 10,000.

**Step 2: Run them**

Run: `npm test -- tests/unit/credit-scale.test.js`
Expected: PASS, 5 tests.

**Step 3: Show each guard can fail**

1. Temporarily change `BASE_PRICES.grain` in `src/game/constants.js` from `10`
   to `100`. Run the same command. Expected: the "50 units" test FAILS
   (it gets 33: with grain at 100, ore at 15 is the cheapest good). Revert
   the change.
2. Temporarily change `BASE_PRICES.tritium` from `50` to `500`. Run again.
   Expected: the 99, 101 and 199 cases FAIL, because the hold now counts as
   `dangerous`. Revert.

Run `git diff src/` and check that it prints nothing.

**Step 4: Commit**

```bash
git add tests/unit/credit-scale.test.js
git commit -m "test: guard the cash-to-price and cargo-to-threat ratios" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Scale the credit constants

**Files:**
- Modify: `src/game/constants.js`
- Modify: whichever tests hard-code old amounts (found in Step 3)

**Step 1: Edit every value in this table, and nothing else**

| Constant (path in `constants.js`) | Old | New |
|---|---|---|
| `BASE_PRICES` grain / ore / tritium / parts / medicine / electronics | 10 / 15 / 50 / 30 / 40 / 35 | 100 / 150 / 500 / 300 / 400 / 350 |
| `INTELLIGENCE_CONFIG.PRICES` RECENT_VISIT / NEVER_VISITED / STALE_VISIT / RUMOR | 50 / 100 / 75 / 25 | 500 / 1000 / 750 / 250 |
| `FUEL_PRICING_CONFIG.*.PRICE_PER_PERCENT` core / inner / mid / outer | 2 / 3 / 3 / 5 | 20 / 30 / 30 / 50 |
| `REPAIR_CONFIG.COST_PER_PERCENT` | 5 | 50 |
| `SHIP_CONFIG.UPGRADES.*.cost` (all 7, in file order) | 3000, 5000, 4000, 6000, 4500, 3500, 2500 | 30000, 50000, 40000, 60000, 45000, 35000, 25000 |
| `NEW_GAME_DEFAULTS.STARTING_CREDITS` / `STARTING_DEBT` | 500 / 10000 | 5000 / 100000 |
| `COLE_DEBT_CONFIG.HEAT_BORROW_STEP` | 500 | 5000 |
| `COLE_DEBT_CONFIG.HEAT_CREDITS_PER_POINT` | 250 | 2500 |
| `COLE_DEBT_CONFIG.MIN_DRAW` / `DEFAULT_DRAW` | 100 / 200 | 1000 / 2000 |
| `COLE_DEBT_CONFIG.DRAW_TIERS` | [100, 250, 500] | [1000, 2500, 5000] |
| `COLE_DEBT_CONFIG.PAYMENT_TIERS` | [100, 500, 1000] | [1000, 5000, 10000] |
| `COLE_DEBT_CONFIG.REP_PER_CREDIT_DIVISOR` / `REP_WITHHOLDING_THRESHOLD` | 500 / 500 | 5000 / 5000 |
| `MISSION_CONFIG.CARGO_RUN_BASE_FEE` / `CARGO_RUN_ILLEGAL_BASE_FEE` | 250 / 400 | 2500 / 4000 |
| `MISSION_CONFIG.PASSENGER_BASE_FEE` / `PASSENGER_MARGIN_FLOOR` | 100 / 5 | 1000 / 50 |
| `ENDGAME_CONFIG.VICTORY_CREDITS` | 15000 | 150000 |
| `ENDGAME_CONFIG.STAGE_1/2/3_REWARD_CREDITS` | 1000 / 3000 / 2000 | 10000 / 30000 / 20000 |
| `NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT` | 500 | 5000 |
| `DOCKING_CONFIG.FEES` safe / contested / dangerous | 25 / 15 / 5 | 250 / 150 / 50 |
| `CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD` / `HIGH_VALUE_THRESHOLD` | 1500 / 2000 | 15000 / 20000 |
| `THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS` / `CARGO_VALUE_STRONG` | 10000 / 5000 | 100000 / 50000 |
| `COMBAT_CONFIG.RETURN_FIRE.FAILURE_CREDITS_LOSS` | 500 | 5000 |
| `NEGOTIATION_CONFIG.UNKNOWN_GOOD_PRICE` | 20 | 200 |
| `INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE` / `HIDDEN_FINE` | 1000 / 2000 | 10000 / 20000 |
| `INSPECTION_CONFIG.BRIBE.COST` / `FAILURE_ADDITIONAL_FINE` | 500 / 1500 | 5000 / 15000 |
| `FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST` | 1000 | 10000 |
| `DISTRESS_CONFIG.RESPOND.CREDITS_REWARD` | 150 | 1500 |
| `PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND` / `MAX_CREDIT_DEMAND` | 150 / 250 | 1500 / 2500 |
| `ACHIEVEMENTS_CONFIG.THRESHOLDS.TRADING_TIER_1..4` | 5000 / 25000 / 100000 / 500000 | 50000 / 250000 / 1000000 / 5000000 |

Leave every other number alone. That includes rates, multipliers, percents,
days, reputation, karma, cargo units, `WORMHOLE_FUEL_*`, `*_COST` values that
are condition or fuel percentages, and `SAVE_FORMAT_VERSION` (Task 4 changes
that). Lint allows `0, 1, -1, 2, 100` as inline literals, so also grep `src/`
for a bare `100` used as a credit amount. There should be none.

**Step 2: Fix the comments next to the values you changed**

Several comments in `constants.js` quote amounts. Update every one next to an
edited line:
- `REPAIR_CONFIG`: `₡5 per 1%` becomes `₡50 per 1%`, and the example
  `costs ₡110 (22% × ₡5)` becomes `costs ₡1,100 (22% × ₡50)`.
- `HEAT_CREDITS_PER_POINT`: `Each ₡250 repaid` becomes `Each ₡2,500 repaid`.
- `CARGO_VALUE_MODIFIERS`: `> 1500 credits` and `> 2000 credits` become
  `> 15,000` and `> 20,000`.

Check for any comment you missed:

Run: `git diff -U0 src/game/constants.js | grep -E "^\+.*//.*[0-9]"`
Read each line it prints and confirm that every amount in a comment matches
its new value.

**Step 3: Run the full suite and fix tests that hard-code old amounts**

Run: `npm test`

Expected: failures, but only in tests that hard-code an old amount (for
example `tests/unit/debt-manager.test.js` expects
`REP_WITHHOLDING_THRESHOLD` to be `500`). For each failing test:
- If it pins a constant's literal value, change the expected number to the new value.
- If it builds a scenario with literal credits, such as `credits: 500` passed
  to a test game, then buys or pays something priced from constants, multiply
  the literal by 10 so the scenario means the same as before.
- If a failure is anything other than an old amount, **stop**. A test that
  reads constants and still fails means the table above missed something or
  scaled something wrong. Find out why before changing the test.

Re-run `npm test` until it passes. `tests/unit/credit-scale.test.js` must pass
without being edited.

**Step 4: Commit**

```bash
git add src/game/constants.js tests/
git commit -m "feat(economy): multiply every credit constant by 10" -m "Prices, fees, fines, rewards, debt and the thresholds that read credit amounts all scale together, so balance is unchanged." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Scale credit amounts in data, text, comments, docs and ADR 0006

**Files:**
- Modify: `src/game/data/narrative-events.js:303,461,716,754,791`
- Modify: `src/game/data/dialogue/marcus-cole.js:173`
- Modify: `src/features/instructions/InstructionsModal.jsx:25`
- Modify: `src/game/data/dialogue/tanaka-dialogue.js:346,414`
- Modify: `src/game/data/npc-data.js:608`
- Modify: `src/game/state/managers/repair.js:55,70`
- Modify: `src/game/state/managers/npc.js:607,627,632,655,685`
- Modify: `src/game/state/managers/distress.js:109`
- Modify: `README.md:3`
- Modify: `uat/uat-retirement.md`
- Modify: `paad/adrs/0006-cole-repayment-rep-per-500-repaid.md`

**Step 1: Narrative data**

In `src/game/data/narrative-events.js`:
- line 461: `{ type: 'debt_above', value: 8000 }` becomes `value: 80000`
- line 303: `costs: { credits: 50 }` becomes `credits: 500`
- line 716: `costs: { credits: 20 }` becomes `credits: 200`
- line 754: `rewards: { credits: 500 }` becomes `credits: 5000`
- line 791: `costs: { credits: 10 }` becomes `credits: 100`

Leave `debt_below: 1` (line 658) alone: it means "debt cleared".

Check that nothing else in the file holds credits:

Run: `grep -nE "credits[^a-zA-Z]*[0-9]|debt_above" src/game/data/narrative-events.js`
Expected: only the five lines above.

**Step 2: Dialogue and UI text**

- `marcus-cole.js:173`: `'Ten thousand credits. Plus interest.` becomes `'A hundred thousand credits. Plus interest.`
- `InstructionsModal.jsx:25`: `you owe Marcus Cole ten thousand credits` becomes `you owe Marcus Cole a hundred thousand credits`
- `tanaka-dialogue.js:346`: `one thousand credits` becomes `ten thousand credits`
- `tanaka-dialogue.js:414`: `three thousand credits` becomes `thirty thousand credits`
- `npc-data.js:608`: `'₡500 stake mechanic'` becomes `'₡5,000 stake mechanic'`

Line 568 of `tanaka-dialogue.js` reads `VICTORY_CREDITS` directly, so leave it.

**Step 3: Code comments**

- `repair.js:55` and `:70`: `₡5` becomes `₡50`.
- `npc.js:607,627,655,685`: `500 credits` becomes `5,000 credits`. Line 632,
  `Set loanAmount to 500`, becomes `Set loanAmount to 5,000`. Read each one
  first; if the code reads `EMERGENCY_LOAN_AMOUNT`, the comment may be better
  naming the constant instead of a number.
- `distress.js:109`: the comment says `₡500`, but `CREDITS_REWARD` was 150, so
  the comment was already wrong. Change it to `₡1,500`.

`DevAdminPanel.jsx` and `panelPreviewData.js` contain no credit amounts (both
were checked), so neither changes.

**Step 4: README and UAT script**

- `README.md:3`: `You owe a loan shark 10,000 credits` becomes
  `You owe a loan shark 100,000 credits`.
- `uat/uat-retirement.md`: multiply every credit amount by 10 (15 lines: the
  starting state at lines 40 and 87, the Stage 5 gate at 61 and 189–195, the
  stage rewards at 64–65, 134, 155 and 166, the "Money math" paragraph at
  72–74, and the debt at 188). Keep the reasoning in "Money math" true:
  recompute its totals from the new values instead of only adding zeros.

Leave the dated `uat/*-notes.md` files alone. They record past runs.
`uat/uat-new-player.md` names no amounts.

**Step 5: Find any amount still left**

Run: `grep -rnoiE "₡ ?[0-9][0-9,]*|[0-9][0-9,]* credits|(ten|twenty|fifty|hundred|thousand) credits" src README.md uat/uat-*.md | grep -v src/game/constants.js`

Expected: only lines this task edited, each showing its new amount. Read
anything else it prints and decide whether it is a credit amount. This search
misses a bare number in prose (`npc.js:632` was found by `grep -n 500`), so
also run `grep -rnwE "500|1000|1500|2000|10000|15000" src --include=*.js --include=*.jsx | grep -v constants.js`
and read each comment it prints.

**Step 6: ADR 0006 note**

Add this section to the end of `paad/adrs/0006-cole-repayment-rep-per-500-repaid.md`:

```markdown
## Note, 2026-12-03

Every credit amount was multiplied by 10
(`docs/plans/2026-12-03-credit-scale-x10-design.md`). The divisor is now
₡5,000 and the starting debt ₡100,000. The rule itself is unchanged, and so is
the reputation a player earns for repaying the same share of their debt.
```

**Step 7: Run tests and commit**

Run: `npm test`
Expected: PASS. If a dialogue or narrative test pins the old text or amount,
update it to the new one.

```bash
git add src/game/data src/features/instructions src/game/state/managers README.md uat/uat-retirement.md paad/adrs/0006-cole-repayment-rep-per-500-repaid.md tests/
git commit -m "feat(economy): scale credit amounts in narrative data, dialogue, comments and docs" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Save migration 5.0.0 → 6.0.0

**Files:**
- Create: `tests/unit/credit-rescale-migration.test.js`
- Modify: `src/game/constants.js` (`SAVE_FORMAT_VERSION`, new `SAVE_V6_CREDIT_MULTIPLIER`)
- Modify: `src/game/state/state-validators.js` (new step and `MIGRATIONS` entry)
- Modify: `tests/unit/migration-version-bump.test.js`
- Modify: tests that expect version `'5.0.0'` after a load (Step 7)

**Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { migrateFromV5ToV6 } from '@game/state/state-validators.js';

// Built as a function because the migration changes the save in place
const v5Save = () => ({
  meta: { version: '5.0.0' },
  player: {
    credits: 500,
    debt: 10000,
    finance: {
      totalBorrowed: 300,
      totalRepaid: 1200,
      lastCheckpointRepaid: 100,
      pendingFavor: { mission: { rewards: { credits: 40 } }, mandatory: false },
    },
  },
  ship: {
    cargo: [{ good: 'grain', qty: 5, buyPrice: 12 }],
    hiddenCargo: [{ good: 'parts', qty: 2, buyPrice: 31 }],
  },
  npcs: {
    lender: { loanAmount: 500, storedCargo: [{ good: 'ore', qty: 3, buyPrice: 14 }] },
    other: { loanAmount: null, storedCargo: [] },
  },
  world: {
    priceKnowledge: {
      0: { lastVisit: 3, prices: { grain: 11, ore: 16 }, source: 'visited' },
      4: { lastVisit: 0, prices: null, source: 'orbit' },
    },
    currentSystemPrices: { grain: 11 },
    marketConditions: { 0: { grain: -7 } },
  },
  missions: {
    active: [{ rewards: { credits: 250, karma: 1 } }],
    board: [{ rewards: { credits: 300 } }, { rewards: {} }],
  },
  stats: { creditsEarned: 4000, jumpsCompleted: 9 },
});

describe('migrateFromV5ToV6', () => {
  it('multiplies every saved credit amount by 10', () => {
    const s = migrateFromV5ToV6(v5Save());

    expect(s.meta.version).toBe('6.0.0');
    expect(s.player?.credits).toBe(5000);
    expect(s.player?.debt).toBe(100000);
    expect(s.player?.finance).toMatchObject({
      totalBorrowed: 3000,
      totalRepaid: 12000,
      lastCheckpointRepaid: 1000,
    });
    expect(s.player?.finance?.pendingFavor?.mission?.rewards?.credits).toBe(400);
    expect(s.ship?.cargo?.[0]?.buyPrice).toBe(120);
    expect(s.ship?.hiddenCargo?.[0]?.buyPrice).toBe(310);
    expect(s.npcs?.lender?.loanAmount).toBe(5000);
    expect(s.npcs?.lender?.storedCargo?.[0]?.buyPrice).toBe(140);
    expect(s.world?.priceKnowledge?.[0]?.prices).toEqual({ grain: 110, ore: 160 });
    expect(s.world?.currentSystemPrices).toEqual({ grain: 110 });
    expect(s.missions?.active?.[0]?.rewards).toEqual({ credits: 2500, karma: 1 });
    expect(s.missions?.board?.[0]?.rewards?.credits).toBe(3000);
    expect(s.stats?.creditsEarned).toBe(40000);
  });

  it('leaves non-credit values and absent fields alone', () => {
    const s = migrateFromV5ToV6(v5Save());

    expect(s.ship?.cargo?.[0]?.qty).toBe(5);
    expect(s.npcs?.other?.loanAmount).toBeNull();
    expect(s.world?.priceKnowledge?.[4]?.prices).toBeNull();
    expect(s.world?.marketConditions).toEqual({ 0: { grain: -7 } });
    expect(s.missions?.board?.[1]?.rewards).toEqual({});
    expect(s.stats?.jumpsCompleted).toBe(9);

    // Most real saves have finance but no favor on offer
    const noFavor = migrateFromV5ToV6({
      meta: { version: '5.0.0' },
      player: { finance: { totalRepaid: 100, pendingFavor: null } },
    });
    expect(noFavor.player?.finance?.totalRepaid).toBe(1000);
    expect(noFavor.player?.finance?.pendingFavor).toBeNull();
  });

  it('migrates a sparse save without throwing or inventing sections', () => {
    const s = migrateFromV5ToV6({ meta: { version: '5.0.0' }, player: { credits: 7 } });

    expect(s.player).toEqual({ credits: 70 });
    expect(s).not.toHaveProperty('missions');
    expect(s.meta.version).toBe('6.0.0');
  });

  it('scales a legacy purchasePrice the validator has not renamed yet', () => {
    const s = migrateFromV5ToV6({
      meta: { version: '5.0.0' },
      ship: { cargo: [{ good: 'grain', qty: 1, purchasePrice: 9 }] },
    });

    expect(s.ship?.cargo?.[0]).toMatchObject({ purchasePrice: 90 });
  });
});
```

The last test exists because `normalizeCargoStack` renames `purchasePrice` to
`buyPrice` in `addStateDefaults`, which runs *after* migrations
(`state-validators.js:138`). If `tsc` objects to `purchasePrice` on a typed
cargo stack, cast the literal to
`import('@game/state/game-state').VersionedSave`.

**Step 2: Run it and confirm it fails**

Run: `npm test -- tests/unit/credit-rescale-migration.test.js`
Expected: FAIL, because `migrateFromV5ToV6` is not exported.

**Step 3: Add the multiplier constant and bump the version**

In `src/game/constants.js`, next to `SAVE_FORMAT_VERSION`:
- Add `- 5.0.0: Mission system` and `- 6.0.0: Every credit amount ×10` to the
  version history comment.
- Change `export const SAVE_FORMAT_VERSION = '5.0.0';` to `'6.0.0'`.
- Directly below it, add:

```js
// The v5 → v6 save migration multiplies saved credit amounts by this. It
// records what that release did to old saves, so it must not change when
// prices are tuned later.
export const SAVE_V6_CREDIT_MULTIPLIER = 10;
```

**Step 4: Write the migration step**

In `src/game/state/state-validators.js`:
- Add `SAVE_V6_CREDIT_MULTIPLIER` to the existing `@game/constants.js` import.
- Add `['5.0.0', migrateFromV5ToV6],` as the last entry of `MIGRATIONS`.
- Add the following after `migrateFromV4_1ToV5`:

```js
/**
 * Multiply the named numeric fields of a raw save section by the v6 credit
 * multiplier. Absent sections and non-numeric fields are skipped, so the
 * migration never invents data the validator would later trust.
 *
 * @param {object | null | undefined} section
 * @param {string[]} keys
 */
function scaleCreditFields(section, keys) {
  if (!section) return;
  const record = /** @type {Record<string, unknown>} */ (section);
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number') {
      record[key] = value * SAVE_V6_CREDIT_MULTIPLIER;
    }
  }
}

/**
 * Migrate save data from v5.0.0 to v6.0.0
 *
 * Every credit amount in the game grew tenfold. Prices are recomputed from
 * constants, but a save holds amounts set at the old scale: left alone, the
 * player's cash would buy a tenth as much, their debt would shrink to a tenth,
 * and cost bases and price intel would be off by the same factor.
 *
 * @param {VersionedSave} state - v5.0.0 state
 * @returns {VersionedSave} Migrated v6.0.0 state
 */
export function migrateFromV5ToV6(state) {
  devLog('Migrating save from v5.0.0 to v6.0.0');
  const { player, ship, npcs, world, missions, stats } = state;
  const npcStates = Object.values(npcs ?? {});

  scaleCreditFields(player, ['credits', 'debt']);
  const finance = player?.finance;
  scaleCreditFields(finance, [
    'totalBorrowed',
    'totalRepaid',
    'lastCheckpointRepaid',
  ]);
  scaleCreditFields(finance?.pendingFavor?.mission?.rewards, ['credits']);

  const stacks = [
    ...(ship?.cargo ?? []),
    ...(ship?.hiddenCargo ?? []),
    ...npcStates.flatMap((npc) => npc?.storedCargo ?? []),
  ];
  // purchasePrice: addStateDefaults renames it to buyPrice after migrations run
  for (const stack of stacks) {
    scaleCreditFields(stack, ['buyPrice', 'purchasePrice']);
  }
  for (const npc of npcStates) {
    scaleCreditFields(npc, ['loanAmount']);
  }

  for (const entry of Object.values(world?.priceKnowledge ?? {})) {
    const prices = entry?.prices;
    if (prices) scaleCreditFields(prices, Object.keys(prices));
  }
  const current = world?.currentSystemPrices;
  if (current) scaleCreditFields(current, Object.keys(current));

  for (const mission of [...(missions?.active ?? []), ...(missions?.board ?? [])]) {
    scaleCreditFields(mission?.rewards, ['credits']);
  }
  scaleCreditFields(stats, ['creditsEarned']);

  state.meta.version = '6.0.0';
  return state;
}
```

`world.marketConditions` counts units traded and `activeEvents` holds
multipliers, so neither is scaled.

**Step 5: Run the test and confirm it passes**

Run: `npm test -- tests/unit/credit-rescale-migration.test.js`
Expected: PASS, 4 tests.

Run: `npm run typecheck`
Expected: no errors. If `tsc` rejects a property access on a `DeepPartial`
element, narrow it with `?.` and don't add a fallback value (CLAUDE.md: keep
the existing behaviour).

**Step 6: Update the version-bump test**

`tests/unit/migration-version-bump.test.js` simulates the *next* version bump
by mocking `SAVE_FORMAT_VERSION`. The real version is now `6.0.0`, so the
mock has to move to `7.0.0`:
- Change the mock to `SAVE_FORMAT_VERSION: '7.0.0'`.
- Import `migrateFromV5ToV6` as well, and add:

```js
  it('the v5 step stamps 6.0.0, not the current version', () => {
    const result = migrateFromV5ToV6({ meta: { version: '5.0.0' } });

    expect(result.meta.version).toBe('6.0.0');
  });
```

- In the "refuses a save" test, change the expected error text from `'6.0.0'` to `'7.0.0'`.

**Step 7: Fix tests that expect version 5.0.0 after a load**

These lines expect a migrated or new save to be `'5.0.0'`. Change each to
`'6.0.0'`:

- `tests/unit/new-game-initialization.test.js:49`
- `tests/unit/npc-benefits-migration.test.js:103,227,307`
- `tests/unit/migration-registry.test.js:40`
- `tests/unit/save-load-migration.test.js:68,177,514`
- `tests/unit/npc-save-load-migration.test.js:103,127,164`

`tests/unit/migration-registry.test.js` has a test, "returns v5.0.0 state
unchanged" (around line 43). Rename it to "migrates a v5.0.0 save to 6.0.0",
expect `'6.0.0'`, and expect `credits` to be `10000` (the fixture's `1000`
×10).

**Step 8: Run the full suite**

Run: `npm test`

Fixtures that use `version: '5.0.0'` to stand for "a current save" are now
migrated, so their credit amounts come back ×10. For each such failure:
- If the test is about something else (NPC state, danger flags, saving), change
  the fixture's version to `'6.0.0'` so it means "current" again.
- If the test is about migration, keep `'5.0.0'` and expect the ×10 values.

Re-run until it passes.

**Step 9: Commit**

```bash
git add src/game/constants.js src/game/state/state-validators.js tests/
git commit -m "feat(save): migrate 5.0.0 saves to the x10 credit scale" -m "Bumps the save format to 6.0.0. The new step multiplies every saved credit amount by 10 so old saves keep their real value: cash, debt, Cole totals, cargo cost bases, price intel, mission rewards, NPC loans and lifetime earnings." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: One formatter for credit amounts

About 38 places print a credit amount without grouping its digits
(`Reward: ₡{mission.rewards.credits}`, `Borrow ₡{amount}`, `Received
₡${...EMERGENCY_LOAN_AMOUNT} emergency loan`). At the old scale most of these
were three digits, so nobody saw the problem. At ×10 they read `₡2500` next to
a HUD showing `₡5,000`. About 25 other places group by calling
`.toLocaleString()` inline. Route every `₡` amount through one helper so they
can't drift apart again.

**Files:**
- Create: `tests/unit/format-credits.test.js`
- Modify: `src/game/utils/string-utils.js`
- Modify: every file that renders a `₡` amount (found in Step 5)

**Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { formatCredits } from '@game/utils/string-utils.js';

describe('formatCredits', () => {
  it('prefixes ₡ and groups thousands', () => {
    // Any single-character separator: grouping follows the browser's locale
    expect(formatCredits(1234567)).toMatch(/^₡1.234.567$/);
  });

  it('leaves amounts under a thousand ungrouped', () => {
    expect(formatCredits(500)).toBe('₡500');
  });
});
```

**Step 2: Run it and confirm it fails**

Run: `npm test -- tests/unit/format-credits.test.js`
Expected: FAIL, because `formatCredits` is not exported.

**Step 3: Write the helper**

Add to `src/game/utils/string-utils.js`:

```js
/**
 * A credit amount as the player sees it: ₡, then the amount grouped by the
 * browser's locale, matching the HUD. A signed display puts its + or - before
 * the call and passes the absolute amount, so the sign never lands between ₡
 * and the digits.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatCredits(amount) {
  return `₡${amount.toLocaleString()}`;
}
```

**Step 4: Run the test and confirm it passes**

Run: `npm test -- tests/unit/format-credits.test.js`
Expected: PASS, 2 tests.

**Step 5: Route every credit display through it**

Find the sites:

Run: `grep -rnE "₡" src --include=*.js --include=*.jsx | grep -v src/game/constants.js`

Some sites put `₡` on one line and the amount on the next (for example
`InspectionPanel.jsx:268` and `MechanicalFailurePanel.jsx:258`), so also run
`grep -rn "toLocaleString" src` and read each hit in context.

For each credit amount:
- `₡{x}`, `₡${x}` and `₡{x.toLocaleString()}` become `{formatCredits(x)}` or
  `${formatCredits(x)}`.
- Signed: `-₡{x}` becomes `-{formatCredits(x)}`. `OutcomePanel.jsx:329`
  already passes `Math.abs(change)`. Keep that.
- Ranges: `₡${MIN}-₡${MAX}` becomes `${formatCredits(MIN)}-${formatCredits(MAX)}`.
- Keep any existing fallback as it is: `(credits ?? 0).toLocaleString()`
  becomes `formatCredits(credits ?? 0)`.

Leave these alone: prose in dialogue (`'₡5,000 stake mechanic'` in
`npc-data.js` is a literal string), and amounts written as `N credits` with
no `₡` (`achievements-data.js`), which keep their inline `.toLocaleString()`.

When done, this should print nothing:

Run: `grep -rnE "₡\\\$?\{" src --include=*.js --include=*.jsx | grep -v formatCredits`

**Step 6: Run the full suite**

Run: `npm test`
Expected: failures only in tests that assert an ungrouped amount in rendered
text (for example `'₡1000'`). Change each expected string to the grouped form
(`'₡1,000'`). Anything else is a mistake in Step 5: fix the code, not the test.

Run: `npm run typecheck` and `npm run lint`
Expected: clean.

**Step 7: Commit**

```bash
git add src/ tests/
git commit -m "feat(ui): format every credit amount through formatCredits" -m "At the x10 scale most amounts reach four digits. About 38 sites printed them ungrouped, next to a HUD that groups them." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Layout check and CSS fixes

This task can't be done test-first: it is visual. Look at each screen and fix
only what overflows, wraps badly or is cut off.

**Files (expected candidates; change only what is broken):**
- `css/hud.css` (widths near lines 125, 209, 433; the 600px breakpoint)
- `css/panel/cargo-manifest.css` (`width: 5em` value column)
- `css/panel/cargo-storage.css` (`min-width: 2ch`)
- Trade panel CSS for the price and quantity columns on mobile
- Upgrade card CSS (`minmax(400px, 1fr)`)
- Inspection and mechanical-failure button CSS

**Step 1: Start the app in dev mode**

Run: `npm run dev`. Dev mode needs a `.dev` file (see `initDevMode`; check
`DEVELOPMENT.md` if you don't know where it goes). Start a new game. Open
DevAdminPanel and set credits to `1234567` and debt to `100000`.

**Step 2: Screenshot every screen that shows money, at desktop width and at about 375px**

- HUD
- Trade panel (dock at a system with an active economic event, so it shows
  event prices)
- Finance (Cole) panel
- Upgrades panel (the ₡60,000 upgrade)
- Cargo Manifest and NPC cargo storage
- Refuel and Repair panels
- Encounter panels, through `DevPanelPreview`: customs inspection (₡20,000
  fine), mechanical failure (₡10,000 call for help), pirate negotiation, and
  the outcome panel
- Epilogue: DevAdminPanel can't set lifetime earnings. In devtools, edit
  `localStorage.trampFreighterSave`, set `stats.creditsEarned` to `5000000`,
  reload, and reach the epilogue (or render it however `DEVELOPMENT.md`
  suggests).

On every screen, also check that each amount shows grouped digits
(`₡1,234,567`). An ungrouped one is a site Task 5 missed: fix it there.

**Step 3: Fix what is broken**

For each problem, the expected fix is a wider fixed width, or `min-width` in
place of `width`. Don't redesign. Re-screenshot after each fix, at both widths.

**Step 4: Commit**

Run: `npm run lint:css` (or `make lint-css`)
Expected: clean.

```bash
git add css/
git commit -m "style: widen money columns for x10 credit amounts" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

If nothing was broken, skip the commit and record that in the hand-off.

---

### Task 7: Balance play-through and full check

**Step 1: Play a few jumps**

Start a new game without dev overrides. Trade, refuel, repair, take one
mission, and visit the Finance panel. Confirm that the starting position feels
as it did before: the starting grain sells for about what a refuel costs, and
the first trade run earns a similar share of the debt.

**Step 2: Load an old save**

Use the save copied under "Before you start". In devtools, set
`localStorage.trampFreighterSave` to the copied JSON and reload. If no save
was copied, build one by hand at version `5.0.0` with `credits: 500` and
`debt: 10000`. Expected: credits, debt, Cole totals and mission rewards at
×10 their copied values, and held cargo showing the same profit or loss
percentage as on `main`.

**Step 3: Full check**

Run: `make all`
Expected: lint, format, typecheck, build, test, knip and dup all pass. If knip
flags `migrateFromV5ToV6` as an unused export, handle it the same way as
`migrateFromV4_1ToV5`, which is also exported only for tests.

**Step 4: Commit any formatter changes**

```bash
git status --short
git add -u
git commit -m "chore: format after credit scale change" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Only if `make all` changed files.
