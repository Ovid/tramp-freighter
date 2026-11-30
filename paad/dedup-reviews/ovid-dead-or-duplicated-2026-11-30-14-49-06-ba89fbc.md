# Semantic Duplicate Code Hunt: ovid-dead-or-duplicated

* **Date:** 2026-11-30 14:49:06
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Repository:** /Users/ovid/projects/tramp-freighter
* **Scope:** `src/` (188 files, ~44k lines). `src/game/data/**` was reviewed only where data files re-encode game rules.
* **Commit:** ba89fbc039fec8d4c5cd7d1f21502f45e6f0f772
* **Mode:** full scan

## Executive Summary

The most serious risks are game rules copied into places that show the player a result before the game decides it:

* **Starmap line colours** use a fuel formula without engine, quirk or upgrade modifiers (I1).
* **The HUD** shows a mission as EXPIRED on its last valid day (I2).
* **Seven NPC dialogue files** each re-implement the loan deadline, and they call the loan overdue one day before the game applies the penalty (I3).
* **`MissionManager`** checks "can this mission be completed" with two copies of the predicate that have already drifted apart (I4).

Several of these have already drifted, as the git history shows (fixes applied to one copy only). All five specialist lenses returned results, so this run is not degraded. Verified confidence is high: every finding below is at least 70, and most are 80 or above. There are no Critical findings and no security-relevant findings, since this is an offline single-player game.

**Recommendation:** fix I1–I3 now, because the player sees them today. Schedule I4–I7, I9 and I10 when you next work in those areas. (I8 and I11 were moved down to Suggestions as S8 and S9 during pushback.) Treat the Suggestions as cleanup.

## Findings by Severity

### Critical Issues

None found.

### Important Issues

#### [I1] Wormhole jump fuel cost: starmap colouring vs the real jump cost
- **Canonical concept:** the fuel a jump will actually cost. That is the base cost plus a distance term, then the engine-condition penalty, quirk modifiers and the upgrade `fuelConsumption` multiplier. The rule is computed by `NavigationManager.previewJump` → `NavigationSystem.calculateFuelCostWithCondition`.
- **Duplicate locations:**
  - `src/game/engine/wormholes.js:109-118` — `createWormholeLines` precomputes `BASE + distance*MULT` once per connection.
  - `src/game/engine/wormholes.js:152-173` — `updateConnectionColors` colours each line from that cached cost and reads `gameStateManager.state` directly.
  - `src/game/game-navigation.js:73-126` — `calculateFuelCost` / `calculateFuelCostWithCondition`.
  - `src/game/state/managers/navigation.js:32-46` — `previewJump`.
- **Why these are semantically duplicate:** both answer "can I afford this jump with my current fuel?" The line colour is the player's cue for that answer.
- **Important differences:** the engine copy uses the base cost only.
  - Example: a 5 LY hop costs 20% at base. With the engine at 50% it really costs 24%, so at 22% fuel the line is drawn as affordable but the jump is refused.
  - With `efficient_drive` the same hop costs 16%, so at 18% fuel the line is red but the jump is allowed.
  - `StarMapCanvas.jsx:110-115` only recolours when `[fuel, currentSystem]` changes.
- **Impact:** the map shows wrong colours today. Commit 757f4e11 fixed the same omission in SystemPanel and useJumpValidation but missed this copy. Tests only assert `fuelCost > 0`.
- **Suggested consolidation:** colour each connection from the current system using `previewJump(otherId).fuelCost`, cache only the geometry, and add the condition, quirk and upgrade events to the effect deps. Extracting only the base formula would keep the bug.
- **Confidence:** High (88)
- **Found by:** Domain Boundary, Refactoring Safety, Divergence Risk, Semantic Equivalence

#### [I2] Mission deadline: HUD vs expiry and on-time bonus
- **Canonical concept:** a mission is valid through `deadlineDay` inclusive.
- **Duplicate locations:**
  - `src/game/utils/mission-deadlines.js:13` — `partitionExpiredMissions` expires a mission when `currentDay > deadlineDay`.
  - `src/game/state/managers/mission.js:339` — the on-time bonus applies when `daysElapsed <= deadlineDay`.
  - `src/features/hud/ActiveMissions.jsx:65-69,96` — shows `EXPIRED` when `max(0, ceil(deadlineDay - daysElapsed)) === 0`.
- **Why these are semantically duplicate:** all three encode the same deadline boundary.
- **Important differences:** game days are integers, so on `daysElapsed === deadlineDay` the HUD says EXPIRED. On that day the mission is still active and completable, and it still earns the on-time bonus.
- **Impact:** the player may abandon a mission they could still finish, losing the reward and paying the abandon penalty. No test covers the HUD boundary.
- **Suggested consolidation:** add a `daysUntilDeadline` / `isExpired` helper next to `partitionExpiredMissions`. Have the HUD use it, and show "Due today" when the count is 0.
- **Confidence:** High (85)
- **Found by:** Divergence Risk. Semantic Equivalence disagreed; the verifier checked the arithmetic and sided with Divergence Risk.

