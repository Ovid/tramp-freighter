# Test suite analysis

Written 2026-12-31 against commit `55d700c4`, for `test-roadmap.md`. All 967 test files were graded.

## In short

The suite is strong. All 12,411 tests pass (10 skipped), coverage is 97.1% of statements, and it caught several deliberate bugs that were expected to slip through. Its gaps are specific: **46 deliberate bugs were tried that no test noticed** (below). Most fall into three kinds:

- **Sequences.** Tests check one operation from a hand-set state, not what happens after the next one.
- **Checks that get skipped.** An `if`, an early return, or a swallowed error leaves the test passing without asserting anything.
- **Stand-ins for the thing being tested.** The test checks its own copy, or calls `saveGame()` or `rerender()` itself, so the game's own wiring is never tested.

213 weak tests were found: 18 serious, 50 medium, and 145 low. 38 were already in the backlog or marked `XXX`. Low mostly means another test covers the same thing.

## Deliberate bugs nobody noticed

Each was a small, realistic edit in a throwaway copy, often applied with others so that one run could check many. No existing test failed because of any of them. Each ran against the whole suite, some of them in parts.

| Area | Bugs that went unnoticed |
|---|---|
| Saves (9) | seed blanked in the save; unpaid arrival dropped; board bans dropped; recent routes dropped; story cooldowns dropped; flush and read swapped on leaving the page; victory check removed when a won game loads; old story steps kept on a second load; storage guard removed from the 3D stations switch |
| Money and jobs (10) | loan repayment resets the favor wait; check-in payment mark never moves; passenger late fee charged twice; hidden-compartment seizure fails no job; Cole's cut from the listed fare; old-save cargo left aboard; board ignores its danger zone; priority jobs use civilian standing; fares priced at day 0; sale below cost adds no supply |
| Prices and information (6) | rumor names the dearest system; remembered prices ignore market conditions; broker seed ignores the system; orbit-only systems cleaned up; events rolled after prices; prices locked after the arrival is announced |
| Encounters (5) | kidnap order reversed; negotiation ignores the day; payment roll shares the haggle's roll; failed evasion takes 5 more hull; repair cards swap chances |
| Stories, quests, and the ending (11) | cooldown skipped on a chained choice; queued story built late; quest upgrade never installed; quest karma reward removed; danger encounters not counted; supply wait 8 days instead of 7; mixed reputation true for low outlaw or authority standing alone; credits never finish; Pause does nothing; epilogue cargo total wrong; epilogue bad-karma text for neutral captains |
| Screens (5) | star click opens nothing; jump leaves the panel set; jump leaves the star selected; lanes start and end at the wrong x; HUD cargo count stale |

Six suspected gaps turned out to be caught. They stay in the list below, marked, because the test that names the rule still doesn't check it.

## Suggestions from uncovered code

Coverage was used only to find code with no test. Little is left: most uncovered lines are guards that throw on impossible states. The ones a player can reach are the info broker's refusal message and arrow-key tabs (Phase 15). The dev panel has the largest uncovered area and is left out, because players never see it. The starting figures are in `scratch/test-roadmap.md`, which git ignores.

## Questions, now answered

These needed a decision about what the game should do. The developer answered all four on 2026-12-31. The full examples are under the rule named.

- **Q1 (R8), decided 2026-12-31: no.** Does a payment on a debt since cleared count for a new loan's first check-in? It must not, so today's behavior is finding F4: pay off everything, borrow 5,000 on day 100, and the check-in on day 107 passes with nothing paid.
- **Q2 (R9), decided 2026-12-31: no.** Should "credits earned" count goods sold back where they were bought? They must not, nor count as cargo hauled, so today's behavior is finding F5: buying and selling 20 grain 40 times at Sol leaves credits at 5,000 but records 136,000 earned and unlocks the first Trading achievement.
- **Q3 (R19), decided 2026-12-31: no.** May a game that was loaded but not continued write the save? The title screen must not write it, so today's behavior is finding F6: opening the title screen in a second tab can stop the first tab from saving. This was seen with simulated storage events, not in a browser.
- **Q4 (R14), decided 2026-12-31: yes, once a crashed story can be closed.** Should an unanswered story block a jump? Today only the panel on screen does, which is finding F7.

## Rules and their evidence

A rule here is something the next operation relies on. "Unpinned" means that it holds today but no test would notice it breaking. Tests alone can't prove a rule for every case: the limits of each check are given. Q and phase numbers show where each one went.

### R1. A job can be taken only at the station that lists it

**Goes to:** Phase 5, finding F1

- Rule: `acceptMission(id)` succeeds only for a job on the board of the station the ship is docked at, so an accepted board job's `giverSystem` is the current system, its destination is not, and a station whose board is banned lists nothing. Must hold for every caller, not only after the board panel has opened. Exception: Cole's favors, which do not come through the board.
- Evidence of intent: `CLAUDE.md` ("Gate a game action in its GameCoordinator/manager method, not only in the UI"); `src/game/state/managers/debt.js:595` ("A job taken at its destination would be done on the spot", which refuses exactly this for Cole's favor); ADR 0013 (a failed job closes the giving station's board); `MissionBoardPanel.jsx` doc comment ("Opening it refreshes the station's job board").
- Relied on at / enforced at: relied on by `#startJob` and `completionBlocker` in `src/game/state/managers/mission.js`. Enforced nowhere in the game: `validateAcceptMission` (`mission.js:210`) looks up `missions.board` by id only. `missions.board` still holds the previous station's jobs after a jump and a dock, until `refreshMissionBoard()` runs. Only the panel's effect calls that (`src/features/missions/MissionBoardPanel.jsx:79`).
- Existing coverage: `mission-accept-by-id.test.js` (an id on no board), `mission-board-refresh.test.js` (the ban empties the board, but only when refreshed), `mission-accept-edge-cases.test.js`. None jumps between listing and accepting.
- Proposed test: integration. New game on the real map, `refreshMissionBoard()` at Sol, pick a job for a neighbouring system, undock, jump there, dock, then `acceptMission(job.id)`. Expect a refusal, unchanged credits, and no active job. Second case: the arrival station is banned; expect a refusal.
- Mutation that would go unnoticed: none needed, since the current code already breaks the rule.
- Status: **reproduced violation** (through the public API; not reachable by clicking, because opening the panel refreshes the board first). Seed `q0`, starting cargo removed to make room: list jobs at Sol (0), jump to 9, dock, accept, complete. Output: `accept {"success":true}`, `complete {"success":true,"rewards":{"credits":1826,...},"withheld":92}`, credits +1734, with no travel under the job. With seed `a`, `validateAcceptMission` at system 1 returned `{"valid":true}` for a Sol job while `getBoardBanDaysRemaining()` was 20.

### R2. An NPC's favor cooldown survives repaying the loan

**Goes to:** Phase 3

- Rule: after an NPC grants a loan or storage, that NPC grants no other favor for 30 days, whether or not the loan has been repaid. So the +5 standing for taking a loan can be earned at most once per NPC per 30 days.
- Evidence of intent: `docs/specs/npc-benefits/requirements.md:15`, `:65`, `:69`; `canRequestFavor`'s doc comment in `npc-favors.js` ("Both share one cooldown"); `npcs.js:159`.
- Relied on at / enforced at: `lastFavorDay` is written at `src/game/state/managers/npc-favors.js:272` and `:496`, and read in `canRequestFavor`. `repayLoan` (clears the loan at `:325`) must leave it alone.
- Existing coverage: `favor-cooldown-enforcement.property.test.js` sets `lastFavorDay` by hand; `loan-repayment-effects.property.test.js` checks credits, `loanAmount` and `loanDay`; `npc-loan-conversation.test.js` and `dialogue-rep-once.test.js` cover the conversation. None asks for a second loan after repaying the first.
- Proposed test: unit, stateful. NPC at standing 65; run request-then-repay five times on one day. Expect standing 70 (one bonus of 5), credits unchanged, and the second request refused with `game.npc.favorCooldown`. Then advance to day 29 (refused) and day 30 (granted).
- Mutation that would go unnoticed: `src/game/state/managers/npc-favors.js:325`, in `repayLoan`: `npcState.loanDay = null;` -> `npcState.loanDay = null;\n    npcState.lastFavorDay = null;`. Survived 46 files, 1330 tests. With it, the five free cycles take standing from 65 to 90, so any Trusted NPC becomes Family in one visit.
- Status: holds, unpinned.

### R3. One payment to Cole excuses one check-in, not all later ones

**Goes to:** Phase 3

- Rule: with debt outstanding, each check-in counts as missed (+10 heat, -3 standing) unless something was repaid since the check-in before it. A payment made before check-in N does nothing for check-in N+1.
- Evidence of intent: `finance.panel.checkInAdvice` ("Pay something before each check-in"); the `paidSinceCheckpoint` doc comment (`src/game/state/managers/debt.js:60`).
- Relied on at / enforced at: read through `paidSinceCheckpoint` (`debt.js:66`) by `checkCheckpoint`, the Finance panel and `ship-loss.js:231`. Established only at `debt.js:538`.
- Existing coverage: `debt-manager.test.js` ("triggers on checkpoint day with payment made", "increases heat when no payments made") sets `totalRepaid` and `lastCheckpointRepaid` by hand and holds a single check-in. `ship-rescue.test.js` is the same. No test holds two check-ins in a row.
- Proposed test: unit, sequence. New game, `makeDebtPayment(1000)`, advance to day 30: heat 0 and no change in standing. Advance to day 60 with no payment: heat 10, standing -3, and `getDebtInfo().paidSinceCheckpoint` false.
- Mutation that would go unnoticed: `src/game/state/managers/debt.js:538`: delete `finance.lastCheckpointRepaid = finance.totalRepaid;`. Survived 54 files, 1502 tests. With it, a single 1-credit payment ends missed check-ins for the whole game.
- Status: holds, unpinned.

### R4. A late job is charged its contract fee once, whatever its type

**Goes to:** Phase 4

- Rule: when a job's deadline passes, credits fall by exactly min(10% of its listed pay rounded up, credits held), once, and the notice's `fee` equals the actual drop. Same for a passenger job and a cargo job. No fee for seized cargo, a kidnapping, or a lost ship.
- Evidence of intent: `chargeContractFee` doc comment (`src/game/state/managers/mission.js:628-639`); ADR 0013 and its amendment; ADR 0007 (one failure path); `MISSION_CONFIG.ABANDON_FEE_RATE`.
- Relied on at / enforced at: `checkMissionDeadlines` (`mission.js:751`) and `abandonMission` (`:583`) each call `failMission` and `chargeContractFee` as two separate steps, so a double or missing charge is an easy slip.
- Existing coverage: `mission-failure-notices.test.js` "records the fee the missed deadline charged" checks the notice's number for a cargo job, not the credits; `mission-deadlines.test.js`; `mission-abandonment.test.js`. No test compares the credits drop for a late passenger job.
- Proposed test: unit, table over {cargo, passenger} x {plenty of credits, fewer credits than the fee}, debt 0 so nothing else moves. Accept, advance to the deadline day (still active, credits unchanged), advance one more day. Expect the credits drop to equal the hand-worked fee and the notice's `fee`, and a further day to change nothing.
- Mutation that would go unnoticed: `mission.js:751`: `const fee = this.chargeContractFee(mission);` -> the same line followed by `if (mission.type === 'passenger') this.chargeContractFee(mission);`. (The version run charged once before `failMission` and again after it for passengers; the credits taken are the same.) Survived 28 files, 950 tests. A late 2,490-credit fare then cost 498 instead of 249.
- Status: holds, unpinned.

### R5. Customs finding the hidden compartment settles the jobs whose cargo was in it

**Goes to:** Phase 4

- Rule: any outcome that empties the hidden compartment fails, in the same step, every job left short of cargo: off the active list, once in `failed`, its remaining units gone, and listed in the outcome's `failedJobs`. No active cargo job is ever left without its full cargo.
- Evidence of intent: `OutcomeManager` class comment (`outcome.js`: "hidden and restricted cargo go before jobs fail for lost cargo"); `failMissionsDueToCargoLoss` doc comment ("Call after a write that can take cargo"); `hasMissionCargo` counts both holds.
- Relied on at / enforced at: `src/game/state/managers/outcome.js:311-318`. The flag comes alone when the regular hold has nothing restricted (`inspection.js:180-190`), which is the usual reason to hide cargo.
- Existing coverage: `apply-encounter-outcome.test.js` ("clears hidden cargo when hiddenCargoConfiscated is true") has no job aboard; `customs-cargo-confiscation.test.js` fails a job through `restrictedGoodsConfiscated` only; `mission-cargo-loss-penalties.test.js` covers a split job hit by Dump Cargo.
- Proposed test: integration. Smuggler's Panels, accept a cargo run, move all of its cargo to the hidden compartment, apply `{costs: {credits: 0, hiddenCargoConfiscated: true}}`. Expect no active job, the id once in `failed`, one entry in `failedJobs`, no stack tagged with the id in either hold, and the giver's board banned.
- Mutation that would go unnoticed: `outcome.js:314-315`: `costs.restrictedGoodsConfiscated ||\n      costs.hiddenCargoConfiscated` -> `costs.restrictedGoodsConfiscated`. Survived 48 files, 1330 tests. The job then stays active, cannot be completed, and holds a job slot until its deadline charges the fee too.
- Status: holds, unpinned.

### R6. Cole's cut of a fare is taken from the fare actually paid

**Goes to:** Phase 4

- Rule: for a passenger job, `withheld` = lien rate x the fare after satisfaction and the on-time bonus, rounded up, and credits rise by that fare minus `withheld`. It is not taken from the listed base fare.
- Evidence of intent: `completeMission`'s return comment (`mission.js`: "a passenger job's credits are the base fare, not calculatePassengerPayment's. withheld is Cole's cut of the credits earned"); `calculateWithholding` parameter comment ("a job's whole pay").
- Relied on at / enforced at: `src/game/state/managers/mission.js:399`.
- Existing coverage: `mission-completion-passenger.test.js` "applies trade withholding to mission rewards" asserts only that `withheld` is defined; `mission-completion.test.js` checks 25 on 500 for a delivery, where listed and paid are the same number.
- Proposed test: unit table over the satisfaction tiers, on time, low heat. For a 1,000 fare at top satisfaction and on time (paid 1,400), expect `withheld` 70 and credits +1,330; for the lowest tier, work the figure from the config by hand.
- Mutation that would go unnoticed: `mission.js:399`: `applyTradeWithholding(grossCredits)` -> `applyTradeWithholding(mission.rewards.credits ?? grossCredits)`. Survived 48 files, 1710 tests. On a listed fare of 2,487 paid at 3,482 the cut fell from 175 to 125.
- Status: holds, unpinned.

### R7. The books balance over any sequence of play

**Goes to:** Phase 6

