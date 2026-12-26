# Architecture Report — tramp-freighter

* **Date:** 2026-12-21
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Commit:** 329e865a062c8a2c07b3474c28ec57b00e2c7247
* **Languages:** JavaScript (ES modules, JSDoc checked by `tsc --strict`), React 18, Three.js, Vite, Vitest + fast-check
* **Key directories:** `src/game/state/` (coordinator, save pipeline), `src/game/state/managers/` (28 domain managers), `src/game/` (pure calculators, event names, save format), `src/game/constants/` (8 domain config modules), `src/game/utils/`, `src/game/engine/` (Three.js), `src/features/` (21 feature folders), `src/hooks/`, `src/components/`, `src/i18n/`
* **Scope:** full repository

## Repo Overview

Tramp Freighter Blues is a single-player space-trading game that runs in the browser. It has no backend, and saves are kept in `localStorage`. `src/` holds about 300 source files (about 61k lines) and `tests/` about 868 unit, property and integration test files.

`GameCoordinator` (2436 lines) is an imperative facade over 28 managers. Each manager owns one slice of state and receives a typed capabilities object; their results come back read-only. React reads through event hooks and getters, and writes by calling coordinator methods. Lint and tests enforce the layering, numeric config and i18n rules.

This is the sixth review this month. The 2026-12-19 report had 25 flaws: 24 are marked Fixed and one Partially fixed (F-21, the type-only dialogue cycle, still open here as F-13). The 142 commits since then closed them without regressions that verification could confirm. No flaw in this report rates above Low under the project's impact rubric. What remains is mostly structural: places where the code repeats itself or has a different shape, with no failure a player would see.

## Strengths

2 security finding(s) written to paad/security/agentic-architecture-2026-12-21-tramp-freighter.md

### [S-1] Each manager gets its own capabilities, results come back read-only, and tests lock in slice ownership
- **Category:** S3 Loose coupling (also S1 Clear modular boundaries)
- **Impact:** High
- **Explanation:** Every capability result except `getOwnState` is wrapped in `readOnlyView`. A manager handed another slice therefore cannot write to it; the write has to go through that slice's owner, which emits the change and marks the save dirty. Managers never import each other. UI imports from manager files are only frozen `*_EVENTS` arrays.
- **Evidence:** `src/game/state/managers/base-manager.js:27-41` (`readOnlyResults`), excerpt: "typeof cap === 'function' && name !== 'getOwnState' ? (...args) => readOnlyView(cap(...args))"; `src/game/state/game-coordinator.js:96-101` (`readState = () => readOnlyView(this.state)`). The only import between managers is `managers/refuel.js:8` (`NPC_DISPLAY_EVENTS`). Tests: `capabilities-colocated`, `capability-views`, `slice-owner-writes`, `domain-slice-owners`, `slice-ownership-safety-net`, `own-state-writes-land`. Lint rule `COORDINATOR_INTERNALS_IN_UI` (`eslint.config.mjs:19`).
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Integration & Data, Error Handling & Observability

### [S-2] Game and i18n code import nothing from the UI, and there are no runtime import cycles
- **Category:** S4 Dependency direction is stable
- **Impact:** High
- **Explanation:** Searching `src/game` and `src/i18n` for `@features`, `@hooks`, `@context` or `@components` imports finds only one comment. A test checks for import cycles. The Three.js engine sees only a three-method view of the coordinator.
- **Evidence:** `tests/unit/no-import-cycles.test.js`; `src/game/engine/wormholes.js:146`, excerpt: "Pick<GameCoordinator,'previewJump'|'getCurrentSystem'|'getShip'>"
- **Found by:** Coupling & Dependencies

### [S-3] Saves are versioned and validated once; a failed restore rolls back, and a refused save is kept
- **Category:** S6 Consistent API contracts (save format); also S7, S11
- **Impact:** High
- **Explanation:** The list of migratable versions is derived from the migration table, and the chain throws if it stops short of the current version. `restoreState` puts the previous state back on failure. A refused save is copied to its own key before anything can overwrite it. Load failures are sorted into four kinds, and a property test feeds the loader arbitrary input.
- **Evidence:** `src/game/state/save-migrations.js:66` (`MIGRATABLE_VERSIONS = MIGRATIONS.map(...)`), `:102`, excerpt: "Migration chain stopped at"; `src/game/state/game-coordinator.js:771-836` (`restoreState`: "this.state = previousState; ... throw error"); `src/game/state/save-load.js:89-103` (`keepRejectedSave`); `src/game/state/managers/save-load.js:224-271` (`_failLoad`); `tests/property/save-loader-any-input.property.test.js`, `migration-version-bump.test.js`, `migration-registry.test.js`
- **Found by:** Integration & Data, Error Handling & Observability, Security & Code Quality

### [S-4] The one save key is protected across tabs and page-lifecycle events
- **Category:** S12 Resilience patterns
- **Impact:** High
- **Explanation:**
  - When another tab writes or clears the save, this tab stops saving.
  - A page restored from the back/forward cache checks whether the save changed while it was away.
  - Pending writes are flushed on `pagehide` and when the page is hidden.
  - A failed write keeps the state dirty, so the flush on page close tries again.
- **Evidence:** `src/persistence-lifecycle.js:18-61` (`suspendIfSaveChanged`, excerpt: "event.key === SAVE_KEY || event.key === null"; `suspendIfChangedWhileCached`); `src/game/state/managers/save-load.js:67-76` (`suspendSaves`), `_forceSave` ("Still unsaved: flushSave on page close gets one more try")
- **Found by:** Integration & Data

### [S-5] Failures are contained at each boundary and reach the player by one rate-limited route
- **Category:** S7 Robust error handling (also S8 Observability)
- **Impact:** High
- **Explanation:**
  - Each event subscriber runs in its own try/catch, so one that throws doesn't stop the rest.
  - A failed encounter resolution abandons the open encounter and returns to orbit.
  - Window errors, subscriber errors, encounter-trigger errors and animation errors all go through `reportUnexpectedError`. Its cooldown is stamped before it emits, so a subscriber that throws cannot cause a loop.