#### [I3] NPC emergency-loan status re-implemented in seven dialogue files
- **Canonical concept:** when an NPC loan is due or overdue, and what its terms are.
  - The default rule is `NPCManager.checkLoanDefaults` (`src/game/state/managers/npc.js:638-642`), which uses `daysSinceLoan > LOAN_REPAYMENT_DEADLINE`.
  - The terms are `NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT` / `LOAN_REPAYMENT_DEADLINE` (`src/game/constants.js:1202-1203`).
- **Duplicate locations (all in `src/game/data/dialogue/`):**
  - `lucky-liu.js:71-82`
  - `rusty-rodriguez.js:71-83`
  - `station-master-kowalski.js:71-81`
  - `dr-sarah-kim.js:75-86`
  - `zara-osman.js:71-83`
  - `captain-vasquez.js:107-118`
  - `whisper.js:104-115`
- **Why these are semantically duplicate:** each file recomputes `daysRemaining = DEADLINE - (daysElapsed - loanDay)` and applies its own overdue and reminder thresholds.
- **Important differences:**
  - The dialogue treats `daysRemaining <= 0` (day 30) as overdue, but the manager only defaults the loan on day 31.
  - The reminder window borrows `COLE_DEBT_CONFIG.LOAN_REMINDER_DAYS`, a constant from a different system.
  - Five files hardcode the amount in their greeting: rusty and zara say "five hundred credits"; kim, vasquez and whisper say "₡500". Their `request_loan` and `repay_loan` text also hardcode "five hundred" and "thirty days".
- **Impact:** on day 30 the dialogue already contradicts the game ("it was due yesterday" with no penalty yet). If the loan terms are retuned, five NPCs will quote stale numbers.
- **Suggested consolidation:** add `NPCManager.getLoanStatus(npcId) → {amount, daysRemaining, dueToday, dueSoon}` and pass it in the dialogue context (`game-dialogue.js`). The dialogue files keep only the wording and interpolate the values. Give NPC loans their own reminder constant.
  - **Don't add an `overdue` field.** `checkLoanDefaults` runs on every day advance and clears `loanAmount`/`loanDay` on day 31 (`npc.js:686-687`), so a loan that still exists is never past due. With the manager's boundary, an `overdue` flag could never be true.
  - **Day 30 (`dueToday`, `daysRemaining === 0`):** rewrite each NPC's current overdue line as "due today" wording in that NPC's voice. Today Liu and Kowalski fall into the reminder branch and would say "due in 0 days", and Rusty says "it was due yesterday".
  - **Do not move the default to day 30.** That would change a game rule and shorten every loan by a day.
- **Confidence:** High (85)
- **Found by:** Domain Boundary, Refactoring Safety, Divergence Risk, Semantic Equivalence

#### [I4] Mission-completion predicate written twice in MissionManager
- **Canonical concept:** whether an active mission can be completed here and now.
- **Duplicate locations:**
  - `src/game/state/managers/mission.js:121-198` — `completeMission`
  - `src/game/state/managers/mission.js:522-563` — `getCompletableMissions`, which drives `MissionCompleteNotifier.jsx:34`
- **Why these are semantically duplicate:** both apply the same per-type checks: destination, mission cargo, legacy cargo quantity, giver system and intel targets.
- **Important differences:** the two copies have already drifted.
  - For fetch and intel missions with `giverSystem === undefined`, `completeMission` succeeds but the list excludes the mission.
  - For intel missions without `requirements.targets`, `completeMission` passes but the list throws on `.every`.
  - For unknown mission types, completion succeeds but the list never offers them.
  - None of these branches can be reached today, because only `delivery` and `passenger` missions are generated. `MISSION_CONFIG.TYPES` (`constants.js:578`) is never read and lists `special`, which nothing handles.
- **Impact:** if fetch or intel generation is added, or any new mission type, the notifier will either never offer it or will throw.
- **Suggested consolidation:** add a private `canComplete(mission) → {ok, reason}` used by both functions. Then either delete the dead fetch/intel branches and the `TYPES` enum, or implement them.
- **Confidence:** High (85)
- **Found by:** Refactoring Safety, Semantic Equivalence (Type & Constraint finding on the dead enum merged here)

#### [I5] Hold space used (trade goods + passengers) re-derived in React
- **Canonical concept:** `StateManager.getCargoUsed` = `getTradeCargoUsed` + `getPassengerCargoUsed` (`src/game/state/managers/state.js:50-75`). It is exposed through `useTradeActions`, and TradePanel.jsx:104 uses it.
- **Duplicate locations:**
  - `src/features/hud/ShipStatus.jsx:42-51`
  - `src/features/cargo/CargoManifestPanel.jsx:38-52`
  - `src/features/cargo/CargoManifestPanel.jsx:137,162` — the per-passenger row reads `PASSENGER_CONFIG.TYPES[mission.passenger?.type].cargoSpace`.
  - `src/game/game-trading.js:332` — `TradingSystem.calculateCargoUsed`, which has no src callers.
  - `src/game/state/game-coordinator.js:840` — `getTradeCargoUsed`, which has no src callers.
