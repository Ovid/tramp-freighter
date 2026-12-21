# Economy Balance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Headless bots that play the real `GameCoordinator`, then cost-based mission pay and wider tech price gaps, tuned until the bots meet the spec's bands, then locked in with static tests.

**Architecture:** Everything for the bots lives in `tests/balance/`: a career runner, a shared survival policy, a per-bot price memory and three bots. Files named `*.balance.js` run only under `make balance`. Game changes are confined to `mission-generator.js` (the reward formula), one pure fuel-cost helper, and constants. A test-side sweep module feeds both the retuning and the static tests in `make all`.

**Tech Stack:** JS + JSDoc (`tsc` strict), Vitest, the real `STAR_DATA`/`WORMHOLE_DATA` via `createRealGame({ seed })`.

**Spec:** `docs/superpowers/specs/2026-12-21-economy-balance-design.md`

## Global Constraints

- Bots act only through `GameCoordinator` methods. They read through getters (`game.getState()` returns a read-only view). Nothing under `tests/balance/` names `game.state`.
- Bots never read `priceKnowledge`, prices of unvisited systems, or future days. They plan from their own record of prices seen at dock.
- Bots are deterministic per seed: no `Math.random`, ties broken by lowest system id.
- No `vi.mock` of our own modules. No `../` imports in `src`. Numbers in `src` live in `src/game/constants/<domain>.js`.
- Mission pay stays rounded with `Math.ceil`. No save-format change: missions already on a board keep their stored reward.
- Out of scope: base prices, tech biases, `MARKET_CAPACITY` and debt terms (including the lien), unless the bots show they must move. Also out: UI, new mechanics, new goods. (As built, approved by Ovid: the lien takes its rate of a sale's profit, not of gross revenue. See the spec's Non-goals.)
- Price gaps widen through `TECH_MODIFIER_INTENSITY` only. `TEMPORAL_AMPLITUDE` may only go down.
- The light-touch rule beats the 120–150-day payoff target. Move the band later rather than widen past roughly 2×.
- `make balance` is not part of `make all`. `make all` stays green after every task.
- Any change to a constant's value or key also updates `tests/fixtures/game-constants/constants.json` (frozen by `tests/unit/game-constants-values.test.js`).
- Commits: plain `git commit -m` strings, several `-m` for several lines, ending with `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.

## Review Focus

1. **An encounter that stays open after a choice** (a pirate fight or negotiation moving to its next phase). The resolver must keep choosing until it closes and must never hang. Pinned in Task 1.
2. **A narrative chain** (`nextEvent` / `next`) or a narrative queued during the dock. The resolver must drain the queue. Pinned in Task 1.
3. **Victory reached mid-run** (debt 0 and ₡150,000). The run must stop cleanly and record a payoff day, not loop on a game that refuses jumps. Pinned in Task 1.
4. **A mission the bot can't finish in time**, because the route takes longer than its deadline. The courier must not accept it. Pinned in Task 3.
5. **Missions already on a board when the formula changes** keep their stored reward. Pinned in Task 6.

---

### Task 1: Career runner, survival policy and `make balance`

**Files:**
- Create: `vitest.balance.config.js`, `tests/balance/harness.js`, `tests/balance/policy.js`
- Modify: `Makefile` (target `balance`), `package.json` (script `balance`), `knip.json` (add `vitest.balance.config.js`, `tests/balance/**/*.balance.js` to `entry`)
- Test: `tests/unit/balance-harness.test.js`

**Interfaces:**
- Produces, in `tests/balance/harness.js`:
  - `runCareer({ seed: string, bot: Bot, maxDays?: number }) => CareerResult`, with `maxDays` defaulting to 300.
  - `Bot = { name: string, stationBusiness(game, ctx): void, chooseDestination(game, ctx): number }`, with `ctx = { memory: PriceMemory, log: (entry: string) => void }`.
  - `CareerResult = { seed, bot, payoffDay: number|null, victoryDay: number|null, netWorth: Record<60|150|300, number|null>, debt: Record<60|150|300, number|null>, stall: { day: number, reason: 'stranded'|'idle' }|null, coleDraws: number, log: string[] }`.
- Produces, in `tests/balance/policy.js`:
  - `POLICY`: all thresholds in one object, for example `REPAIR_BELOW: 60`, `IDLE_STALL_DAYS: 60` and `PIRATE_CHOICE: 'surrender'`.
  - `resolveOpenEvents(game, log): void`
  - `survive(game, ctx, reserve: number): 'ok'|'stranded'`, which handles repair, refuel to the next jump plus one, and a Cole draw when stranded.
  - `payCole(game, reserve: number): void`
  - `netWorth(game): number`, computed as credits plus the sum of `getStackSalePrice(stack)` minus debt.
- Consumes: `createRealGame` (`tests/test-utils.js`), and on the coordinator `setJumpAnimator`, `executeJump`, `dock`, `undock`, `getOpenEncounter`, `chooseEncounterOption`, `getCurrentNarrative`, `resolveNarrativeChoice`, `previewJump`, `refuel`, `getFuelPrice`, `repairAll`, `getRepairAllCost`, `borrowFromCole`, `makeDebtPayment`, `getDebtPaymentFee`, `getDebtInfo`, `getDaysElapsed`, `getShip`, `getPlayer`.

- [ ] **Step 1: Write the failing tests** in `tests/unit/balance-harness.test.js`. They use a `wanderer` test bot: no business, and it always picks the lowest-id neighbour.
  - `'runs a seeded career to its day limit'`: `runCareer({ seed: 'b1', bot: wanderer, maxDays: 30 })` returns a `CareerResult` whose last log day is ≥ 30, or whose `stall` is set.
  - `'is deterministic per seed'`: two runs with seed `'b1'` give `toEqual` results.
  - `'closes a multi-phase pirate encounter'`: open a pirate encounter with `game.startEncounter(...)` (build it with `game.buildEncounter`, as the existing pirate tests do), call `resolveOpenEvents(game, log)`, then expect `game.getOpenEncounter()` to be `null`. Repeat with `POLICY.PIRATE_CHOICE` set to `'fight'`, so the combat phase runs too.
  - `'drains a narrative chain'`: `showNarrative(game, fixtureWithNextEvent)`, then `resolveOpenEvents`, then `game.getCurrentNarrative()` is `null`.
  - `'stops on victory'`: in a dev build, use `setCredits(150000)` and `setDebt(0)` (or pay the debt off in full) and run the bot for a few days. `victoryDay` is a number and the run ends without throwing.
  - `'never touches game.state'`: read every file under `tests/balance/` and expect none to match `/\bgame\.state\b/`.

- [ ] **Step 2: Run and see them fail.** Run `npm test -- tests/unit/balance-harness.test.js`. Expected: FAIL, modules not found.

- [ ] **Step 3: Implement `policy.js`.** `resolveOpenEvents` loops, capped at `POLICY.MAX_RESOLVE_STEPS` (throw past it, never hang):
  - While an encounter is open, choose by its type:
    - inspection: `'cooperate'`
    - distress call: `'respond'`
    - mechanical failure: the first id of that failure type's choice list in `mechanical-failure.js`, copied into `POLICY.MECHANICAL_CHOICE`
    - pirate, initial phase: `POLICY.PIRATE_CHOICE`
    - pirate, combat phase: `'evasive'`
    - pirate, negotiation phase: `'accept_demand'`
  - While a narrative is up, pick its first choice. Follow the returned `nextEvent`.
  - Log anything refused.

- [ ] **Step 4: Implement `runCareer` in `harness.js`.**
  - Install an instant animator: `game.setJumpAnimator(async () => {})`.
  - Each step, docked:
    1. Record prices.
    2. `bot.stationBusiness`.
    3. `survive`.
    4. `bot.chooseDestination`.
    5. `undock`.
    6. `await executeJump`.
    7. `resolveOpenEvents`.
    8. `dock`.
    9. `resolveOpenEvents`.
  - Sample `netWorth` and debt at the first dock on or after days 60, 150 and 300.
  - Set `payoffDay` when debt first hits 0.
  - Stop at `maxDays`, at victory (`getPlayer()` meta victory / `game.getEpilogueData` once victory is set), or at a stall:
    - `'stranded'`: survive failed.
    - `'idle'`: no sale and no completed mission for `POLICY.IDLE_STALL_DAYS`.
  - `runCareer` is async, because `executeJump` is. Make the tests `await` it.

- [ ] **Step 5: Add the runner.** Create `vitest.balance.config.js`: `mergeConfig` of `vitest.config.js`, with `test.include: ['tests/balance/**/*.balance.js']`, coverage off and `testTimeout: 0`. Add the Makefile target `balance: ## Run the balance bots (slow; not in make all)` with recipe `npx vitest --run --config vitest.balance.config.js`, plus an npm script of the same name.

