# Architecture Report — tramp-freighter

* **Date:** 2026-12-12
* **Model:** Claude Opus 5.5 (claude-opus-5-5)
* **PAAD version:** 2.1.0
* **Commit:** 31dcbfc39afc392e511e57701331988b2060b663
* **Languages:** JavaScript (ES modules) + JSDoc checked by tsc (strict), React 18, Three.js 0.150, Vite; Vitest + Testing Library + fast-check
* **Key directories:** `src/game/state/` (coordinator, capabilities, 25 managers, save validation), `src/game/` (stateless calculators, constants, data, engine, utils), `src/hooks/` (bridge hooks), `src/features/` (panels + pure utils), `src/components/`, `src/context/`, `tests/` (unit, property, integration)
* **Scope:** full repository

## Repo Overview

Tramp Freighter Blues is a single-player space-trading game that runs entirely in the browser. It has no backend, and saves go to one `localStorage` key.

**Size.** There are 208 source files in `src/`, about 50k lines, and about 730 test files.

**The coordinator.** `GameCoordinator` (`src/game/state/game-coordinator.js`, 2,311 lines) is both the composition root and the facade. It builds the domain managers and hands each one a capabilities object, in which every getter returns a read-only view.

**The layers.** React reaches the game through `useGameEvent` and the action hooks. `App.jsx` switches between view modes.

**Changes since the last review.** About 130 commits have landed since the 2026-12-06 report (commit 3992ba17). In that time F-1 through F-25 were worked through, including F-17, F-18 and F-19, which moved data access behind hooks, split constants by layer and regrouped state slices.

**This run.** The verifier confirmed no High or Medium flaw. Every flaw below is Low and structural: none has a path a player can reach today that produces a wrong outcome. The most useful items are:
- a dead feature whose two gates read different state (F-1);
- drift in the event contract (F-2);
- write-time checks that are looser than load-time checks (F-3);
- discounts that the caller supplies (F-4).

## Strengths

### [S-1] Layer locks and an acyclic runtime import graph
- **Category:** S1 Clear modular boundaries / S4 Dependency direction is stable
- **Impact:** High
- **Explanation:**
  - Lint layer locks cover features, components, context, hooks, game and state.
  - The alias-resolved runtime graph over all 208 files has no cycles. The only cycle is type-only, through JSDoc `import()`.
  - Nothing under `src/game` imports the UI.
  - Managers import only `./base-manager.js`.
  - `src/main.jsx` is the only runtime importer of `GameCoordinator`.
- **Evidence:**
  - `eslint.config.mjs:49-67` defines `GAME_DATA_IN_UI`, `FEATURE_IN_HOOK`, `UI_IN_GAME` and `RENDER_IN_STATE`.
  - `eslint.config.mjs:289,298,316,325` apply them.
  - `eslint.config.mjs:18` bans `saveGame` in managers.
- **Found by:** Structure & Boundaries, Coupling & Dependencies

### [S-2] Capability injection with read-only getters
- **Category:** S3 Loose coupling
- **Impact:** High
- **Explanation:**
  - Each manager gets a narrow capabilities object.
  - `BaseManager` wraps every `get*` capability except `getOwnState` in `readOnlyView`, so a write to another manager's slice throws.
  - Dialogue trees get a named subset (`DIALOGUE_API`) that throws at construction if a name is missing.
  - Caveat: non-function capabilities, such as `starData`, are handed over raw.
- **Evidence:**
  - `src/game/state/managers/base-manager.js:12-24` (`readOnlyGetters`)
  - `src/game/state/read-only-view.js`
  - `src/game/state/game-coordinator.js:282-306` (`DIALOGUE_API` check)
- **Found by:** Coupling & Dependencies, Integration & Data, Structure & Boundaries

### [S-3] Persistence lifecycle and in-process fault containment
- **Category:** S12 Resilience patterns / S7 Robust error handling
- **Impact:** High
- **Explanation:**
  - **Saving.** Pending saves are flushed on `pagehide` and `visibilitychange`. A write to the save from another tab, or a back/forward-cache restore that finds the save changed, suspends this tab's saves.
  - **Event bus.** A subscriber that throws does not stop the other subscribers.
  - **Error notice.** `reportUnexpectedError` rate-limits the player notice and copes with the clock stepping back.
  - **Restore.** `restoreState` rolls back if the install throws.
  - **Encounters.** `chooseEncounterOption` closes the encounter before it rethrows.