- **Why these are semantically duplicate:** they all apply the same hold-capacity rule.
- **Important differences:** the totals agree. The manifest row uses a different source from the total, so a Cole `cole_passenger` favor (`requirements.cargoSpace = 5`, no `passenger` field) shows "0 units" in its row while the header total counts 5.
- **Impact:** this rule has been fixed in each panel separately more than once (commits 9c9fb160, 0e84a516), and the two panels above were left re-deriving it.
- **Suggested consolidation:**
  - Have the HUD and the manifest call `getCargoUsed()`.
  - **`ShipStatus.jsx` must keep its `useGameEvent(EVENT_NAMES.MISSIONS_CHANGED)` subscription,** with a comment saying why. After the switch, `missions` is no longer read there, and `no-unused-vars` makes deleting it look correct. But boarding or delivering a passenger doesn't change `cargo`, so `CARGO_CHANGED` doesn't fire, and that subscription is the only thing that re-renders the HUD cargo count. Add a regression test that accepting a passenger mission updates the HUD cargo total. `CargoManifestPanel` still reads `missions` to list passengers, so it is safe.
  - Have the manifest row read `requirements.cargoSpace`.
  - Delete the two unused copies.
- **Confidence:** High (80)
- **Found by:** Domain Boundary, Refactoring Safety, Divergence Risk, Semantic Equivalence

#### [I6] Ship capacities from upgrades, and the upgrade-definition lookup
- **Canonical concept:** `ShipManager.calculateShipCapabilities` (`src/game/state/managers/ship.js:480-519`) together with `getUpgradeDefinition` (`ship.js:168-174`), which looks in both UPGRADES and QUEST_UPGRADES.
- **Duplicate locations:**
  - `src/game/state/state-validators.js:859-881` — recomputes capacities when a save loads, but looks only in `SHIP_CONFIG.UPGRADES[id]`, even though `ALL_UPGRADES` is defined at `:31`.
  - `src/game/state/managers/ship.js:196-217, 243-266, 438-458` — the block that applies capabilities appears three times, and only `removeUpgrade` clamps fuel.
  - `src/features/upgrades/UpgradesPanel.jsx:75` — a third copy of the `UPGRADES ?? QUEST_UPGRADES` lookup.
  - `src/features/dev-admin/DevAdminPanel.jsx:764,788` — looks in UPGRADES only.
- **Why these are semantically duplicate:** both compute the same sum of base value plus upgrade deltas.
- **Important differences:** a quest upgrade with a capacity effect would apply during play and then be dropped on every load. This is latent today, because `range_extender` has `effects: {}`.
- **Impact:** the missing-quest-upgrade bug has already been fixed twice in different copies (commits 30130966, c90da188). Commit 0d17e734 added the second derivation.
- **Suggested consolidation:** add a pure `computeShipCapabilities(upgrades)` that uses one shared lookup, and call it from both the manager and the validator. Inside ShipManager, replace the three blocks with one private `applyCapabilities()`.
- **Confidence:** High (82)
- **Found by:** all five lenses

#### [I7] "Best NPC service discount" computed in React and passed to the game as authoritative
- **Canonical concept:** the discount that applies to a service at the current station. The game only exposes the per-NPC `NPCManager.getServiceDiscount` (`src/game/state/managers/npc.js:392-416`).
- **Duplicate locations:**
  - `src/features/refuel/RefuelPanel.jsx:44-62`, which passes the result into `refuel(amount, discount)` at `:121`
  - `src/features/repair/RepairPanel.jsx:77-92`
  - `src/features/info-broker/InfoBrokerPanel.jsx:61-79`
  - Refuel cost: `src/features/refuel/refuelUtils.js:17-36` (shown to the player) vs `src/game/state/managers/refuel.js:48,103-106` (charged)
- **Why these are semantically duplicate:** the three panels run the same map/filter/reduce over one pricing rule, and the managers accept whatever discount they are given. The refuel total is also computed twice, once for display and once for the charge.
- **Important differences:** the displayed cost is `ceil(amount*price*(1-d))` and the charged cost is `ceil(amount*(price*(1-d)))`. For amount 90, price 3 and d 0.1, the panel shows ₡243 and the game charges ₡244. There are 122 such mismatches across real prices for amounts 1–150. This is latent until some NPC offers a refuel discount.
- **Impact:** a pricing rule lives in the UI, against the Bridge Pattern.
- **Suggested consolidation:** add `NPCManager.getBestServiceDiscount(systemId, type)`. Have the managers apply it themselves and drop the `discount` parameter. Use one rounded refuel-cost function for both preview and charge, as `getRepairCost` already does for repairs.
- **Confidence:** High (80)
- **Found by:** Domain Boundary, Refactoring Safety, Divergence Risk, Semantic Equivalence