- [ ] **Step 6: Run and see them pass.** Run `npm test -- tests/unit/balance-harness.test.js`, then `make all`. Expected: PASS, and knip clean.

- [ ] **Step 7: Commit.** `git commit -m "test(balance): career runner, survival policy and make balance"`

### Task 2: Price memory and trade planning

**Files:**
- Create: `tests/balance/price-memory.js`, `tests/balance/planning.js`
- Test: `tests/unit/balance-planning.test.js`

**Interfaces:**
- Produces, in `tests/balance/price-memory.js`:
  - `createPriceMemory() => PriceMemory`
  - `PriceMemory = { record(systemId, day, prices: Record<string, number>): void, get(systemId) => { day, prices }|undefined, visited(): number[] }`
- Produces, in `tests/balance/planning.js`:
  - `tripCost(game, toSystem) => number`: `previewJump(to).fuelCost × getFuelPrice(current)` plus the docking fee at the destination's zone (`calculateDockingFee(game.getDangerZone(to), 0)`).
  - `bestTrade(game, memory, toSystem, budget, space) => { good, qty, profit }|null`: per unit, the margin (remembered sell price minus the price here), times (1 − current `lienRate`) when positive. (Written as a lien on the sell price; changed with the lien on profit.) Quantity is capped by the budget, the space, and goods sold here.
  - `nextHop(game, toSystem) => number`, using `getWormholeGraph(...).getShortestPath`.
