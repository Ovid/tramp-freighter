# Architecture Report — tramp-freighter

* **Date:** 2026-12-06
* **Model:** Claude Opus 5.5 (claude-opus-5-5)
* **PAAD version:** 2.1.0
* **Commit:** 3992ba17fc7cde5589ed53c9606e7e7f51f47698
* **Languages:** JavaScript (ES modules) + JSDoc checked by tsc (strict), React 18, Three.js 0.150, Vite 5; Vitest + Testing Library + fast-check
* **Key directories:** `src/game/state/` (coordinator, capabilities, ~25 managers, save validation), `src/game/` (static systems, constants, data, engine, utils), `src/hooks/` (bridge hooks), `src/features/` (panels + pure utils), `src/context/`, `src/components/`, `tests/` (unit, property, integration)
* **Scope:** full repository

## Repo Overview

Tramp Freighter Blues is a single-player space-trading survival game that runs entirely in the browser. It has no backend, and saves go to one `localStorage` key.

Size: 200 source files in `src/`: 133 `.js`, 65 `.jsx` and 2 `.ts`. About 676 test files.

**The coordinator.** `GameCoordinator` (`src/game/state/game-coordinator.js`, 2,354 lines) is both the composition root and the facade. It builds the domain managers and gives each one a hand-made capabilities object. Every getter in that object returns a read-only view.

**The layers.** The older `src/game/game-*.js` modules are now stateless calculators that only managers call. React reaches the game through `useGameEvent` and action hooks. `App.jsx` switches between view modes.

**Changes since the last review.** About 1,055 commits have landed since the previous report (2026-11-27, commit 8c4a8a1a). Most of the findings below are Low and structural. F-1 is High: the game layer does not own an open encounter, so a reload escapes it (since fixed, with F-4). F-2 and F-3 are Medium.

## Strengths

### [S-1] Clean dependency graph: no import cycles, and the game core never imports the UI
- **Category:** S4 Dependency direction is stable / S5 Dependency management hygiene
- **Impact:** High
- **Explanation:**
  - A Tarjan SCC pass over the alias-resolved import graph found no cycles.
  - Nothing under `src/game` imports `@features`, `@components`, `@hooks`, `@context` or `App.jsx`.
  - The files the most modules depend on are stable leaves.
- **Evidence:** the graph script, re-run by the verifier, printed no SCC lines and no UPWARD lines. Fan-in: `src/game/constants.js` 132, `string-utils.js` 45, `GameContext.jsx` 41, `useGameEvent.js` 38, `base-manager.js` 24.
- **Found by:** Coupling & Dependencies

### [S-2] Slice ownership is enforced at runtime, not just documented
- **Category:** S1 Clear modular boundaries / S3 Loose coupling
- **Impact:** High
- **Explanation:**
  - Every `get*` capability except `getOwnState` returns a `readOnlyView`, which throws on a write at any depth.
  - So a manager cannot write another manager's slice.
  - The ship slice is split between ShipManager and StateManager.
- **Evidence:**
  - `src/game/state/managers/base-manager.js:12-24` (`readOnlyGetters`): "`/^get/.test(name) && name !== 'getOwnState' ? (...args) => readOnlyView(cap(...args))`"
  - `src/game/state/read-only-view.js:9-29`
  - `game-coordinator.js:204-207`: "`readOnlyKeys(this.requireState().ship, ['fuel', 'cargo'])`"
  - The ownership table is at `capabilities.js:23-56`.
- **Found by:** Structure & Boundaries, Coupling & Dependencies

### [S-3] Versioned save restore that fails closed and rolls back
- **Category:** S12 Resilience patterns / S6 Consistent API contracts
- **Impact:** High
- **Explanation:** `restoreState` runs these steps in order:
  1. checks the version;
  2. runs the migration chain, which throws if it does not end at `SAVE_FORMAT_VERSION`;
  3. validates the structure;
  4. checks that the current system exists;
  5. fills defaults, including recomputing capacities from upgrades;
  6. installs the new state.

  If registration or emitting throws, it rolls back to the previous state.
- **Evidence:**
  - `src/game/state/state-validators.js:239-254` (`applyMigrations`): "`if (migrated.meta.version !== SAVE_FORMAT_VERSION) throw`"
  - `game-coordinator.js:744-825` (`restoreState`), rollback at 804-819: "`this.state = previousState`"
- **Found by:** Integration & Data, Security & Code Quality

### [S-4] Persistence lifecycle: debounced writes, flush on hide, one writer across tabs, failures shown to the player
- **Category:** S12 Resilience patterns / S7 Robust error handling
- **Impact:** High
- **Explanation:**
  - Writes are debounced, and any pending write is flushed on `pagehide` and `visibilitychange`.
  - A `storage` event from another tab suspends saving, so two tabs cannot overwrite each other.
  - A failed write raises a SAVE_FAILED toast.
  - The reason a load was rejected is kept, so the title screen does not offer Continue over an unreadable save.
- **Evidence:**
  - `src/persistence-lifecycle.js:40-59`: "`if (event.key === SAVE_KEY || event.key === null) game.suspendSaves()`"
  - `src/game/state/managers/save-load.js:44-67, 118-139, 161-189`
  - `src/App.jsx:153-154`
- **Found by:** Integration & Data, Error Handling & Observability

### [S-5] Critical paths are heavily tested, and the tests are deterministic
- **Category:** S11 Testability & coverage
- **Impact:** High
- **Explanation:**
  - Line coverage is 97.73% and branch coverage 92.97%.
  - Combat, inspection, navigation and outcome are at 100%; trading 99.4%; debt 98.9%; save-load 98.6%.
  - Migrations have their own test files.
  - Lint bans `Math.random`, `allowOnly: false` is set, and `tests/` contains no `.only`, `.skip` or `.todo`.
- **Evidence:**
  - `vitest.config.js:15` `allowOnly: false`
  - Migration test files include `tests/unit/migration-registry.test.js`, `save-load-migration.test.js` and `restore-state.test.js`.
  - The specialist ran coverage (`npx vitest --run --coverage`: 663 files, 6,159 tests passing). The verifier checked the coverage summary but did not re-run the suite.
- **Found by:** Security & Code Quality

### [S-6] One result contract, with previews and commits sharing validators
- **Category:** S6 Consistent API contracts
- **Impact:** Medium
- **Explanation:**
  - Manager operations return `{success, reason}` or `{valid, reason}`; there is no third error shape.
  - The validator that backs a preview also backs its commit, so what the player is shown is what gets checked.
- **Evidence:**
  - `src/game` contains 85 `return { success:` and 58 `return { valid:`, and no `success: false, error` or `message` variants.
  - Paired calls: `previewJump`→`executeJump`, `validateBuy`→`buyGood`, `validateAcceptMission`→`acceptMission`.
- **Found by:** Integration & Data

### [S-7] Dialogue trees get a named, typed subset of the coordinator, checked at construction
- **Category:** S3 Loose coupling / S14 Simple, pragmatic abstractions
- **Impact:** Medium
- **Explanation:**
  - The dialogue code sees only the 36 methods named in `DIALOGUE_API`, typed as `Pick<GameCoordinator, ...>`.
  - If a listed name is missing, the coordinator's constructor throws.