- **Evidence:** `src/game/state/managers/event-system.js:150-162` (each callback in try/catch, then `onSubscriberError`); `src/game/state/game-coordinator.js:911-927` (`reportUnexpectedError`); `src/error-reporting.js:13-23`; `src/hooks/useEncounterOrchestration.js:111-121`, excerpt: "if (game.getOpenEncounter()) game.abandonEncounter(); leaveEncounter();"; `src/game/state/managers/encounter-trigger.js:202-210` (`guarded`)
- **Found by:** Error Handling & Observability, Integration & Data

### [S-6] Coverage floors, dead-code checks and rule-lock tests fail the build
- **Category:** S11 Testability & coverage (also S5 Dependency management hygiene)
- **Impact:** High
- **Explanation:**
  - Coverage floors are 97.3% statements and 93% branches overall, and 99% / 96.5% for `src/game/state/**`.
  - knip runs over both the full project and production code only, and both runs are currently clean.
  - The no-internal-mocks ratchet is at zero.
  - There are four runtime dependencies, with a lockfile.
- **Evidence:** `vitest.config.js:51-62`; `package.json:19`, excerpt: "\"knip\": \"knip && knip --production\""; `tests/unit/no-internal-mocks.test.js:377` (`LEGACY_TARGET_COUNT = 0`); `tests/unit/path-aliases-agree.test.js`
- **Found by:** Security & Code Quality, Coupling & Dependencies

### [S-7] Refusals are typed values with a catalog key; one docked gate; pure calculators kept apart from managers
- **Category:** S6 Consistent API contracts (also S13 Domain modeling, S14 Pragmatic abstractions)
- **Impact:** Medium
- **Explanation:**
  - A refusal carries `reasonKey` and `reasonParams` as data, so logic branches on the key rather than on translated text (ADR 0019).
  - The docked gate is three one-line private methods, one per result shape, chained with `??` across about 35 station actions.
  - Price and event rules are static pure functions, kept separate from the stateful managers.
  - `liveFields` exposes a slice spread across the state tree in 33 lines.
- **Evidence:** `src/game/utils/refusal.js:24-26`, excerpt: "return { reason: t(key, params), reasonKey: key, reasonParams: params }"; `src/game/state/game-coordinator.js:1899-1919` (`#actionUndocked`, `#checkUndocked`, `#offerUndocked`); `src/game/game-trading.js` (`TradingSystem` static methods); `src/game/state/live-fields.js`
- **Found by:** Structure & Boundaries, Integration & Data

### [S-8] Construction order doesn't matter
- **Category:** S3 Loose coupling (no type-27 temporal coupling here)
- **Impact:** Medium
- **Explanation:** A capability that names a manager built later is an arrow that looks the manager up only when called. Subscriptions start only after every manager exists. A test checks that no constructor calls a capability.
- **Evidence:** `src/game/state/game-coordinator.js:652-655` (`questManager.start()`, `encounterTriggerManager.start()`); `src/game/state/managers/encounter-trigger.js:89-99`; `tests/unit/manager-constructors-call-no-capability.test.js`
- **Found by:** Coupling & Dependencies

### [S-9] Rule modules are split by topic, and the save pipeline into one-job modules
- **Category:** S2 High cohesion
- **Impact:** Medium
- **Explanation:** The old `danger-utils.js` and `state-validators.js` grab-bags are now small modules that each hold one rule. `getLoanStatus` is shared by NPCManager and seven dialogue files.
- **Evidence:** `src/game/utils/` (`pirate-rules.js`, `inspection-rules.js`, `encounter-odds.js`, `restricted-goods.js`, `taken-costs.js`, `npc-loans.js`); `src/game/state/` (`state-defaults.js`, `save-structure.js`, `save-repairs.js`, `save-migrations.js`, `cargo-stack-check.js`)
- **Found by:** Structure & Boundaries

### [S-10] Re-entrancy guards on jumps and encounters
- **Category:** S12 Resilience patterns
- **Impact:** Medium
- **Explanation:** A second jump while one is running is refused. So is docking mid-jump. Opening an encounter while one is open throws. A resolved encounter closes, so a second click on a choice is refused rather than applied twice.
- **Evidence:** `src/game/state/game-coordinator.js:1059-1063` (`refusal('game.nav.alreadyJumping')`); `src/game/state/managers/danger.js:453`, excerpt: "An encounter is already open"; `danger.js:502` (`refusal('game.danger.noEncounter')`)
- **Found by:** Integration & Data

### [S-11] Multi-step actions check what could fail before writing, and managers don't trust UI figures
- **Category:** S7 Robust error handling (also S12)
- **Impact:** Medium
- **Explanation:** Outcomes are checked in full before any of them is applied. A purchase writes the cargo, which can refuse, before charging. A free repair caps the requested percent at the ship's real damage and the tier limit, so a stale figure from the UI cannot over-repair.
- **Evidence:** `src/game/state/managers/outcome.js` (`assertAppliable`); `src/game/state/managers/trading.js:163-177`; `src/game/state/managers/repair.js:611-650` (`applyFreeRepair`, `Math.min(hullDamagePercent, realDamage, availability.maxHullPercent)`)
- **Found by:** Integration & Data, Error Handling & Observability

### [S-12] Lint keeps numbers in domain config modules
- **Category:** S9 Configuration discipline
- **Impact:** Medium
- **Explanation:** `no-magic-numbers` plus a declarator selector keep game rules in `src/game/constants/<domain>.js` and the other settings modules. The gap is in F-21.
- **Evidence:** `eslint.config.mjs:112-125`; `src/game/constants/*.js`
- **Found by:** Error Handling & Observability

### [S-13] Two-tier logging that fits a client-only app
- **Category:** S8 Observability present
- **Impact:** Low
- **Explanation:** `devLog` and `devWarn` print only in dev mode. `BaseManager` logging prefixes each message with the class name, and its warnings and errors always print. The 29 direct `console.*` calls all report real faults.
- **Evidence:** `src/game/utils/dev-logger.js`; `src/game/state/managers/base-manager.js:66-80`
- **Found by:** Error Handling & Observability