- Consumes: `PriceMemory` records written by Task 1's runner. Change the runner to call `memory.record(current, day, game.getCurrentSystemPrices())` at every dock.

- [ ] **Step 1: Write the failing tests.**
  - `'memory keeps the price seen at dock, not today's'`: record, then jump away and back. `get` returns the recorded day's prices even after `getPriceKnowledge()` has changed.
  - `'bestTrade nets out the lien'`: the lien comes off the margin, not the sell price. (Written for a lien on the sell price, where a 100 sale against a 96 buy at 5% gave `null`; with the lien on profit it keeps 3.8 a unit.)
  - `'bestTrade respects budget and space'`.
  - `'tripCost matches what the jump and dock actually charge'`: in a real game, credits before minus after, across a refuel, a jump and a dock, equal `tripCost`.
- [ ] **Step 2: Run them and see them fail.** Run `npm test -- tests/unit/balance-planning.test.js`.
- [ ] **Step 3: Implement both modules.** Wire `memory.record` into the runner.
- [ ] **Step 4: Run them and see them pass.** Run the same command, then `make all`.
- [ ] **Step 5: Commit.** `git commit -m "test(balance): price memory and trade planning"`

### Task 3: Courier bot

**Files:** Create `tests/balance/bots/courier.js`. Test: `tests/unit/balance-bots.test.js`.

**Interfaces:**
- Produces `courier: Bot`.
- Consumes from the coordinator: `getCompletableMissions`, `completeMission`, `getActiveMissions`, `validateAcceptMission`, `acceptMission`, plus the board (`getState().missions.board`, read-only).
- Consumes `nextHop`, `payCole` and `POLICY.COURIER_RESERVE`.

- [ ] **Step 1: Write the failing tests.**
  - `'courier accepts only legal, feasible jobs'`: across a 60-day seeded run, every accepted mission is a passenger job or carries a good in `MISSION_CARGO_TYPES.legal`, and its route's `travelDays` from acceptance is ≤ its deadline.
  - `'courier never buys goods or upgrades'`.
  - `'courier prefers stacking'`: given a board where one job shares an active job's destination, or lies on its path, that job is taken before others.
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: Implement the courier.**
  - **`stationBusiness`:**
    1. Complete what can be completed.
    2. Accept up to `MISSION_CONFIG.MAX_ACTIVE`. Order: same destination or on-route first, then highest pay.
    3. Pay Cole above `POLICY.COURIER_RESERVE`.
  - **`chooseDestination`:**
    - With an active mission: the next hop toward the active mission with the earliest deadline.
    - Without one: the nearest neighbour by `previewJump().jumpTime` whose board isn't banned (`getBoardBanDaysRemaining`). *As built:* the game reports a ban only for the station you are docked at, so the courier remembers each ban it has seen there and skips that board until it opens.
- [ ] **Step 4: Run them and see them pass.** Then run `make all`.
- [ ] **Step 5: Commit.** `git commit -m "test(balance): courier bot"`

### Task 4: Trader bot