- **Evidence:**
  - `src/persistence-lifecycle.js:18-61`
  - `src/game/state/managers/event-system.js:137-144`
  - `src/game/state/game-coordinator.js:941-955` (`reportUnexpectedError`) and `:812-831` (rollback)
  - `src/game/state/managers/danger.js:433-442`
- **Found by:** Integration & Data, Error Handling & Observability

### [S-4] Coverage floors that are enforced, and deterministic test seams
- **Category:** S11 Testability & coverage / S9 Configuration discipline
- **Impact:** High
- **Explanation:**
  - `make all` enforces the coverage floors.
  - The critical paths are near 100%: trading, debt, save/load, state validators and combat.
  - Lint bans `Math.random` and wall-clock reads in game code, rejects property tests with `numRuns` below 100, and keeps numbers in config modules.
  - `knip` reports nothing.
  - No `.skip`, `.only` or `.todo` appears in `tests/`.
- **Evidence:**
  - `vitest.config.js:43-48` (floors: statements 97, branches 93, functions 92, lines 97)
  - Spot-check from `coverage/coverage-final.json`: `managers/trading.js` has 99% branches.
  - `eslint.config.mjs:24` (`numRuns`), `:151`, `:309` (randomness and clock bans)
  - `src/game/utils/seeded-random.js:118` (`seededFallback`)
- **Found by:** Security & Code Quality, Error Handling & Observability

### [S-5] Cohesive managers, rules with one home, and paired validate and commit methods
- **Category:** S2 High cohesion / S13 Domain modeling strength
- **Impact:** Medium
- **Explanation:**
  - Ship capacities are computed in one function, used by both the upgrade path and the load path.
  - Restricted-cargo rules live once in `danger-utils.js`.
  - Each action has a `validateX` method that the commit method shares, so the preview and the action cannot disagree.
- **Evidence:**
  - `computeShipCapabilities` is used by `src/game/state/managers/ship.js:422` and by `src/game/state/state-validators.js:857`.
  - `isRestrictedStack` is in `src/game/utils/danger-utils.js:71`.
  - `applyFavorFailure` is in `src/game/state/managers/debt.js:~524`.
  - Paired methods: `validateRepair` / `repairShipSystem` (`repair.js:83,135`) and `validateBuy` / `buyGood` (`trading.js:38,92`).
- **Found by:** Structure & Boundaries, Integration & Data

### [S-6] Idempotency guards in the managers, and one result contract
- **Category:** S6 Consistent API contracts / S12 Resilience patterns
- **Impact:** Medium
- **Explanation:**
  - **Guards.** A double click or a reload cannot apply an outcome twice:
    - Open encounters are saved, and `_finish` closes them.
    - Arrival effects run once per jump.
    - Quest stage rewards cannot be claimed twice.
  - **Result shapes.** Validators return `{valid, reason}` and actions return `{success, reason}` throughout. Encounters use a discriminated result type.
- **Evidence:**
  - `src/game/state/managers/danger.js:384-442, 539-544`
  - `src/game/state/managers/navigation.js:240-242` (`pendingArrival`)
  - `src/game/state/managers/quest-manager.js:174-176` (`_rewardsClaimedStage`)
  - `src/game/game-dialogue.js:392-397`
- **Found by:** Integration & Data

### [S-7] Little module-level mutable state
- **Category:** S14 Simple, pragmatic abstractions / Flaw type 1 not observed
- **Impact:** Low
- **Explanation:**
  - Module-level state is limited to justified cases: a startup dev flag, a `WeakMap` graph cache, shared Three.js textures and a modal reference count.
  - `TradingSystem` is a stateless calculator.
  - `EVENT_STATE_MAP` is one declarative table.
- **Evidence:**
  - `src/game/utils/wormhole-graph.js:253` (`graphCache`)
  - `src/game/engine/stars.js:34-42`
  - `src/components/Modal.jsx:2`
- **Found by:** Structure & Boundaries

### [S-8] Lean dependencies
- **Category:** S5 Dependency management hygiene
- **Impact:** Low
- **Explanation:**
  - There are three runtime dependencies (`react`, `react-dom`, `three`), and all are used.
  - `three` is imported only in the engine and the star-map canvas.
  - Every `src` import uses the path aliases.
- **Evidence:**
  - `package.json` dependencies
  - `three` imports only in `src/game/engine/*` and `src/features/navigation/StarMapCanvas.jsx`
- **Found by:** Coupling & Dependencies