### [S-14] The i18n catalog throws on a missing English key
- **Category:** S7 Robust error handling (also S9)
- **Impact:** Low
- **Explanation:** A missing English message fails loudly rather than falling back to the key in silence.
- **Evidence:** `src/i18n/index.js:102`, excerpt: "if (message === undefined) throw new Error(`No English message: ${key}`)"
- **Found by:** Error Handling & Observability

## Flaws/Risks

1 security finding(s) written to paad/security/agentic-architecture-2026-12-21-tramp-freighter.md

All flaws below are Low. None comes with a failure a player would see today, as the project's impact rubric requires for High or Medium.

### [F-1] Raw state setters stay public with no dev-build gate, next to siblings that have one
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:** Eleven facade setters write state with no game rule applied and no `requireDevBuild`. Their siblings `updateCredits`, `updateFuel`, `updateHiddenCargo` and `setKarma` are gated. The open ones are also capability targets the game itself calls, which is why they carry no gate. This contradicts CLAUDE.md's "the coordinator or its manager gates every action". The only UI that calls them is DevAdminPanel.
- **Evidence:** `src/game/state/game-coordinator.js`, ungated: `updateCargo` :1001, `updateTime` :1108, `updateShipCondition` :1118, `updateMarketConditions` :1123, `updatePriceKnowledge` :1137, `updateActiveEvents` :1168, `updateQuestData` :1340, `setDialogueState` :1502, `clearHiddenCargo` :1858, `setEventCooldown` :2336, `setNarrativeFlag` :2341. Gated: `updateCredits` :983, `updateFuel` :995. Capability uses at :229-230, :598 (`updateCargo: (...args) => this.updateCargo(...args)`). `tests/unit/dev-build-only-methods.test.js` lists none of the ungated ones.
- **Found by:** Structure & Boundaries, Security & Code Quality, Integration & Data
- **Status:** Fixed
- **Status reason:** All eleven setters call `requireDevBuild`. The capabilities that pointed at them now call the owning manager, as the credit, fuel, and debt setters already did, so the game's own code never needs the facade's copy. The report's list was incomplete: code reviews of this branch found ten more, which are gated too. `dev-build-only-methods.test.js` covers them all, and fails on any new method that nothing in `src` calls but its own capability, unless it is gated, named like a read, or listed there as an exception. `production-build-gameplay.test.js` plays an outcome, a jump, a debt payment, and dialogue writes with `DEV=false`.
- **Status date:** 2026-12-26 06:19 UTC
- **Status commit:** 4ba68fe3, 7b4fd722, b07a9dbf, fcf71f99