**Files:** Create `tests/balance/bots/trader.js`. Test: extend `tests/unit/balance-bots.test.js`.

**Interfaces:** Produces `trader: Bot`. Consumes `bestTrade`, `tripCost`, `buyGood`, `sellGood`, `purchaseUpgrade`, `POLICY.TRADING_CAPITAL` and `POLICY.UPGRADES = ['expanded_hold', 'efficient_drive']`.

- [ ] **Step 1: Write the failing tests.**
  - `'trader never accepts a mission'`.
  - `'trader explores when nothing known profits'`: on a fresh game it jumps to an unvisited neighbour.
  - `'trader buys upgrades only above its trading capital'`: right after each purchase, credits ≥ `POLICY.TRADING_CAPITAL`.
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: Implement the trader.**
  - **`stationBusiness`:**
    1. Sell all cargo.
    2. Buy upgrades in `POLICY.UPGRADES` order when that leaves credits ≥ capital.
    3. Pay Cole above capital.
    4. Buy the planned destination's `bestTrade`, with budget = credits − fuel reserve.
  - **`chooseDestination`:** the neighbour with the highest `(bestTrade.profit − tripCost) / jumpTime`. If none is positive, the lowest-id unvisited neighbour. If every neighbour has been visited, the one with the oldest memory entry.
- [ ] **Step 4: Run them and see them pass.** Then run `make all`.
- [ ] **Step 5: Commit.** `git commit -m "test(balance): trader bot"`

### Task 5: Skilled mixed bot

**Files:** Create `tests/balance/bots/mixed.js`. Test: extend `tests/unit/balance-bots.test.js`.

**Interfaces:** Produces `mixed: Bot`. Reuses the courier's acceptance filter (export `isFeasibleLegal(game, mission)` from `courier.js`) and the trader's buying and upgrades (export `tradeAtStation(game, ctx, toSystem, capital)` from `trader.js`).

- [ ] **Step 1: Write the failing test** `'mixed takes a mission only when its pay beats the displaced trade'`: on a seeded board, every accepted mission satisfies `reward ≥ cargoSpace × best known per-unit profit toward its destination`.
- [ ] **Step 2: Run it and see it fail.**
- [ ] **Step 3: Implement the mixed bot.**
  - **Destination:** score each neighbour by `(pay of active missions deliverable there + bestTrade.profit − tripCost) / jumpTime`. If the earliest deadline's slack is under `POLICY.DEADLINE_SLACK_DAYS`, take the next hop toward it instead.
  - **Business:** courier completion and acceptance (with the filter above), then `tradeAtStation` into the remaining hold.
- [ ] **Step 4: Run it and see it pass.** Then run `make all`.
- [ ] **Step 5: Commit.** `git commit -m "test(balance): skilled mixed bot"`

### Task 6: Report, bands and baseline on current constants

**Files:** Create `tests/balance/report.js`, `tests/balance/bands.js`, `tests/balance/careers.balance.js` and `docs/balance-log.md`. Test: `tests/unit/balance-report.test.js`.

**Interfaces:**
- `summarize(results: CareerResult[]) => Summary`, with per-bot p10/median/p90 of `payoffDay` (payers only), `payoffRate` within 300 days, `netWorth` and `debt` at 60/150/300, stall count and seeds, total and median `coleDraws`, and outlier seeds (outside p10–p90 on payoff day or net worth at 150).
- `formatTable(summary) => string`
- `checkBands(summary, BANDS) => string[]` (missed bands, empty when all pass).
- `BANDS`:
  - mixed: `payoffMedian: [120, 150]`, `minRate: 0.8`, with the rate checked at `payoffMedian[1] + 50` days, so it follows the band if Task 9 moves it
  - courier: `debtAt150Within: 0.15`, `minNoStallRate: 0.9`, `maxPaidBy150Rate: 0.1`
  - trader: `netWorth60AboveStart: true`, `payoffMedianBy: 250`
  - all: `maxStallRate: 0.1`
  - Plus `SEEDS = 30`, seeds `` `balance-${i}` ``.