### [S-9] A rejected save says which check it failed
- **Category:** S8 Observability present (limited)
- **Impact:** Low
- **Explanation:**
  - Structure validation names the first path that failed, and `_loadError` keeps the reason for the title screen.
  - Manager log lines carry the class name as a prefix.
- **Evidence:**
  - `src/game/state/state-validators.js:354-364` (`findStackProblem`): "`${at}.qty is not a whole number of units`"
  - `src/game/state/managers/save-load.js:162-189`
- **Found by:** Error Handling & Observability

1 security finding(s) written to paad/security/agentic-architecture-2026-12-12-tramp-freighter.md

## Flaws/Risks

None of these flaws has a failure a player can reach today, so all are rated Low and structural only. They are ordered by how likely they are to cause a bug when someone next changes the code nearby.

### [F-1] The pirate Intel Offer is dead end to end, and its two gates read different state
- **Category:** 24 Inconsistent API contracts (also 31 Dead code)
- **Impact:** Low
- **Explanation:**
  - The panel offers the option when `world.intelligence` is non-empty, which it learns through `INTELLIGENCE_CHANGED`.
  - The resolver succeeds only when `world.flags.hasPriorIntel` is true.
  - Nothing in `src` writes either field or emits that event.
  - Both gates are always false, so today they agree: the option is hidden, and the panel's "Available Intel" row always reads None.
  - Anyone who wires up one of the two fields gets an option that always fails with "You have nothing the pirates want."
  - Structural only. `docs/backlog.md` already tracks this, twice: :208 and :601.
- **Evidence:**
  - `src/features/danger/NegotiationPanel.jsx:53,70,160-163`
  - `src/game/state/event-state-map.js:76`
  - `src/game/state/game-coordinator.js:426-427`: "`getHasPriorIntel: () => this.requireState().world?.flags?.hasPriorIntel || false`"
  - `src/game/state/managers/negotiation.js:238-240`
  - `src/game/state/game-state.d.ts:104-107`: "nothing writes it yet"
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Integration & Data

### [F-2] Event contract drift: map entries that are never emitted, emits nobody hears, and three hand-kept lists
- **Category:** 24 Inconsistent API contracts (also 9 Shotgun surgery)
- **Impact:** Low
- **Explanation:**
  - **Mapped but never emitted.** `EVENT_STATE_MAP` contains `CURRENT_SYSTEM_CHANGED` and `INTELLIGENCE_CHANGED`, and nothing emits either.
  - **Emitted but never heard.** `CONDITION_WARNING` and `UNDOCKED` have no subscribers.
  - **Three places to edit.** Adding a state-backed event means editing `EVENT_STATE_MAP`, `_emitAllStateEvents` and the owning manager's emit.
  - **Payload types.** `EventPayloads` types only 4 events.
  - **Consequence check.** `InspectionPanel` mounts after arrival and reads fresh state, and jumps are refused while an encounter is open, so it never shows a stale value. Structural only.
- **Evidence:**
  - `src/game/state/event-state-map.js:39,76`
  - `src/features/danger/InspectionPanel.jsx:73`
  - `src/game/state/managers/ship.js:287` (`CONDITION_WARNING`)
  - `src/game/state/managers/navigation.js:317` (`UNDOCKED`)
  - `src/game/state/game-coordinator.js:866-911` (`_emitAllStateEvents`)
  - `src/game/state/managers/event-system.js:10-13`
- **Found by:** Structure & Boundaries, Integration & Data, Coupling & Dependencies

### [F-3] Write-time checks on cargo, credits and debt are looser than the load-time checks
- **Category:** 20 Weak error handling strategy
- **Impact:** Low
- **Explanation:**
  - **Cargo.** `updateCargo` only checks that the stack's fields are not `undefined`. When one is, it warns and stores the stack anyway. The loader rejects a stack whose `qty` is not a whole number, so the two disagree today on a stack with `qty: 1.5`: the game would save a file that its own loader refuses.
  - **Why it is not reachable.** All 22 callers of `updateCargo` pass whole quantities, so no reachable path produces such a save.
  - **Credits and debt.** `updateCredits` and `updateDebt` store any value. The one NaN guard is in a caller. Issue #57 once saved NaN credits, and load now resets them to 0 with only a `console.warn`.
  - Latent; structural only.