### [F-2] Double-clicking a cargo row's "Sell all" can sell the next row too
- **Category:** 19 Lack of idempotency (UI input handling)
- **Impact:** Low. Proposed as Medium, reduced in verification; not confirmed with a test.
- **Explanation:** Rows are keyed by index, and nothing guards the button against a second click. When the first click empties stack 0, React re-renders before the second click is dispatched. The button under the cursor then holds the next stack's index and quantity. With two sellable stacks, a double-click on row 0 sells both. Addressing stacks by id would not change this, since the new button would carry the new id. The cause is the missing click guard combined with the rows shifting. InfoBrokerPanel has such a guard; TradePanel does not.
- **Evidence:** `src/features/trade/TradePanel.jsx:385` (`key={index}`), `:408-411`, excerpt: "onClick={() => handleSellStack(index, stack.qty)}"; `TradePanel.jsx:144-162` (`handleSellStack`, no guard); `src/game/state/managers/ship.js:536-548` (`_transfer`: `from.splice(index, 1)`); compare `src/features/info-broker/InfoBrokerPanel.jsx:76-81` (`buyingRumorRef`)
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** Confirmed with a failing test, so this was a real bug: a double-click sold the next stack too. `src/components/first-click.js` follows each run of quick clicks, wherever it began. Buttons that remove or move their row (Sell All, Fence All, Move to Hidden, Move to Regular, a job's Accept) ignore every later click. Buttons made for repeated clicks (Buy, Sell 1, Fence 5) take one only if the run has not removed its row, and refuse the first that crosses over from another button. The first two attempts were incomplete, and code reviews of this branch found it. They guarded each button apart, so a second click on a different kind of button still acted, and they read `event.detail`, which Safari and Firefox leave at 1 for every tap, so no double-tap was stopped. A run is now also recognized by time and place. The same guard covers the other places that read `event.detail`, plus Buy Rumor, story choices, dialogue choices, and the confirm buttons that a small screen can put under the button that opened them. Since 4b27dd60, a second click that lands on another button because the first changed the screen is dropped for the whole app, so a new button needs nothing for that. The guards on named buttons cover what that rule can't see: a button that must not act twice, a row whose buttons the next row reuses, and a confirm button just beside the one that opened it. A press just after a miss counts as a first click if the run has pressed no button yet (8ea40847), because the guards had refused it and every quick press after it. A miss on a dialog that the run itself opened does not count (e68e7556), or a third quick click could confirm it. After a quick move to a neighboring button, only the first press there is refused (839c284d), where the guards had refused every one until a pause. That exception let a third quick click act on a cargo row or a reply that the first had put under the same button, so those lists now carry `data-click-item`, and a button whose item the run changed stays refused (c48bc022).
- **Status date:** 2026-12-26 06:18 UTC
- **Status commit:** d913f9d5, 101df839, 1539fbe0, 2236a760, 11b6b995, 4b27dd60, 8ea40847, 6e87a035, e68e7556, 839c284d, c48bc022

### [F-3] "Not docked" and refused outcomes come back in several shapes
- **Category:** 24 Inconsistent API contracts (also 34)
- **Impact:** Low, structural only
- **Explanation:** Most station actions refuse with `game.nav.notDocked`. The exceptions:
  - `startDialogue` throws, on purpose.
  - `takeTip` returns `null`.
  - `getMaxRefuel` returns `0`.
  - `getCompletableMissions` returns `[]`.

  `RefusedOutcome` declares only `reason`, not the `reasonKey`/`reasonParams` that `refusal()` adds. On success, `reason` is `''` in some results and `null` in others. No caller misbehaves today, because station UI renders only when docked.
- **Evidence:** `src/game/state/game-coordinator.js:1515-1520`, excerpt: "throw new Error(`Cannot talk to ${npcId}: the ship is not docked`)"; `:1546-1548`, excerpt: "return this.isDocked() ? this.npcManager.takeTip(npcId) : null;"; `:1719`, `:2253-2256`; `src/game/state/game-state.d.ts:704-707` (`interface RefusedOutcome { refused: true; reason: string; }`); `src/game/state/managers/ship.js:431`
- **Found by:** Integration & Data, Error Handling & Observability
- **Status:** Fixed
- **Status reason:** Every successful or valid result in the managers now has `reason: null`; nine still had `''`. `RefusedOutcome` declares the optional `reasonKey` and `reasonParams` that refusals carry, and the declared `reason` types allow null where a check can return it. The four station exceptions are unchanged on purpose: `startDialogue` throws because calling it in orbit is a bug in the caller, and the other three are reads whose empty answer is correct.
- **Status date:** 2026-12-25 17:24 UTC
- **Status commit:** 63aa5d36

### [F-4] The danger panels build cost bundles and fine sums from config themselves
- **Category:** 25 Business logic in the UI (also 28)
- **Impact:** Low, structural only. The copies agree today.
- **Explanation:** The previews go through `game.previewTakenCosts`, but each panel decides for itself which config values make up a result. That decision is also in the managers. If a manager changes which costs an outcome charges and the panel is not updated, the preview will be wrong. This is what is left over from the previous review's F-1 and F-4 fixes.
- **Evidence:** `src/features/danger/inspectionUtils.js:100-110` (`fineDebtPreview`, excerpt: "unpaid(INSPECTION_CONFIG.FLEE.FAILURE_FINE + restrictedFine)") vs `src/game/state/managers/inspection.js:180-202, 268-350`; `src/features/danger/CombatPanel.jsx:135-140` (`COMBAT_CONFIG.EVASIVE.SUCCESS_FUEL_COST`, `RETURN_FIRE.FAILURE_CREDITS_LOSS`); `demandPercent ?? PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT` at `NegotiationPanel.jsx:69`, `PirateEncounterPanel.jsx:77`, `managers/negotiation.js:231, 275`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** What an outcome charges is now decided once. `encounter-costs.js` holds the cost bundles that a panel previews (escaping pirates, being boarded, running from customs, a hull breach, the two engine repairs, answering a distress call, and calling for help; the last two were added after the first commit below, when the code review found them missing), `inspection-rules.js` gains `cooperateFine` and `fleeFailureCredits`, and `pirate-rules.js` gains `cargoDemandPercent`. The managers build their outcomes from these, and the panels preview the same bundles.
- **Status date:** 2026-12-25 17:51 UTC
- **Status commit:** 69b1d4c9, af07fe57

### [F-5] "Sum of stack quantities" is written out in about eight places
- **Category:** 9 Shotgun surgery
- **Impact:** Low, structural only. All copies agree today.
- **Explanation:** `tradeCargoUsed` in `cargo-space.js` exists, but managers and a feature util each write their own one-line sum. The HUD and the manifest use the shared helpers, though they still write out the `trade + passenger` sum themselves.
- **Evidence:** `src/game/state/managers/outcome.js:449` (`countUnits`), `managers/npc.js:86` (`totalUnits`), `src/features/cargo-storage/cargoStorageUtils.js:10` (`totalUnits`), `managers/ship.js:559, 781`, `managers/quest-manager.js:429`; `src/features/hud/ShipStatus.jsx:38`, excerpt: "tradeCargoUsed(cargo) + passengerCargoUsed(missions.active)" vs `managers/ship.js:819-823` (`getCargoUsed`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `tradeCargoUsed` is now `totalUnits`, the one sum of stack quantities, and all twelve copies use it, filtered lists included. The new `holdUsed` adds passengers, for the HUD and for salvage that must fit, and, since the code review, for the ship manager and the manifest.
- **Status date:** 2026-12-25 17:51 UTC
- **Status commit:** 69b1d4c9, 7a40e6e9

### [F-6] Load repairs are split between `restoreState` and `save-repairs.js`
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:** The coordinator repairs null credits and stats inline, while `addStateDefaults`, described in its file as filling and repairing a save, handles the rest. Both add to the same `repairs` set. The inline step has to run before `checkSave`, and DEVELOPMENT.md documents this.
- **Evidence:** `src/game/state/game-coordinator.js:779-803`, excerpt: "if (migratedState.player && migratedState.player.credits === null) { ... repairs.add('credits'); }"; `src/game/state/save-repairs.js` (`addStateDefaults`); `src/game/state/game-state.d.ts:49` (`LoadRepair`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `resetNullNumbers` in `save-repairs.js` holds the null credits and stats repair, and `restoreState` calls it before `checkSave`. All load repairs are now in one file.
- **Status date:** 2026-12-25 17:12 UTC
- **Status commit:** 69b1d4c9

### [F-7] The generic quest engine holds Tanaka-only rules and HUD text
- **Category:** 11 Low cohesion
- **Impact:** Low, structural only
- **Explanation:** QuestManager has a generic engine (`registerQuest`, `advanceQuest`, `canStartStage`), but its one quest's supply contributions, progress strings and mission display sit in the same class.
- **Evidence:** `src/game/state/managers/quest-manager.js:68` (`TANAKA_MISSION_DISPLAY_EVENTS`), `:95` (`TANAKA_REQUIREMENT_PROGRESS`), `:402-565` (`canContributeSupply`, `contributeSupply`, `isTanakaQuestActive`, `getTanakaMissionDisplay`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** The Tanaka-only rules (supply contributions, `isTanakaQuestActive`, and the HUD line with its progress table and event list) moved to a new `TanakaManager` in `tanaka.js`. It holds no state: it reads quest records through QuestManager and writes through `updateQuestData`. The exotic-matter and jump counters stay in QuestManager with the other quest event handlers.
- **Status date:** 2026-12-25 17:31 UTC
- **Status commit:** ebf69516

### [F-8] NPCManager also runs loans, cargo storage and one NPC's gift; DebtManager builds its own missions
- **Category:** 11 Low cohesion
- **Impact:** Low, structural only
- **Explanation:** DEVELOPMENT.md describes NPCManager as "NPC presence and relationships". It also holds a lending ledger, a cargo warehouse and a gift for one NPC. DebtManager builds mission objects by hand, separately from `mission-generator.js`, and owns the docking fee.
- **Evidence:** `src/game/state/managers/npc.js:608` (`giveOkonkwoGift`), `:775-927` (loans), `:998-1114` (cargo storage); `src/game/state/managers/debt.js:721-762` (`generateFavorMission`) vs `src/game/mission-generator.js:303-320`; `debt.js:792-804` (`chargeStationFee`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Loans, stored cargo, and Father Okonkwo's gift moved from NPCManager to a new `NPCFavorsManager` in `npc-favors.js` (ebf69516). It owns four fields of each NPC record (`loanAmount`, `loanDay`, `lastFavorDay`, and `storedCargo`) and changes the rest through NPCManager; DEVELOPMENT.md's tables say so. `generateFavorMission` in `mission-generator.js` now builds Cole's favor jobs; DebtManager decides when he asks and which systems are in reach. `chargeStationFee` stays in DebtManager, because what the player can't pay is added to the debt.
- **Status date:** 2026-12-25 18:03 UTC
- **Status commit:** 756936d2

### [F-9] `string-utils.js` is a grab-bag that says it serves UI components, but managers import it
- **Category:** 29 "Utility" dumping ground
- **Impact:** Low, structural only
- **Explanation:** One module sanitises input, formats event durations and credits, rounds percentages and capitalises strings. Its header says it serves "UI components", yet four managers import it. Elsewhere in `src/game/utils/`, `star-visuals.js` is used only by the engine.
- **Evidence:** `src/game/utils/string-utils.js:1-6` (header); exports `sanitizeShipName`, `capitalizeFirst`, `pluralizeDays`, `eventTimeLeft`, `formatCredits`, `keyedCredits`, `toPercent`; imported by `managers/npc.js`, `ship.js`, `quest-manager.js`, `negotiation.js`
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** The input rule `sanitizeShipName` moved to `src/game/utils/ship-name.js`, and `star-visuals.js` moved to `src/game/engine/`, its only user. What stays in `string-utils.js` is formatting that many screens share, which is what its header says.
- **Status date:** 2026-12-25 17:24 UTC
- **Status commit:** 63aa5d36

### [F-10] Text produced by the game layer depends on the module-global i18n locale
- **Category:** 1 Global mutable state
- **Impact:** Low, structural only
- **Explanation:** `locale` and `sharedParams` are module-level `let`s. Every refusal built in game code reads them at call time. `withParams` limits the effect with try/finally and refuses Promises.
- **Evidence:** `src/i18n/index.js:48` (`let locale`), `:59` (`let sharedParams = NO_PARAMS`); `src/game/utils/refusal.js:24-26`
- **Found by:** Structure & Boundaries
- **Status:** Won't fix
- **Status reason:** The code follows the i18n design (`docs/plans/2026-12-15-i18n-design.md`), which has one active language, set with `setLocale`. `withParams` already restores the shared parameters in a `finally`. Passing a language through every refusal would change every manager to support a second language at once, which nothing needs. The agent made this call; the developer did not.
- **Status date:** 2026-12-25 18:03 UTC

### [F-11] Two capabilities called `updateTime` behave differently
- **Category:** 27 Temporal coupling (also 6)
- **Impact:** Low, structural only. Correct today.
- **Explanation:** Navigation receives the raw setter and has to wrap it in `withTimeChecksHeld` itself. Outcome's capability of the same name is already wrapped, and Repair receives the wrapped version under the name `advanceTime`. This was listed as left over after the previous review's F-12.
- **Evidence:** `src/game/state/game-coordinator.js:229`, excerpt: "updateTime: (days) => this.updateTime(days)"; `:604`, excerpt: "updateTime: (newDays) => this.updateTimeWithChecksHeld(newDays)"; `:272` (`advanceTime`); `src/game/state/managers/navigation.js:176-197`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** Outcome's capability is now `advanceTime`, the name Repair already used for the version that holds the time checks. `updateTime` means only the plain setter, which navigation gets and wraps in `withTimeChecksHeld` itself. Each typedef says which one it is.
- **Status date:** 2026-12-25 16:58 UTC
- **Status commit:** 6411659a

### [F-12] Several capabilities read another manager's slice by raw state path
- **Category:** 6 Leaky abstractions
- **Impact:** Low, structural only. The reads are read-only views.
- **Explanation:** These capabilities read the state path directly although the owning manager has a getter. If a slice moves or changes shape, each of these lambdas has to change along with its owner.
- **Evidence:** `src/game/state/game-coordinator.js`:
  - `:147, :207, :373` read `world.activeEvents`.
  - `:213, :330, :362` read `world.priceKnowledge`.
  - `:497` reads `player.factions`.
  - `:544, :642` read `npcs`.
  - `:545` is `getDebt: () => this.requireState().player.debt`.
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** Every read the report lists now goes through the owning manager: `EventsManager.getActiveEvents`, `TradingManager.getPriceKnowledge` and `getMarketConditions`, `DangerManager.getFactions`, `NPCManager.getNpcs`, and `DebtManager.getDebt`.
- **Status date:** 2026-12-25 16:58 UTC
- **Status commit:** 6411659a

### [F-13] A type-only cycle between DialogueManager and GameCoordinator, which the cycle test cannot see
- **Category:** 5 Circular dependencies
- **Impact:** Low, structural only
- **Explanation:** `DialogueApi` is still a `Pick` of the coordinator, and the coordinator imports DialogueManager. The cycle test reads imports with `ts.preProcessFile`, which does not see JSDoc `import()` types. A future type-level cycle would therefore also pass. This is the previous report's F-21, marked Partially fixed.
- **Evidence:** `src/game/state/managers/dialogue.js:~43` (`Pick<import('@game/state/game-coordinator.js').GameCoordinator, …>`); `tests/unit/no-import-cycles.test.js:48` (`ts.preProcessFile`)
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `DialogueApi` is typed from the managers that own each method, so no manager names the coordinator any more. A new case in `no-import-cycles.test.js` fails if one does, in a type or otherwise.
- **Status date:** 2026-12-25 17:24 UTC
- **Status commit:** 63aa5d36

### [F-14] Each panel must know which event list keeps each getter fresh, and nothing checks the panel side
- **Category:** 6 Leaky abstractions
- **Impact:** Low, structural only. No stale display today.
- **Explanation:** Tests check that each `*_EVENTS` list covers its getter's reads. Nothing checks that a panel subscribes to the list for each getter it calls. StationMenu calls `getNPCsHere` without `NPC_DISPLAY_EVENTS`, and that getter also reads narrative flags, whose setter emits nothing. StationMenu shows current data today only because it re-renders whenever App does.
- **Evidence:** `src/features/station/StationMenu.jsx:45-69`; `src/game/state/managers/npc.js:65-68` (`NPC_DISPLAY_EVENTS`), `:539-544`; `src/game/state/managers/event-engine.js:213-216` (`setFlag`); `tests/unit/facade-getter-event-lists.test.jsx`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `event-lists-cover-reads.test.js` now also checks the panel side: a UI file that calls a listed getter must name every event in that getter's list, or be listed as reading it once in a handler. It found two files, and both now subscribe: `StationMenu` to `NPC_DISPLAY_EVENTS`, and `CargoStoragePicker` to `TRADE_DISPLAY_EVENTS`. The check matches source text, so it shows that a file names the events, not that it subscribes to them.
- **Status date:** 2026-12-25 17:14 UTC
- **Status commit:** 7950f2bd

### [F-15] A comment says manager start order matters, but it no longer does
- **Category:** 27 Temporal coupling (stale comment)
- **Impact:** Low, structural only
- **Explanation:** The comment implies that Quest has to subscribe before EncounterTrigger. Quest subscribes to `JUMP_COMPLETED` and `DOCKED`, and EncounterTrigger to `TIME_CHANGED` and `DEBT_CLEARED`. They share no event, so a reader would keep an ordering that nothing needs.
- **Evidence:** `src/game/state/game-coordinator.js:652-653`, excerpt: "Quest docking work subscribes first"; `src/game/state/managers/quest-manager.js:125-131`; `src/game/state/managers/encounter-trigger.js:90-97`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed (pre-existing)
- **Status reason:** The comment was reworded in 2b261146 and removed in 375587ae, before this session. The three `start()` calls carry no comment about order now.
- **Status date:** 2026-12-25 16:58 UTC

### [F-16] `game-state.d.ts` is imported widely and changes often
- **Category:** 4 High/unstable dependencies
- **Impact:** Low, structural only
- **Explanation:** 107 `src` files reference it, and it has had 67 commits since 2026-12-01. It holds only types, so the cost is type-check time and review noise, not behaviour. The previous review chose not to split it (F-24); it is listed here only to keep the record continuous.
- **Evidence:** `src/game/state/game-state.d.ts`; `git log --since=2026-12-01 -- src/game/state/game-state.d.ts` (67 commits)
- **Found by:** Coupling & Dependencies
- **Status:** Won't fix
- **Status reason:** The file was not split. The developer was offered this split in the F-24 session of the previous report, where it was rejected because the file holds only types and splitting it would change about 106 importers for readability alone (`paad/logs/fix-architecture.md`).
- **Status date:** 2026-12-25 18:03 UTC

### [F-17] Six events with payloads are missing from the typed payload map
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low, structural only. The casts match the emitted shapes today.
- **Explanation:** These events have no entry in `EventPayloads`, so their payloads are typed `unknown`: `EXOTIC_MATTER_COLLECTED`, `PASSENGER_SATISFACTION_CHANGED`, `PAVONIS_RUN_TRIGGERED`, `JUMP_COMPLETED`, `CONDITION_WARNING` and `UNDOCKED`. App's subscribers cast the payload, and only a comment stands in for the contract.
- **Evidence:** `src/game/state/managers/event-system.js:12-21`; emitters at `quest-manager.js:650`, `mission.js:491`, `game-coordinator.js:1385`, `navigation.js:266`, `ship.js:308`, `navigation.js:389`; `src/App.jsx:223-227`, excerpt: "const { count, total } = /** @type {{count: number, total: number}} */ (data);"
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** All six events are in `EventPayloads`, so tsc checks each emitter against its subscribers, and App's two casts are gone. The reasons passengers' moods change are a named type, `PassengerMoodReason`.
- **Status date:** 2026-12-25 17:04 UTC
- **Status commit:** ca2e9242

### [F-18] MissionManager announces a credits change that is not its to announce
- **Category:** 17 No clear ownership of data
- **Impact:** Low, structural only
- **Explanation:** `completeMission` calls `updateCredits`, and StateManager, which owns credits, emits `CREDITS_CHANGED`. MissionManager then emits it again.
- **Evidence:** `src/game/state/managers/mission.js:387-394`, excerpt: "this.capabilities.emit(EVENT_NAMES.CREDITS_CHANGED, this.capabilities.getCredits());"; `src/game/state/managers/state.js:79`
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** `completeMission` no longer emits `CREDITS_CHANGED`; StateManager's `updateCredits` already does. A new test checks that pay is announced once.
- **Status date:** 2026-12-25 17:04 UTC
- **Status commit:** ca2e9242

### [F-19] Nothing is undone when an action throws partway, and the scheduled save keeps the half-done state
- **Category:** 26 Poor transactional boundaries
- **Impact:** Low, structural only. No input triggers it today.
- **Explanation:** A jump spends fuel, then advances time, which runs the daily jobs, then changes location. If a daily job throws, the fuel is spent and the day has passed, but the ship has not moved, and the save already scheduled writes that state. Actions avoid this by checking before they write (S-11), not by rolling back.
- **Evidence:** `src/game/state/managers/navigation.js:176-197` (`updateFuel` → `updateTime` → `updateLocation` inside `withTimeChecksHeld`); `src/game/state/managers/time.js:53-80`; `src/game/state/managers/save-load.js:127-146`
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** A jump, an emergency patch, an encounter choice, or a story choice that throws now puts the game back as it was and tells the UI, so the scheduled save can't keep a half-done action. These are the actions that advance time. An encounter still closes, as it did before, with its costs undone, and since the second code review so does a story, which otherwise threw on every try and every reload. An error in the jump animation undoes nothing, because the jump is complete by then.
- **Status date:** 2026-12-25 20:23 UTC
- **Status commit:** 952e31c8, 93b4bc78, 78bb7adf

### [F-20] The outcome display keeps its own copy of the pirate choice routing, and its penalty text ignores clamping
- **Category:** 25 Business logic in the UI
- **Impact:** Low, structural only (display)
- **Explanation:** `PIRATE_CHOICE_ALIASES` repeats the routing in DangerManager; its comment says GameCoordinator. The counter-proposal failure text shows the raw threat-strength difference as "-N%". Combat clamps the chance to 0..1, so when the chance is already near 0 the real drop is smaller than the text says.
- **Evidence:** `src/hooks/encounter-outcome-display.js:200-202`, excerpt: "PIRATE_CHOICE_ALIASES = { flee: 'evasive', surrender: 'accept_demand' }" vs `src/game/state/managers/danger.js:565-592`; `encounter-outcome-display.js:20-29` (`counterProposalFailureText`); `src/game/state/managers/combat.js:542` (`finalChance: Math.max(0, Math.min(1, total))`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `PIRATE_CHOICE_ALIASES` now lives in `pirate-rules.js`, and both DangerManager's routing and the outcome display read it. The penalty text is unchanged, because the figure it shows is always right (see the log).
- **Status date:** 2026-12-25 17:12 UTC
- **Status commit:** 69b1d4c9

### [F-21] Lint lets the literal 100 through, so bounds that have names are written as literals
- **Category:** 28 Magic numbers/strings
- **Impact:** Low, structural only. All agree with their constants today.
- **Explanation:** `100` is exempt from both magic-number rules. Three places write a bound as `100` that has a named constant, or would need one.
- **Evidence:** `eslint.config.mjs:116`; `src/features/dialogue/DialoguePanel.jsx:230` (`max: 100`, though `REPUTATION_BOUNDS` exists); `src/game/state/managers/repair.js:626` (`hullDamagePercent > 100`; `CONDITION_BOUNDS.MAX` is used at :640); `src/game/state/managers/mission.js:482` (`Math.min(100, …)`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** Every `100` used as a bound, a default, or a full scale now reads its constant, including `PASSENGER_CONFIG.SATISFACTION_BOUNDS`, which is new. The dev panel's input limits were missed at first, and were fixed after the code review. Lint now rejects a literal `100` in a comparison, in a `Math` call, or as a default, including `===`, `??`, and `||` since the second code review; percent arithmetic may still use it.
- **Status date:** 2026-12-25 20:23 UTC
- **Status commit:** ca2e9242, d408ccb1, 02eea9ef

### [F-22] A misspelled faction in authored dialogue hides a choice without any error
- **Category:** 20 Weak error handling strategy
- **Impact:** Low, structural only
- **Explanation:** `hasFactionRep` accepts any string. An unknown faction logs a warning and returns false, so the choice silently disappears. Dialogue tree structure is checked at load, but faction names are not.
- **Evidence:** `src/game/data/dialogue/faction-karma-conditions.js:31-35` (`hasFactionRep(faction: string)`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** A misspelled faction now fails twice: tsc rejects it, because `hasFactionRep`, `hasMixedReputation`, and `getFactionAttitudeModifier` take a `Faction`, and `hasFactionRep` throws instead of returning false. The dialogue engine already catches a throwing condition and tells the player something went wrong, so the choice is not lost in silence.
- **Status date:** 2026-12-25 17:04 UTC
- **Status commit:** 9a9cad8a

### [F-23] `validateNPCDefinition` is called only by tests, and its `@internal` tag hides that from knip
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low, structural only
- **Explanation:** Its doc says it prevents runtime errors during game initialization, yet nothing in `src` calls it, not even its own file. Only tests run it. The previous review's F-22 fix says the remaining `@internal` exports are used in their own files; this one is not, and nothing checks that claim.
- **Evidence:** `src/game/data/npc-data.js:24-35`; called from `tests/unit/npc-extensibility.test.js`, `npc-data-definitions.test.js`, `npc-data-parameterized`, `yumi-npc`, `all-npc-data-validation`
- **Found by:** Security & Code Quality
- **Status:** Fixed
- **Status reason:** `validateNPCDefinition`, its `NPC_VALIDATION` constant, and the tests of both are deleted. Every NPC is typed as `NPCDefinition`, so tsc already rejects a missing field; deleting one NPC's `initialRep` gave TS2741.
- **Status date:** 2026-12-25 17:04 UTC
- **Status commit:** 9a9cad8a

## Coverage Checklist

Statuses count this report's findings only; routed findings are in the security file's checklist.

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Observed | #F-10 |
| 2 | God object | Not observed | — |
| 3 | Tight coupling | Not observed | — |
| 4 | High/unstable dependencies | Observed | #F-16 |
| 5 | Circular dependencies | Observed | #F-13 |
| 6 | Leaky abstractions | Observed | #F-12, #F-14 |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Observed | #F-5 |
| 10 | Feature envy / anemic domain model | Not observed | — |
| 11 | Low cohesion | Observed | #F-7, #F-8 |
| 12 | Hidden side effects | Not observed | — |
| 13 | Inconsistent boundaries | Observed | #F-1, #F-6 |
| 14 | Distributed monolith | Not applicable | single browser process |
| 15 | Chatty service calls | Not applicable | no network calls |
| 16 | Synchronous-only integration | Not applicable | no services |
| 17 | No clear ownership of data | Observed | #F-18 |
| 18 | Shared database across services | Not applicable | one localStorage key, no services |
| 19 | Lack of idempotency | Observed | #F-2 |
| 20 | Weak error handling strategy | Observed | #F-22 |
| 21 | No observability plan | Not observed | — |
| 22 | Configuration sprawl | Not observed | — |
| 23 | Dependency injection misuse | Not observed | — |
| 24 | Inconsistent API contracts | Observed | #F-3, #F-17 |
| 25 | Business logic in the UI | Observed | #F-4, #F-20 |
| 26 | Poor transactional boundaries | Observed | #F-19 |
| 27 | Temporal coupling | Observed | #F-11, #F-15 |
| 28 | Magic numbers/strings everywhere | Observed | #F-21 |
| 29 | "Utility" dumping ground | Observed | #F-9 |
| 30 | Security as an afterthought | See security file | see paad/security/ |
| 31 | Dead code / unused dependencies | Observed | #F-23 |
| 32 | Missing or inadequate test coverage for critical paths | Not observed | — |
| 33 | Hard-coded credentials or secrets in source | See security file | see paad/security/ |
| 34 | Inconsistent error/logging conventions across services | Observed | #F-3 |

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-1 |
| S2 | High cohesion | Observed | #S-9 |
| S3 | Loose coupling | Observed | #S-1, #S-8 |
| S4 | Dependency direction is stable | Observed | #S-2 |
| S5 | Dependency management hygiene | Observed | #S-6 |
| S6 | Consistent API contracts | Observed | #S-3, #S-7 |
| S7 | Robust error handling | Observed | #S-5, #S-11, #S-14 |
| S8 | Observability present | Observed | #S-5, #S-13 |
| S9 | Configuration discipline | Observed | #S-12, #S-14 |
| S10 | Security built-in | See security file | see paad/security/ |
| S11 | Testability & coverage | Observed | #S-3, #S-6 |
| S12 | Resilience patterns | Observed | #S-4, #S-10, #S-11 |
| S13 | Domain modeling strength | Observed | #S-7 |
| S14 | Simple, pragmatic abstractions | Observed | #S-7 |

## Hotspots

1. `src/game/state/game-coordinator.js`: has the setters with no gate (F-1), the capability wiring with its two `updateTime`s and raw slice reads (F-11, F-12), the split load repairs (F-6) and the stale start-order comment (F-15). It also holds the read-only capability wiring and the docked gates (S-1, S-7), so both the risks and the strong core meet here.
2. `src/features/danger/` and `src/hooks/encounter-outcome-display.js`: panels that work out cost bundles, fine sums and choice routing from config alongside the managers (F-4, F-20). The F-1/F-4 rules from the previous review now stop at the boundary between "what is taken" and "what is charged".
3. `src/game/state/managers/npc.js`, `quest-manager.js`, `debt.js`: the managers whose contents have spread beyond their stated domain (F-7, F-8), and where the stack-sum copies sit (F-5).

## Next Questions

1. Which of the eleven ungated facade setters (F-1) are meant to be public facade API, and which exist only as capability targets or for the dev panel?
2. Should a UI panel ever decide which config values make up an outcome's cost, or is "what is charged" meant to be as game-owned as "what is taken" (F-4)?
3. Is a quest-specific rule set expected beyond Tanaka's, and if so, where is quest-specific code meant to live (F-7)?
4. Should the event-list coverage tests also check the panel side, so that each getter a panel calls is matched to a list it subscribes to (F-14)?
5. Is a double-click on a button that removes a row meant to be handled by each button, or is there a shared expectation for destructive list actions (F-2)?

## Analysis Metadata

- **Agents dispatched:** Structure & Boundaries (flaw types 1, 2, 9, 10, 11, 13, 29; S1, S2, S13, S14); Coupling & Dependencies (3–8, 23, 27; S3–S5); Integration & Data (14–19, 24, 26; S6, S12); Error Handling & Observability (12, 20–22, 25, 28, 34; S7–S9); Security & Code Quality (30–33; S10, S11); and one Verifier. All ran as `paad:paad-analyst` and were read-only.
- **Scope:** full repository, with about 300 source files in `src/` and 868 test files in `tests/`. Medium scope, so one instance of each specialist.
- **Raw findings:** 59 (30 strengths, 29 flaws)
- **Verified findings:** 40 (16 strengths, 24 flaws)
- **Filtered out:** 19. Three flaws were dropped: SB-3, because preferences ownership is documented at DEVELOPMENT.md:278; CD-3, because the cross-manager rules are the facade's documented role; and ID-6, because its consequence could not be confirmed. The other 16 were merged as duplicates: 14 strengths and 2 flaws.
- **By impact:** 6 high, 6 medium, 2 low among strengths; 0 high, 0 medium, 23 low among flaws. These counts cover this report's own findings only; the routed findings are excluded.
- **Security:** 3 finding(s) written to paad/security/agentic-architecture-2026-12-21-tramp-freighter.md
- **Steering files consulted:** CLAUDE.md, AGENTS.md, DEVELOPMENT.md, paad/adrs/0001–0019, paad/architecture-reviews/2026-12-19-tramp-freighter-architecture-report.md (prior statuses), paad/config/paad.md, paad/config/agentic-architecture.md
- **Steering contradictions found:** CLAUDE.md says the coordinator gates every action (see F-1); DEVELOPMENT.md describes NPCManager's scope more narrowly than the code (see F-8); the coordinator comment on start order is stale (F-15).
- **Out-of-scope issues:** confirmed items were added to `docs/backlog.md`, as `paad/config/paad.md` asks.