- [ ] **Step 1: Write the failing tests** for `summarize` and `checkBands` on hand-built `CareerResult` arrays: medians, rates, and one missed band per bot.
- [ ] **Step 2: Run them and see them fail.**
- [ ] **Step 3: Implement the report.** `careers.balance.js` runs every bot over the seeds, prints `formatTable` and the outlier seeds, then `expect(checkBands(...)).toEqual([])`.
- [ ] **Step 4: Run them and see them pass.** Then run `make all`.
- [ ] **Step 5: Run the baseline.** Run `make balance` on the current constants. Expected: it exits non-zero (bands missed), and the courier's net worth beats the trader's. If a bot does something no sensible player would, fix the bot and re-run. Do not tune the game yet.
- [ ] **Step 6: Record the baseline.** Write the dated baseline table, the commit hash and the seed count in `docs/balance-log.md`, in the style of `scratch/balancing-attempts.md`.
- [ ] **Step 7: Commit.** `git commit -m "test(balance): report, bands and baseline on current constants"`

### Task 7: Cost-based cargo and passenger pay

**Files:**
- Modify: `src/game/utils/navigation-formulas.js`, `src/game/game-navigation.js`, `src/game/mission-generator.js`, `src/game/constants/missions.js`, `tests/fixtures/game-constants/constants.json`
- Update the fee-pinning tests: `tests/unit/mission-generator.test.js`, `cargo-run-constants.test.js`, `mission-constants.test.js`, `passenger-rebalance.test.js`, and any others that `make all` shows to pin `2500`/`2625`/`1000`.
- Test: `tests/unit/mission-cost-pay.test.js`

**Interfaces:**
- `calculateBaseFuelCost(distanceLY) => number` in `navigation-formulas.js`, computed as `WORMHOLE_FUEL_BASE_COST + distance × WORMHOLE_FUEL_DISTANCE_MULTIPLIER`. `NavigationSystem.calculateFuelCost` calls it, so the formula has one copy.
- `routeCostFloor(fromSystem, toSystem, travelDays, destZone, starData, wormholeData) => number`, exported from `mission-generator.js` and unrounded. It sums three parts:
  - Fuel: over the shortest path, `calculateBaseFuelCost(edge distance)` times `getFuelPricePerUnit(toSystem)`.
  - Docking: the fee at the destination only, `DOCKING_CONFIG.FEES[destZone]`. Delivery needs a dock there; stops along the way don't.
  - Interest: `travelDays × STARTING_DEBT × COLE_DEBT_CONFIG.INTEREST_RATE / COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS`.
- Cargo reward: `ceil(floor × CARGO_RUN_MARKUP × danger × saturation × (illegal ? CARGO_RUN_ILLEGAL_MULTIPLIER : 1) / (1 − STARTING_LIEN_RATE))`. With a markup of 1.0, one mission covers its whole route cost, interest included, after the lien. (As built: the markup is 0.7, so a lone job covers fuel and docking but not interest; see `docs/balance-log.md`.)
- Passenger reward: `ceil((floor × PASSENGER_MARKUP / (1 − STARTING_LIEN_RATE) + bestMargin × cargoSpace × PASSENGER_PREMIUM) × saturation)`.
- `pickMissionRoute` also returns `travelDays`.
- New constants in `MISSION_CONFIG`: `CARGO_RUN_MARKUP: 1.0`, `CARGO_RUN_ILLEGAL_MULTIPLIER: 1.6`, `PASSENGER_MARKUP: 1.0`.
- Removed: `CARGO_RUN_BASE_FEE`, `CARGO_RUN_ILLEGAL_BASE_FEE`, `PASSENGER_BASE_FEE`, `HOP_MULTIPLIERS`. Route cost already scales with hops, so none of these is kept.

- [ ] **Step 1: Write the failing tests** in `mission-cost-pay.test.js`.
  - `'one legal one-jump run pays its route cost, grossed up for the lien'`: Sol to a neighbour. The reward equals `Math.ceil(routeCostFloor(...) / 0.95)`.
  - `'pay does not depend on the player's ship or live debt'`: the same seed and board with a damaged engine and a different debt give the same rewards.
  - `'longer routes pay more'`.
  - `'illegal runs pay the illegal multiplier'`.
  - `'a board generated before the change keeps its stored reward on load'`: save a game whose board holds a mission with `rewards.credits: 2625`, load it, and expect the reward still to be 2625.
- [ ] **Step 2: Run them and see them fail.** Run `npm test -- tests/unit/mission-cost-pay.test.js`.
- [ ] **Step 3: Implement the formula.** Update the constants and the frozen fixture, and re-pin the old fee tests to the new formula (assert against `routeCostFloor`, not literals).
- [ ] **Step 4: Run them and see them pass.** Then run `make all`.
- [ ] **Step 5: Re-run the bots.** Run `make balance` and add the numbers to `docs/balance-log.md`.
- [ ] **Step 6: Commit.** `git commit -m "feat(missions): cargo and passenger pay follow route cost"`