#### [I9] Pirate tribute terms held in parallel constants, with the rule and the display reading different ones
- **Canonical concept:** what pirates take when you accept or counter their demand, and how much stronger they get when a counter fails.
- **Duplicate locations:**
  - **Accept-demand cargo %**: three constants, all 20 today.
    - `PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT` (`constants.js:1787`) is displayed, and is honoured by `resolveMedicineClaim` (`negotiation.js:194-196`).
    - `NEGOTIATION_CONFIG.ACCEPT_DEMAND.CARGO_PERCENT` (`:1497`) is what `resolveAcceptDemand` actually charges (`negotiation.js:285`).
    - `OUTCOME_VALUES.ACCEPT_DEMAND_CARGO_PERCENT` (`:1471`) is never read.
  - **Counter-proposal cargo %**: `PirateEncounterPanel.jsx:277` hardcodes "10% cargo", while `NegotiationPanel.jsx:85` reads `COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT`.
  - **Failure strength increase**:
    - `OUTCOME_VALUES.COUNTER_PROPOSAL_FAILURE_STRENGTH_INCREASE` (`:1468`) is applied by `escalateEncounter` (`danger-utils.js:59-61`).
    - `COUNTER_PROPOSAL.FAILURE_STRENGTH_INCREASE` (`:1478`) is what `NegotiationPanel.jsx:207-209` displays.
  - **Empty-hold predicate**: `negotiation.js:264` `hasTradeCargoForPirates`, and `cargo?.some(qty>0)` in `PirateEncounterPanel.jsx:47` and `NegotiationPanel.jsx:55`.
- **Why these are semantically duplicate:** each group is one game term, read separately by the rule and by the display.
- **Important differences:** the values are equal today. `resolveAcceptDemand` ignores `encounter.demandPercent`, which its sibling resolver honours. The "// Uses X" comments claim links between constants, but the values are separate literals.
- **Impact:** the empty-hold rule has already been fixed separately in both panels (commits b0c0b6e8, 264af8b9). Retuning any one constant would make the displayed tribute differ from the amount charged.
- **Suggested consolidation:**
  - Keep one constant per term.
  - Have `resolveAcceptDemand` use `encounter.demandPercent ?? CARGO_DEMAND_PERCENT`.
  - Have the panels get the empty-hold flag from the manager.
  - Replace the "10%" literal with the constant.
- **Confidence:** High (82)
- **Found by:** Divergence Risk, Type & Constraint

#### [I10] Default save-subtree shapes duplicated between new-game init and the load validator
- **Canonical concept:** the default shapes of `dialogue`, `dangerFlags`, `stats`, `narrativeEvents` and `factions`.
- **Duplicate locations:**
  - `src/game/state/managers/initialization.js:67-72` (stats), `:198-213` (dangerFlags and narrativeEvents), `:229-236` (dialogue).
  - `src/game/state/state-validators.js`:
    - dialogue: `:699-704`, `:741-746`, `:777-782`, `:1006-1011`
    - factions: `:1018-1025`
    - dangerFlags: `:1027-1035`
    - stats: `:1044-1049`
    - narrativeEvents: `:1064-1069`
- **Why these are semantically duplicate:** these are identical schema defaults. `createDefaultMissionState` (`state-validators.js:218`) already applies the fix for missions, and its comment says why.
- **Important differences:** the values are the same today. The validator fills a subtree only when the whole object is missing.
- **Impact:** a key added only to init would be missing from older saves when they load. For example, `incrementDangerFlag` (`danger.js:326-330`) silently skips keys that are not numbers, so a new danger counter would never count on old saves.
- **Suggested consolidation:** add `createDefault*()` factories shared by init and the validator, and merge them per key on load (`{...defaults(), ...loaded}`), as missions already do.
- **Confidence:** High (85)
- **Found by:** Type & Constraint

### Suggestions

- **[S1] Cargo value (Σ qty×buyPrice)** appears in `danger.js:196-200`, `danger-utils.js:28-31`, `debt.js:130-134` and `game-trading.js:354-398`. Each copy handles a missing `buyPrice` differently: 0, NaN or a throw. This is latent, because the validator repairs a missing `buyPrice` to 0. `NegotiationPanel.jsx:418-435` labels a base-price estimate "Cargo Value", but the pirate rules value mission cargo at 0. Fix: add one `cargoValue()` helper, and relabel the panel figure "Est. market value". (75; all lenses except Type & Constraint)
- **[S2] Reputation CSS class** is a private `getReputationClass` copied into `InspectionPanel.jsx:434`, `DistressCallPanel.jsx:458`, `OutcomePanel.jsx:415` and `NegotiationPanel.jsx:443`. None of the copies has a Family step, unlike `dangerDisplayUtils.getReputationTier`. Fix: export one version from `dangerDisplayUtils.js`. (85; Domain Boundary, Semantic Equivalence)
  - **Keep the shared version's six steps; do not add a Family step.** None of the four panels' stylesheets (`css/panel/negotiation.css`, `inspection.css`, `distress-call.css`, `outcome.css`) has a `.family` rule, so today a reputation of 90 or more is shown in the `trusted` colour. Emitting `family` would make that colour disappear. Add a Family step only together with new `.family` CSS, and only if you want that look.
  - The four copies are identical apart from DistressCallPanel's missing default parameter. That difference doesn't matter, because every caller passes a value.