- Rule, after every operation:
  - credits and debt are whole numbers and never negative;
  - credits move only by the amounts the operations report (price x units, sale less Cole's cut, payment plus fee, loan, repair, fuel, job pay, contract fee, docking fee, fine);
  - debt = start + borrowed + interest + unpaid fines and fees - repaid, `totalBorrowed` and `totalRepaid` equal the sums of what was borrowed and repaid, and `creditsWithheld` equals the sum of the cuts;
  - with no debt, heat is 0 and no favor is pending;
  - for each (good, price paid, station), units in the hold + hidden compartment + NPC storage change only by buying, selling, jettison, or an encounter;
  - every job ever accepted is in exactly one of active, completed or failed, once; each active cargo job has exactly its cargo aboard, and no stack is tagged with a job that is not active;
  - neither hold is over capacity.
  - Legitimate exceptions: buying an upgrade that shrinks the hold may leave it over capacity; salvage, gifts and quest supplies change units. Interest charges one period per tick (backlog).
- Evidence of intent: ADRs 0005, 0007 and 0022; the write-order comments in `trading.js`, `npc-favors.js` and `ship.js`; `docs/plans/2026-12-05-job-abandon-penalty-design.md`.
- Relied on at / enforced at: spread over `trading.js`, `ship.js`, `debt.js`, `mission.js`, `npc-favors.js` and `outcome.js`; no single place checks it.
- Existing coverage: one sequence property, `cargo-storage-conservation.property.test.js` (hold and storage only: total units, not price or origin, and no other operation). `two-mission-claim.test.js` covers one hidden round trip. No test in the suite runs a random sequence of different money, cargo and job operations (`fc.commands` is used nowhere).
- Proposed test: property, stateful. A real game with a seed, a plain ledger beside it, and random operations: buy, sell, fence, hide, unhide, jettison, store, retrieve, borrow, pay, loan, repay, refuel, repair, accept, abandon, complete, answer a favor, encounter costs, jump and dock. Check the list above after each, and require that each operation succeeded at least once so it cannot pass vacuously.
- Mutation that would go unnoticed: those in R2, R3, and R4. A draft of this test fails on all three, and also on dropping the removal of a failed job's leftover cargo.
- Status: holds, unpinned. 300 runs of 120 random picks each found no violation (1,915 jumps, 1,467 accept attempts, 49 jobs completed, 284 expired, 377 check-ins). Limits: only 6 favors were taken, encounters were applied as costs rather than played, and narrative rewards, upgrades bought mid-run, and reloads were not in the mix. The draft does not check the lien rate on job pay, so it misses the mutation in R6.

### R8. Does a payment on a cleared debt count toward a new loan's first check-in?

**Goes to:** Phase 3, finding F4

- Rule: decided as (b) on 2026-12-31. The choices were: (a) a check-in counts as paid if anything was repaid since the last one held, even on a debt since cleared, or (b) it needs a payment on the present debt.
- Evidence of intent: for (a), the literal `paidSinceCheckpoint` comment. For (b), the panel's "Pay something before each check-in", and the comments in `applyInterest` and `checkCheckpoint` that keep a debt-free time from carrying over into later debt.
- Relied on at / enforced at: `debt.js:522` returns before the mark at `:538` when debt is 0, so the mark is never moved while the player is debt-free.
- Existing coverage: "gives a full interval after debt returns from zero" (`debt-manager.test.js`) pins the date, not the payment mark.
- Smallest distinguishing example (run): pay off 100,000 on day 0, advance to day 100, borrow 5,000. The Finance panel's flag already reads "payment made". The check-in on day 107 passes with nothing paid (heat 10 -> 10, standing unchanged); the next one, on day 137, counts as missed (heat 20, standing -3).
- Proposed test: that sequence, recording today's result (the check-in passes) until F4 is fixed.
- Mutation that would go unnoticed: `debt.js:522-525`: add `finance.lastCheckpointRepaid = finance.totalRepaid;` to the debt-free branch, which is what (b) would need. Not run.
- Status: reproduced violation of the decided rule.

### R9. Do "credits earned" include goods sold back where they were bought?

**Goes to:** Phase 11, finding F5

- Rule: decided 2026-12-31: a sale in the system where the goods were bought adds to neither `creditsEarned` nor `cargoHauled`. Before that it was unclear. The Trading achievements read "Earn {target} credits from trading"; `stats.creditsEarned` adds the whole revenue of every sale, so buying and selling back at one station counts in full.
- Evidence of intent: for counting revenue, `docs/plans/2026-02-20-endgame-plan.md:425-466` and `trading-manager-coverage.test.js:375`. Against, `_isImportedStack`'s comment ("so buying and reselling here can't loop"), which closes the same loop for the trade bonus, and the epilogue, which shows the figure as "Credits earned".
- Relied on at / enforced at: `src/game/state/managers/trading.js:400-401`; `achievements-data.js:57-78`; the epilogue statistics.
- Smallest distinguishing example (run): day 0 at Sol, buy 20 grain and sell it back, 40 times. Credits 5,000 before and after; `creditsEarned` 136,000, `cargoHauled` 800, and the first Trading achievement unlocked, without undocking.
- Proposed test: that loop, recording today's totals until F5 is fixed.
- Mutation that would go unnoticed: none needed, since the current code already breaks the rule.
- Status: reproduced violation of the decided rule.

### R10. The station's recorded prices are the prices it trades at

**Goes to:** Phase 7, finding F2

- Rule: straight after a successful `dock()`, and after days pass while docked, `getPriceKnowledge()[here].prices` equals `getCurrentSystemPrices()`. Exception: trades made since the last docking may move market conditions while the locked prices stay put. They don't excuse a difference after the next `dock()`.
- Evidence of intent: `navigation.js` `dock()` doc ("records its prices as current"); `trading.js:523` `recordVisitedPrices` ("Records the current system's locked prices as seen today"); `ship-rescue.test.js:55` asserts exactly this equality after a rescue, titled "trades at the prices of the day it ends, as Market Data shows".
- Relied on at / enforced at: written at `navigation.js:298` (lock, on arrival) and `navigation.js:392` (a fresh calculation at dock, for today). They agree only if no day passes and nothing is traded between arrival and dock. `recalculatePricesForKnownSystems` (`trading.js:605`) also writes fresh prices whenever days pass, including the 3 days of an emergency patch while docked. `ShipLossManager` relocks after its days; an encounter's day cost (`outcome.js`, `costs.days`) does not. Opening the Trade panel overwrites the record with the locked prices (`TradePanel.jsx:76`), which hides the mismatch from then on.
- Existing coverage: `ship-rescue.test.js:55` (rescue only); `price-locking-prevents-arbitrage.test.js` (never lets days pass); `game-flow.integration.test.jsx:80` (no delay). None has an encounter that costs days between the jump and the dock, a second dock after a trade, or a patch while docked.
- Proposed test: integration or unit, real game. Jump, open encounter with a day cost (distress `respond`, 2 days; also `loot`, `call_for_help`, `jury_rig`), resolve, dock, and expect the two price tables to be equal. Add a case where an economic event starts during the delay, and one that buys goods, undocks, and docks again the same day.
- Mutation that would go unnoticed: none offered, because the rule is already broken. A nearby one, jumping before the day advances (swap `navigation.js:235-238`), IS caught by `game-flow.integration.test.jsx`. Once fixed, removing the fix is the mutation the new test must catch.
- Status: **reproduced violation**. With `createRealGame({seed})`, `undock()`, `executeJump(neighbour)`, `chooseEncounterOption('respond')`, `dock()`: 21 of 21 distress calls in the first sample mismatched.
  - Seed `q20`: arrive at system 11 on day 5, dock on day 7. Trades at grain 98, ore 177, tritium 554; recorded 92, 167, 522.
  - Seed `q2801` (worst of 3,000 seeds): `medical_emergency_4_5` starts at system 4 during the delay. Medicine trades at 282 while the station's record says 843.
  - Trade and dock again: seed `q0`, buy 20 grain at Sol, `undock()`, `dock()`. Trades at grain 170; recorded 187.
  - Emergency patch while docked: seed `q0`, hull 15, no credits, `applyEmergencyPatch('hull')`. All six goods differ, and still do after docking again.
  - Fix: record the locked prices at dock, and after the patch's days. Relocking at the end of the delay fixes only the first route. See F2.

### R11. An economic event moves known prices on the day it starts

**Goes to:** Phase 7

- Rule: after `updateTime(newDay)`, every system in `priceKnowledge` that has prices is priced with the events active on `newDay`, including ones that started or ended in that call. Systems only seen from orbit have no prices and are exempt.
- Evidence of intent: `time.js:48` "Before the prices are recalculated, which read the new events".
- Relied on at / enforced at: `time.js:49-51`, by statement order only.
- Existing coverage: `debt-and-time-announcements.test.js:83,108` pins that TIME_CHANGED comes last and that deadlines run before the debt tick, but not this pair.
- Proposed test: unit. Real game with known prices for several systems; advance a day on a seed where an event starts in one of them; expect that system's recorded price for the affected good to equal base price for the day times the event's modifier (or, more simply, to differ from the price computed with no events). Assert that an event did start.
- Mutation that would go unnoticed: `src/game/state/managers/time.js:49-51`, swap `rollEconomicEvents(newDays)` and `recalculatePricesForKnownSystems()`. **Run: survived.** A draft of the proposed test catches it. Most likely existing catchers: `events-manager-coverage`, `economic-events-lifecycle`, `debt-and-time-announcements`.
- Status: holds, unpinned.

### R12. Pirate negotiation rolls belong to the day, and the payment has its own draw

**Goes to:** Phase 9

- Rule: (a) a negotiation's outcome is seeded by game, day, system, and type, so the same system on another day can go differently; (b) what pirates take from a player who can't pay is a separate draw from the one that decided the haggle, since that one is already known to be low (success) or high (failure).
- Evidence of intent: `negotiation.js:98,277,317` (two seed names); DEVELOPMENT.md "Encounter RNG"; the same principle in comments at `combat.js:116` and `inspection.js:243` ("a separate draw, since `rng` is already known to be high").
- Relied on at / enforced at: `resolveNegotiation`, `resolveAcceptDemand`, and `resolveCannotPayPirates` in `negotiation.js`.
- Existing coverage: `rolls-use-game-seed.test.js` covers eight roll types, none of them an encounter; `combat-roll-reload.test.js` covers combat only; `negotiation-*.test.js` and `negotiation-outcomes.property.test.js` pass `rng` in or use one day.
- Proposed test: unit. One fixed game and system: over 40 days, `counter_proposal` both succeeds and fails. With no credits, no trade cargo, and a business passenger (kidnap weight 0.6), successful haggles lead to a kidnapping about 60% of the time, never always (112 of 175 in the probe).
- Mutations that would go unnoticed: (a) `negotiation.js:95-98`, first argument `this.capabilities.getDaysElapsed()` -> `0`; (b) `negotiation.js:317`, `'negotiation_payment'` -> `'negotiation'`, which makes every penniless successful haggle with a business or wealthy passenger aboard a kidnapping. **Both run: survived.** The draft test catches both.
- Status: holds, unpinned.

### R13. A repeatable story rests for its cooldown even when the choice leads to another step

**Goes to:** Phase 10

- Rule: resolving any choice of a story with a cooldown starts the cooldown from that day, whether the choice closes the story or chains on.
- Evidence of intent: `EventEngineManager.resolveChoice` doc ("marking `event` fired, and starting its cooldown"); `jump_salvage` has cooldown 5 and its paying choice is the one that chains.
- Relied on at / enforced at: enforced once in `resolveChoice`; relied on by `checkEvents`.
- Existing coverage: `resolve-narrative-choice.test.js:58` checks the cooldown on a choice with no chain; `:142` checks the chain with no cooldown; `narrative-queue.test.js:30` checks that a chain charges once across a reload.
- Proposed test: unit. Show `jump_salvage`, take the salvage, finish the result step; expect `cooldowns.jump_salvage` to be today + 5, and the event not to be offered on the next four days even with the chance forced to 1.
- Mutation that would go unnoticed: `event-engine.js`, `if (event.cooldown) this.setCooldown(event.id, event.cooldown);` -> `if (event.cooldown && !choice.nextEvent && !choice.next) this.setCooldown(event.id, event.cooldown);`. **Run: survived.** The draft test catches it. Effect: free parts can be offered on every jump.
- Status: holds, unpinned.

### R14. No story and encounter at once, and no leaving a system with a story unanswered

**Goes to:** Phase 10, finding F7

- Rule (decided 2026-12-31, to be enforced in the game only after a crashed story can be closed): the player answers the story on screen before jumping, so a story and an encounter are never open together.
- Evidence of intent: `NarrativeEventPanel.jsx:84` ("the player must choose before undocking or jumping"); `encounter-trigger.js:225` ("a story would cover the encounter"); CLAUDE.md, "Gate a game action in its GameCoordinator/manager method, not only in the UI". Against: `previewJump` and `dock` list their refusals and don't include a story, and a story whose panel crashed can never be answered (known backlog entry), so a hard gate would strand that player.
- Relied on at / enforced at: enforced only by the modal; `navigation.js:127` `previewJump` checks a lost ship and an open encounter, not a pending story.
- Existing coverage: `loaded-save-plays-on.test.js` pins the other direction (a load puts no story over an open encounter). `jump-refused-during-encounter.test.js` covers encounters only.
- Smallest distinguishing example, reproduced: `createRealGame({seed:'q0'})`, `undock()`, `dock()` (shows `dock_sol_first`), `executeJump(neighbour)`. Result: `{success: true}`, an inspection is open, and `dock_sol_first` is still showing; its choice then resolves during the inspection. If stories should block travel, this should be a refusal. If not, the comment is only about the panel.
- Proposed test: the example above, recording that the jump succeeds until F7 is fixed.
- Mutation: not applicable.
- Status: reproduced violation of the decided rule. Normal play can't reach it, because the modal blocks the map; a crashed story panel can.

### R15. A conversation ends when the ship leaves the station

**Goes to:** Phase 12, finding F3

- Rule: after `undock()` or a jump, no conversation is active, so a later dock elsewhere can't continue it.
- Evidence of intent: `DialoguePanel.jsx` effect comment ("undocking, and jumping unmount the panel ... a conversation left active would flash on the next open"); the docked gate on `startDialogue` and `selectDialogueChoice` in `game-coordinator.js:1626,1640`; the backlog entry on quest and favor actions, which says they "are safe today only because the conversation is".
- Relied on at / enforced at: only the panel's unmount cleanup. `selectDialogueChoice` checks that the ship is docked, not where.
- Existing coverage: `load-resets-dialogue.test.js` (loads), `dialogue-panel-lifecycle.integration.test.jsx` (the panel). Nothing at the game level.
- Proposed test: unit. `startDialogue('cole_sol')` at Sol, jump, dock; expect no active conversation.
- Mutation that would go unnoticed: not run. Today's enforcement is the panel cleanup, which the panel lifecycle tests probably pin.
- Status: **reproduced violation, through the API only.** Seed `b`: `startDialogue('cole_sol')`, `executeJump(1)`, `dock()` at system 1. The dialogue is still active with `cole_sol`, and `selectDialogueChoice('cole_sol', 1)` returns `{success: true}` at Alpha Centauri. Same family as the known "An NPC's tip can be taken from another system". Players can't reach it through the UI.

### R16. A queued story shows the game as it was when it fired

**Goes to:** Phase 10

- Rule: a generated story waiting behind another keeps the content built when it was queued. Exception: a reload rebuilds it, since content is never saved.
- Evidence of intent: `event-engine.js` `queueNarrative` comment ("Built here rather than when shown, so it shows the game as it was when it fired").
- Relied on at / enforced at: `queueNarrative`; `announce` rebuilds only when no step is stored.
- Existing coverage: `narrative-queue.test.js:95` shows the second story but has no generated content and changes nothing in between.
- Proposed test: unit. Queue a plain story, then a generated one that quotes the fuel (11); set the fuel to 99; resolve the first; expect the second to say 11. Checked: it does.
- Mutation that would go unnoticed: `event-engine.js`, delete `this.steps.set(event.id, this.buildStep(event));` in `queueNarrative`. **Run: survived.**
- Status: holds, unpinned. Low consequence: two stories rarely queue in play.

### R17. LOCATION_CHANGED is announced with the new system's prices already locked

**Goes to:** Phase 7

- Rule: a subscriber to LOCATION_CHANGED that reads `getCurrentSystemPrices()` gets the destination's prices.
- Evidence of intent: statement order in `updateLocation`, `navigation.js:298-303`. There is no comment, so intent is weaker here.
- Existing coverage: `navigation-manager*.test.js` check that the event is emitted, not what can be read during it.
- Proposed test: unit. Subscribe, jump, and compare the prices read in the callback with those read afterwards.
- Mutation that would go unnoticed: move `this.lockPrices();` to after the LOCATION_CHANGED emit. **Run: survived.**
- Status: holds, unpinned. Low consequence: React reads after the jump finishes.

### R18. The stored save holds everything the later game reads

**Goes to:** Phase 1

- Rule: for a game G at any point, after `G.saveGame()` and `loadGame()` in a fresh coordinator, the state equals G's, and the same operation then gives the same state and result in both. Exceptions: `dialogue` and `meta.timestamp`; a job's cargo stack gains `buySystem`/`buyDate` (no reader uses them on job cargo); a time or condition story that is due but was held back may be queued by the load. Found in Phase 1: a news broadcast starts again from its first snippet, because its later ones are not saved; they cost nothing.
- Evidence of intent: `src/game/state/save-load.js:2` ("A write leaves out any open conversation and stamps the time", nothing else); `game-state.d.ts:484` (`seed`: "Salts every seeded roll"); DEVELOPMENT.md "Save System" ("The state tree is serialized as JSON, except `dialogue`"); ADR 0013 (a failed job bans the giving board).
- Relied on at / enforced at: seed: `seeded-random.js` `withGameSeed` callers, such as `mission.js:807`; `pendingArrival`: `navigation.js:377`; `boardBans`: `mission.js:782`; `completionHistory`: `mission.js:797`; cooldowns: `event-engine.js:139`. Enforced only by the spread at `save-load.js:28-35`.
- Existing coverage: `save-load-compat-safety-net.integration.test.js:60` goes through `saveGame()` but compares only missions, quests, stats, achievements, preferences, finance, debt and location, from a game with no ban and no completed job. `loaded-save-plays-on.test.js`, `narrative-queue.test.js` and `combat-roll-reload.test.js` serialize `game.state` themselves, so they never run the writer, and `createRealGame()` blanks the seed. Nothing compares the world, NPC, faction or meta sections as a whole after a real write.
- Proposed test: two tiers. (a) Unit: a game with a named seed, one ban, one completed job, one cooldown, an unpaid arrival, and hard mode; `saveGame()`, load in a fresh coordinator, expect the whole state equal apart from the exceptions. (b) Property, stateful: random valid operations (jump, dock, trade, jobs, encounters, stories, talks) from a seeded game; after each, reload into a twin, apply the next operation to both, compare states and results. The expected value is the unsaved twin, so nothing is copied from the code.
- Mutation that would go unnoticed (each run, survives), all in `src/game/state/save-load.js:29-35`:
  - 1a: `...state.meta,\n        timestamp,` -> `...state.meta,\n        seed: '',\n        timestamp,` (a reload changes every later roll)
  - 1b: after `...persisted,` add `player: { ...state.player, pendingArrival: false },` (a reload before docking skips the docking fee)
  - 1c: after `...persisted,` add `missions: { ...state.missions, boardBans: {} },` (a reload lifts job-board bans)
  - 1d: the same with `completionHistory: []` (a reload resets route saturation)
  - 1e: after `...persisted,` add `world: { ...state.world, narrativeEvents: { ...state.world.narrativeEvents, cooldowns: {} } },`
  - Most likely to catch them, and don't: `save-load-compat-safety-net`, `loaded-save-plays-on`, `docking-fee`, `mission-board-refresh`, `mission-saturation`, `rolls-use-game-seed`.
- Status: holds, unpinned. Twin run: 14 seeded games of up to 160 operations, to day 62, normal mode only; the only differences were the exceptions above. It reached all four encounter types, but only one mechanical failure and few combat phases.

### R19. Opening the game in a second tab must not stop the first tab's saves

**Goes to:** Phases 2 and 17, finding F6

- Rule (decided 2026-12-31): a load that the player has not acted on must not write the save. `suspendSaves` assumes that a tab that writes holds the newer game.
- Evidence of intent: `managers/save-load.js:84-87` ("For when another tab has written the save, which then holds the newer game"). Against: `managers/save-load.js:129-134` accepts that "a save written meanwhile" can happen on the title screen, so a write there is known, though not its effect on another tab.
- Relied on at / enforced at: `src/persistence-lifecycle.js:48-51`. Not enforced: `restoreState` emits TIME_CHANGED (`game-coordinator.js:878`), the time check queues a due story (`encounter-trigger.js:88-93`), `queueNarrative` marks the save dirty (`event-engine.js:292`), and the debounce writes it 500 ms later. `debtManager.repairStalePeriods()` was not checked for the same effect.
- Existing coverage: `save-loader-any-input.property.test.js` checks that the stored save is unchanged, but straight after the load, before the debounce fires. `load-failure-safety-net.test.js` covers refused saves only. `save-suspension.integration.test.js` has the second tab save on purpose.
- Proposed test: integration, fake timers. Tab A saves with fuel below 10 and no story showing; tab B calls `loadGame()` only; advance past `MARK_DIRTY_DEBOUNCE_MS`; record that the stored text changes and A stops saving, until F6 is fixed. The fixed game must leave the text unchanged and save A's next change.
- Mutation that would go unnoticed: none offered, as the rule does not hold today.
- Status: reproduced violation of the decided rule. Steps, all valid play (`initNewGame('tabs7')`): 14 operations ending in a jump whose inspection hides the low-fuel story; day 18, fuel 0, nothing on screen. A saves. B loads and does nothing. Output:
  `B on title, story cond_low_fuel, dirty true` / `stored save unchanged: false` / `A suspended: true` / `A's next change saved: false`.
  Player's view: they open the game in a second tab, look at the title screen, and the first tab says its saving has stopped. Little progress is lost, but that tab can't save again until it is reloaded. Storage events were simulated, not seen in a browser.

### R20. Leaving with an unsaved change and coming back must not look like another tab

**Goes to:** Phase 2

- Rule: on `pagehide` the pending change is written first and the stored save read second, so a page restored from the back/forward cache compares against its own last write. If another tab wrote meanwhile, saves are still suspended.
- Evidence of intent: `persistence-lifecycle.js:22-23` ("What the save held as this page left"); DEVELOPMENT.md ("`pagehide` records the stored save after flushing").
- Relied on at / enforced at: `persistence-lifecycle.js:41` / `:35-38`.
- Existing coverage: `persistence-lifecycle.test.jsx:51-76` uses a stub game whose `flushSave` writes nothing, so the order can't matter there. `persistence-lifecycle-safety-net.integration.test.js` uses a real game but never registers the listeners.
- Proposed test: integration with a real game: save, rename the ship, dispatch `pagehide`, then `pageshow` with `persisted: true`; expect `saveGame()` to return true and the stored save to hold the new name.
- Mutation that would go unnoticed (run, survives; the proposed test catches it): `persistence-lifecycle.js:36-37` `game.flushSave();\n    saveAtHide = readSave();` -> the two lines swapped. Every return with a pending change would then stop saving for good.
- Status: holds, unpinned.

### R21. Loading a won game puts no story over the ending

**Goes to:** Phase 1

- Rule: when `meta.victory` is set, the TIME_CHANGED that a load emits queues no story, even one that is due.
- Evidence of intent: `encounter-trigger.js:222-223` ("Loading a won game emits TIME_CHANGED, and an event then would interrupt the ending").
- Relied on at / enforced at: `game-coordinator.js:878` / `encounter-trigger.js:224`.
- Existing coverage: `app-load-game.integration.test.jsx:189` loads a won game, but with no story due. The jump path has its own check at `:158`.
- Proposed test: unit: `markVictory()`, fuel 5, `saveGame()`, load in a fresh coordinator; expect `getCurrentNarrative()` null and `pending` empty. Control: the same save without victory shows `cond_low_fuel`.
- Mutation that would go unnoticed (run, survives; the proposed test catches it): `encounter-trigger.js:224` `if (!state || state.meta?.victory) return;` -> `if (!state) return;`
- Status: holds, unpinned.

### R22. A second load in one page shows the second save's stories, not the first's

**Goes to:** Phase 1

- Rule: after any load or new game, a queued story is built from the state just installed. Steps built for the previous state are dropped.
- Evidence of intent: `event-engine.js:61-64` ("a reload rebuilds a queued step from its definition"), `:80-82`. Every Continue is a second load: `main.jsx:36`, then `TitleScreen.jsx:70`, whose comment says the save may have changed since boot.
- Relied on at / enforced at: `event-engine.js:315` reuses a step it already has / `event-engine.js:86`.
- Existing coverage: `narrative-queue.test.js` loads each save into a new coordinator whose queue is empty. `failed-action-undone.test.js` pins `failed.clear()`, not `steps.clear()`.
- Proposed test: unit: two saves with `cole_favor_offer` queued and different pending favors; load both in turn into one coordinator; expect the step on screen to equal the one a fresh coordinator shows for the second save.
- Mutation that would go unnoticed (run, survives; the proposed test catches it): `event-engine.js:86`, delete `this.steps.clear();`. Cole would then describe the first save's job while Accept takes the second's.
- Status: holds, unpinned.

### R23. A second game in the same page inherits nothing from the first

**Goes to:** Phase 2

- Rule: `initNewGame(s)` on a coordinator that has already played equals `initNewGame(s)` on a fresh one, and stays equal under the same operations. The same holds for `restoreState`. Exceptions: the wired star map animator, listeners, and the error-notice cooldowns.
- Evidence of intent: `game-coordinator.js:809-811` ("having replaced any game in progress"), `:115-116` ("messages never hold the name of a game that is gone").
- Relied on at / enforced at: `App.jsx:186` / `game-coordinator.js:816-833`. State outside the saved tree today: EventEngineManager `events`, `steps`, `shown`, `failed`; SaveLoadManager's flags and timer; `EncounterTriggerManager.timeChecksHeld`; `GameCoordinator.jumping`; `QuestManager.questDefinitions`; the captain's name in `src/i18n/index.js`.
- Existing coverage: single fields only: `delete-save.test.js` (writes allowed again), `load-repair-notice.test.jsx`, `captain-name-state.test.jsx`. `new-game-initialization.test.js:33` compares repeated new games, with no play between them.
- Proposed test: property: play random operations, start a new game with seed s, and compare it with a fresh coordinator started with s, both at once and after the same further operations.
- Mutation that would go unnoticed: none that both survives and shows today; a manager field added later and never reset is the risk. R22's mutation is the nearest.
- Status: holds, unpinned as a whole. Checked on 8 games of 120 operations, then 60 more on each pair; no difference.

### R24. Load repairs settle in one pass

**Goes to:** Phase 1

- Rule: for any save the loader accepts, from any version, loading, saving and loading again gives the same state, is not refused, and reports no repair the second time.
- Evidence of intent: `save-structure.js:463-464` (a value that "would load, then fail this check after its next write" is refused for that reason); `TitleScreen.jsx` loads twice before every Continue.
- Relied on at / enforced at: `main.jsx:36` and `TitleScreen.jsx:70` / `save-repairs.js:169-409`.
- Existing coverage: `save-loader-any-input.property.test.js` checks that a loaded state passes `checkSave`. It doesn't load a second time or compare, and doesn't look at the repairs reported.
- Proposed test: add the second load and the comparison to that file's sweep.
- Mutation that would go unnoticed: none confirmed.
- Status: holds, unpinned. Checked on 8383 accepted damaged saves (each field missing, null, 0.5, 1e6 or [], at every version); no difference.

## Weak tests

What the pattern names mean:

- **assertion-free test** — runs the code but never checks the result, or skips the check.
- **happy-path-only test** — never reaches the case it is named for.
- **tautological assertion** — checks something the test itself supplied, so it can't fail.
- **over-mocked test** — stand-ins replace the code it is meant to check.
- **exit-status-or-coverage-as-evidence** — takes "it failed" or "it ran" as proof, whatever the reason.

**Proven** means that the bug, or one like it, was tried and no test noticed.

### Phase 2: Saving when the page is left, restored, or starts a second game

- **W1** `tests/unit/station-3d-setting.test.js:39` — happy-path-only test, high; **proven**
  - Lets through: removing the `try/catch` around `setItem` in `setStations3d`, so that with full or blocked storage the 3D stations switch throws and does nothing; the test spies `Storage.prototype.setItem`, which the `LocalStorageMock` in tests/setup.js never uses, so nothing throws.
  - Fix: spy `localStorage.setItem` itself, as sound-settings.test.js does, and assert the spy was called.
  - Covered elsewhere: none found
- **W2** `tests/unit/mutators-mark-dirty.test.js:618` — happy-path-only test, medium
  - Lets through: A getter that takes an id can write to the save, for example by creating an NPC record: every read is called with no arguments inside a try/catch, so those that reject an unknown id throw before reaching their body.
  - Fix: Give argument-taking reads valid arguments in a table like `CALLS`, and fail on an unexpected throw.
  - Covered elsewhere: partly: `npc-render-no-side-effects.test.jsx`, `npc-and-quest-read-results.test.js`
- **W3** `tests/unit/save-validation.test.js:126` — happy-path-only test, medium, known
  - Lets through: removing the `deadlineDay` check; the job is refused for its missing requirements anyway.
  - Fix: take the valid job from the next-but-one test and delete only `deadlineDay`.
  - Covered elsewhere: partly, `tests/property/save-loader-any-input.property.test.js` failed when the check was removed, but it relies on generated inputs
- **W4** `tests/integration/game-flow.integration.test.jsx:243` — assertion-free test, low
  - Lets through: a HUD that shows none of the initial state; the test is titled for the HUD but stays on the title screen.
  - Fix: delete.
  - Covered elsewhere: the hud-*-updates property tests
- **W5** `tests/integration/game-flow.integration.test.jsx:275` — assertion-free test, low
  - Lets through: a HUD that ignores credit changes; only `getState()` is checked.
  - Fix: assert the credits text in the HUD, or delete.
  - Covered elsewhere: hud-credit-updates.property.test.jsx
- **W6** `tests/integration/game-flow.integration.test.jsx:302` — tautological assertion, low
  - Lets through: a jump that never schedules a save, because the test calls `game.saveGame()` itself before reading storage.
  - Fix: drop the `saveGame()` call and use fake timers past the debounce.
  - Covered elsewhere: jump-execution-safety-net.integration.test.js:72, mutators-mark-dirty.test.js
- **W7** `tests/integration/game-flow.integration.test.jsx:331` — happy-path-only test, low
  - Lets through: `sellGood` no longer marking the game dirty; `dock()` already left a save pending, so `flushSave()` writes the sold state anyway. The refuel test at :347 has the same flaw (`dock()` and `updateFuel()` leave it dirty).
  - Fix: call `game.saveGame()` before `localStorage.clear()`, so only the action can make the state dirty.
  - Covered elsewhere: mutators-mark-dirty.test.js
- **W8** `tests/integration/game-flow.integration.test.jsx:365` — tautological assertion, low
  - Lets through: `undock()` no longer saving; storage still holds the dock's save, and its unchanged timestamp satisfies `toBeGreaterThanOrEqual`.
  - Fix: clear storage after the first flush and assert the undock writes it again.
  - Covered elsewhere: none found (mutators-mark-dirty.test.js exempts `undock` as changing no saved state, so little is at stake)
- **W9** `tests/integration/game-flow.integration.test.jsx:396` — assertion-free test, low
  - Lets through: a route that loses most of the player's money, since any balance above zero passes a test titled "profitable".
  - Fix: assert the exact final credits for the fixed seed, or rename and assert the per-sale deltas.
  - Covered elsewhere: sale arithmetic in multi-step-commit-safety-net.integration.test.jsx
- **W10** `tests/integration/passenger-lifecycle.test.js:78` — happy-path-only test, low
  - Lets through: passenger pay that ignores satisfaction; neutral pay is 1.0 + 0.1 on time, which is already under the 1.4 bound.
  - Fix: assert the exact pay for the resulting tier, less Cole's share.
  - Covered elsewhere: mission-completion-passenger.test.js
- **W11** `tests/property/ship-name-persistence.property.test.jsx:77` — tautological assertion, low
  - Lets through: the app not saving the ship name; here and at :124 the test's own onSubmit saves it.
  - Fix: Delete both.
  - Covered elsewhere: integration/save-paths-safety-net.integration.test.jsx:59
- **W12** `tests/unit/manager-coverage-gaps.test.js:81` — tautological assertion, low
  - Lets through: everything in `loadGame`; the test replaces `loadGame` with a stub returning null, calls it, and expects null.
  - Fix: delete it.
  - Covered elsewhere: tests/unit/load-failure-safety-net.test.js, tests/unit/load-error-reporting.test.js
- **W13** `tests/unit/manager-coverage-gaps.test.js:118` — assertion-free test, low
  - Lets through: a false "save failed" notice when there is no game, if the null check went; the test has no assertion.
  - Fix: assert that nothing is written and SAVE_FAILED is not emitted.
  - Covered elsewhere: partly, tests/unit/save-load-error-recovery.test.js:27 (no write; the notice isn't checked)
- **W14** `tests/unit/migration-registry.test.js:18` — assertion-free test, low
  - Lets through: A v1.0.0 save migrated with wrong credits: it checks only the version.
  - Fix: Delete it.
  - Covered elsewhere: `save-load-migration.test.js`
- **W15** `tests/unit/preferences.test.js:60` — tautological assertion, low
  - Lets through: `handleJump` ignoring the jump-warning preference; the test only sets the preference and reads it back.
  - Fix: delete it.
  - Covered elsewhere: `tests/property/danger-warning-system.property.test.jsx`, `tests/integration/system-panel-danger-warning.integration.test.jsx` (by reading)
- **W16** `tests/unit/save-load-danger-events.test.js:95` — happy-path-only test, low
  - Lets through: wrong or missing default factions after loading an old save; the test does not check the values.
  - Fix: assert the payload equals the default factions, and fix the title, which says "empty object".
  - Covered elsewhere: `tests/integration/save-field-defaults-safety-net.integration.test.js` (failed when the defaults were removed)
- **W17** `tests/unit/save-validation.test.js:282` — happy-path-only test, low, known
  - Lets through: no filtering of unknown quirks; the same applies to the unknown-upgrade test at :294.
  - Fix: assert the unknown ids are gone from the result.
  - Covered elsewhere: the same file, :690 and :701 (by reading)

### Phase 3: NPC loans and Cole's check-ins

- **W18** `tests/property/cole-debt.property.test.js:77` — happy-path-only test, low
  - Lets through: a loan that adds no debt; it borrows 100 to 200 while the smallest draw is 1000, so every loan is refused and the property passes.
  - Fix: Borrow from MIN_DRAW up to the maximum draw and assert success.
  - Covered elsewhere: unit/debt-manager.test.js:144
- **W19** `tests/unit/currency-standardization.test.js:36` — assertion-free test, low
  - Lets through: A catalog message can use "cr/unit" or "¢"; the scans at lines 36 to 66 read only `src/features/**/*.jsx`, and the text has moved to `src/i18n/locales`.
  - Fix: Run the same patterns over every catalog's messages.
  - Covered elsewhere: partly, by panel tests that assert exact `₡` text, such as `cargo-manifest-panel.test.jsx`
- **W20** `tests/unit/npc-extensibility.test.js:98` — tautological assertion, low
  - Lets through: Anything: it asserts the test's own constants (:125 mostly does too).
  - Fix: Delete the field checks.
  - Covered elsewhere: `npc-data-definitions.test.js`, for the real NPCs
- **W21** `tests/unit/npc-manager-coverage.test.js:81` — assertion-free test, low
  - Lets through: A wrong trust multiplier: it asserts only that the amount is not 0.
  - Fix: Delete it.
  - Covered elsewhere: `npc-modify-rep-raw.test.js`
- **W22** `tests/unit/npc-manager-coverage.test.js:391` — assertion-free test, low
  - Lets through: A default check that penalises a player with no loans: there is no assertion.
  - Fix: Delete it.
  - Covered elsewhere: `npc-manager-markdirty.test.js`, but only since Phase 3; before that its test never met an NPC
- **W23** `tests/unit/npc-manager-markdirty.test.js:50` — happy-path-only test, low
  - Lets through: A tip that is never given: `if (result !== null)` skips the check (:74 does the same for a loan).
  - Fix: Assert the result first.
  - Covered elsewhere: `mutators-mark-dirty.test.js`
- **W24** `tests/unit/npc-set-rep.test.js:29` — tautological assertion, low
  - Lets through: `setNpcRep` counting an interaction: the test holds the unstored read-only view of an unmet NPC, which `setNpcRep` never touches.
  - Fix: Re-read `getNPCState` after the call.
  - Covered elsewhere: none found; low because the method is for development builds only

### Phase 4: Job pay, late fees, and lost cargo

- **W25** `tests/unit/mission-manager.test.js:426` — assertion-free test, high; **proven**
  - Lets through: A cargo run from an older save pays out but leaves its cargo in the hold: `completeMission`'s untagged-cargo branch can lose its `removeCargoForMission` call, and this test, titled "removes legacy cargo", asserts only `success` (so does :246).
  - Fix: Assert the hold goes from 10 ore to 5 after completion.
  - Covered elsewhere: none found (`mission-cargo-removal.test.js` and `ship-manager.test.js` test the remover alone; `state-ownership-safety-net.integration.test.js` covers tagged cargo only)
- **W26** `tests/unit/mission-cost-pay.test.js:80` — tautological assertion, medium; caught: leaving docking fees out is caught by economy-balance.test.js; interest was not tried
  - Lets through: Docking fees or debt interest can drop out of `routeCostFloor`, underpaying every job: the expected pay here (also :93, and `routePay` in `mission-generator.test.js:51`) comes from the same `routeCostFloor`.
  - Fix: Pin `routeCostFloor` for one short route against a hand-computed fuel, docking, and interest sum.
  - Covered elsewhere: partly: "longer routes pay more" in the same file; `passenger-rebalance.test.js` reuses the function too
- **W27** `tests/property/cannibalize-invariants.property.test.js:35` — happy-path-only test, low
  - Lets through: cannibalizing refused every time; a refusal passes here and at :78.
  - Fix: Assert success when the donors have enough.
  - Covered elsewhere: property/check-matches-action.property.test.js:199
- **W28** `tests/property/docking-fee.property.test.js:19` — happy-path-only test, low
  - Lets through: a fee that ignores the discount; only 0 to base is checked.
  - Fix: Assert the exact fee.
  - Covered elsewhere: unit/docking-fee.test.js:43
- **W29** `tests/property/fence-pricing.property.test.js:71` — happy-path-only test, low
  - Lets through: a fence paying below the sale price for some stacks; only about 7 of 100 runs get a quote (measured once), and the rest assert nothing.
  - Fix: Draw positive outlaw standing and restricted imports, and count quotes.
  - Covered elsewhere: unit/trading-fence.test.js (examples)
- **W30** `tests/property/salvage-cargo-cap.property.test.js:8` — happy-path-only test, low
  - Lets through: salvage that adds nothing; only the upper limit is checked.
  - Fix: Assert the amount added.
  - Covered elsewhere: unit/salvage-cargo-cap.test.js:11, :109
- **W31** `tests/unit/apply-encounter-outcome.test.js:191` — happy-path-only test, low
  - Lets through: The floor at zero can be dropped; lines 191, 201, 211, and 223 are named "clamped to zero", but the damage is always less than a new ship has.
  - Fix: Start each resource below its cost and assert exactly 0.
  - Covered elsewhere: `outcome-taken-costs.test.js`, `survivable-damage.test.js`, `ship-manager.test.js`
- **W32** `tests/unit/cannibalize-system.test.js:7` — over-mocked test, low
  - Lets through: A wiring fault between `RepairManager` and the ship's state, because `updateShipCondition` is a stub.
  - Fix: Delete the file; the real-game version makes the same checks.
  - Covered elsewhere: `cannibalize-manager.test.js`, `critical-damage-delegation.test.js`
- **W33** `tests/unit/cargo-run-confiscation.test.js:70` — over-mocked test, low
  - Lets through: The job check can run before the cargo is taken, so no job fails; the fake game's `failMissionsDueToCargoLoss` does nothing, and only the call is asserted.
  - Fix: Delete the file, or use a real game and assert the job is in `failed`.
  - Covered elsewhere: `customs-cargo-confiscation.test.js`, `apply-encounter-outcome.test.js`
- **W34** `tests/unit/cargo-run-deadline.test.js:90` — assertion-free test, low
  - Lets through: An expired job can stop costing faction standing; the test named for the penalty asserts only that the job is in `failed`.
  - Fix: Assert traders standing fell by 2.
  - Covered elsewhere: the shared `failMission` in `mission-cargo-loss-penalties.test.js` (faction) and `mission-deadlines.test.js` (karma on expiry)
- **W35** `tests/unit/mission-completion-passenger.test.js:37` — assertion-free test, low
  - Lets through: Paying the flat fare instead of the satisfaction-adjusted one: it asserts only that credits rose.
  - Fix: Assert the exact pay, or delete it.
  - Covered elsewhere: `passenger-satisfaction.test.js`
- **W36** `tests/unit/mission-manager.test.js:866` — happy-path-only test, low
  - Lets through: Nothing it names: `completionBlocker` refuses every `fetch` and `intel` job as an unknown type, so the cargo, system, and target rules in the titles of :285, :866, :882, and :897 no longer exist.
  - Fix: Replace the four with one test that an unknown job type is refused with `game.mission.unknownType`.
  - Covered elsewhere: none found for the unknown-type reason
- **W37** `tests/unit/mission-manager.test.js:1034` — tautological assertion, low
  - Lets through: Pruning too much history: the expected length is counted from the already pruned list.
  - Fix: Assert the one remaining day is 95.
  - Covered elsewhere: `mission-saturation.test.js`
- **W38** `tests/unit/mission-manager.test.js:1075` — assertion-free test, low
  - Lets through: A board refresh that emits nothing: the title promises `MISSIONS_CHANGED`, which is never checked.
  - Fix: Drop the claim from the title.
  - Covered elsewhere: `mission-board-refresh-emission.test.js`
- **W39** `tests/unit/refuel-manager.test.js:244` — over-mocked test, low
  - Lets through: nothing a player can reach; it stubs validation and tank capacity to force a state that validation refuses.
  - Fix: delete it, or keep it knowingly as a test of the internal guard.
  - Covered elsewhere: not applicable
- **W40** `tests/unit/repair-all.test.js:94` — happy-path-only test, low, known
  - Lets through: a change from rounding up to rounding to nearest; 59.5 gives 60 either way.
  - Fix: use a cost whose fraction is below one half.
  - Covered elsewhere: the same file, :103 (by reading)

### Phase 5: What the job board offers

- **W41** `tests/unit/mission-board-refresh.test.js:24` — assertion-free test, high; **proven**
  - Lets through: `refreshMissionBoard` can pass 'safe' instead of the station's danger zone, so illegal-job odds, danger pay, and docking costs are wrong on the real board; the describe says "passes dangerZone" but the test asserts only that an array comes back.
  - Fix: Refresh over many days at a dangerous and a safe system and assert the illegal share differs, or compare the board with `generateMissionBoard` called with that zone.
  - Covered elsewhere: none found (`mission-generator.test.js` passes zones to the generator directly)
- **W42** `tests/unit/mission-generator.test.js:1272` — happy-path-only test, high; **proven**
  - Lets through: Cargo runs can be made priority by civilian standing instead of trader standing: every isolated priority test rolls 0.1, which makes only passenger jobs, and the mixed test at :1300 gives both factions 50.
  - Fix: Drive the board to cargo runs that pass the priority roll, then assert `priority` with traders at the threshold and civilians 0, and none the other way round.
  - Covered elsewhere: none found
- **W43** `tests/unit/mission-generator.test.js:259` — happy-path-only test, medium, known
  - Lets through: Legal cargo runs can be given the illegal quantity range: the 0.01 roll makes illegal cargo, so the `if` skips both assertions.
  - Fix: Use a roll that gives legal cargo and assert the good is legal before checking the range.
  - Covered elsewhere: partly: `cargo-run-constants.test.js` pins the numbers, not their use
- **W44** `tests/unit/passenger-rebalance.test.js:291` — happy-path-only test, medium; **proven**
  - Lets through: pricing every passenger fare as if it were day 0; the test asserts only that both fares are above 0. Checked by mutation: the whole suite still passed.
  - Fix: assert that the day 0 and day 15 fares differ (1494 and 1359 with this rng), or compare day 15 with a fare computed from that day's prices.
  - Covered elsewhere: none found for a nonzero day; day 0 fares are pinned in the same file
- **W45** `tests/unit/mission-board.test.js:22` — tautological assertion, low
  - Lets through: Losing the same-day cache: the board is seeded by day and system, so a regenerated board is equal.
  - Fix: Delete it.
  - Covered elsewhere: `mission-manager.test.js:1026`
- **W46** `tests/unit/mission-generator.test.js:280` — happy-path-only test, low, known
  - Lets through: Illegal cargo given the legal range: the 0.99 roll makes legal cargo, so nothing runs.
  - Fix: Delete it.
  - Covered elsewhere: same file, :622
- **W47** `tests/unit/mission-generator.test.js:326` — happy-path-only test, low
  - Lets through: Illegal runs without outlaw standing: the 0.99 roll makes legal cargo, so nothing runs.
  - Fix: Delete it.
  - Covered elsewhere: same file, :662
- **W48** `tests/unit/mission-generator.test.js:995` — assertion-free test, low
  - Lets through: A fare not cut for a saturated route: it checks only the flag, a positive number, and an integer (:924 checks only that a job exists).
  - Fix: Delete the reward claim or compare with an unsaturated fare.
  - Covered elsewhere: `passenger-rebalance.test.js`

### Phase 7: Prices, rumors, and bought intelligence

- **W49** `tests/unit/information-broker-coverage.test.js:158` — assertion-free test, high; **proven**
  - Lets through: a paid rumor that names any connected system, even the dearest, as the "cheap" one (`price < bestPrice` flipped or dropped in `generateRumor`); the regex accepts any good and any system, and also the generic fallback line.
  - Fix: for several days, compute each connected system's price for the rumor's good and assert the rumor's `systemId` has the lowest.
  - Covered elsewhere: none found (`rumor-event-reachability.test.js` checks only that the system is connected and isn't the player's own)
- **W50** `tests/unit/info-broker-manager.test.js:150` — assertion-free test, medium
  - Lets through: the Tanaka hint needing a sixth system (`>=` becoming `>`), or the manager not passing what the hint needs; `|| r.includes('Barnard')` is satisfied by ordinary price rumors. Probed: with the hint switched off, 9 of the 50 days still name Barnard's Star.
  - Fix: assert that some rumor includes 'Tanaka' at exactly 5 systems; the hint does name her.
  - Covered elsewhere: partly, `tests/unit/information-broker-coverage.test.js:176` (pure function, at 10 systems, not at the boundary)
- **W51** `tests/unit/info-broker-purchase-feedback.test.jsx:42` — assertion-free test, medium, known
  - Lets through: no Purchase button at all, or one renamed; the assertion sits inside `if (purchaseButtons.length > 0)`.
  - Fix: use `getAllByText('Purchase')` and drop the `if`.
  - Covered elsewhere: partly, the message in `tests/unit/success-message-follows-language.test.jsx`, and the button's presence at line 27 of the same file
- **W52** `tests/unit/info-broker-purchase-feedback.test.jsx:58` — assertion-free test, medium, known
  - Lets through: the options not refreshing on screen; besides the `if`, it counts calls to `listAvailableIntelligence`, which any re-render makes.
  - Fix: drop the `if` and assert the bought system's button now reads as current.
  - Covered elsewhere: none checked beyond the property test for the same panel
- **W53** `tests/unit/info-broker-purchase-feedback.test.jsx:119` — assertion-free test, medium
  - Lets through: removing the message reset from `handleTabSwitch`, so an old purchase message stays on screen; no message is ever raised before the switch, so the absence check always passes.
  - Fix: buy a rumor, see "Rumor purchased successfully", switch tabs, and assert it is gone.
  - Covered elsewhere: none found (`info-broker-panel-delegation.property.test.jsx` switches tabs but looks at no message)
- **W54** `tests/unit/intelligence-cleanup.test.js:24` — happy-path-only test, medium; **proven**
  - Lets through: removing the `SOURCES.ORBIT` exemption from `cleanupOldIntelligence`, so a system the player orbited but never docked at reads as never visited after 100 days; no entry here has a `source`.
  - Fix: add an entry with `source: ORBIT` past MAX_AGE and assert it stays.
  - Covered elsewhere: none found (`orbit-visit-tracking.test.js:124` ages the entry by hand and never runs the cleanup)
- **W55** `tests/unit/intelligence-reliability.test.js:160` — assertion-free test, medium
  - Lets through: dropping the day from the `intel_` seed, so the same goods are falsified every day; true prices differ between day 10 and day 20 anyway.
  - Fix: compare the sets of falsified goods between days, not the prices.
  - Covered elsewhere: partly, the rate test at line 17 fails if the fixed set of falsified goods falls outside its 5-15% band
- **W56** `tests/unit/intelligence-reliability.test.js:193` — assertion-free test, medium; **proven**
  - Lets through: dropping `systemId` from the `intel_` seed, so the broker falsifies the same goods in every system on a given day; true prices differ between systems anyway, as the test's own comment says.
  - Fix: compare which goods are off from `calculatePrice` in each system, over several days, and assert the sets differ.
  - Covered elsewhere: none found (`rolls-use-game-seed.test.js` covers the game seed only)
- **W57** `tests/unit/trading-manager-coverage.test.js:40` — assertion-free test, medium; **proven**
  - Lets through: `recalculatePricesForKnownSystems` passing the wrong inputs, such as empty market conditions, so remembered prices ignore the player's own buying and selling; the test checks only that each price is a positive number.
  - Fix: set a market condition, then assert the known prices equal `TradingSystem.calculateSystemPrices(system, day, events, conditions)` and differ from the prices without the condition.
  - Covered elsewhere: partly; balance-planning.test.js notices the active events and that a later day changes the prices, but nothing notices the market conditions
- **W58** `tests/unit/trading-market-recovery.test.js:164` — assertion-free test, medium; **proven**
  - Lets through: the same regression as trading-manager-coverage.test.js:40; the title says "using TradingSystem.calculatePrice", but the test checks only that prices are numbers other than 9999.
  - Fix: merge it into the exact-value test above and delete this one.
  - Covered elsewhere: partly, as above
- **W59** `tests/property/info-broker-utils-purity.property.test.js:15` — tautological assertion, low, known
  - Lets through: a wrong but steady priority, visit text, or order; the purity tests (:15, :44, :67, :124) compare two calls with the same input.
  - Fix: Delete the four; keep the tests from :166 on.
  - Covered elsewhere: the same file from :166
- **W60** `tests/property/upgrades-utils-purity.property.test.js:35` — assertion-free test, low
  - Lets through: wrong effect text; any array of strings passes.
  - Fix: Delete.
  - Covered elsewhere: unit/ship-effects-catalogue.test.js:55
- **W61** `tests/unit/game-trading.test.js:59` — tautological assertion, low, known
  - Lets through: `sellGood` edits the hold in place; the event carries a view, which is never the raw array.
  - Fix: Delete it.
  - Covered elsewhere: tests/unit/cargo-writes-replace-not-mutate.test.js
- **W62** `tests/unit/info-broker-manager.test.js:33` — assertion-free test, low
  - Lets through: any wrong positive price; one test asks for more than 0 and the other compares two identical calls.
  - Fix: delete both.
  - Covered elsewhere: tests/unit/information-broker-coverage.test.js:27, tests/unit/intel-npc-discount.test.js
- **W63** `tests/unit/info-broker-purchase-feedback.test.jsx:103` — assertion-free test, low, known
  - Lets through: the "error message" of its title never appearing; it asserts only that the button is disabled, inside the same `if`.
  - Fix: rename it for what it checks and drop the `if`.
  - Covered elsewhere: line 27 of the same file
- **W64** `tests/unit/orbit-visit-tracking.test.js:124` — tautological assertion, low
  - Lets through: Orbit-only entries not ageing: the test adds 1 to its own object and asserts that.
  - Fix: Call `incrementPriceKnowledgeStaleness` on an entry whose prices are null.
  - Covered elsewhere: `trading-market-recovery.test.js`, for entries with prices
- **W65** `tests/unit/price-locking-prevents-arbitrage.test.js:102` — happy-path-only test, low
  - Lets through: a jump that keeps the old system's prices; the test asserts only that the grain price is above 0.
  - Fix: assert that the locked prices equal the new system's calculated prices.
  - Covered elsewhere: `tests/integration/game-flow.integration.test.jsx` (failed when the re-lock was removed)
- **W66** `tests/unit/trade-restricted-badge.test.jsx:23` — tautological assertion, low
  - Lets through: any change to the game's zone check; the three tests call an `isRestrictedInZone` defined in the test.
  - Fix: delete the block.
  - Covered elsewhere: trading-restricted-goods.test.js, trade-restricted-badge-render.test.jsx
- **W67** `tests/unit/trade-restricted-hint-preference.test.jsx:35` — tautological assertion, low, known
  - Lets through: the panel writing `restrictedExplained` to localStorage as well as to the game; the spy is on `Storage.prototype`, which the tests' localStorage never uses, so the absence check can't fail.
  - Fix: assert `localStorage.getItem('restrictedExplained')` is null after the click.
  - Covered elsewhere: the preference itself is checked at line 34 of the same file

### Phase 8: Breakdowns, distress calls, and the Jump Warning

- **W68** `tests/unit/mechanical-failure-panel.test.jsx:279` — assertion-free test, high; **proven**
  - Lets through: the Emergency Restart and Jury-Rig cards showing each other's success chance (50% and 75%); every query is `getAllByText(...).length > 0` over the whole panel, and `/5%/` even matches the "75%" chance.
  - Fix: scope to each card with `within(...)` and assert the exact text of its success-rate, wear, credits, and delay rows.
  - Covered elsewhere: none found for the chances; the wear and days in the outcome lines are pinned by line 322 of the same file
- **W69** `tests/unit/danger-warning-dialog.test.jsx:176` — assertion-free test, medium; caught: showing the pirate chance is caught, but only because the number then appears twice
  - Lets through: The Jump Warning can show the wrong customs chance (for example the pirate chance); this test checks only the description line, and line 168 only counts two or more percentages.
  - Fix: Inside the Customs Inspections block, assert the percentage equals `game.previewEncounterChances(id).inspectionChance`, in a system where it differs from the pirate chance.
  - Covered elsewhere: the number itself in `ui-game-reads-safety-net.integration.test.jsx`; its display in this dialog, none found
- **W70** `tests/unit/mechanical-failure.test.js:51` — assertion-free test, medium; caught: caught by a property test, but only when it happens to draw the exact threshold
  - Lets through: `>=` becoming `>` in `_rollFailure`, so a hull at exactly 50% can breach. Probed: the only day tried (10) rolls 0.87 against a 0.10 chance, so the result is null whichever comparison is used.
  - Fix: set the day to one whose roll is under every CHANCE, and assert null at the threshold and a failure one point below, for all three systems.
  - Covered elsewhere: partly, by chance only: `tests/property/mechanical-failure-thresholds.property.test.js` seldom draws the exact threshold together with a low roll
- **W71** `tests/integration/service-panel-discounts.integration.test.jsx:50` — assertion-free test, low, known
  - Lets through: a refuel panel that hides its discount; the test returns early because no NPC discounts fuel. The test at :68 passes for the same reason.
  - Fix: delete both, with the dead `beforeEach` branch.
  - Covered elsewhere: refuel-npc-discount.test.js, refuel-discount-slider-max.test.jsx
- **W72** `tests/integration/system-panel-danger-warning.integration.test.jsx:462` — assertion-free test, low
  - Lets through: wrong odds in the dialog; any text ending in "%" passes.
  - Fix: delete, or assert the two values.
  - Covered elsewhere: danger-warning-dialog.test.jsx:117 and :148 (pirate odds)
- **W73** `tests/integration/system-panel-danger-warning.integration.test.jsx:551` — assertion-free test, low
  - Lets through: a crash of the warning on missing ship condition; nothing is removed from the ship, so it repeats the first test in the file.
  - Fix: delete (the save loader fills missing conditions).
  - Covered elsewhere: save-field-defaults-safety-net.integration.test.js for the missing data
- **W74** `tests/property/danger-warning-system.property.test.jsx:68` — happy-path-only test, low
  - Lets through: the warning missing for a dangerous zone; two random systems can be jumped between in about 2 of 100 runs even with a full tank (measured; some batches had none), and the rest assert nothing.
  - Fix: Draw the destination from the connected neighbours of the current system.
  - Covered elsewhere: integration/system-panel-danger-warning.integration.test.jsx (one jump per zone)
- **W75** `tests/property/danger-warning-system.property.test.jsx:107` — happy-path-only test, low
  - Lets through: a warning shown for safe systems; same unreachable jump button.
  - Fix: Draw connected pairs.
  - Covered elsewhere: integration/system-panel-danger-warning.integration.test.jsx:105
- **W76** `tests/property/danger-warning-system.property.test.jsx:142` — happy-path-only test, low
  - Lets through: a far system classed as safe; it always tests the same first distant system, reachable in about 1 of 100 runs.
  - Fix: Assert getDangerZone directly over all distant systems.
  - Covered elsewhere: property/danger-zone-classification.property.test.js
- **W77** `tests/property/danger-warning-system.property.test.jsx:238` — happy-path-only test, low
  - Lets through: a wrong percentage in the dialog; the jump is rarely possible, and the cargo it builds uses field names the game does not have.
  - Fix: Delete.
  - Covered elsewhere: unit/danger-warning-dialog.test.jsx:117, :148, :169
- **W78** `tests/property/danger-warning-system.property.test.jsx:319` — happy-path-only test, low
  - Lets through: the cargo risk line missing; about 3 of 100 runs reach the dialog.
  - Fix: Delete, or start from a neighbour of the target.
  - Covered elsewhere: unit/danger-warning-dialog.test.jsx:268
- **W79** `tests/property/danger-warning-system.property.test.jsx:364` — happy-path-only test, low
  - Lets through: the engine risk line missing; same start systems, about 3 of 100 runs.
  - Fix: Delete.
  - Covered elsewhere: unit/danger-warning-dialog.test.jsx:200-230
- **W80** `tests/property/danger-warning-system.property.test.jsx:404` — happy-path-only test, low
  - Lets through: a warning without its proceed or cancel button; rarely opened.
  - Fix: Delete.
  - Covered elsewhere: unit/danger-warning-dialog.test.jsx:66
- **W81** `tests/property/danger-warning-system.property.test.jsx:448` — happy-path-only test, low
  - Lets through: a warning without its close button; rarely opened.
  - Fix: Delete.
  - Covered elsewhere: unit/danger-warning-dialog.test.jsx:51
- **W82** `tests/property/danger-warning-system.property.test.jsx:543` — happy-path-only test, low
  - Lets through: a crash in the dialog when faction data is empty; the dialog rarely opens.
  - Fix: Render the dialog directly with empty faction data.
  - Covered elsewhere: none found for empty factions, a state the game does not produce
- **W83** `tests/property/engine-failure-repair-options.property.test.js:204` — assertion-free test, low
  - Lets through: a life support failure that costs nothing; only checks that costs exists.
  - Fix: Assert costs.lifeSupport.
  - Covered elsewhere: unit/mechanical-failure.test.js:128
- **W84** `tests/property/fuel-cost-display.property.test.js:17` — tautological assertion, low
  - Lets through: a wrong fuel formula; it compares validateJump with the function validateJump itself calls.
  - Fix: Delete.
  - Covered elsewhere: unit/fuel-cost-display.test.js and property/whole-fuel-jump-cost.property.test.js
- **W85** `tests/unit/base-manager-seeded-random-gaps.test.js:89` — assertion-free test, low
  - Lets through: A change to the hash or generator that re-rolls every seeded game; the tests compare two generators with the same seed, or check only the range.
  - Fix: Pin the first few `next()` values for one seed.
  - Covered elsewhere: no pinned value found in the files that use `SeededRandom`; tests that rely on a seed's outcome, such as `arrival-flag.test.js`, may fail by chance
- **W86** `tests/unit/danger-manager-coverage.test.js:45` — assertion-free test, low
  - Lets through: The distance rule can be inverted, because both possible answers are accepted, inside an `if` that skips silently.
  - Fix: Assert "contested" for a named near system and "dangerous" for a named far one.
  - Covered elsewhere: `ui-game-reads-safety-net.integration.test.jsx` (exact counts per zone), `danger-zone-classification.property.test.js`
- **W87** `tests/unit/distress-manager.test.js:457` — happy-path-only test, low
  - Lets through: the loot text claims parts were taken aboard with a full hold in any words but "salvaged".
  - Fix: Assert on the whole outcome screen with a full hold: the "nothing salvaged" message shows.
  - Covered elsewhere: salvage limits in tests/unit/salvage-cargo-cap.test.js; the wording itself, none found

### Phase 9: Pirates and customs

- **W88** `tests/unit/negotiation-manager.test.js:444` — happy-path-only test, high, known
  - Lets through: Kidnapping can stop happening altogether: this seed kidnaps today, but the `else` accepts ship damage as well.
  - Fix: Pass an rng rolling just under and just over the 0.8 weight and assert each branch without an `if`.
  - Covered elsewhere: none found (`passenger-cargo-pirate.test.js` hides it behind an `if` too, and is also a known item)
- **W89** `tests/unit/negotiation-manager.test.js:477` — happy-path-only test, high; **proven**
  - Lets through: Pirates can target the wrong passenger: with the sort by kidnap weight dropped or reversed, the refugee is the target, this seed's roll (0.38) is over their 0.15, the ship is damaged instead, and the `if` skips the only assertion.
  - Fix: Pass an rng whose roll is 0 and assert `kidnappedPassengerId` is `p_wealthy`, with no `if`.
  - Covered elsewhere: none found (`passenger-cargo-pirate.test.js` "should prefer highest-value passenger" has the same `if` and fails to catch it the same way, at roll 0.56)
- **W90** `tests/unit/passenger-cargo-pirate.test.js:252` — happy-path-only test, high; **proven**
  - Lets through: reversing the kidnap sort, so pirates pick the least valuable passenger; this seed rolls 0.56, a refugee's chance is 0.15, so nobody is taken and the `if` skips the assertion. Checked by mutation: the whole suite still passed.
  - Fix: drop the `if` and assert that `kidnappedPassengerId` is `wealthy-1` for this seed.
  - Covered elsewhere: none found (`negotiation-manager.test.js:477` has the same `if` guard)
- **W91** `tests/unit/combat-manager-coverage.test.js:128` — assertion-free test, medium; **proven**
  - Lets through: A failed evasion, a won or lost Return Fire, or a failed distress call can charge more hull than the panel previews (for example Return Fire's 30% for a failed evasion); lines 128, 180, 190, and 221 assert only that `costs.hull` is defined, and the resolvers compute it separately from `getCombatHullDamage()`, which feeds the panels.
  - Fix: Assert each resolver's `costs.hull` equals the matching `getCombatHullDamage()` figure, and pin the four base values.
  - Covered elsewhere: partly, `ship-loss-triggers.test.js` (damage must be enough to lose a ship at that hull, so it catches too little, not too much); the property tests assert only `> 0`
- **W92** `tests/unit/inspection-rules-ui-matches-game.test.js:42` — tautological assertion, medium
  - Lets through: a panel getting its own rule for what is RESTRICTED; "panels agree with the game" calls no panel code, only an adapter defined in the test over `isRestrictedStack` and `isRestrictedGood`, the same functions the managers call. The same holds for the fence test at line 65.
  - Fix: compare what `calculateInspectionAnalysis` returns, or the panel's marks, with what `removeRestrictedCargo` removes.
  - Covered elsewhere: partly, `tests/unit/inspection-panel-utils.test.js:98` and `tests/unit/inspection-cooperate-preview.test.jsx`, for a few goods
- **W93** `tests/property/combat-modifier-application.property.test.js:17` — assertion-free test, low
  - Lets through: quirks and upgrades having no effect on combat; no outcome is compared with that of an unmodified ship.
  - Fix: Delete.
  - Covered elsewhere: unit/combat-manager-coverage.test.js:139-152 and combat-odds.test.js:125
- **W94** `tests/property/combat-modifier-application.property.test.js:134` — tautological assertion, low, known
  - Lets through: karma having no effect on combat (XXX at :153).
  - Fix: Delete.
  - Covered elsewhere: unit/combat-odds.test.js:125
- **W95** `tests/property/combat-resolution-outcomes.property.test.js:18` — happy-path-only test, low
  - Lets through: a wrong success reward for Return Fire or Distress Call; the seed never varies, and that roll failed both at every threat and karma tried with a quirk-free ship.
  - Fix: Generate the day so that both branches occur.
  - Covered elsewhere: unit/combat-manager-coverage.test.js:180-217
- **W96** `tests/property/inspection-outcomes.property.test.js:416` — happy-path-only test, low
  - Lets through: a missing hidden-cargo penalty; day, system, and seed never vary, and that one roll at Sol does not find the cargo (measured).
  - Fix: Generate the day, or delete.
  - Covered elsewhere: unit/inspection-manager.test.js:175-215
- **W97** `tests/property/negotiation-outcomes.property.test.js:21` — happy-path-only test, low
  - Lets through: wrong costs on a successful counter-proposal or medicine claim; the one fixed roll fails both at every karma tried.
  - Fix: Generate the day so that both branches occur.
  - Covered elsewhere: unit/negotiation-manager.test.js:104-236
- **W98** `tests/property/negotiation-outcomes.property.test.js:173` — tautological assertion, low, known
  - Lets through: karma having no effect on negotiation (XXX at :191).
  - Fix: Delete.
  - Covered elsewhere: unit/combat-odds.test.js:155 (the odds shown)
- **W99** `tests/unit/combat-manager-coverage.test.js:361` — assertion-free test, low
  - Lets through: `resolveCombatChoice` can send a choice to the wrong resolver; lines 361, 370, and 378 check only that `success` exists.
  - Fix: Assert something only that resolver returns, such as its `descriptionKey` prefix.
  - Covered elsewhere: `combat-resolution-outcomes.property.test.js`
- **W100** `tests/unit/inspection-manager.test.js:271` — assertion-free test, low
  - Lets through: Alpha Centauri losing its core multiplier; the first day with a roll under 0.2 is used. Probed: that is day 1, which rolls 0.038, so the safe zone's 0.15 finds the cargo too.
  - Fix: require `rng >= 0.15 && rng < 0.2`, as the Sol test above it does.
  - Covered elsewhere: tests/unit/inspection-rules.test.js
- **W101** `tests/unit/inspection-panel-utils.test.js:87` — tautological assertion, low
  - Lets through: nothing further; "backward compatibility without cargo item" exercises the branch of an adapter defined in the test, not a parameter of any `src` function.
  - Fix: delete it, and call the two shared functions directly in the rest of the block.
  - Covered elsewhere: tests/unit/inspection-rules.test.js
- **W102** `tests/unit/negotiation-outcomes.test.js:58` — happy-path-only test, low
  - Lets through: A cost field nothing applies on a failed medicine claim with medicine aboard: the empty hold takes only the no-medicine path, whose costs are always empty.
  - Fix: Add medicine to the hold.
  - Covered elsewhere: `negotiation-manager.test.js`
- **W103** `tests/unit/passenger-cargo-pirate.test.js:228` — happy-path-only test, low, known
  - Lets through: a kidnapping that never happens; the `if` skips the assertion.
  - Fix: drop the `if`, since this seed always kidnaps.
  - Covered elsewhere: `tests/unit/negotiation-manager.test.js:429` (by reading)
- **W104** `tests/unit/pirate-panel-escalated.test.js:14` — tautological assertion, low
  - Lets through: removing `disabled={escalated}` from Negotiate; both tests only look for text in the source file.
  - Fix: delete the file.
  - Covered elsewhere: `tests/integration/app-encounter-restore.integration.test.jsx`, `tests/integration/app-open-encounter-safety-net.integration.test.jsx` (both failed when it was removed)

### Phase 10: Story events and economic events

- **W105** `tests/unit/event-conditions.test.js:168` — happy-path-only test, medium
  - Lets through: `hull_below` always returns true, so the hull damage warning story (`cond_hull_damage`) can show on an undamaged ship; only the true case is tested.
  - Fix: Add hull equal to the value and hull above it, both expecting false.
  - Covered elsewhere: none found by name
- **W106** `tests/unit/game-events.test.js:584` — happy-path-only test, medium; caught: caught by balance-bots.test.js, which says nothing about why
  - Lets through: `updateEvents` starts at most one event per day in total instead of one per type; the title promises different types on different systems, but only the mining strike is asserted, and it is the only event that day produces (confirmed by running it).
  - Fix: Pin a day on which two types roll under their chances on two systems, and assert both events.
  - Covered elsewhere: none found
- **W107** `tests/unit/game-events.test.js:724` — assertion-free test, medium
  - Lets through: an expired event keeps blocking its system for the rest of that update; the test only checks the old event is gone, and Sol rolls nothing on that day (confirmed by running it).
  - Fix: Put the expired event on system 15 on day 1, where a mining strike rolls, and assert the new strike is there.
  - Covered elsewhere: none found (the test at :701 puts the expired event on a different system)
- **W108** `tests/property/zone-specific-encounter-rates.property.test.js:59` — tautological assertion, low
  - Lets through: inspections ignoring the zone; it checks only config constants.
  - Fix: Delete.
  - Covered elsewhere: property/inspection-probability-scaling.property.test.js:48
- **W109** `tests/unit/economic-events-lifecycle.test.js:117` — tautological assertion, low
  - Lets through: nothing extra; `endDay` is compared with `currentDay + (endDay - currentDay)`.
  - Fix: Remove the line; the range checks above it are the test.
  - Covered elsewhere: same file :86
- **W110** `tests/unit/event-conditions.test.js:141` — happy-path-only test, low
  - Lets through: `karma_below` always returns true; no authored story uses it today.
  - Fix: Add a false case at the exact value.
  - Covered elsewhere: none found
- **W111** `tests/unit/event-engine.test.js:511` — tautological assertion, low
  - Lets through: the game seeds event rolls from something unstable; the test supplies both identical generators itself.
  - Fix: Delete it.
  - Covered elsewhere: tests/unit/encounter-trigger-manager.test.js
- **W112** `tests/unit/game-events.test.js:422` — assertion-free test, low
  - Lets through: ineligible systems get events; the result is empty on that day (confirmed), so the loop checks nothing.
  - Fix: Delete it.
  - Covered elsewhere: same file :477 and :546
- **W113** `tests/unit/narrative-event-cooldown.test.js:77` — happy-path-only test, low, known
  - Lets through: An event firing again elsewhere during its cooldown is caught, but no result at all passes unseen through `if (result)`.
  - Fix: Assert `result` is null.
  - Covered elsewhere: `event-engine.test.js` ("should skip events on cooldown")

### Phase 11: Quests, achievements, and the ending

- **W114** `tests/unit/achievements.test.js:165` — assertion-free test, high; caught: a misspelled path is caught by event-lists-cover-reads.test.js
  - Lets through: A misspelled path such as `stats.creditEarned` in `achievements-data.js` passes, because only the part before the first dot is checked; `resolveStatPath` then returns 0 and those achievements never unlock.
  - Fix: For each achievement, set the state behind its path to the target and assert that `checkAchievements()` unlocks that id.
  - Covered elsewhere: none found for exploration, trading, social, danger, or moral; `survival_1` is covered in the same file
- **W115** `tests/unit/achievements.test.js:192` — happy-path-only test, high; **proven**
  - Lets through: `_resolveComputed` can stop counting trusted NPCs or danger encounters (wrong flag shape, wrong rep threshold), so all 8 social and danger achievements never unlock; lines 192 and 199 check only a new game, where the answer is 0, which is also the "can't resolve" fallback.
  - Fix: With two NPCs at `TRUSTED_MIN` and one just below, and several danger flags set, assert the exact counts, and that `social_1` and `danger_1` unlock at their targets.
  - Covered elsewhere: none found (`epilogue.test.js` counts trusted NPCs through different code)
- **W116** `tests/unit/end-credits.test.jsx:16` — happy-path-only test, high; **proven**
  - Lets through: `EndCredits` stops handling `animation.onfinish`, so credits left to scroll to the end never call `onCreditsComplete` and the player stays on a blank screen instead of reaching the colony; every test leaves by Skip.
  - Fix: Keep the object the fake `animate` returns, call its `onfinish()` inside `act`, and expect `onCreditsComplete` once.
  - Covered elsewhere: none found (all other `Element.prototype.animate` fakes, including `app-endgame-flow.integration.test.jsx`, set `onfinish: null` and never fire it)
- **W117** `tests/unit/quest-dialogue-rewards.test.js:45` — over-mocked test, high; **proven**
  - Lets through: deleting `addShipUpgrade(rewards.upgrade)` from the quest reward code, so the Tanaka quest never installs the Range Extender or the Advanced Sensors; the test only sees a mock `claimStageRewards` called. Checked by mutation: the whole suite still passed.
  - Fix: run the choice on a real game at stage 5 and assert `ship.upgrades` contains `range_extender`; do the same for stage 2 and `advanced_sensors`.
  - Covered elsewhere: none found (`slice-owner-writes.test.js:201` calls the capability directly, not the reward path)
- **W118** `tests/unit/end-credits.test.jsx:86` — over-mocked test, medium; **proven**
  - Lets through: `handleTogglePause` changes the button label but no longer calls `anim.pause()`/`anim.play()`, so the credits keep scrolling while the button says Play.
  - Fix: Keep the fake animation and assert `pause` was called once, then `play` once on resume.
  - Covered elsewhere: none found (the label is covered, the pausing is not)
- **W119** `tests/unit/epilogue.test.js:57` — assertion-free test, medium; **proven**
  - Lets through: a neutral captain gets the wrong reputation paragraph, for example "remember you" or the bad-karma one; only the section's existence is checked, and no test selects `epilogue.reputation.free` (karma below -50).
  - Fix: Assert the text equals `t('epilogue.reputation.default')`, and add karma -51 expecting `epilogue.reputation.free`.
  - Covered elsewhere: none found
- **W120** `tests/unit/epilogue.test.js:91` — happy-path-only test, medium; **proven**
  - Lets through: `generateStats` swaps or drops credits earned, cargo hauled or jumps completed; the fixture sets all three and none is asserted.
  - Fix: Compare the whole result with `toEqual`.
  - Covered elsewhere: none found (`stats-snapshot.test.js` tests another function; `epilogue-credits-phase.test.jsx` stubs `getEpilogueStats`)
- **W121** `tests/unit/tanaka-supply-runs.test.js:162` — happy-path-only test, medium; **proven**
  - Lets through: `daysSince < COOLDOWN_DAYS` becoming `<=` in `canContributeSupply`, so the player waits 8 days when the dialogue says 7; the cases use 5, 10, and 8 days.
  - Fix: assert false at `COOLDOWN_DAYS - 1` and true at exactly `COOLDOWN_DAYS`.
  - Covered elsewhere: none for the boundary; check-matches-action.property.test.js compares the check with the action, which calls the same check
- **W122** `tests/unit/tanaka-supply-runs.test.js:361` — happy-path-only test, medium, known
  - Lets through: a middling-reputation thank-you line that names electronics or medicine when the other good was donated; the loop tries reputation 0, 30, 60, and 100, which reach only the low and high lines.
  - Fix: add `REPUTATION_BOUNDS.NEUTRAL_MID` to the loop, or check all six `research_supply.line.*` messages directly.
  - Covered elsewhere: none found
- **W123** `tests/unit/pavonis-run.test.jsx:95` — over-mocked test, low, known
  - Lets through: the component starting to save on confirm; the component never receives the `markDirty` spy, so it cannot be called.
  - Fix: delete it.
  - Covered elsewhere: none found; low because an extra save there does no harm
- **W124** `tests/unit/quest-manager-gaps.test.js:56` — assertion-free test, low; **proven**
  - Lets through: deleting the karma reward branch; no stage of the real quest has a karma reward, so the assertion never runs. Checked by mutation: the whole suite still passed.
  - Fix: register a small quest with `rewards: { karma: 5 }` and assert the player's karma, or delete the unused branch and this test.
  - Covered elsewhere: none found; low because no current quest pays karma

### Phase 12: Conversations and what they unlock

- **W125** `tests/unit/dialogue-faction-karma-integration.test.js:197` — assertion-free test, high, known
  - Lets through: Whisper's "Any intel on outlaw activities?" choice never appears for a Friendly captain trusted by the authorities; standing is 15 here, so only the else branch (choice absent) runs. Confirmed by running the setup.
  - Fix: `setNpcRep('whisper_sirius', FRIENDLY_MIN)` and assert the choice is present; assert it absent one point below, with no `if`.
  - Covered elsewhere: none found
- **W126** `tests/property/dialogue-dynamic-text.property.test.js:14` — assertion-free test, medium, known
  - Lets through: a node that throws when shown, since the throw is swallowed (XXX at :68).
  - Fix: Remove the catch.
  - Covered elsewhere: partly in unit/npc-dialogue-greetings.test.js
- **W127** `tests/property/dialogue-dynamic-text.property.test.js:85` — assertion-free test, medium
  - Lets through: NPC text that changes between two reads at the same reputation; the same catch swallows the comparison.
  - Fix: Remove the try/catch.
  - Covered elsewhere: none found
- **W128** `tests/property/dialogue-dynamic-text.property.test.js:129` — assertion-free test, medium
  - Lets through: an NPC line that comes out empty or not a string at some reputation; the assertions sit inside a try whose bare catch continues, so their own failures are swallowed.
  - Fix: Remove the try/catch: all nodes can be shown without a throw (measured at one reputation for each NPC).
  - Covered elsewhere: partly, for some greetings, in unit/npc-dialogue-greetings.test.js
- **W129** `tests/property/dialogue-reputation-timing.property.test.js:14` — assertion-free test, medium
  - Lets through: paying a choice's reputation after the next line is built, so the player reads a stale tier and stale gated choices; no greeting choice of any NPC carries a repGain (measured for all 12 at every reputation), so the property returns before any assertion.
  - Fix: Start from a node whose choices have a repGain (tanaka_barnards about_work), on a fresh game per run, and assert at least one was found.
  - Covered elsewhere: the gain itself in unit/game-dialogue-coverage.test.js:191 and dialogue-rep-once.test.js; the order: none found (dialogue-edge-cases.test.js:248 is guarded and compares only the tier)
- **W130** `tests/property/dialogue-reputation-timing.property.test.js:81` — assertion-free test, medium
  - Lets through: evaluating the next node's choice conditions with the old reputation; Chen's greeting has no repGain choice, so it always returns early.
  - Fix: Merge into the replacement for :14, with a gain that crosses a choice's threshold.
  - Covered elsewhere: none found
- **W131** `tests/unit/dialogue-edge-cases.test.js:260` — tautological assertion, medium
  - Lets through: the reply after a reputation-changing choice carries the old tier; tiers have `id`, `min` and `max` but no `name`, so this compares undefined with undefined, and 0 to 3 stays in Neutral anyway.
  - Fix: Start one point below Warm, take the +3 choice, and expect `reputationTier.id` to be `'warm'`, without the `if`.
  - Covered elsewhere: none found; `tests/property/dialogue-reputation-timing.property.test.js:74` and `dialogue-navigation.property.test.js:135` compare the same missing `.name`
- **W132** `tests/unit/faction-karma-conditions.test.js:84` — happy-path-only test, medium; **proven**
  - Lets through: `hasMixedReputation` returns true for everyone, or checks only one side, so Whisper offers the "all kinds" conversation to any Warm captain.
  - Fix: Add the cases with only the high faction and only the low faction in range, both expecting false.
  - Covered elsewhere: none found
- **W133** `tests/integration/dialogue-panel-lifecycle.integration.test.jsx:146` — assertion-free test, low
  - Lets through: a loading flash when a dialogue ends; the title's text is never queried. The tests at :92 and :195 do query "Loading dialogue...", which no longer exists in `src/`, so their absence checks always pass.
  - Fix: delete :146, and drop the two dead queries.
  - Covered elsewhere: the closing behaviour at :125; no loading text exists to regress
- **W134** `tests/integration/dialogue-tips.integration.test.jsx:100` — happy-path-only test, low, known
  - Lets through: tip choices shown for an NPC who has no tips; Okonkwo has tips, but his tree has no tip choice, so the absence check can't fail.
  - Fix: delete.
  - Covered elsewhere: tip-availability-rules.property.test.js
- **W135** `tests/property/dialogue-dynamic-text.property.test.js:171` — assertion-free test, low, known
  - Lets through: nothing it names: the branch for static text is never reached (XXX at :198), as every node has a textKey or a function.
  - Fix: Delete.
  - Covered elsewhere: unit/dialogue-text-keys.test.js for keyed text
- **W136** `tests/property/dialogue-file-size-constraint.property.test.js:12` — happy-path-only test, low
  - Lets through: tanaka-dialogue.js (685 lines) or yumi-tanaka.js passing the 700-line limit; the fixed list leaves them out.
  - Fix: Read the directory instead of a list.
  - Covered elsewhere: none found; not visible to players
- **W137** `tests/property/tip-pool-membership.property.test.js:58` — assertion-free test, low
  - Lets through: a tip offered by an NPC with none; every NPC has tips, so it, :84, and tip-availability-rules:146 never run their check.
  - Fix: Delete all three, unless an NPC without tips is planned.
  - Covered elsewhere: none found; no player can reach it now
- **W138** `tests/unit/faction-karma-conditions.test.js:51` — happy-path-only test, low
  - Lets through: the outlaw or civilian standing threshold drops below 50, so Whisper and Vasquez make their "connections" and "helping folks" remarks too early.
  - Fix: Add the 49 case expecting false, as `isTrustedByAuthorities` has.
  - Covered elsewhere: true case only, `tests/unit/vasquez-whisper-coverage.test.js`
- **W139** `tests/unit/game-dialogue-coverage.test.js:83` — assertion-free test, low
  - Lets through: `showDialogue('ask_tip')` shows the wrong text instead of a tip, or a node's flags are not set; only definedness is checked.
  - Fix: Assert the text is one of the NPC's tips, and that showing a flagged node adds the flag to the NPC.
  - Covered elsewhere: not confirmed
- **W140** `tests/unit/game-dialogue-coverage.test.js:97` — assertion-free test, low, known
  - Lets through: `questProgress` missing for NPCs with quests; Chen has none, so the `if` never runs.
  - Fix: Delete it, or use Tanaka without the `if`.
  - Covered elsewhere: tests/integration/dialogue-quest-progress.integration.test.jsx
- **W141** `tests/unit/game-dialogue-coverage.test.js:103` — assertion-free test, low
  - Lets through: choices whose condition is false are shown; the test only checks each choice has an index and text.
  - Fix: Delete it.
  - Covered elsewhere: tests/property/dialogue-choice-filtering.property.test.js
- **W142** `tests/unit/game-dialogue-coverage.test.js:179` — assertion-free test, low
  - Lets through: choices stop paying reputation; no choice in Chen's greeting has a gain, so the body never runs (confirmed).
  - Fix: Delete it; the Tanaka test below it does the job.
  - Covered elsewhere: same file :191, tests/unit/dialogue-rep-once.test.js
- **W143** `tests/unit/game-npcs-coverage.test.js:22` — assertion-free test, low
  - Lets through: hidden NPCs listed without their flag; the flags used do not exist (the real ones are `tanaka_met` and `post_credits`), Sol has no hidden NPC, and `>=` holds for equal lists.
  - Fix: Use Tanaka at Barnard's Star, absent without `tanaka_met` and present with it.
  - Covered elsewhere: tests/unit/npcs-present-facade.test.js
- **W144** `tests/unit/npc-dialogue-greetings.test.js:108` — over-mocked test, low
  - Lets through: A broken loan or repayment behind the dialogue: this and its siblings (:131, :165, :208, :416) assert the value their own stub returns.
  - Fix: Run the choice on a real game.
  - Covered elsewhere: `npc-loan-conversation.test.js`
- **W145** `tests/unit/npc-dialogue-greetings.test.js:698` — assertion-free test, low
  - Lets through: Every reputation level getting the same supply thanks (:698, :705, :712 check only for a non-empty string).
  - Fix: Delete the three.
  - Covered elsewhere: `tanaka-dialogue-progression.test.js`
- **W146** `tests/unit/npc-dialogue-greetings.test.js:806` — assertion-free test, low
  - Lets through: Vasquez's loan or storage choice vanishing: `if (loanChoice)` and `if (storageChoice)` (:817) pass when it is missing.
  - Fix: Delete both.
  - Covered elsewhere: `npc-loan-conversation.test.js`, `storage-dialogue.test.js`
- **W147** `tests/unit/station-menu-npc-integration.test.jsx:39` — assertion-free test, low
  - Lets through: an empty PEOPLE section shown at a station with nobody there, once every station has an NPC, because `if (systemWithoutNPCs)` then skips the assertion silently; such systems exist today, so it does assert now.
  - Fix: assert that the system was found, then drop the `if`.
  - Covered elsewhere: none found, but the test works with today's data

### Phase 13: Jumping with a panel open

- **W148** `tests/integration/panel-animation-hide.integration.test.jsx:144` — assertion-free test, high, known; **proven**
  - Lets through: deleting `setActivePanel(null)` from `handleJumpStart` in `src/App.jsx`, so a trade panel left open at a jump comes back at the next dock.
  - Fix: open Trade, open Routes, pick the connected system, jump with a held animator, finish it, dock again, and assert `#trade-panel` is absent.
  - Covered elsewhere: none found (no other test clicks Jump in `<App>` with a station panel open)
- **W149** `tests/integration/panel-animation-hide.integration.test.jsx:280` — assertion-free test, high, known; **proven**
  - Lets through: the same `handleJumpStart` regression; the jump is behind `if (jumpBtn)`, and its inner `waitFor` is not awaited either.
  - Fix: merge into the replacement for :144.
  - Covered elsewhere: none found
- **W150** `tests/integration/encounter-buffering.integration.test.jsx:270` — happy-path-only test, medium; **proven**
  - Lets through: deleting `starmapRef.current.deselectStar()` from `handleJumpComplete` in `src/App.jsx`, so the destination keeps its selection ring after arrival; the title says "deselect star" but only the panel's absence is asserted.
  - Fix: assert the mock star's `selectionRing.visible` is true during the held jump and false after it (that file's sprite is already a real Three.js one).
  - Covered elsewhere: none found for the ring; the panel half is covered here
- **W151** `tests/integration/trade-panel-animation-hide.integration.test.jsx:36` — assertion-free test, medium
  - Lets through: App leaving the trade panel or station up during and after a jump; none of the file's seven tests docks or opens a panel, and they call `game.executeJump` directly, so they mostly recheck the coordinator's `success` (tests at 36, 65, 95, 125, 156, 197, 225).
  - Fix: delete the file once the :144 replacement above exists; keep nothing but the HUD check at :225 if wanted.
  - Covered elsewhere: jump results in jump-execution-safety-net.integration.test.js; panel hiding: none found
- **W152** `tests/property/system-panel.property.test.jsx:90` — tautological assertion, medium
  - Lets through: a dock button appearing on the system panel; it looks for "Dock at Station", which is not in the English catalog, so the absence always holds.
  - Fix: Query the button by the label the catalog has now, or delete.
  - Covered elsewhere: none found
- **W153** `tests/property/system-panel.property.test.jsx:170` — tautological assertion, medium
  - Lets through: the same dock button on the panel of another system; same dead text (assertion at :205, in the test that starts above it).
  - Fix: Drop this line, or use the current label.
  - Covered elsewhere: none found
- **W154** `tests/unit/mobile-station-auto-clear.test.js:8` — happy-path-only test, medium
  - Lets through: On a phone the system panel can stay selected after docking: with the check inverted to `!isMobile`, or `handleCloseSystemPanel` no longer clearing the id, the lazy regex still matches `setViewingSystemId(null)` in another handler further down `App.jsx`.
  - Fix: Render the app with a phone `matchMedia`, open a system panel, press Dock, and assert the panel is not there after undocking.
  - Covered elsewhere: none found; the regex does catch outright removal of the line
- **W155** `tests/integration/encounter-resolution.integration.test.jsx:164` — assertion-free test, low
  - Lets through: a surrender that costs the player nothing; "should apply game state changes" asserts only that the state is defined.
  - Fix: compare cargo and credits before and after the surrender.
  - Covered elsewhere: encounter-outcome-safety-net.integration.test.jsx, app-open-encounter-safety-net.integration.test.jsx:154
- **W156** `tests/integration/hud-animation-state.integration.test.jsx:69` — assertion-free test, low
  - Lets through: a HUD fuel readout that ignores a jump; the HUD is rendered but only `getState()` is read. The time test at :86 is the same, and neither checks "during animation", since the animator resolves at once.
  - Fix: hold the jump with `holdJump` and assert the HUD's text.
  - Covered elsewhere: hud-fuel-updates and hud-time-updates property tests
- **W157** `tests/integration/hud-animation-state.integration.test.jsx:103` — assertion-free test, low
  - Lets through: a date that stays at day 0 after a jump; the check that "Day 0" is absent always passes because the HUD prints a date, never "Day N".
  - Fix: assert the date label's sibling shows `gameDayToDate` of the new day.
  - Covered elsewhere: hud-time-updates.property.test.jsx
- **W158** `tests/integration/mobile-provider-wiring.test.jsx:112` — assertion-free test, low
  - Lets through: App passing a fixed `isMobile={false}`; only the type of the value is checked, and matchMedia always answers false.
  - Fix: answer true from matchMedia and assert the phone layout.
  - Covered elsewhere: app-endgame-flow.integration.test.jsx:331, tutorial.integration.test.jsx:130
- **W159** `tests/integration/navigation-ux.integration.test.jsx:205` — tautological assertion, low
  - Lets through: any fault in the map's highlighting; the test fills a `Set` of its own and checks what it put in.
  - Fix: delete.
  - Covered elsewhere: starmap-remount-safety-net.integration.test.jsx covers current-system and selection marks
- **W160** `tests/integration/navigation-ux.integration.test.jsx:227` — tautological assertion, low
  - Lets through: the panel listing connections in any order; the test sorts its own array and checks that it is sorted.
  - Fix: delete.
  - Covered elsewhere: ui-game-reads-safety-net.integration.test.jsx:51 (rendered order)
- **W161** `tests/integration/navigation-ux.integration.test.jsx:259` — assertion-free test, low
  - Lets through: SystemPanel showing no connections; it is titled for SystemPanel but renders nothing and checks only that figures are positive.
  - Fix: delete.
  - Covered elsewhere: ui-game-reads-safety-net.integration.test.jsx:51
- **W162** `tests/integration/navigation-ux.integration.test.jsx:354` — assertion-free test, low
  - Lets through: a HUD fuel readout that ignores a jump; no display is rendered. The time test at :374 is the same.
  - Fix: delete both.
  - Covered elsewhere: hud-fuel-updates and hud-time-updates property tests
- **W163** `tests/integration/panel-animation-hide.integration.test.jsx:28` — assertion-free test, low, known
  - Lets through: the station menu staying up when a docked ship jumps from the map; the jump never happens.
  - Fix: drive a real held jump from the docked map and assert the station is gone before and after it ends.
  - Covered elsewhere: station-view-follows-docking.integration.test.jsx (view follows the flag) and docked-state.test.js (docked flag)
- **W164** `tests/integration/panel-animation-hide.integration.test.jsx:95` — assertion-free test, low, known
  - Lets through: the station opening on arrival of a jump from orbit; no jump happens, so 'Refuel' is absent whatever the code does.
  - Fix: make the jump, then assert the station is absent.
  - Covered elsewhere: station-view-follows-docking.integration.test.jsx, partly
- **W165** `tests/integration/quick-access-buttons.integration.test.jsx:202` — assertion-free test, low
  - Lets through: everything, because the body is empty; also true of :486 ("should properly disable Dock button when no station available").
  - Fix: delete both.
  - Covered elsewhere: quick-access-integration.test.jsx:195
- **W166** `tests/integration/quick-access-buttons.integration.test.jsx:247` — assertion-free test, low, known
  - Lets through: Dock staying enabled during a jump; the jump button never appears and nothing about "disabled" is asserted.
  - Fix: delete.
  - Covered elsewhere: quick-access-follows-jump.test.jsx, animation-lock-disables-quick-access.property.test.jsx
- **W167** `tests/integration/quick-access-buttons.integration.test.jsx:523` — happy-path-only test, low
  - Lets through: Dock staying enabled during a jump, as only the idle state is checked; :558 likewise checks Routes with no animation running.
  - Fix: delete both.
  - Covered elsewhere: quick-access-follows-jump.test.jsx, system-info-always-accessible.integration.test.jsx
- **W168** `tests/property/system-panel.property.test.jsx:147` — tautological assertion, low, known
  - Lets through: an event shown on the panel without the sensors, since the icon it looks for is never drawn (XXX at :163).
  - Fix: Look for the event line itself.
  - Covered elsewhere: none found

### Phase 14: Star map drawing and clicking

- **W169** `tests/unit/starmap-drag-click.test.jsx:138` — over-mocked test, high; **proven**
  - Lets through: the click handler in `src/features/navigation/StarMapCanvas.jsx` (about line 360) stops calling `onSystemSelected` for the star that was hit, so clicking a star no longer opens its panel; the one fake star sits at the camera and can never be hit, so only the deselect branch runs.
  - Fix: put a real star in front of the fake camera, click its projected position, and assert `onSystemSelected` is called once with its id and `onSystemDeselected` is not called.
  - Covered elsewhere: none found (pick-star.test.js covers the pick alone; no test in the repo has a positive assertion on `onSystemSelected`, and starmap-remount-safety-net checks only the visual selection made by `selectStarById`)
- **W170** `tests/unit/distance-calculations.test.js:143` — tautological assertion, medium
  - Lets through: a star in the real catalog moved to a wrong distance, past 20 light-years or farther than Wolf 1481; "Catalog bounds verification" checks 13 stars copied into the test, not `STAR_DATA`.
  - Fix: Run both checks over `STAR_DATA`.
  - Covered elsewhere: partly, `tests/unit/star-data-distances.test.js` (five stars)
- **W171** `tests/unit/initial-camera-position.test.js:22` — tautological assertion, medium
  - Lets through: `scene.js` placing the camera anywhere else, for example using `initialCameraDistance` as each component; the test divides by sqrt(3) and multiplies back, and never touches the scene. Line 35 likewise copies the 50 and 2000 zoom limits, so changing them in `scene.js` passes.
  - Fix: run `initScene` with the stubbed renderer other scene tests use, and assert the camera's distance from the origin and that it lies within the controls' limits.
  - Covered elsewhere: none found
- **W172** `tests/unit/label-opacity-visibility.test.js:45` — tautological assertion, medium
  - Lets through: any change to the fade between near and far in `calculateLabelOpacity`; the test evaluates its own copy of the formula.
  - Fix: call `updateLabels` with a star at mid-range and assert the label's opacity.
  - Covered elsewhere: partly, `tests/unit/update-labels.test.js` pins the two ends but not the middle
- **W173** `tests/unit/wormhole-rendering.test.js:124` — assertion-free test, medium; **proven**
  - Lets through: `createWormholeLines` writing the wrong end points (one star twice, or swapped axes), so lanes are drawn between the wrong places on the map; "correct geometry" checks only the classes.
  - Fix: assert that each line's position attribute equals the positions of its two stars.
  - Covered elsewhere: partly; scene-draws-star-data.test.js pins which star ids are paired and the bounding sphere, but no test pins the end points
- **W174** `tests/integration/app-starmap-provider-integration.test.jsx:76` — assertion-free test, low
  - Lets through: App dropping `StarmapProvider` around the game screens; the test never leaves the title screen and asserts only its heading.
  - Fix: delete, or start a game and open Routes.
  - Covered elsewhere: every `<App>` test that opens Routes, e.g. app-narrative-and-system.integration.test.jsx:386 (SystemPanel throws without the provider)
- **W175** `tests/integration/app-starmap-provider-integration.test.jsx:86` — assertion-free test, low
  - Lets through: the map mounting behind the title screen if it does so without throwing; it says nothing about the provider named in the title.
  - Fix: assert `[data-starmap]` is absent on the title screen and present after naming the ship.
  - Covered elsewhere: none found
- **W176** `tests/integration/star-finder-selection.integration.test.jsx:21` — over-mocked test, low
  - Lets through: App keeping the no-op starmap methods after the map reports its real ones; App, the canvas, and the consumer are all stand-ins written in the test.
  - Fix: delete.
  - Covered elsewhere: docked-star-map.integration.test.jsx (Find Star through the real App lights the ring)
- **W177** `tests/integration/star-selection-integration.test.js:163` — tautological assertion, low
  - Lets through: the same missing deselect on arrival, because the test calls `deselectStar()` itself and never makes a jump; :98 and :109 ("when system info panel opens/closes") have no panel in the same way.
  - Fix: delete these three; put the ring assertion in encounter-buffering:270.
  - Covered elsewhere: select/deselect mechanics in the same file and star-selection-instances.test.js; panel wiring in docked-star-map.integration.test.jsx
- **W178** `tests/property/pick-star.property.test.js:22` — happy-path-only test, low
  - Lets through: picking the wrong star; a random click hits one in about 0 or 1 of 200 runs (measured), and a miss passes.
  - Fix: Aim the pointer near a projected star.
  - Covered elsewhere: unit/pick-star.test.js
- **W179** `tests/property/wormhole-color-updates.property.test.js:120` — assertion-free test, low
  - Lets through: updateConnectionColors doing nothing; colour is always defined and opacity always positive.
  - Fix: Delete, with :179.
  - Covered elsewhere: unit/wormhole-rendering.test.js ("colours from the real jump cost")
- **W180** `tests/property/wormhole-color-updates.property.test.js:137` — happy-path-only test, low
  - Lets through: the current system's lanes no brighter than the others, as equal opacity passes.
  - Fix: Assert strictly greater.
  - Covered elsewhere: unit/wormhole-rendering.test.js:281
- **W181** `tests/property/wormhole-color-updates.property.test.js:179` — assertion-free test, low
  - Lets through: lanes keeping the old system's colours after a jump; same checks as :120.
  - Fix: Delete.
  - Covered elsewhere: partly in unit/wormhole-rendering.test.js
- **W182** `tests/unit/distance-calculations.test.js:169` — tautological assertion, low
  - Lets through: nothing the known-distance tests above it miss; it compares the result with an old formula written in the test.
  - Fix: Delete it.
  - Covered elsewhere: same file :93
- **W183** `tests/unit/mobile-camera-toolbar.test.jsx:24` — happy-path-only test, low
  - Lets through: The phone toolbar's Zoom Out wired to the wrong handler: only Zoom In is ever pressed.
  - Fix: Press Zoom Out and assert `onZoomOut`.
  - Covered elsewhere: none found for phones (`camera-controls.property.test.jsx` covers the desktop controls)
- **W184** `tests/unit/star-finder.test.js:6` — tautological assertion, low
  - Lets through: the finder listing stars in any order; the test sorts `STAR_DATA` itself and checks its own sort.
  - Fix: delete it.
  - Covered elsewhere: star-finder-sort-order.test.jsx
- **W185** `tests/unit/wormhole-rendering.test.js:158` — assertion-free test, low
  - Lets through: `updateConnectionColors` doing nothing; colour and opacity are always defined.
  - Fix: delete it.
  - Covered elsewhere: the "colours from the real jump cost" test in the same file
- **W186** `tests/unit/wormhole-rendering.test.js:171` — assertion-free test, low
  - Lets through: far lanes drawn in the active style; "default color" checks only that opacity is below 1, and the active opacity is 0.8.
  - Fix: assert the default colour and opacity from `VISUAL_CONFIG`.
  - Covered elsewhere: "returns every lane to the default when the view is turned off" in the same file, wormhole-color-updates.property.test.js

### Phase 15: Panels that keep up with the game

- **W187** `tests/unit/ship-status-component.unit.test.jsx:238` — happy-path-only test, high; **proven**
  - Lets through: the HUD dropping its cargo event subscription, so the cargo count stays stale after a purchase; the test calls `rerender` itself. Checked by mutation: the whole suite still passed, and a throwaway probe showed the count stuck at 20/50 after a purchase.
  - Fix: remove the `rerender` and the `if (st > 0)` guard, and assert the text after `act(() => game.buyGood(...))`.
  - Covered elsewhere: none found for cargo (condition bars: `tests/property/hud-condition-updates.property.test.jsx`)
- **W188** `tests/property/repair-panel-delegation.property.test.jsx:74` — assertion-free test, medium, known
  - Lets through: the Repair panel no longer following shipConditionChanged and showing the old condition (XXX at :102).
  - Fix: Assert the hull value after the event.
  - Covered elsewhere: none found
- **W189** `tests/property/repair-panel-delegation.property.test.jsx:109` — assertion-free test, medium, known
  - Lets through: the Repair panel no longer following creditsChanged, leaving the buttons off after the player gets credits (XXX at :130).
  - Fix: Assert that the +10% button is enabled after the event.
  - Covered elsewhere: none found
- **W190** `tests/property/ship-status-panel.property.test.jsx:245` — happy-path-only test, medium
  - Lets through: the Ship Status panel printing the engine number beside Hull, since it only looks for each value somewhere among the three.
  - Fix: Read the value inside each labelled condition item.
  - Covered elsewhere: partly: unit/condition-bar-colors.test.jsx checks which bar gets which colour, not the numbers
- **W191** `tests/unit/custom-select.test.jsx:133` — assertion-free test, medium; caught: caught through overlay-crash-recovery and system-panel-focus, two integration tests
  - Lets through: Removing `setIsOpen(false)` after a pick leaves the list open and still passes: the value stays `''`, so the open list shows "Sol" exactly once, and the test allows one.
  - Fix: Assert `queryByRole('listbox')` is null after the pick.
  - Covered elsewhere: none found
- **W192** `tests/unit/station-mobile-layering.test.js:16` — assertion-free test, medium, known
  - Lets through: a phone z-index that puts the station menu above its sub-panels; the title says "below sub-panels", but the test checks only that some `z-index` exists.
  - Fix: resolve the layer variables and compare the station's phone layer with the sub-panels', including the tie broken by document order.
  - Covered elsewhere: partly; the z-index lint only requires a defined variable
- **W193** `tests/unit/station-mobile-layering.test.js:21` — assertion-free test, medium
  - Lets through: `background-color: transparent`, or a see-through variable, on the full-screen phone rule, so the map shows through the station menu; the title says "opaque".
  - Fix: assert the value is `var(--bg-panel)` and that the variable has full alpha.
  - Covered elsewhere: none found
- **W194** `tests/property/hud-condition-updates.property.test.jsx:22` — happy-path-only test, low
  - Lets through: hull and engine numbers swapped in the HUD; it searches the text of all bars together, where "5%" also matches "95%".
  - Fix: Read each bar's own text.
  - Covered elsewhere: unit/ship-status-component.unit.test.jsx (bar widths)
- **W195** `tests/property/modal.property.test.jsx:12` — happy-path-only test, low
  - Lets through: controls under a modal staying usable; the underlying button is only checked to exist.
  - Fix: Delete.
  - Covered elsewhere: unit/modal-component.unit.test.jsx:342 (Tab stays inside)
- **W196** `tests/property/repair-panel-delegation.property.test.jsx:137` — happy-path-only test, low
  - Lets through: a wrong repair price; any amount passes.
  - Fix: Compare with getRepairCost.
  - Covered elsewhere: integration/repair-panel-charge-matches-display.integration.test.jsx
- **W197** `tests/property/ship-status-panel.property.test.jsx:165` — happy-path-only test, low
  - Lets through: installed upgrades not listed; a new game has none, so only the empty message is checked.
  - Fix: Install an upgrade first.
  - Covered elsewhere: unit/ship-effects-display.test.jsx (effect lines, not name or description)
- **W198** `tests/property/ship-status-panel.property.test.jsx:368` — assertion-free test, low
  - Lets through: an upgrade bought while the panel is open not appearing; it only checks that a subscriber exists.
  - Fix: Assert that the upgrade is listed after the event.
  - Covered elsewhere: none found; the panel cannot normally be open during a purchase
- **W199** `tests/property/title-screen-display.property.test.jsx:66` — tautological assertion, low
  - Lets through: game panels drawn with the title screen; it renders TitleScreen alone, so they cannot appear.
  - Fix: Delete.
  - Covered elsewhere: property/app-view-modes.property.test.jsx
- **W200** `tests/property/trade-panel-delegation.property.test.jsx:104` — happy-path-only test, low
  - Lets through: a wrong price on the panel; any amount in the right format passes.
  - Fix: Compare with the game's price.
  - Covered elsewhere: integration/trade-panel-buy-safety-net.integration.test.jsx (price shown is the price paid)
- **W201** `tests/property/use-game-event.property.test.jsx:186` — assertion-free test, low
  - Lets through: an event reaching only the first subscriber; it counts subscriptions, and its callbacks are never connected.
  - Fix: Assert each hook's result after updateCredits.
  - Covered elsewhere: unit/event-system-manager.test.js:30

### Phase 19: Tests that check themselves

- **W202** `tests/unit/button-focus-ring.test.js:10` — assertion-free test, medium, known
  - Lets through: The keyboard focus ring can be removed or made invisible, because any focus rule plus the word "outline" anywhere in `base.css` passes, including the existing `outline: none`.
  - Fix: Match the `button:focus-visible` rule and require `outline: 2px solid var(--border-emphasis)`.
  - Covered elsewhere: none found (`retheme-css.test.js` covers hover borders)
- **W203** `tests/unit/test-setup-console-outside.test.js:11` — exit-status-or-coverage-as-evidence, medium
  - Lets through: tests/setup.js no longer failing on console output outside a test, if the fixture run is broken as well (bad config, renamed fixture, or no `npx`), because any non-zero or null exit status passes.
  - Fix: add a clean fixture that must exit 0, and assert that the failing runs' output names the console message.
  - Covered elsewhere: partly; test-setup-console.test.js covers output inside a test
- **W204** `tests/property/css-animations-preserved.property.test.jsx:37` — tautological assertion, low, known
  - Lets through: any lost animation class; it checks a div the test makes (XXX at :42).
  - Fix: Delete.
  - Covered elsewhere: none found
- **W205** `tests/property/css-animations-preserved.property.test.jsx:63` — tautological assertion, low, known
  - Lets through: the same, for its own div (XXX at :75).
  - Fix: Delete.
  - Covered elsewhere: none found
- **W206** `tests/property/css-animations-preserved.property.test.jsx:118` — tautological assertion, low, known
  - Lets through: the same, for its own div (XXX at :123).
  - Fix: Delete.
  - Covered elsewhere: none found
- **W207** `tests/unit/active-missions-hud-css.test.js:27` — assertion-free test, low
  - Lets through: The Abandon button can lose its danger colour; the test named for it asserts only that some `border` and `background` follow the selector anywhere later in the file.
  - Fix: Capture the `.mission-abandon-btn` block and match `color: var(--color-danger)` and `var(--border-danger)`.
  - Covered elsewhere: none found
- **W208** `tests/unit/close-button-names.test.js:8` — assertion-free test, low
  - Lets through: A panel's close label can become a bare "Close" in the message catalog; the test looks for the literal `aria-label="Close"`, but player-facing labels now come from `t()`.
  - Fix: Resolve the key behind each close button's `aria-label` and assert the English is longer than "Close" and unique.
  - Covered elsewhere: a literal in JSX by `i18n-literal-locks.test.js`; some panels' names by their own tests
- **W209** `tests/unit/domain-helpers.test.js:117` — assertion-free test, low
  - Lets through: `updateEvents` returns an array with the wrong events.
  - Fix: Delete all three.
  - Covered elsewhere: the rest of tests/unit/game-events.test.js
- **W210** `tests/unit/game-constants.test.js:21` — tautological assertion, low
  - Lets through: the negotiation manager stops applying the discount; the test multiplies two constants itself and calls no game code.
  - Fix: Delete the file; `game-constants-values.test.js` pins its constants.
  - Covered elsewhere: tests/unit/negotiation-manager.test.js
- **W211** `tests/unit/game-coordinator.test.js:36` — assertion-free test, low
  - Lets through: `markDirty()` stops scheduling a save; only not throwing is checked.
  - Fix: Delete it.
  - Covered elsewhere: tests/unit/save-debounce.test.js
- **W212** `tests/unit/modal-dialog.test.js:36` — over-mocked test, low, known
  - Lets through: Any break in the game's `Modal`: the test runs a `showModal` it defines itself.
  - Fix: Delete it.
  - Covered elsewhere: `modal-component.unit.test.jsx`
- **W213** `tests/unit/navigation-manager-event-compatibility.test.js:196` — over-mocked test, low
  - Lets through: Anything: it asserts the wrong payload its own emit stub builds.
  - Fix: Delete it.
  - Covered elsewhere: same file, :180

### Phase 20: Property tests that try only one case

72 properties in 19 files, listed by the command in that phase. They were counted as a group, not graded one by one.

## Stand-ins and test data

Every kind of stand-in found, with roughly how many files use it. Three classes:

- `boundary` — stands in for something truly outside the game, such as the browser's storage or clock. Permanent and right.
- `scaffold` — exists only because the code is hard to test as written. It marks test debt, and the refactor that would retire it is named but not planned here.
- `data` — made-up test data. Permanent and right.

| Kind | Class | Files | What would retire it |
|---|---|---|---|
| Console silenced or watched | boundary | 365 | |
| `localStorage` stub, or one made to throw | boundary | 90 | Many stubs are unneeded: `tests/setup.js` supplies a working one |
| Clock, timers, and animation frames | boundary | 35 | |
| `matchMedia`, layout, observers, canvas, `Element.animate`, audio, `fetch` | boundary | 45 | |
| WebGL renderer through `vi.mock('three')` | boundary | 10 | |
| Held or instant jump animator | boundary | 22 | Uses the game's own `setJumpAnimator` |
| Git, temporary projects, build environment | boundary | 6 | |
| Callbacks passed to a component as `vi.fn()` | boundary | 100 | |
| `vi.mock` of the star map scene | scaffold | 28 | Pass the renderer into `initScene`, so only WebGL is faked. 13 files repeat the same 50 lines |
| Real game forced to give one answer, or to throw | scaffold | 75 | Pass rolls and rule data in; build the state that gives the answer |
| Spies that only watch a real method | scaffold | 40 | Assert the resulting state or the stored save |
| Managers built by hand with their own capabilities | scaffold | 25 | Use the manager on a real game |
| Hand-built dialogue contexts | scaffold | 10 | Build the context from a real game |
| No-op or fake star map methods | scaffold | 21 | A selection store that needs no scene |
| Shared game data changed and restored | scaffold | 20 | Pass the catalog, tree, or config in |
| Fixed-roll random functions | scaffold | 3 | Name each roll the function makes |
| Direct writes to `game.state` for setup | scaffold | 37 or more | Shared state builders |
| `createRealGame()` and `createTestGame()` | data | 550 | |
| Hand-built jobs, cargo, saves, events, and small star maps | data | most | |
| Source or CSS read as text by a deliberate lock | data | 31 or more | |

New stand-ins the roadmap plans: Playwright's browser (none, it is the real thing), a simulated renderer with a real star in Phase 14 (`boundary`), a plain ledger in Phase 6 (`data`), and passed-in rolls in Phases 8 and 9 (`scaffold`).