### Task 8: Static sweep module

**Files:** Create `tests/balance/sweep.js`. Test: `tests/unit/economy-balance.test.js`, with its assertions written in Task 10.

**Interfaces:**
- `neighbourJumps(game) => { from, to, jumpDays, fuelUnits }[]`: every wormhole edge, both directions.
- `tradeNetPerDay(game, jump, day, { credits, hold }) => number`: the best good, the same-day margin (destination price minus origin price) × (1 − `STARTING_LIEN_RATE`), minus fuel at the origin price, minus the destination dock fee, divided by `jumpDays`.
- `missionNetPerDay(game, jump) => number`: a legal one-jump cargo reward × (1 − lien), minus fuel and dock, divided by days.
- `driftShare(game) => number`: the median of `|p(to, d + jumpDays) − p(to, d)|` divided by the median best spread.
- `sweep(game, opts) => { tradeMedian5k, tradeMedian20k, missionMedian, driftShare }`, over days 0–29 with no events and no saturation.

- [ ] **Step 1: Write the failing test.** `'sweep matches the spec's measurement on today's numbers'`: on current constants, `driftShare` is within ±0.05 of 19/31 ≈ 0.61 (the pushback measurement).
- [ ] **Step 2: Run it and see it fail.**
- [ ] **Step 3: Implement the module.**
- [ ] **Step 4: Run it and see it pass.** Then run `make all`.
- [ ] **Step 5: Commit.** `git commit -m "test(balance): static economy sweep"`

### Task 9: Retune with the bots

**Files:** Modify `src/game/constants/economy.js` (`TECH_MODIFIER_INTENSITY`, and `TEMPORAL_AMPLITUDE` downward only), `MISSION_CONFIG` markups, `tests/fixtures/game-constants/constants.json`, the tests that pin prices, and `docs/balance-log.md`.

- [ ] **Step 1: Widen the tech gaps.** Raise `TECH_MODIFIER_INTENSITY` in steps (0.08 → 0.10 → 0.12 → 0.14 → 0.16). At each step run `make balance` and the `sweep`, and log the table. Stop at the first value where the trader's net worth rises by day 60.
- [ ] **Step 2: Tune the markups.** Adjust `CARGO_RUN_MARKUP` and `PASSENGER_MARKUP` until the courier band holds.
- [ ] **Step 3: Try lowering `TEMPORAL_AMPLITUDE`** if the sweep's `driftShare` or the bots' losing trades say drift hurts.
- [ ] **Step 4: Stop and report to Ovid in three cases. Don't push past them.**
  - The mixed bot misses 120–150 at about 2× gaps. Set `BANDS.mixed.payoffMedian` to the later band the bots reach, and record why.
  - The trader can't profit by day 60 at 5,000 credits. That is the lien backlog item; it's Ovid's call. (Ovid approved moving the lien to profit.)
  - The courier band can't hold with markup alone. Stacking three jobs on one route pays three times for one trip's cost; capping that is a new mechanic.
- [ ] **Step 5: Run `make all`** with the price-pinning tests updated, then `make balance`, which must exit 0.
- [ ] **Step 6: Commit.** `git commit -m "balance: widen tech price gaps and tune mission markup"`

### Task 10: Lock it in

**Files:** Modify `tests/unit/economy-balance.test.js` and `docs/balance-log.md`.

- [ ] **Step 1: Write the static tests.** Take the thresholds from the final sweep, with a margin of about 20% below the tuned value:
  - `'trade pays at 5,000 credits'`: `tradeMedian5k > 0`.
  - `'one mission earns less than trading at 20,000 credits'`: `missionMedian < tradeMedian20k`.
  - `'one mission keeps you afloat, not rich'`: `0 < missionMedian < MISSION_CEILING`.
  - `'price drift stays below the spread'`: `driftShare < DRIFT_SHARE_MAX`.
- [ ] **Step 2: Check that each test can fail.** Temporarily set `TECH_MODIFIER_INTENSITY` back to 0.08 and see at least the trade test fail, then restore it.
- [ ] **Step 3: Run `make all` and `make balance`.** Both must pass.
- [ ] **Step 4: Finish the log.** Write the final before/after entry in `docs/balance-log.md`: the constants, both tables, and any band that moved, with the reason.
- [ ] **Step 5: Commit.** `git commit -m "test(balance): static tests lock the tuned economy"`