- **[S3] Star distance in LY and path travel days**:
  - `NavigationSystem.calculateDistanceFromSol` (`game-navigation.js:34-37`) copies `navigation-formulas.js:13` and has no src callers.
  - `hypot×LY_PER_UNIT` is inlined in `mission-generator.js:83-87`, `wormhole-graph.js:100-103` and `wormholes.js:109-114`.
  - Path days are computed three ways: `getRouteIndicator` (`game-navigation.js:413-427`), `calculatePathTravelDays` (`wormhole-graph.js:95-109`), and the mission-generator BFS fallback.

  Fix: add `calculateDistanceBetween` to `navigation-formulas.js`. (80; Domain Boundary, Refactoring Safety, Semantic Equivalence)
- **[S4] Faction set listed by hand**: `game-dialogue.js:73-77` leaves out `traders`, so `hasFactionRep('traders', …)` always sees 0. That is latent, because no dialogue uses it. The validator defaults (`state-validators.js:618-628, 1015-1025`) also hardcode the factions. Fix: use `getFactionReps()` and `FACTION_CONFIG.FACTIONS`. (78; Type & Constraint)
- **[S5] Fallback ship defaults**: `SHIP_CONFIG.CARGO_CAPACITY` (`constants.js:185`), `NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY` (`:471`) and `UI_CONFIG.DEFAULT_VALUES.CARGO_CAPACITY` (`:1242`) all hold 50. The other `UI_CONFIG.DEFAULT_VALUES` keys are never read, while the panels write `?? 100` literals instead. Fix: keep one constant per value. (72; Domain Boundary, Refactoring Safety, Type & Constraint)
- **[S6] Unread shadow tables in `constants.js`**:
  - `FAILURE_CONFIG.CONDITION_THRESHOLDS` is read only by DevAdminPanel.jsx:411-416; the real rule reads `*.CONDITION_THRESHOLD` (`mechanical-failure.js:34,43,52`).
  - These tables are never read: `BASE_SUCCESS_RATES`, `COSTS_AND_DAMAGE`, `QUIRK_UPGRADE_BONUSES`, `FINE_AMOUNTS`, `SUCCESS_RATES`, `REPUTATION_CHANGES`, `FAILURE_CHANCES`, `REPAIR_OPTIONS`, `SCALING_FACTORS`.
  - knip cannot see unused object properties.

  Fix: delete the unread tables and point DevAdmin at the live thresholds. Also delete the `// Uses <TABLE>.<KEY>` comments that name them (for example `constants.js:1396-1421`, `:1476-1483`, `:1625-1653`), since those comments are the only remaining references. (85; Type & Constraint)
- **[S7] NPC rep changes that bypass `modifyRepRaw`**: loan acceptance at `npc.js:539-545` clamps on its own and skips `checkAchievements`, and `checkLoanDefaults` (`npc.js:650-683`) hand-codes a seven-branch tier step-down. Fix: route both through `modifyRepRaw`, and derive the step-down from `REPUTATION_TIERS`. (70; Refactoring Safety)
  - **This changes when an achievement unlocks.** One achievement counts NPCs at Trusted or above (`achievements.js:32`). Today, if the loan's +5 takes an NPC from 55–59 up to 60, the unlock waits for the next `checkAchievements` call elsewhere. After the fix it fires straight away. Treat this as a bugfix, and test it.
  - **Don't double the side effects.** `modifyRepRaw` already sets `lastInteraction`, adds 1 to `interactions` and calls `npcsChanged()`. Remove those lines from the loan-acceptance and loan-default code, or every loan will count as two interactions.
  - **Keep the default rules exactly.** On default, reputation goes to the top of the next tier down, and a Hostile NPC loses `LOAN_DEFAULT_TIER_PENALTY × LOAN_DEFAULT_HOSTILE_MULTIPLIER` (100), floored at `REPUTATION_BOUNDS.MIN`. Pass `newRep - oldRep` as the amount.