- **Evidence:**
  - `src/game/state/managers/ship.js:829-846` (`updateCargo`)
  - `src/game/state/state-validators.js:354-364` (`findStackProblem`)
  - `src/game/state/managers/state.js:48-51` (`updateCredits`)
  - `src/game/state/managers/debt.js:46-49` (`updateDebt`)
  - `src/game/state/managers/trading.js:163-165`
  - `src/game/state/game-coordinator.js:775-780`
- **Found by:** Error Handling & Observability, Integration & Data

### [F-4] The caller chooses the service discount, and the refuel discount is dead
- **Category:** 25 Business logic in the UI (also 28)
- **Impact:** Low
- **Explanation:**
  - **Caller-supplied discount.** `refuel`, the repair actions and the intel purchase take the discount as a parameter and never range-check it. The panels look the discount up and pass it in. `TradingManager`, by contrast, looks its own discount up, as CLAUDE.md's "gate in the manager" rule expects.
  - **Dead refuel discount.** No NPC has `discountService: 'refuel'`, so the refuel discount UI never shows.
  - **Unread `'medical'`.** Nothing reads the `'medical'` discount service.
  - **Ignored refusal.** `RefuelPanel.handleConfirm` ignores the `{success:false}` result.
  - No caller passes a bad discount today. Structural only.
- **Evidence:**
  - `src/game/state/managers/refuel.js:93` (`refuel(amount, discount = 0)`)
  - `src/game/state/managers/repair.js:64,83,135`
  - `src/game/state/managers/info-broker.js:33,51,74`
  - `src/game/state/managers/trading.js:201`
  - `src/features/refuel/RefuelPanel.jsx:43,92-96`
  - `src/game/data/npc-data.js:232`
- **Found by:** Error Handling & Observability

### [F-5] Domain rules left in the facade, and one gate on the offer rather than on the action
- **Category:** 10 Feature envy (also 13 Inconsistent boundaries)
- **Impact:** Low
- **Explanation:**
  - **Gate on the offer, not the action.** `canOfferColeFavor` checks that the destination is not the current system, but `DebtManager.acceptFavor` does not. The gate sits on the offer path, which runs against CLAUDE.md's rule to gate in the manager method. It cannot be reached today, because the only caller runs inside the narrative that was offered under that gate.
  - **Other rules in the facade.** `resolveNarrativeChoice` orchestrates the event engine's flags, fired marker and cooldown, and `preferences` has no manager behind it.
  - Structural only.
- **Evidence:**
  - `src/game/state/game-coordinator.js:2062-2069` (`canOfferColeFavor`), `:2206-2243` (`resolveNarrativeChoice`), `:1513-1521` (`setPreference`)
  - `src/game/state/managers/debt.js:478-491` (`acceptFavor`)
- **Found by:** Structure & Boundaries

### [F-6] The ownership table has drifted from the slices
- **Category:** 17 No clear ownership of data (also 13)
- **Impact:** Low
- **Explanation:**
  - The ownership table omits `player.pendingArrival`, which `NavigationManager` writes.
  - `world.intelligence` and `world.flags` are declared in the state type but have no owner.
  - Structural only.
- **Evidence:**
  - `src/game/state/capabilities.js:22-44`
  - `src/game/state/game-coordinator.js:196,202` (`setPendingArrival`)
  - `src/game/state/game-state.d.ts:105-107`
- **Found by:** Structure & Boundaries, Integration & Data

### [F-7] Outcome application is not atomic
- **Category:** 26 Poor transactional boundaries
- **Impact:** Low
- **Explanation:**
  - `OutcomeManager.apply` applies fuel, condition, credits, debt, cargo, time and faction penalties in sequence. A throw partway through, from `assertFaction`, leaves the outcome partly applied.
  - In `resolveNarrativeChoice`, the same throw skips `markEventFired`, so the event can fire again.
  - Only malformed shipped data can throw. Prior F-6 put this in the backlog (`docs/backlog.md:1264`). Structural only.
- **Evidence:**
  - `src/game/state/managers/outcome.js:17` (documented as non-atomic), `:70`, `:189`
  - `src/game/state/game-coordinator.js:2209-2240`
- **Found by:** Integration & Data

### [F-8] `updateLocation` counts every relocation as a jump
- **Category:** 12 Hidden side effects (also 27 Temporal coupling)
- **Impact:** Low
- **Explanation:**
  - `updateLocation` increments `jumpsCompleted`, emits `JUMP_COMPLETED` (which advances quest jump objectives) and checks achievements.
  - `devTeleport`, commented "A teleport is not a jump", calls it, so does `markVictory`.
  - Within `executeJump`, `JUMP_COMPLETED` fires before wear is applied and before `endJump` runs.
  - The effect is dev-only. Structural only.