- **Evidence:**
  - `src/game/state/managers/dialogue.js:27-64`
  - `game-coordinator.js:322-342`: "``throw new Error(`DIALOGUE_API names ${name}, which the game lacks`)``"
- **Found by:** Coupling & Dependencies

### [S-8] Errors reach the player as readable messages
- **Category:** S7 Robust error handling / S8 Observability present
- **Impact:** Medium
- **Explanation:**
  - Global `error` and `unhandledrejection` listeners emit UNEXPECTED_ERROR, subject to a cooldown.
  - Promises driven by requestAnimationFrame reject when a frame throws, and the jump animation unlocks input in a `finally`.
  - Encounter, jump and dialogue failures each show a readable message.
- **Evidence:**
  - `src/error-reporting.js:17-40`
  - `src/game/engine/game-animation.js:453-456, 696-705`
  - `src/hooks/useEncounterOrchestration.js:128-132` → `showError(ENCOUNTER_FAILED_MESSAGE)`
  - `src/features/navigation/SystemPanel.jsx:164-176`
- **Found by:** Error Handling & Observability

### [S-9] Rewards cannot be claimed twice, jumps cannot re-enter, and one fault cannot fail a jump
- **Category:** S12 Resilience patterns (in-process)
- **Impact:** Medium
- **Explanation:** these markers stop a reload or a repeated click from paying twice:
  - arrival processing runs only while `pendingArrival` is set;
  - quest stage rewards record `_rewardsClaimedStage`;
  - interest and checkpoints record their day;
  - gifts and tips are seeded by day and system.

  Also:
  - `executeJump` refuses a second jump while one is animating.
  - Each event subscriber, and each step of `completeJump`, runs in isolation, so one fault cannot abort the others.
- **Evidence:**
  - `game-coordinator.js:1072-1094`: "`return {... alreadyJumping: true}`"
  - `managers/quest-manager.js:116`; `managers/navigation.js:252`
  - `managers/event-system.js:130-136` (per-subscriber try/catch); `managers/encounter-trigger.js:96-130` (`guarded`)
- **Found by:** Integration & Data

### [S-10] Typed event payloads and a single state-extraction map
- **Category:** S6 Consistent API contracts
- **Impact:** Medium
- **Explanation:**
  - `EVENT_STATE_MAP` gives `useGameEvent` its initial value, and the same map drives re-emission after a load.
  - `useGameEvent` is built on `useSyncExternalStore`.
  - tsc checks three payloads end to end. The rest are `unknown` at the bus.
- **Evidence:** `src/game/state/event-state-map.js:16-80`; `managers/event-system.js:3-34` (`EventPayloads`); `src/hooks/useGameEvent.js:52-98`.
- **Found by:** Integration & Data

### [S-11] The UI mostly goes through hooks and the facade
- **Category:** S3 Loose coupling
- **Impact:** Medium
- **Explanation:**
  - Outside the dev panel, only five UI files call mutating coordinator methods directly: `App.jsx`, `NarrativeEventPanel`, `StarMapCanvas`, `CameraControls` and `PavonisRun`.
  - Emitters send copies of their payloads.
- **Evidence:** the coordinator calls in `App.jsx` (`updateShipName`, `setNarrativeFlag`, `resetNPCInteractions`), and `src/features/endgame/PavonisRun.jsx:51` `game.markDirty()`.
- **Found by:** Coupling & Dependencies

### [S-12] Dev tooling gated at build time; inputs sanitised in the manager; no network calls and no secrets
- **Category:** S10 Security built-in
- **Impact:** Medium
- **Explanation:**
  - The admin panel needs `import.meta.env.DEV`, and the shipped bundle contains none of its code.
  - Ship names are sanitised in the manager, so every caller gets the check.
  - `src/` contains no `innerHTML`, `dangerouslySetInnerHTML` or `eval`.
  - Runtime dependencies are `react`, `react-dom` and `three` only.
- **Evidence:** `src/game/utils/dev-mode.js:18`; `App.jsx:569, 582` "`import.meta.env.DEV && devMode`"; `managers/ship.js:235` → `sanitizeShipName`.
- **Found by:** Security & Code Quality

### [S-13] Lint enforces the rules for numeric constants and the wall clock
- **Category:** S9 Configuration discipline
- **Impact:** Medium
- **Explanation:**
  - `no-magic-numbers` and a declarator rule keep tuning values in `constants.js`.
  - Game code reads the wall clock only through `now()`.
  - Outside `constants.js`, the only numeric `const` is `TWO_PI`. The gaps are listed in F-18.
- **Evidence:** `src/game/engine/interaction.js:7` "`const TWO_PI = 2 * Math.PI`"; `src/game/utils/clock.js`.
- **Found by:** Error Handling & Observability

### [S-14] Pragmatic structure: an injected instance, stateless calculators, and managers that state their invariants
- **Category:** S14 Simple, pragmatic abstractions / S1 / S2 / S13
- **Impact:** Low
- **Explanation:**
  - The coordinator is created once and provided through context; it is not a module global.
  - The old `game-*.js` systems are pure and only managers import them.
  - OutcomeManager documents its write order and the fact that it is not atomic.
- **Evidence:** `src/main.jsx:25-29` "`new GameCoordinator(STAR_DATA, WORMHOLE_DATA, navigationSystem)`"; `managers/outcome.js:12-17`; no UI file imports `game-trading`, `game-events` or `mission-generator`.
- **Found by:** Structure & Boundaries

### [S-15] Narrow utility modules, a shared manager logging API, and import hygiene
- **Category:** S2 High cohesion / S5 / S8
- **Impact:** Low
- **Explanation:**
  - `src/game/utils/` is split into single-purpose modules.
  - Managers log through `log`/`warn`/`error` helpers that add a `[ClassName]` prefix.
  - Lint bans `../` imports, and knip passes clean.
- **Evidence:** `managers/base-manager.js:56-76`; the `eslint.config.mjs` restricted-imports rule `'../*'`.
- **Found by:** Structure & Boundaries, Error Handling & Observability, Coupling & Dependencies

## Flaws/Risks

### [F-1] An open encounter lives only in React state, so reloading the page escapes it at no cost
- **Category:** 17 No clear ownership of data (also 25)
- **Impact:** High (raised from Medium in pushback on 2026-12-06: reload-escape is to be prevented, not tolerated)
- **Explanation:**
  - The game layer keeps no record of an open encounter: `dispatch` only emits ENCOUNTER_TRIGGERED.
  - The jump is committed and marked dirty before the encounter is shown.
  - `restoreState` runs no encounter check.
  - The resolvers accept any encounter at any time, so the only gate is the UI.
- **Failure scenario:**
  1. A pirate or customs encounter appears after a jump.
  2. The player refreshes the page; `pagehide` flushes the arrival.
  3. The player presses Continue and is in orbit at the destination with no encounter. They pay no cargo, credit or hull cost.
- **Evidence:**
  - `src/hooks/useEncounterOrchestration.js:32-47` (`useState(currentEncounter)`, `pendingEncounterRef`, `heldEncounterRef`)
  - `managers/encounter-trigger.js:229-237`: "`if (data) this.capabilities.emit(EVENT_NAMES.ENCOUNTER_TRIGGERED, data)`"
  - A grep of `src/game` for `activeEncounter|pendingEncounter|currentEncounter` finds nothing.
  - Already in `docs/backlog.md:340-345`.