- **[S8, was I8] NPC tier discounts held in an unread second table**: `npc-data.js` `tierBenefits.{tier}.discount` is never read. `getServiceDiscount` reads `NPC_BENEFITS_CONFIG.TIER_DISCOUNTS` (`constants.js:1212-1220`), and the validator only checks that `tierBenefits` exists (`constants.js:1143`).
  - **Where the two tables disagree:** only two NPCs' discounts are ever applied, because `getServiceDiscount` is called only for `refuel`, `repair` and `intel`, and no NPC offers `refuel`.
    - Whisper (intel), warm tier: 10% in the data file vs 5% live.
    - Rusty (repair), friendly tier: 15% in the data file vs 10% live.
    - Nothing consumes docking discounts, so the docking NPCs have no live value.
  - **What the player sees:** nothing. The player never sees the `benefit` strings, so they cannot contradict anything the player sees.
  - **Fix:** delete `discount` from every `tierBenefits` entry and keep `TIER_DISCOUNTS` as the single source. Leave the `benefit` strings as they are. Do **not** make `getServiceDiscount` read `tierBenefits`, because that would rebalance Whisper and Rusty, which is not a bugfix. This changes no behaviour. (82; Semantic Equivalence; downgraded in pushback)
- **[S9, was I11] Restricted-goods rule and hidden-cargo discovery chance duplicated between game and UI**:
  - **Where the copies are:**
    - `trading.js:526-563`
    - `danger.js:254-319`
    - `inspectionUtils.js:20-42, 68-81`
    - `inspection.js:108-119`
    - `RumorAlert.jsx:10-14`
  - **They agree today.** The report also claimed that `InspectionPanel.jsx:119-120` would mis-flag a legal stack of an illegal mission good. That can't happen in play:
    - The illegal mission goods (`constants.js:663`) are not in `COMMODITY_TYPES` (`:27-34`), so they can't be bought.
    - The validator treats a mission good without a `missionId` as orphaned (`state-validators.js:27-28`).
  - **Fix now:** replace the literal `0 || 1` core-system checks in `inspection.js:112` and `inspectionUtils.js:33,71` with the system-ID constants.
  - **Fix later:** build the shared `src/game/utils` contraband module only when the contraband rules next change, or when an illegal mission good becomes tradeable. (78; Type & Constraint, Semantic Equivalence; downgraded in pushback)

## Dead Code Summary

This run looked for duplication, so the dead code below was found along the way; nobody did a complete dead-code sweep. knip (`npm run all`) catches unused files and exports, but it cannot see object properties that nothing reads, which is where most of this lives. Each item was checked against ba89fbc during pushback.

**Unreferenced code**
- `MISSION_CONFIG.TYPES` (`constants.js:578`), and the `fetch`/`intel` branches in `completeMission` and `getCompletableMissions`. Git history shows these mission types were never generated (I4).
- `TradingSystem.calculateCargoUsed` (`game-trading.js:332`): only tests call it (I5).
- `GameCoordinator.getTradeCargoUsed` (`game-coordinator.js:840`): nothing calls it (I5).
- `NavigationSystem.calculateDistanceFromSol` (`game-navigation.js:34-37`): nothing calls it (S3).

**Constants and data that nothing reads**
- Nine tables in `constants.js`: `BASE_SUCCESS_RATES`, `COSTS_AND_DAMAGE`, `QUIRK_UPGRADE_BONUSES`, `FINE_AMOUNTS`, `SUCCESS_RATES`, `REPUTATION_CHANGES`, `FAILURE_CHANCES`, `REPAIR_OPTIONS`, `SCALING_FACTORS`. The only references are `// Uses …` comments (S6).
- `OUTCOME_VALUES.ACCEPT_DEMAND_CARGO_PERCENT` (`constants.js:1471`) (I9).
- `UI_CONFIG.DEFAULT_VALUES.SHIP_CONDITION`, `.FUEL` and `.SHIP_NAME` (S5).
- `npc-data.js` `tierBenefits.*.discount` and `tierBenefits.*.benefit`. The validator only checks that `tierBenefits` exists (S8).

**Referenced code that can never do anything**
- **The refuel-discount path.** No NPC has `discountService: 'refuel'`, so `RefuelPanel.jsx:44-62` (the best-discount lookup), `calculateDiscountedRefuelCost` (`refuelUtils.js:29-36`, used only by RefuelPanel) and the `discount` parameter of `RefuelManager.refuel` always see a discount of 0. The I7 rounding mismatch is unreachable for the same reason.
  - Removing this path changes no behaviour.
  - But I7 plans a `getBestServiceDiscount` in the manager that covers refuel too. Decide whether refuel discounts are planned before deleting it.
- **Discount services that are declared but never applied.** `getServiceDiscount` is called only for `refuel`, `repair` and `intel`.
  - Five NPCs' `discountService` values are never read:
    - Wei Chen, Dr Sarah Kim and Station Master Kowalski: `docking`.
    - Marcus Cole: `debt`.
    - Zara Osman: `trade`.
  - Father Okonkwo's `medical` is never read either. All of his tier discounts are 0 anyway.
  - Nothing in play changes. Either delete these values or implement the services, depending on whether they're planned.

## Type and Constraint Equivalence Notes