- **Evidence:**
  - `src/game/state/managers/navigation.js:153-204`
  - `src/game/state/game-coordinator.js:2297-2310`
  - `src/game/state/managers/quest-manager.js:477-489`
- **Found by:** Coupling & Dependencies

### [F-9] The jump hold-back is a non-reentrant boolean, reused for things that are not jumps
- **Category:** 27 Temporal coupling
- **Impact:** Low
- **Explanation:**
  - `beginJump` and `endJump` set and clear one flag.
  - `updateTimeWithChecksHeld` reuses that flag for repairs and outcomes.
  - If one hold ran inside another, the inner `endJump` would release the outer hold early. No nesting path is reachable today. Structural only.
- **Evidence:**
  - `src/game/state/managers/encounter-trigger.js:75-81`
  - `src/game/state/game-coordinator.js:2161-2168`
  - `src/game/state/managers/navigation.js:108-131`
- **Found by:** Coupling & Dependencies

### [F-10] Capability wiring mixes `.bind(this)` with arrows that look the method up at call time
- **Category:** 23 Dependency injection misuse
- **Impact:** Low
- **Explanation:**
  - 18 capabilities bind `emit`, `markDirty` or `subscribe` when the coordinator is constructed; 27 others use arrows.
  - `vi.spyOn(game, 'markDirty')` therefore cannot see calls from the Combat, Negotiation, Inspection, Distress, MechanicalFailure, EventEngine, Quest, Achievements and Dialogue managers.
  - The test suite has 40 such spies, and none was traced to a false pass. Structural only.
- **Evidence:** `src/game/state/game-coordinator.js:284,416-417,430-431,446-447,456-457,471-472,513,542-544,563,627-628`
- **Found by:** Coupling & Dependencies

### [F-11] The UI imports manager modules to get facade event lists
- **Category:** 6 Leaky abstractions (also 13)
- **Impact:** Low
- **Explanation:**
  - These are the only runtime edges from the UI into `state/managers/`.
  - The UI must know which manager implements `getTanakaMissionDisplay` and `previewJump`.
  - Structural only.
- **Evidence:**
  - `src/features/hud/ActiveMissions.jsx:6`: "`import { TANAKA_MISSION_DISPLAY_EVENTS } from '@game/state/managers/quest-manager.js'`"
  - `src/hooks/useJumpValidation.js:2`: "`import { PREVIEW_JUMP_EVENTS } from '@game/state/managers/navigation.js'`"
- **Found by:** Coupling & Dependencies

### [F-12] Callers build `EncounterOddsState` by hand
- **Category:** 6 Leaky abstractions
- **Impact:** Low
- **Explanation:**
  - `calculatePirateEncounterChance` and `calculateInspectionChance` take a partial game state that each caller assembles.
  - `DangerWarningDialog` leaves out `quirks`. It agrees today, because no quirk affects these odds.
  - Already in `docs/backlog.md:416`. Structural only.
- **Evidence:**
  - `src/features/danger/DangerWarningDialog.jsx:68-80`
  - `src/hooks/useEncounterProbabilities.js:13-24`
  - `src/game/state/game-coordinator.js:1909-1921`
  - `src/game/state/game-state.d.ts:523-533`
- **Found by:** Coupling & Dependencies

### [F-13] Star data is injected in some places and imported as a module global in others
- **Category:** 23 Dependency injection misuse
- **Impact:** Low
- **Explanation:**
  - `GameCoordinator` and `NavigationSystem` take the map as an argument.
  - The 3D scene and the danger-facts dialogue import `STAR_DATA` directly.
  - They agree only because `main.jsx` passes in the same globals. Structural only.
- **Evidence:**
  - `src/game/engine/scene.js:4-5,79-80`
  - `src/game/data/dialogue/danger-facts.js:9,19`
- **Found by:** Coupling & Dependencies

### [F-14] NPCManager covers several unrelated features, and DEVELOPMENT.md describes it too narrowly
- **Category:** 11 Low cohesion
- **Impact:** Low
- **Explanation:**
  - At 1,003 lines, `NPCManager` mixes reputation, tips, service discounts, a gift specific to one NPC, favors, emergency loans and cargo storage.
  - DEVELOPMENT.md describes it only as "NPC presence and relationships" and puts loans under DebtManager.
  - Structural only.