- **Found by:** Integration & Data, Error Handling & Observability, Structure & Boundaries
- **Status:** Fixed
- **Status reason:** The open encounter and its phase live in DangerManager and the save (`world.openEncounter`); resolvers are reachable only through `chooseEncounterOption`; a jump is refused while one is open; Continue restores into the encounter.
- **Status date:** 2026-12-06 11:43 UTC
- **Status commit:** 5473d977

### [F-2] "Clear Save and Restart" deletes a save that cannot have caused the failure, and the whole origin's localStorage with it
- **Category:** 12 Hidden side effects
- **Impact:** Medium
- **Explanation:**
  - Save data cannot reach the "Failed to Load Game" screen. `loadGame` catches every error and returns null with a load error, and boot then starts a fresh game. `persistence-lifecycle.js` catches its own storage read.
  - So the screen appears only for a bug in the code, such as a `DIALOGUE_API` mismatch in the coordinator's constructor. Deleting the save cannot fix that.
  - The button also calls `localStorage.clear()` rather than removing the game's own key.
  - Scoping the delete to `clearSave()` would stop it destroying other apps' data, but the player would still lose a valid save. Decided in pushback on 2026-12-06: remove the button and keep Retry. `clearSave()` then stays dead (F-11) and can go too.
- **Failure scenario:**
  1. A build ships a bug that throws during `initializeGame`.
  2. The player clicks "Clear Save and Restart" and confirms.
  3. Their valid save is deleted, together with every other key on the origin. The reload hits the same bug.
- **Evidence:**
  - `src/main.jsx:81-86`: "`confirm('This will delete your saved game and start fresh. Continue?')`" → "`localStorage.clear();`"
  - `src/main.jsx:26-48` (`initializeGame`); `managers/save-load.js:161-189` (`loadGame` try/catch returns null); `src/persistence-lifecycle.js:23-31`
  - `src/game/state/save-load.js:88-91` `clearSave()` → `removeItem(SAVE_KEY)`; only tests call it
  - `vite.config.js:7` (`VITE_BASE_PATH` allows a shared origin)
  - In `docs/backlog.md` ("The load-failure screen clears the whole origin's storage"), updated with this decision.
- **Found by:** Security & Code Quality
- **Status:** Fixed
- **Status reason:** Removed "Clear Save and Restart" from the boot failure screen, leaving Retry; the copy no longer blames save data. Deleted the dead `clearSave()`; tests that used it as cleanup now remove `SAVE_KEY` directly.
- **Status date:** 2026-12-07 08:37 UTC
- **Status commit:** 3f2283e0