| Concept | Location A | Location B | Relationship | Risk | Recommendation |
|---------|------------|------------|--------------|------|----------------|
| Wormhole fuel cost | `engine/wormholes.js:115-117` (base only) | `game-navigation.js:103-126` via `previewJump` | subset / drift | high | Colour from `previewJump`; extend deps |
| Mission deadline boundary | `ActiveMissions.jsx:65-96` (EXPIRED at 0) | `mission-deadlines.js:13` (`>`), `mission.js:339` (`<=`) | drift | high | Shared `daysUntilDeadline` helper |
| Loan overdue boundary + terms | 7 dialogue files (`<= 0`, literal 500/30) | `npc.js:638-642` (`> 30`), `constants.js:1202-1203` | drift | high | `getLoanStatus` in dialogue context |
| NPC tier discount | `constants.js:1212-1220` | `npc-data.js` `tierBenefits.*.discount` | drift (shadow, unread; see S8) | low | Delete the shadow `discount` fields |
| Accept-demand cargo % | `PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT` | `NEGOTIATION_CONFIG.ACCEPT_DEMAND.CARGO_PERCENT` (+ unread `OUTCOME_VALUES` copy) | exact today | medium | One constant; honour `encounter.demandPercent` |
| Counter-failure strength increase | `OUTCOME_VALUES.COUNTER_PROPOSAL_FAILURE_STRENGTH_INCREASE` (logic) | `COUNTER_PROPOSAL.FAILURE_STRENGTH_INCREASE` (display) | exact today | medium | One constant |
| Failure thresholds | `FAILURE_CONFIG.CONDITION_THRESHOLDS` (DevAdmin) | `FAILURE_CONFIG.*.CONDITION_THRESHOLD` (rule) | exact (shadow) | low | Delete the shadow |
| Upgrade lookup | `state-validators.js:868` (UPGRADES only) | `ship.js:168-174` (+QUEST_UPGRADES) | subset | medium | Shared lookup and compute |
| Save-subtree defaults | `initialization.js` | `state-validators.js` (several) | exact copies | medium | Default factories plus per-key merge |
| Faction set | `game-dialogue.js:73-77` (no traders) | `FACTION_CONFIG.FACTIONS` | subset | low | `getFactionReps()` |
| Core system IDs | literal `0`/`1` (`inspection.js:112`, `inspectionUtils.js:33,71`) | `SOL/ALPHA_CENTAURI_SYSTEM_ID`, `CORE_SYSTEMS.IDS` | exact | low | One ID set |
| Passenger cargo space | `CargoManifestPanel.jsx:137` (`PASSENGER_CONFIG.TYPES[type]`) | `requirements.cargoSpace` (`state.js:73`) | drift | medium | Read `requirements.cargoSpace` |
| Mission type enum | `MISSION_CONFIG.TYPES` (unread, has `special`) | `'delivery'`/`'passenger'` literals | superset (dead) | low | Delete or adopt |

## Rejected Candidate Duplicates

| Candidate | Reason rejected |
|-----------|-----------------|
| Semantic Equivalence claim that the `ActiveMissions` deadline matches expiry | Wrong: game days are integers, so the HUD shows EXPIRED on a valid day. This became I2. |
| `DangerWarningDialog.jsx:57-79` partial gameState for `useEncounterProbabilities` | Not a duplicated rule. It hand-builds the input to the canonical calculation and supplies every field that calculation reads today. The contract is fragile, but this is not semantic duplication. Logged in backlog. |
| `ActiveMissions.jsx:10-23` `getCargoProgress` vs `mission.js` | Fires only for legacy `requirements.cargo` missions. The relevant drift is covered by I4. |
| Danger-zone enum as keys of 5 objects | Confidence 66. Implicit key sets, with no behavioural divergence. |
| `smuggler_panels` / `advanced_sensors` id checks vs effect fields | Confidence 65. Style issue, no divergence. |
| `CargoStoragePicker.jsx:46-53` vs `npc.js:796-797` | Intentional UI pre-check using the same constant; the manager re-validates. |
| System display names ("Hull" vs "Hull Integrity") | Confidence 65. Label copy only. |
| `[0,1]` probability clamps (`combat.js:455`, `negotiation.js:394`, `danger.js:187,245`) | A generic idiom, not a domain rule. All lenses agreed. |
| Cooldown and event days-remaining (`npc.js:331,483`, `SystemPanel.jsx:387`) | Different domains; they share nothing beyond a subtraction. |
| `getRepairCost` vs `getRepairAllCost` | Deliberately different rounding: Repair All rounds up once on the total. |
| `refuelUtils.calculateMaxRefuel` vs the manager | UI slider bound; the manager re-validates. Only the cost rounding matters, and that is in I7. |
| `state-validators.js` vs manager guards vs `dialogue/validation.js` | Different layers and purposes. |
| `event-conditions.js` vs `dialogue/faction-karma-conditions.js` | Different DSLs. `KARMA_ABOVE` being strict while `hasKarma` uses `>=` is per-DSL. |
| `useJumpValidation`, `useEncounterProbabilities`, `useDangerZone` | Thin delegation to the facade; they re-derive nothing. |
| Extracting only the base fuel formula for `wormholes.js` | Would keep the I1 bug. Rejected as a fix, not as a finding. |
| `totalUnits` in `cargoStorageUtils.js:6-8` and `npc.js:14-16` | A trivial quantity sum. |
| Karma, faction and NPC rep bounds all being −100..100; warning vs failure thresholds; KARMA `THRESHOLDS` vs `DISPLAY_THRESHOLDS` | Distinct domains whose numbers happen to match. |