- **Evidence:**
  - `src/game/state/managers/npc.js:521` (`giveOkonkwoGift`), `:676-827` (loans), `:827-990` (cargo storage)
  - `DEVELOPMENT.md:230,235`
- **Found by:** Structure & Boundaries

### [F-15] Derivations duplicated by hand that agree today
- **Category:** 22 Configuration sprawl (also 9, 25)
- **Impact:** Low
- **Explanation:**
  - **Stats.** Two stats aggregations use different field names (`visitedCount` and `systemsVisited`) and different rounding of `daysElapsed`. They agree because days are always whole.
  - **Inspection reputation.** The inspection Cooperate preview re-sums the reputation constants that `resolveInspectionCooperate` sums on its own.
  - **Breakpoint.** `MOBILE_BREAKPOINT_PX = 600` is repeated as `max-width: 600px` across about 25 CSS modules.
  - **Fade timing.** `FADE_DURATION: 300` mirrors `0.3s` in CSS.
  - All agree today. Structural only.
- **Evidence:**
  - `src/game/state/game-coordinator.js:1478-1494` (`getStatsSnapshot`) and `src/game/data/epilogue-data.js:136-148` (`generateStats`)
  - `src/features/danger/inspectionUtils.js:54-77` (`cooperateRepPreview`) and `src/game/state/managers/inspection.js:101-148`
  - `src/components/ui-config.js:24,61`
  - `src/features/achievements/AchievementToast.module.css:31`
- **Found by:** Structure & Boundaries, Error Handling & Observability

### [F-16] NPC benefit text contradicts the configured discounts
- **Category:** 28 Magic numbers/strings
- **Impact:** Low
- **Explanation:**
  - Whisper's warm tier text promises "10% discount on intel purchases", but the configured warm discount is 0.05.
  - A repair NPC's text promises "15% discount on repairs" at friendly, but the configured value is 0.1.
  - Nothing in `src` displays `tierBenefits[*].benefit`, so no player sees the mismatch. Structural only.
- **Evidence:**
  - `src/game/data/npc-data.js:288,449`
  - `src/game/constants.js:905-913` (`NPC_BENEFITS_CONFIG.TIER_DISCOUNTS`)
- **Found by:** Error Handling & Observability

### [F-17] Display helpers that are not hooks live in `hooks/`
- **Category:** 13 Inconsistent boundaries (also 29)
- **Impact:** Low
- **Explanation:**
  - The F-17 fix (3927294e) moved `counterProposalFailureText` and `transformOutcomeForDisplay` into `src/hooks/` to satisfy the `FEATURE_IN_HOOK` lock.
  - Two danger panels now import pure display strings from `@hooks`, while `features/danger/dangerDisplayUtils.js` holds similar text.
  - Structural only.
- **Evidence:**
  - `src/hooks/encounter-outcome-display.js`
  - `src/features/danger/NegotiationPanel.jsx:15`
  - `src/features/danger/PirateEncounterPanel.jsx:20`
- **Found by:** Structure & Boundaries

### [F-18] Logging conventions are inconsistent, and one warning points to the wrong file
- **Category:** 34 Inconsistent error/logging conventions
- **Impact:** Low
- **Explanation:**
  - `BaseManager.warn` logs only in dev, so data-integrity warnings go silent in production. Other sites call `console.warn` directly, so they always print.
  - The event-system warning says "Check EVENT_NAMES in constants.js", but `EVENT_NAMES` lives in `src/game/event-names.js`.
  - Structural only.
- **Evidence:**
  - `src/game/state/managers/mission.js:413` ("Skipped failure penalty for unknown NPC")
  - `src/game/state/managers/ship.js:424` ("Unknown upgrade installed")
  - `src/game/state/managers/ship.js:836` and `src/game/state/state-validators.js:100` (direct `console.warn`)
  - `src/game/state/managers/event-system.js:132`
- **Found by:** Error Handling & Observability

### [F-19] Some failures go only to the console
- **Category:** 20 Weak error handling strategy (also 34)
- **Impact:** Low
- **Explanation:**
  - When a dialogue choice's condition throws, the choice is hidden without telling the player.
  - A jump-animation error is caught and logged only.
  - The guarded encounter triggers, by contrast, also call `reportUnexpectedError`.
  - Already noted in `docs/backlog.md:1224`. Structural only.
- **Evidence:**
  - `src/game/game-dialogue.js:216-226`
  - `src/game/engine/game-animation.js:697-701`
  - `src/game/state/managers/encounter-trigger.js:150-157`