### [F-3] A rejected save does not say which check failed
- **Category:** 21 No observability plan
- **Impact:** Medium
- **Explanation:** `validateStateStructure` returns a bare `false` from 39 checks. Only a generic reason reaches the player and the console.
- **Failure scenario:**
  1. A save is corrupted, for example a non-number faction rep (NaN corruption has happened before; see issue #57).
  2. The player sees "Save data failed structure validation" and Continue is hidden.
  3. The production console shows the same line, so a developer cannot tell which check failed without the raw save.
- **Evidence:**
  - `src/game/state/state-validators.js:339-450`: "`if (typeof state.player.factions[faction] !== 'number') return false;`"
  - `game-coordinator.js:791-799`: "`reason: 'Save data failed structure validation'`"
  - `managers/save-load.js:179`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `findStructureProblem` names the first check a save fails (for example `player.factions.civilians is not a number`); `validateStateStructure` wraps it, so it is still a boolean type guard. `restoreState` adds the detail to its reason, so the console and the title-screen notice show it, and the star-map check has its own reason.
- **Status date:** 2026-12-07 08:46 UTC
- **Status commit:** 150a7ba3

### [F-4] Pirate choice routing is split between a hook and the coordinator, and the two disagree
- **Category:** 25 Business logic in the UI (also 13)
- **Impact:** Low, structural only
- **Explanation:**
  - The hook owns the phase machine: fight and negotiate open panels, and flee resolves as `evasive`.
  - The coordinator's `resolvePirateEncounter` maps 'fight' to an immediate `return_fire` and 'negotiate' to an immediate `counter_proposal`.
  - No production caller, the dev panel included, reaches those branches. In production `resolveEncounter` sees only 'surrender' for pirates.
- **Evidence:**
  - `useEncounterOrchestration.js:177-188`: "`if (choice === 'fight') { setEncounterPhase('combat'); return; }`"
  - `game-coordinator.js:2127-2144`: "`case 'fight': return this.resolveCombatChoice(encounter, 'return_fire')`"
- **Found by:** Structure & Boundaries, Error Handling & Observability
- **Status:** Fixed
- **Status reason:** The routing moved into `chooseEncounterOption` (DangerManager), the one way a choice reaches the game, and `resolvePirateEncounter` was deleted along with the other facade resolvers.
- **Status date:** 2026-12-06 11:43 UTC
- **Status commit:** 5473d977

### [F-5] The inspection rules are copied into a UI utility
- **Category:** 25 Business logic in the UI (also 9)
- **Impact:** Low, structural only
- **Explanation:**
  - The restricted-goods rule exists three times and the hidden-cargo discovery formula twice.
  - The verifier compared the copies with concrete inputs, including electronics at Sol, illegal mission cargo and the core-system multiplier. They agree today.
- **Evidence:**
  - `src/features/danger/inspectionUtils.js:29-51, 62-99`
  - `managers/danger.js:262-289`
  - `managers/inspection.js:124-149`
  - `managers/trading.js:649-665`
  - The util's JSDoc says it "Matches the backend logic in DangerManager.countRestrictedGoods()".
  - Partly in `docs/backlog.md:615`.
- **Found by:** Coupling & Dependencies, Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `src/game/utils/danger-utils.js` holds each rule once: `isCoreSystem`, `isIllegalMissionCargo`, `isRestrictedGood`, `isRestrictedStack`, `securityMultiplier` and `hiddenCargoDiscoveryChance`. DangerManager (count, confiscation, illegal-cargo check, core inspection multiplier), TradingManager's fence check, InspectionManager's discovery roll, the inspection and trade panels and RumorAlert call them; `isGoodRestrictedInZone` and `_buildRestrictedList` are gone. Rethink (`paad/logs/rethink.md`, 2026-12-10 F-5) found a fourth core-system copy in `calculateInspectionChance`. Missions' stored `isIllegal` flag and `determineInspectionSeverity`'s any-cargo `hasRestrictedGoods` are in `docs/backlog.md`.
- **Status date:** 2026-12-10 21:36 UTC
- **Status commit:** f214c0a7

### [F-6] Multi-step commits that are not atomic, including one run from a React component
- **Category:** 26 Poor transactional boundaries (also 25)
- **Impact:** Low, structural only
- **Explanation:**
  - `NarrativeEventPanel.handleChoice` runs `applyEncounterOutcome`, then `setNarrativeFlag` for each flag, then `markEventFired`, `setEventCooldown` and `markDirty`. The coordinator has no "resolve narrative choice" method.
  - The panel's own comment admits that clicking again after a throw re-applies the effects.
  - The same ordering exists in three manager paths:
    - `_completeSale` pays credits before removing the cargo;
    - `claimStageRewards` applies rewards before recording the claim;
    - `completeMission` splices the job before faction rep, which can throw.
  - Only malformed content can throw today.
- **Evidence:**
  - `src/features/narrative/NarrativeEventPanel.jsx:42-101` (comment at 45-46)
  - `managers/trading.js:324-335`
  - `managers/quest-manager.js:113-116`
  - `managers/mission.js:192-245`
- **Found by:** Coupling & Dependencies, Integration & Data
- **Status:** Fixed
- **Status reason:** `GameCoordinator.resolveNarrativeChoice` checks the chain target, then applies effects, flags, fired, cooldown and `markDirty`, and returns the notices and next step; the panel only shows them. `completeMission` checks reward faction and NPC names before the splice, so a stale save's bad names throw with nothing changed. `claimStageRewards` checks reward NPC ids before paying; its names come from the shipped quest definitions, not the save, so only a malformed definition can trip it, and it throws with nothing paid. `_completeSale` is unchanged: nothing after its payment can throw, so the reorder would guard nothing (rethink, `paad/logs/rethink.md`, 2026-12-10 F-6). Load-time validation of those names and `OutcomeManager.apply`'s own ordering are in `docs/backlog.md`.
- **Status date:** 2026-12-10 22:01 UTC
- **Status commit:** 7061cc94

### [F-7] Persistence and handler order depend on implicit sequencing
- **Category:** 27 Temporal coupling
- **Impact:** Low, structural only
- **Explanation:**
  - EventEngineManager mutates the saved `narrativeEvents` slice through `markFired`, `markDocked`, `setCooldown` and `setFlag`, but it has no `markDirty` capability.
  - So whether those writes are saved depends on what the caller does next. No current path loses a write.
  - Quest docking logic runs before dock encounters only because QuestManager is constructed first. A comment is the only protection.
- **Evidence:**
  - `game-coordinator.js:518-522`, whose capabilities are only `getOwnState`, `getState` and `getDaysElapsed`
  - `managers/event-engine.js:133-168`
  - `game-coordinator.js:554`: "`// Built after QuestManager so quest docking logic runs before dock events.`"
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** EventEngineManager has a `markDirty` capability, and `markFired`, `markDocked`, `setCooldown` and `setFlag` each call it. The dock check now mirrors the jump path: QuestManager still hears DOCKED on the bus, and `NavigationManager.dock()` calls `completeDock` (guarded, like `completeJump`) after the emit and before `markDocked`, so the order is stated in code, not set by construction order. Rethink found that the order changes no outcome today, only the order of the sample toast and the dock narrative (`paad/logs/rethink.md`, 2026-12-07 F-7 entry).
- **Status date:** 2026-12-07 10:39 UTC
- **Status commit:** b2d380d3

### [F-8] The emergency patch advances time without the hold-back that outcomes use
- **Category:** 27 Temporal coupling
- **Impact:** Low, structural only
- **Explanation:**
  - When an outcome costs days, the time advance is wrapped in `beginJump`/`endJump` so that time narratives wait.
  - The emergency patch's time advance is not wrapped, so a time narrative can fire while the Repair panel is open.
  - No state is corrupted.
- **Evidence:**
  - `game-coordinator.js:585-594`: "`this.beginJump(); try { this.updateTime(...args) } finally { this.endJump() }`"
  - Compare `:312`: "`advanceTime: (newDays) => this.eventsManager.updateTime(newDays)`"
  - `managers/repair.js:316-319`
- **Found by:** Coupling & Dependencies, Integration & Data
- **Status:** Fixed
- **Status reason:** `updateTimeWithChecksHeld` on the coordinator is the one place that advances time with the time check held back. The emergency patch's `advanceTime` capability and the outcome's `updateTime` capability both use it, so a time narrative waits for the next tick instead of firing while the Repair panel is open.
- **Status date:** 2026-12-07 10:28 UTC
- **Status commit:** 843f90bc

### [F-9] Errors in event subscribers are logged but never reach the player notice
- **Category:** 20 Weak error handling strategy
- **Impact:** Low, structural only
- **Explanation:**
  - The bus catches each subscriber's error and only logs it to `console.error`; `guarded()` returns null in the same way.
  - Gameplay logic runs as subscribers: quest `onDock`/`onJump` and the encounter triggers.
  - So a fault there never raises UNEXPECTED_ERROR. No real throw path was found. This is the flip side of S-9.
- **Evidence:**
  - `managers/event-system.js:130-136`: "``catch (error) { console.error(`Error in ${eventType} subscriber:`, error); }``"
  - `managers/encounter-trigger.js:142-149`
  - `managers/quest-manager.js:22-29`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `GameCoordinator.reportUnexpectedError` raises UNEXPECTED_ERROR at most once per cooldown. The event bus calls it after logging a subscriber's error (other subscribers still run), `guarded()` calls it through a capability, and the window reporter now calls it instead of keeping its own message and throttle, so all three share one cooldown. Rethink (`paad/logs/rethink.md`, 2026-12-10 F-9) ruled out rethrowing on a microtask: vitest fails the run on the uncaught errors. The cited `quest-manager.js:22-29` is a throwing helper, not a catch. Two log-only catches outside this flaw (choice conditions, jump animation) are in `docs/backlog.md`.
- **Status date:** 2026-12-10 21:29 UTC
- **Status commit:** 21ab7404

### [F-10] Load-time repairs are logged only in dev builds
- **Category:** 21 No observability plan
- **Impact:** Low, structural only
- **Explanation:**
  - These repairs are made silently in production:
    - unknown quirk and upgrade IDs are dropped;
    - a missing `buyPrice` becomes 0;
    - a missing `buySystem` becomes the current system;
    - a malformed `missionId` is deleted.
  - That contradicts DEVELOPMENT.md:278 ("Load failures are reported, never patched over") and dev-logger.js's own guidance.
- **Evidence:** `src/game/state/state-validators.js:62-66, 88-120` (`devWarn`). Already in `docs/backlog.md:292-300`.
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** The load-time repairs in `state-validators.js` (unknown quirk or upgrade dropped) log with `console.warn` in every build, like the NaN repairs in `restoreState`. The inconsistency was with those repairs and with dev-logger's own rule, not with DEVELOPMENT.md, whose line is about rejected saves. ShipManager's unknown-upgrade warning is not a load repair: load strips unknown IDs first. The cargo-stack repairs this once counted (invalid stack skipped, buyPrice filled, bad missionId deleted) are gone: structure validation now refuses those stacks by name in every hold. Filling an absent buySystem, buySystemName or buyDate is a schema default for optional fields, silent in every hold, as it always was for the main hold.
- **Status date:** 2026-12-07 08:52 UTC
- **Status commit:** 6da12825

### [F-11] Dead facade methods and helpers whose only callers are tests
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low, structural only
- **Explanation:**
  - Nothing in `src/` calls these:
    - `clearSave`, `clearWormholeConnections` and `validateAllNPCs`;
    - the coordinator facade methods `getKnownPrices`, `getActiveQuests`, `checkConditionWarnings`, `getSalePrice`, `hasVisitedSystem`, `isSystemVisited` and `processDebtTick`;
    - `useShipActions.updateShipName`.
  - knip's default configuration does not report unused class members.
  - `hasVisitedSystem` reads `priceKnowledge`, while `isSystemVisited` reads `visitedSystems`. The names are nearly identical but the meanings differ.
- **Evidence:**
  - `game-coordinator.js:961, 969, 982, 987, 1347, 1518, 1730`
  - `src/game/state/save-load.js:88`
  - `src/game/engine/wormholes.js:182`
  - `src/game/data/npc-data.js:751`
  - `src/hooks/useShipActions.js:69`
  - `docs/backlog.md:143-148` lists two other dead methods.
- **Found by:** Security & Code Quality, Integration & Data
- **Status:** Fixed
- **Status reason:** `clearSave` was deleted with F-2. This fix deleted the other listed facade methods, plus `checkMechanicalFailure` and `checkEvents` from the backlog. It also deleted the manager methods that were left with only test callers: `getKnownPrices` and `hasVisitedSystem` on the trading manager, `isSystemVisited` on navigation, and `getActiveQuests` on quests. That removes the confusing `hasVisitedSystem`/`isSystemVisited` pair. It also deleted `clearWormholeConnections`, since `createWormholeLines` already clears the list, and `validateAllNPCs`, whose doc said it ran at startup but never did. Tests now check every NPC with `validateNPCDefinition` directly. Finally it deleted `useShipActions.updateShipName`, since `App.jsx` names the ship through the coordinator. Tests that used a deleted facade method as a price oracle now call the trading manager. The save-load safety net now checks that every quest is at stage 0 instead of checking for an empty active list, which the developer approved. `getSalePrice` and `checkConditionWarnings` stay on their managers, which use them. `DEVELOPMENT.md`'s one-shot-read example now uses `getCurrentSystemPrices`.
- **Status date:** 2026-12-12 06:55 UTC
- **Status commit:** 39290552

### [F-12] Hand-kept lists that must mirror other code
- **Category:** 9 Shotgun surgery
- **Impact:** Low, structural only
- **Explanation:**
  - The Tanaka requirement keys (`engine|hull|debt|credits|rep`) are untyped strings repeated in four places.
  - Components that call facade getters during render keep a hand-written list of `useGameEvent` subscriptions that has to match each getter's reads.
  - Both sets agree today: the verifier checked previewJump against useJumpValidation, and getTanakaMissionDisplay against ActiveMissions.
- **Evidence:**
  - `managers/quest-manager.js:217-250`
  - `game-coordinator.js:72-80` (`TANAKA_REQUIREMENT_PROGRESS`)
  - `src/game/data/dialogue/tanaka-dialogue.js:9-25`
  - `src/features/hud/ActiveMissions.jsx:47-53`
  - `src/hooks/useJumpValidation.js:19-25`
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Earlier (d09a9715, with F-13) the HUD text for each key moved beside `getUnmetRequirements`. Now the keys are the `TanakaRequirementKey` type in `game-state.d.ts`: `getUnmetRequirements` returns it, and the HUD progress map and Tanaka's dialogue hints are both `Record<TanakaRequirementKey, …>`, so `tsc` refuses a missing or misspelled key on either side. The two subscription lists are now `PREVIEW_JUMP_EVENTS` and `TANAKA_MISSION_DISPLAY_EVENTS`, exported beside `previewJump` and `getTanakaMissionDisplay`, and the consumers subscribe through the new `useGameEvents` hook. The lists are still written by hand, but they now sit beside the reads they track, and refresh tests cover each event. A follow-up (c6fc320e) runs those tests through a probe that subscribes only via `TANAKA_MISSION_DISPLAY_EVENTS`, and adds a quest-data case, so dropping any event from the list fails a test. Eleven other components use the old pattern; they are in `docs/backlog.md`.
- **Status date:** 2026-12-12 10:14 UTC
- **Status commit:** dced3bb1

### [F-13] getTanakaMissionDisplay builds HUD text inside the facade
- **Category:** 10 Feature envy / anemic domain model
- **Impact:** Low, structural only
- **Explanation:** a method of about 65 lines makes seven calls into `questManager` and builds display strings. That is quest-domain logic in the class whose job is delegation.
- **Evidence:** `game-coordinator.js:1378-1444`.
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `getTanakaMissionDisplay`, `stageRequirement` and `TANAKA_REQUIREMENT_PROGRESS` moved into QuestManager, which already had every quest method the display uses. A new `isVictory` capability reads `meta.victory` live. The facade keeps a one-line delegation, so `ActiveMissions` and the tests are unchanged.
- **Status date:** 2026-12-10 20:24 UTC
- **Status commit:** d09a9715

### [F-14] "The NPC is here" is gated only in the UI for free repair, loans and storage
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:**
  - `canGetFreeRepair`/`applyFreeRepair` and `canRequestFavor`/`requestLoan` check reputation and limits, but not whether the NPC is at the player's location. `getBestServiceDiscount` does filter by location.
  - This contradicts the CLAUDE.md rule "gate a game action in its manager method". Only the UI reaches these methods today.
- **Evidence:** `managers/repair.js:484-592`; `src/features/repair/RepairPanel.jsx:85, 129`; `managers/npc.js:444, 529-660`.
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `NPCManager.notHereReason` says whether an NPC is at the player's station (hidden NPCs count once revealed), from new `getCurrentSystem` and `getNarrativeFlags` capabilities. `canRequestFavor` (so `requestLoan` and `storeCargo`), `repayLoan`, `retrieveCargo` and `canGetFreeRepair` (so the free repair) refuse with "<name> is not here". No player path reached these at a distance; rethink (`paad/logs/rethink.md`, 2026-12-10 F-14) chose gating repayment and retrieval too, and tests that asked from Sol now place the player with `placeAtNPC`.
- **Status date:** 2026-12-10 21:18 UTC
- **Status commit:** e6019843

### [F-15] Module-level state works around injected data and scene ownership
- **Category:** 1 Global mutable state
- **Impact:** Low, structural only
- **Explanation:**
  - Injected wormhole data:
    - `NavigationSystem` takes injected wormhole data, but `getRouteIndicator` always uses the module-level graph.
    - Other methods branch on `this.wormholeData === WORMHOLE_DATA`.
    - They can disagree only with non-default data, which happens only in tests.
  - Three.js caches:
    - The module-level texture and material caches in `stars.js` are disposed when StarMapCanvas unmounts, but are never reset.
    - A remount therefore reuses disposed objects. Three re-uploads them, so no visible fault is expected.
- **Evidence:**
  - `src/game/game-navigation.js:245, 263, 410`
  - `src/game/utils/wormhole-graph.js:19, 146`
  - `src/game/engine/stars.js:34-42, 156-157, 340-356`
  - `src/features/navigation/StarMapCanvas.jsx:241-252`
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `wormhole-graph.js` now exports `getWormholeGraph(starData, wormholeData)`, which returns one lazily built graph per pair of arrays. The module's free functions use the game map's graph, for the information broker, economic events and narrative events, which are not handed one. `NavigationSystem` and `mission-generator.js` take the graph for the data they are given: the `=== WORMHOLE_DATA` branches, the linear-scan fallbacks and the unused `wormholeData` field are gone, and `getRouteIndicator` routes on the injected map. `mission-route-indicator.test.js` lost its module mock and now runs on `TEST_WORMHOLE_DATA` (its route expectations unchanged; two mock-call assertions dropped, with the developer's approval). `stars.js` exports `resetStarCaches()`, which disposes and clears the star and reticle caches; StarMapCanvas's unmount calls it, so a map mounted after Return to Title builds new textures and materials. A follow-up (43f1a87d) added the per-map cache, so production builds the game map's path table once again, and moved `mission-generator.js` onto it: its own `=== WORMHOLE_DATA` checks and fallback BFS are gone.
- **Status date:** 2026-12-12 11:04 UTC
- **Status commit:** 67595107

### [F-16] The post-credits flag is copied into React useState, and its rule is written twice
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low, structural only
- **Explanation:**
  - `App.jsx` keeps a `useState` copy of the `post_credits` narrative flag, against CLAUDE.md's "never copy game state into useState".
  - The flag and the Yumi-reset rule are coded in two handlers.
- **Evidence:**
  - `App.jsx:116-123`: "`useState(() => { try { return !!game.getNarrativeFlags()?.post_credits } catch { return false } })`"
  - `App.jsx:288-294, 444-449` (`resetNPCInteractions('yumi_delta_pavonis')`)
- **Found by:** Structure & Boundaries, Error Handling & Observability
- **Status:** Fixed
- **Status reason:** App reads `getNarrativeFlags().post_credits` while rendering the station, which only renders with a game loaded; the `useState` copy, its catch-all and its four setters are gone. `GameCoordinator.enterPostCredits` sets the flag and restarts Yumi's dialogue, and both the credits handler and Continue on a post-credits save call it. A follow-up moved Continue's own rules (post-credits restart when the save has the flag, achievement catch-up) into `GameCoordinator.resumeGame`, so App's Continue branch applies no game rule.
- **Status date:** 2026-12-07 10:42 UTC
- **Status commit:** 574719c0

### [F-17] The UI imports game data and helpers directly, and `features/portraits` acts as a shared hub
- **Category:** 4 High/unstable dependencies (also 13)
- **Impact:** Low, structural only
- **Explanation:**
  - Three components import `getNPCsAtSystem` from `@game/game-npcs`, and four import `STAR_DATA`, even though hooks and the facade exist.
  - A hook imports from a feature folder.
  - Code in `features/portraits` has a fan-in of 35, from 18 feature folders.
- **Evidence:**
  - `src/features/station/StationMenu.jsx:4-5`, `RepairPanel.jsx:10`, `PostCreditsStation.jsx:2-3`, `LocationDisplay.jsx:2`
  - `useEncounterOrchestration.js:7` → `@features/danger/transformOutcome` (in `docs/backlog.md:160`)
  - Portrait fan-in from the graph script
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** UI reads stars through `useStarData` (StationMenu, LocationDisplay, PostCreditsStation, DevAdminPanel) and NPC presence through new facade getters `getNPCsHere` and `getPostCreditsNPCs` (in NPCManager, which `notHereReason` now reuses). `features/portraits` moved to `src/components/portraits`. `transformOutcome.js` moved to `src/hooks/encounter-outcome-display.js`, taking `counterProposalFailureText` with it, so no hook imports a feature. Lint now blocks `@game/data/star-data` and `@game/game-npcs` in the UI and `@features/*` in hooks. The three `@game/data/npc-data` imports in the UI went to `docs/backlog.md`.
- **Status date:** 2026-12-12 16:29 UTC
- **Status commit:** 3927294e

### [F-18] Configuration is spread across a constants file that mixes every layer and literals held elsewhere
- **Category:** 29 "Utility" dumping ground (also 22)
- **Impact:** Low, structural only
- **Explanation:**
  - `constants.js` (2,005 lines, 68 exports, fan-in 132) holds domain rules, rendering, UI, the save format and the event-name vocabulary all together.
  - Meanwhile the economic-event modifiers and daily chances are literals in a class static, while their durations sit in `constants.js`.
  - `string-utils.js` returns CSS class names from inside `src/game`.
- **Evidence:**
  - `src/game/game-events.js:33-78`: "`modifiers: { ore: 1.5, tritium: 1.3 }, chance: 0.05`"
  - `src/game/utils/string-utils.js:77` (`getConditionClass`)
- **Found by:** Structure & Boundaries, Error Handling & Observability
- **Status:** Fixed
- **Status reason:** Split `constants.js` by layer. Rendering settings moved to `render-config.js`, the save format to `save-format.js`, event names to `event-names.js`, and UI-only settings plus `getConditionClass` to `src/components/`. Each economic event's duration, modifiers and odds now live together in `data/economic-events.js`, and the mixed `UI_CONFIG` was dissolved into those homes. `constants.js` keeps the game rules (50 exports, 1,590 lines). Lint now stops game code importing the UI layers and game state importing render config. The frozen values test reassembles the old shape through a listed relocation map, so every value is still checked.
- **Status date:** 2026-12-12 18:06 UTC
- **Status commit:** 8b589908

### [F-19] StateManager groups slices by how often they are written, not by domain
- **Category:** 11 Low cohesion
- **Impact:** Low, structural only
- **Explanation:**
  - StateManager owns fuel, cargo, credits, debt and stats.
  - DebtManager owns `player.finance` but writes the debt amount through StateManager.
  - EventsManager owns both economic events and the passage of time.
- **Evidence:** `capabilities.js:29, 36`; `src/game/state/managers/state.js:14-179`.
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Regrouped slices by domain. DebtManager owns `player.debt` with `player.finance` and writes it itself. ShipManager owns the whole ship, fuel and cargo included, so the read-only exception and `readOnlyKeys` are gone. A new TimeManager owns `player.daysElapsed` and runs each new day's work in the same order, announcements included. EventsManager keeps the active events. StateManager keeps credits, stats and the read-only state views. The ownership table in `capabilities.js` matches.
- **Status date:** 2026-12-12 18:26 UTC
- **Status commit:** 16aa981b

### [F-20] Getters with hidden writes, and NPC writes that skip the change event
- **Category:** 12 Hidden side effects (also 24)
- **Impact:** Low, structural only
- **Explanation:**
  - Getters that write:
    - `getNPCState` creates a record and marks state dirty, yet the facade wraps the result in `readOnlyView`.
    - `getTip` uses up the day's tip.
    - `getQuestState` writes a default record during HUD render and does not mark state dirty.
  - NPC writes that skip `npcsChanged()`:
    - `repayLoan` and `getTip` mark state dirty but never emit `npcsChanged()`.
    - No current subscriber displays loan or tip state, so nothing goes stale.
- **Evidence:**
  - `managers/npc.js:97-121, 374-399, 658-700`
  - `managers/quest-manager.js:48-56`
  - `game-coordinator.js:1245`
- **Found by:** Error Handling & Observability, Integration & Data
- **Status:** Fixed
- **Status reason:** Reads write nothing: `NPCManager.getNPCState` and `QuestManager.getQuestState` return the stored record or unstored defaults, and the callers that write use the new `ensureNPCState` / `ensureQuestState`. `canGetTip`, `canRequestFavor`, the HUD's quest reads and the facade reads no longer create records. The actions got action names: `getTip` -> `takeTip`, and the facade's `getFreeRepair` -> `applyFreeRepair`. `repayLoan` and `takeTip` call `npcsChanged()`. Rethink (`paad/logs/rethink.md`, 2026-12-10 F-20) probed 186 first-conversation paths for all 12 NPCs: only whether a record exists changed. Tests that set fixtures through the manager read now call `ensureNPCState`.
- **Status date:** 2026-12-10 21:51 UTC
- **Status commit:** 272f786d

### [F-21] Dependency injection that is hand-built and inconsistently bound
- **Category:** 23 Dependency injection misuse
- **Impact:** Low
- **Explanation:**
  - Late binding is inconsistent:
    - `validateJump` reads `navigationSystem` when it is called.
    - InfoBrokerManager copies it in its constructor.
    - Tests that attach it after construction therefore get "InfoBrokerManager has no NavigationSystem attached". Production is unaffected.
  - Capability objects are wide (Navigation has about 30 entries). Manager-to-manager loops such as Mission↔Debt are invisible to the import graph. This is the intended post-refactor design.
- **Evidence:**
  - `game-coordinator.js:268` "Read at call time: some callers attach navigationSystem after construction" vs `:394`
  - `managers/info-broker.js:24, 167-168`
  - `game-coordinator.js:133-642`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** InfoBrokerManager now gets `getNavigationSystem`, which calls `requireNavigationSystem()` when intelligence is listed, the same call-time lookup `validateJump` uses. A navigation system attached after construction is now seen, and a missing one is named by the coordinator. The wide capability objects are left as the intended design.
- **Status date:** 2026-12-12 09:59 UTC
- **Status commit:** 2bfac190

### [F-22] useAnimationLock reaches into engine internals during render
- **Category:** 6 Leaky abstractions (also 27)
- **Impact:** Low, structural only
- **Explanation:**
  - StarMapCanvas attaches a Three.js `JumpAnimationSystem` to the coordinator from an effect.
  - The hook reads `animationSystem.inputLockManager` during render and throws if the star map has not mounted.
  - QuickAccessButtons catches that throw as "not locked" and polls with `setInterval`.
- **Evidence:** `src/hooks/useAnimationLock.js:21-52`; `src/features/hud/QuickAccessButtons.jsx:44-74`; `game-coordinator.js:118-120`.
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `GameCoordinator.isInputLocked()` and `isAnimating()` answer from the attached animation system, and false when none is attached. `useAnimationLock` calls them when asked instead of keeping the system it saw at render, so a star map that mounts or unmounts after the HUD rendered is now seen at the next poll. The hook never throws, so QuickAccessButtons lost its catch-all. Polling stays: rethink (`paad/logs/rethink.md`, 2026-12-11 F-22) found no event marking the lock's release, and three safety-net cases end the lock without an event. The hook still returns a new object each render on purpose, because QuickAccessButtons' effect depends on that to re-check the lock on every render.
- **Status date:** 2026-12-11 17:21 UTC
- **Status commit:** 980a7c0c

### [F-23] Steering text has drifted from the code
- **Category:** 13 Inconsistent boundaries (steering contradiction; also 24)
- **Impact:** Low, structural only
- **Explanation:**
  - The coordinator's class doc still describes the GameStateManager-era design, in which managers received `this`. The dialogue code and `developer_docs/bridge-pattern.md` still use the name `gameStateManager`.
  - CLAUDE.md says every manager receives a capabilities object, but EventSystemManager receives none.
  - DEVELOPMENT.md:276 said every state-shape change must bump `SAVE_FORMAT_VERSION`. Commit 58e7ce87 added `missions.boardBans` through defaults with no bump; d6a7128e, dc1d1b84 and e954566d did the same, and de2e3c71 bumped only for a transform. Resolved in pushback on 2026-12-06: DEVELOPMENT.md now states that practice, recorded in `paad/adrs/0014-save-version-bumps-only-for-transforms.md`.
- **Evidence:**
  - `game-coordinator.js:85-88` "so that managers receiving `this` continue to work unchanged"
  - `game-coordinator.js:133` `new EventSystemManager()`
  - `src/game/game-dialogue.js:75, 152, 295`
  - `SAVE_FORMAT_VERSION` is '6.0.0' (`constants.js:570`)
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Integration & Data
- **Status:** Fixed
- **Status reason:** The coordinator's class doc now says managers receive capabilities objects, not `this`. `capabilities.js` no longer describes itself as a migration. `game-dialogue.js` calls its parameter `game`. `developer_docs/bridge-pattern.md` was deleted: it used a `useGameState` hook, a `gameStateManager` provider prop and a `game-state-manager` import, none of which exist, and DEVELOPMENT.md's Bridge Pattern section is the current, accurate copy. DEVELOPMENT.md now also documents `useGameEvents` and the getter event lists added by F-12. The CLAUDE.md item had already resolved itself (every manager, `EventSystemManager` included, is now built with an object), and the save-version item was settled in pushback. After the rename, jscpd matches the dialogue context's quest accessors with `useQuestActions` (under the threshold); they were already identical delegations under different names.
- **Status date:** 2026-12-12 11:31 UTC
- **Status commit:** 28b7a9b0

### [F-24] Inconsistent error-handling and logging conventions at the edges
- **Category:** 34 Inconsistent error/logging conventions (also 20, 28)
- **Impact:** Low, structural only
- **Explanation:**
  - Two bare catch-alls return a default and log nothing.
  - Free-form `console.error` calls sit alongside the managers' `[ClassName]` helpers. `dev-logger.js` documents this mix as intended.
  - The error screens use inline colour and pixel styles where the rest of the UI uses CSS modules.
- **Evidence:**
  - `App.jsx:117-122`; `QuickAccessButtons.jsx:48-56` "`catch (_error) { setIsAnimationRunning(false); return false; }`"
  - `managers/event-system.js:134`; `SystemPanel.jsx:173`
  - `src/components/ErrorBoundary.jsx:76-88` "`backgroundColor: '#1a1a1a'`"; `src/main.jsx:75-91`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** The `App.jsx` catch-all went with F-16, and the `QuickAccessButtons` catch-all with F-22. The error boundary and the boot failure screen take their look from `ErrorBoundary.module.css` and `main.module.css`, next to their components as ADR 0011 asks, with font-size tokens where they had pixel sizes the CSS lint could not see. The mixed logging is the documented rule (`dev-logger.js`, `DEVELOPMENT.md:280`, ADR 0004, which rejects an always-on logging choke point), so it was left as is. The one call that broke the rule, `game-dialogue.js`'s always-on warning when a dialogue action is refused, now uses `devWarn`, since the player already sees the reason. Rethink: `paad/logs/rethink.md`, 2026-12-11 F-24.
- **Status date:** 2026-12-11 19:37 UTC
- **Status commit:** 05744a01

### [F-25] Gaps in the test suite's own safeguards
- **Category:** 32 Missing or inadequate test coverage for critical paths
- **Impact:** Low, structural only
- **Explanation:**
  - A property test mocks `Math.random` "for deterministic behavior" in four places, but the code under test no longer calls it, so the generated value has no effect.
  - The coverage config has no thresholds, and `make all` does not run coverage, so nothing would stop coverage falling from 97.7%.
- **Evidence:** `tests/property/tip-availability-rules.property.test.js:52-54, 155-157, 196-198, 238-240`; `vitest.config.js:31-42`.
- **Found by:** Security & Code Quality
- **Status:** Fixed
- **Status reason:** Removed the four dead `Math.random` mocks and their unused generated value; the assertions are unchanged. `vitest.config.js` sets coverage floors just under the measured level (statements 97, branches 93, functions 92, lines 97), and `make all` runs `cover` in place of `test`, so a drop fails the pre-commit gate.
- **Status date:** 2026-12-07 10:23 UTC
- **Status commit:** 9cbcb2ec

2 security finding(s) written to paad/security/agentic-architecture-2026-12-06-tramp-freighter.md

## Coverage Checklist

Statuses count this report's findings only; routed findings are in the security file's checklist.

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Observed | #F-15 |
| 2 | God object | Not observed | — (the coordinator's ~180 delegators are the intentional facade; see F-13 for the one place it holds domain logic) |
| 3 | Tight coupling | Not observed | — |
| 4 | High/unstable dependencies | Observed | #F-17 |
| 5 | Circular dependencies | Not observed | — (SCC pass clean) |
| 6 | Leaky abstractions | Observed | #F-22 |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Observed | #F-5, #F-12 |
| 10 | Feature envy / anemic domain model | Observed | #F-13 |
| 11 | Low cohesion | Observed | #F-19 |
| 12 | Hidden side effects | Observed | #F-2, #F-20 |
| 13 | Inconsistent boundaries | Observed | #F-14, #F-16, #F-17, #F-23 |
| 14 | Distributed monolith | Not applicable | — single browser process |
| 15 | Chatty service calls | Not applicable | — in-process calls only |
| 16 | Synchronous-only integration | Not applicable | — no remote parties |
| 17 | No clear ownership of data | Observed | #F-1 |
| 18 | Shared database across services | Not applicable | — one localStorage key, one writer |
| 19 | Lack of idempotency | Not observed | — (see S-9) |
| 20 | Weak error handling strategy | Observed | #F-9, #F-24 |
| 21 | No observability plan | Observed | #F-3, #F-10 |
| 22 | Configuration sprawl | Observed | #F-18 |
| 23 | Dependency injection misuse | Observed | #F-21 |
| 24 | Inconsistent API contracts | Observed | #F-20, #F-23 |
| 25 | Business logic in the UI | Observed | #F-4, #F-5, #F-6 |
| 26 | Poor transactional boundaries | Observed | #F-6 |
| 27 | Temporal coupling | Observed | #F-7, #F-8 |
| 28 | Magic numbers/strings everywhere | Observed | #F-24 |
| 29 | "Utility" dumping ground | Observed | #F-18 |
| 30 | Security as an afterthought | See security file | see paad/security/ |
| 31 | Dead code / unused dependencies | Observed | #F-11 |
| 32 | Missing or inadequate test coverage for critical paths | Observed | #F-25 |
| 33 | Hard-coded credentials or secrets in source | See security file | see paad/security/ |
| 34 | Inconsistent error/logging conventions | Observed | #F-24 |

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-2, #S-14 |
| S2 | High cohesion | Observed | #S-14, #S-15 |
| S3 | Loose coupling | Observed | #S-2, #S-7, #S-11 |
| S4 | Dependency direction is stable | Observed | #S-1 |
| S5 | Dependency management hygiene | Observed | #S-1, #S-15 |
| S6 | Consistent API contracts | Observed | #S-6, #S-10 |
| S7 | Robust error handling | Observed | #S-4, #S-8 |
| S8 | Observability present | Observed | #S-8, #S-15 |
| S9 | Configuration discipline | Observed | #S-13 |
| S10 | Security built-in | See security file | see paad/security/ |
| S11 | Testability & coverage | Observed | #S-5 |
| S12 | Resilience patterns | Observed (in-process interpretation) | #S-3, #S-4, #S-9 |
| S13 | Domain modeling strength | Observed | #S-14 |
| S14 | Simple, pragmatic abstractions | Observed | #S-7, #S-14 |

## Hotspots

1. `src/hooks/useEncounterOrchestration.js` and `src/features/narrative/NarrativeEventPanel.jsx`: encounter state and narrative-choice commits live in the UI layer. This is the source of the one player-visible exploit (F-1) and of the split routing and non-atomic commit (F-4, F-6). Update: F-1 and F-4 are fixed; encounter state and routing no longer live in the hook. The narrative-choice commit (F-6) moved into `GameCoordinator.resolveNarrativeChoice`.
2. `src/game/state/game-coordinator.js`: the strong core (S-2, S-3, S-7) and the place where wiring order, binding and leftover domain logic gather (F-7, F-8, F-13, F-21, F-23).
3. `src/game/state/state-validators.js` and the save path: well structured and well tested (S-3, S-4), but it gives little information when it rejects or repairs a save (F-3, F-10).

## Next Questions

1. ~~Should an open encounter be part of the saved game state?~~ Answered 2026-12-06: yes; a reload must not escape an encounter (F-1, High). A reload returns the player to the screen they left, the escalated and combat phases included, with no toast. The outcome screen and the flee-failed line are not kept.
2. Which narrative and encounter rules does the team consider game rules that the manager layer must gate, and which are presentation?
3. When a save is rejected, what does the developer need from a player's bug report to diagnose it?
4. Is the order in which managers are constructed meant to be a contract? If so, where should that contract be written down and checked?
5. ~~Should DEVELOPMENT.md's save-versioning rule describe the additive-defaults practice?~~ Answered 2026-12-06: yes (ADR 0014).

## Analysis Metadata

- **Agents dispatched:**
  - Structure & Boundaries (types 1, 2, 9, 10, 11, 13, 29; S1, S2, S13, S14)
  - Coupling & Dependencies (3–8, 23, 27; S3–S5)
  - Integration & Data (14–19, 24, 26; S6, S12)
  - Error Handling & Observability (12, 20–22, 25, 28, 34; S7–S9)
  - Security & Code Quality (30–33; S10, S11)
  - 1 Verifier
- **Scope:** 200 source files in `src/` (medium scope; one instance of each specialist), plus `tests/`, build config and the steering docs
- **Raw findings:** 73 (28 strengths, 45 flaws)
- **Verified findings:** 58 (19 strengths, 39 flaws). Deduplication removed 15; none were dropped as false. The verifier downgraded 3 flaws from Medium to Low because no reachable failure scenario existed. For this report, related Low items were then grouped into 15 strengths and 25 flaws.
- **Filtered out:** 15 (all merged duplicates)
- **By impact:** strengths 5 high, 8 medium, 2 low; flaws 1 high, 2 medium, 22 low (F-1 raised to High in pushback) (this report's findings only; routed findings are excluded)
- **Security:** 2 finding(s) written to paad/security/agentic-architecture-2026-12-06-tramp-freighter.md
- **Steering files consulted:** CLAUDE.md, AGENTS.md, DEVELOPMENT.md, developer_docs/bridge-pattern.md, docs/architecture/2026-03-13-tramp-freighter-architecture-report.md, docs/backlog.md, the prior report at paad/architecture-reviews/2026-11-27-tramp-freighter-architecture-report.md, paad/config/paad.md, paad/config/agentic-architecture.md