## Consolidation Strategy

| Finding | Strategy |
|---------|----------|
| I1, I5, I7, S9 | **Extract a canonical domain function, or expose an existing one, behind the facade.** Each rule already has, or should have, a game-layer owner, and the UI or engine should ask the game instead of recomputing. |
| I2, I3 | **Extract a canonical domain function** (`daysUntilDeadline`, `getLoanStatus`) and pass its result to the HUD and the dialogue context. The narrative text stays per NPC. |
| I4, I6, I10 | **Extract within the owning module**: private `canComplete`, pure `computeShipCapabilities`, `createDefault*` factories. No new cross-layer coupling. |
| I9, S5, S6, S8 | **Delete the shadow, keep one constant.** |
| S1–S4, S7 | Do them opportunistically when you are next in the file. |

**Safe migration sequence** (apply per finding):

1. Add characterization tests covering both current implementations. For I1 that means line colour vs `previewJump.valid` with a degraded engine and with efficient_drive. For I2 it means the deadline day. For I3 it means day 30 vs day 31.
2. Document any intentional differences. For example, Trading has no mission-cargo branch in S9.
3. Choose or extract the canonical implementation.
4. Migrate one caller at a time.
5. Keep facade or hook wrappers where React needs one-shot getters.
6. Add regression tests for the edge cases that used to differ.

## Review Metadata

- **Agents dispatched:**
  - Semantic Equivalence (returned, 16 findings)
  - Type & Constraint Equivalence (returned, 10)
  - Domain Boundary & Intent (returned, 12)
  - Divergence Risk (returned, 7)
  - Refactoring Safety (returned, 10)
  - Verifier (returned)
- **Specialists:** all returned; none missing; no retries.
- **Files scanned:** 188 (`src/`)
- **Candidate pairs/groups discovered:** 12 orchestrator seeds; about 30 distinct groups after the specialists' reports.
- **Verified findings:** 18 (0 Critical, 9 Important, 9 Suggestions after pushback; originally 11 Important, 7 Suggestions)
- **Rejected candidates:** 17
- **Generated/vendor paths excluded:** `node_modules/`, `dist/`, `coverage/`, `scratch/`, `screenshots/`. `src/game/data/**` was limited to data that encodes rules.
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `paad/config/paad.md`
- **Steering contradictions confirmed:**
  1. CLAUDE.md "round at the calculation layer": `previewJump` fuel cost is rounded in JSX (`SystemPanel.jsx:314,392`), and `refuelUtils.calculateRefuelCost` returns an unrounded product.
  2. Bridge Pattern: pricing and contraband rules live in React (I7, S9).
  3. `engine/wormholes.js:153-158` reads `gameStateManager.state` directly.
- **Tests consulted:**
  - `tests/unit/wormhole-rendering.test.js`
  - `tests/property/wormhole-color-updates.property.test.js`
  - `tests/unit/game-trading.test.js`
  - `tests/unit/distance-calculations.test.js`
  - plus specialist-located mission, NPC and refuel tests
- **Worktree:** no; this is the main checkout. Not a submodule.
- **Prompt injection:** none detected.

## Pushback Notes (2026-11-30)

I checked every Important finding and spot-checked the Suggestions against the code at ba89fbc. The guiding constraint: change game behaviour only where the change is a bugfix.

- **I3:** the original `overdue` field could never be true. It was replaced with `dueToday` and "due today" wording, as described in I3 above.
- **I5:** ShipStatus has to keep its `MISSIONS_CHANGED` subscription, as described in I5 above.
- **I8 → S8:** two of its claims were wrong (the live docking discount, and benefit text the player supposedly sees). Its first suggested fix would have rebalanced prices.
- **I11 → S9:** its only concrete difference cannot happen in play.
- **Rechecked and still valid:**
  - **I2:** days are integers, because jump times are `ceil`'d.
  - **I4:** fetch and intel missions have never been generated in git history, so deleting their branches is safe for old saves.
  - **I6:** no upgrade lowers fuel capacity, so a single block that clamps fuel changes nothing on install.
  - **I7:** hidden NPCs have no `discountService`, so moving the discount lookup into the managers needs no narrative-flag handling to preserve behaviour today. Keep the narrative-flag filter anyway.
  - **I9:** `demandPercent` is always 20 in real play; only the DevAdmin preview data uses 30.
- **Suggestions checked afterwards:**
  - **S1, S3 and S5** are correct as written.
  - **S3:** the mission-generator travel-day copy is a fallback search that runs only on test data.
  - **S2 and S7** gained the notes above, because their fixes would otherwise change behaviour.
  - With these, every finding in the report has been checked against the code.