- **Found by:** Error Handling & Observability

### [F-20] `completeMission` emits CREDITS_CHANGED twice
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low
- **Explanation:**
  - `updateCredits` already emits the event.
  - `completeMission` emits it again with the same value.
  - The only cost is a redundant re-render. Structural only.
- **Evidence:**
  - `src/game/state/managers/mission.js:214-221`
  - `src/game/state/managers/state.js:50`
- **Found by:** Integration & Data

### [F-21] The danger UI panels are the least-tested code
- **Category:** 32 Missing or inadequate test coverage for critical paths
- **Impact:** Low
- **Explanation:**
  - Branch and function coverage is low for:
    - `DistressCallPanel.jsx`: 46% of branches.
    - `CombatPanel.jsx`: 70% of branches, 75% of functions.
    - `NegotiationPanel.jsx`: 57% of functions.
  - Some `onClick` handlers never run in any test.
  - The managers behind these panels are fully covered, and the overall coverage figure hides the gap. Structural only.
- **Evidence:**
  - `coverage/coverage-final.json`
  - `src/features/danger/CombatPanel.jsx:348,407`
  - `src/features/danger/NegotiationPanel.jsx:227,272,336`
- **Found by:** Security & Code Quality

### [F-22] `lastSaveTime` is dead, and tests still reset it
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low
- **Explanation:**
  - Since 1e0eda90 removed the save throttle, nothing in `src` reads `lastSaveTime`.
  - About a dozen test sites still set `game.lastSaveTime = 0` "to ensure save is not debounced", which has no effect.
  - Structural only.
- **Evidence:**
  - `src/game/state/managers/save-load.js:31,126,205-215`
  - `src/game/state/game-coordinator.js:1888-1894`
  - `tests/unit/npc-extensibility.test.js:292,411,417`
  - `tests/property/danger-state-persistence.property.test.js`
- **Found by:** Security & Code Quality

### [F-23] No error detail survives beyond the console
- **Category:** 21 No observability plan
- **Impact:** Low
- **Explanation:**
  - Unexpected errors show the player a generic notice and go to the console only. Nothing keeps the error detail and nothing exports it.
  - A player's bug report therefore says only "Something went wrong", unless the error hit `ErrorBoundary`.
  - That is reasonable for a game with no backend. Structural only.
- **Evidence:**
  - `src/error-reporting.js`
  - `src/game/state/game-coordinator.js:941-955` (`reportUnexpectedError`)
- **Found by:** Error Handling & Observability

1 security finding(s) written to paad/security/agentic-architecture-2026-12-12-tramp-freighter.md

## Coverage Checklist

Statuses count this report's findings only; routed findings are in the security file's checklist.

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Not observed | — (see S-7) |
| 2 | God object | Not observed | — (the facade is intentional; F-5 covers the leftover logic) |
| 3 | Tight coupling | Not observed | — |
| 4 | High/unstable dependencies | Not observed | — |
| 5 | Circular dependencies | Not observed | — (see S-1) |
| 6 | Leaky abstractions | Observed | #F-11, #F-12 |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Observed | #F-2, #F-15 |
| 10 | Feature envy / anemic domain model | Observed | #F-5 |
| 11 | Low cohesion | Observed | #F-14 |
| 12 | Hidden side effects | Observed | #F-8 |
| 13 | Inconsistent boundaries | Observed | #F-5, #F-6, #F-11, #F-17 |
| 14 | Distributed monolith | Not applicable | single browser process |
| 15 | Chatty service calls | Not applicable | in-process calls only |
| 16 | Synchronous-only integration | Not applicable | no remote parties |
| 17 | No clear ownership of data | Observed | #F-6 |
| 18 | Shared database across services | Not applicable | one localStorage key, one writer tab |
| 19 | Lack of idempotency | Not observed | — (see S-6) |
| 20 | Weak error handling strategy | Observed | #F-3, #F-19 |
| 21 | No observability plan | Observed | #F-23 |
| 22 | Configuration sprawl | Observed | #F-15 |
| 23 | Dependency injection misuse | Observed | #F-10, #F-13 |
| 24 | Inconsistent API contracts | Observed | #F-1, #F-2, #F-20 |
| 25 | Business logic in the UI | Observed | #F-4, #F-15 |
| 26 | Poor transactional boundaries | Observed | #F-7 |
| 27 | Temporal coupling | Observed | #F-8, #F-9 |
| 28 | Magic numbers/strings everywhere | Observed | #F-4, #F-16 |
| 29 | "Utility" dumping ground | Observed (weak) | #F-17 |
| 30 | Security as an afterthought | See security file | see paad/security/ |
| 31 | Dead code / unused dependencies | Observed | #F-1, #F-22 |
| 32 | Missing or inadequate test coverage for critical paths | Observed | #F-21 |
| 33 | Hard-coded credentials or secrets in source | See security file | see paad/security/ |
| 34 | Inconsistent error/logging conventions | Observed | #F-18, #F-19 |

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-1 |
| S2 | High cohesion | Observed | #S-5 |
| S3 | Loose coupling | Observed | #S-2 |
| S4 | Dependency direction is stable | Observed | #S-1 |
| S5 | Dependency management hygiene | Observed | #S-8 |
| S6 | Consistent API contracts | Observed | #S-6 |
| S7 | Robust error handling | Observed | #S-3 |
| S8 | Observability present | Observed (limited) | #S-9 |
| S9 | Configuration discipline | Observed | #S-4 |
| S10 | Security built-in | See security file | see paad/security/ |
| S11 | Testability & coverage | Observed | #S-4 |
| S12 | Resilience patterns | Observed | #S-3, #S-6 |
| S13 | Domain modeling strength | Observed | #S-5 |
| S14 | Simple, pragmatic abstractions | Observed | #S-7 |

## Hotspots

1. `src/game/state/event-state-map.js`, together with `_emitAllStateEvents` and the manager emits: the event-to-state contract is kept by hand in three places. Entries have already drifted (F-1, F-2, F-11).
2. `src/game/state/game-coordinator.js`: a strong core. Capability wiring and read-only views carry S-2. The remaining domain logic (F-5), the mixed binding style (F-10) and the shared jump hold (F-9) are all here.
3. `src/features/danger/`: the least-tested surface (F-21). It also holds the dead Intel Offer (F-1), a hand-built odds state (F-12) and a reputation preview copied from the manager (F-15).

## Next Questions

1. Is the pirate Intel Offer a planned feature or an abandoned one? Which state key, if either, is meant to be its source of truth?
2. Should the state mutators (`updateCargo`, `updateCredits`, `updateDebt`) hold the same invariants that load-time validation enforces? Or is relying on callers a deliberate trade-off?
3. Is `EVENT_STATE_MAP` meant to be the single source for which events carry state? If so, what is supposed to keep the emit sites in line with it?
4. Which game rules is CLAUDE.md's "gate in the manager" rule meant to cover? Service discounts and the Cole-favor destination check are currently decided by the caller.
5. Is `updateLocation` meant to mean "a jump completed", or "the location changed"?

## Analysis Metadata

- **Agents dispatched:**
  - Structure & Boundaries: module organization, responsibilities, domain modeling.
  - Coupling & Dependencies: import graph, dependency injection, temporal coupling.
  - Integration & Data: ownership, contracts, idempotency, transactions.
  - Error Handling & Observability: errors, logging, config, logic in the UI.
  - Security & Code Quality: trust boundaries, dead code, coverage.
  - Verifier: one agent covering all of the above.
- **Scope:** 208 source files in `src/` (about 50k lines), plus steering files, `eslint.config.mjs`, `vitest.config.js` and `coverage/coverage-final.json`.
- **Raw findings:** 62. Structure 12, Coupling 10, Integration 14, Errors 15, Security 11.
- **Verified findings:** 34. The verifier kept 10 strengths and 24 flaws.
- **Filtered out:** 28. 6 were dropped as false positives or cosmetic: the string-utils grab bag, the save-version comment, dialogue choices addressed by index, the `check*` naming, dev setters in the bundle, and the NPC validator that only tests call. 22 were merged as duplicates.
- **By impact:** 4 high, 2 medium and 26 low. Strengths: 4 high, 2 medium, 3 low. Flaws: 23 low. This report's findings only; routed findings are excluded.
- **Security:** 2 finding(s) written to paad/security/agentic-architecture-2026-12-12-tramp-freighter.md
- **Steering files consulted:**
  - `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`
  - `paad/config/paad.md`, `paad/config/agentic-architecture.md`
  - `docs/backlog.md`
  - the 2026-12-06 architecture report, for history only
- **Out-of-scope issues** found during the run were added to `docs/backlog.md`, as `paad/config/paad.md` asks.
