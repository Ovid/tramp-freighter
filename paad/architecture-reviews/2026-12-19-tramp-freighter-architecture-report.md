# Architecture Report — tramp-freighter

* **Date:** 2026-12-19
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Commit:** f04cd16a647fd899ddde9671a74c2ce9e2a6d61d
* **Languages:** JavaScript (ES modules, JSDoc checked by `tsc --strict`), React 18, Three.js, Vite, Vitest + fast-check
* **Key directories:** `src/game/state/` (coordinator, capabilities, validators), `src/game/state/managers/` (28 domain managers), `src/game/` (pure calculators, constants, event names), `src/game/utils/`, `src/game/engine/` (Three.js), `src/features/` (21 feature folders), `src/hooks/`, `src/components/`, `src/i18n/`
* **Scope:** full repository

## Repo Overview

Tramp Freighter Blues is a single-player browser game about trading in space. It has no backend, and saves live in `localStorage`. `src/` holds about 284 source files (about 60k lines) and `tests/` about 830 files of unit, property and integration tests. `GameCoordinator` is an imperative facade over 28 managers. Each manager owns one slice of the state and gets a typed capabilities object. React reads through event hooks and getters, and writes by calling coordinator methods. Lint and tests enforce the layers, the numeric config and the i18n rules. This is the fifth review in December; most flaws from the 2026-12-18 report are marked Fixed, and none of them came back. What remains is mostly structural.

## Strengths

4 security finding(s) written to paad/security/agentic-architecture-2026-12-19-tramp-freighter.md

### [S-1] Layer direction is enforced by lint and tests
- **Category:** S1 Clear modular boundaries (also S4 Dependency direction is stable)
- **Impact:** High
- **Explanation:** These rules are enforced, not just documented: UI may not import game data, hooks may not import features, game code may not import UI, and state code may not import render config. UI also may not call `getState()` or copy state. Tests check for import cycles, one owner per state slice, and capability views.
- **Evidence:** `eslint.config.mjs:17-76`, applied at `:316-357` (`STATE_COPY_IN_UI`, `GAME_DATA_IN_UI`, `FEATURE_IN_HOOK`, `UI_IN_GAME`, `RENDER_IN_STATE`); `tests/unit/{no-import-cycles,domain-slice-owners,slice-owner-writes,capability-views,manager-constructors-call-no-capability}.test.js`
- **Found by:** Structure & Boundaries, Coupling & Dependencies

### [S-2] Managers never import each other's classes
- **Category:** S3 Loose coupling
- **Impact:** High
- **Explanation:** All calls between domains go through typed capability lambdas built in one place. The only import from one manager to another is a constant, and UI imports from manager files are limited to `*_EVENTS` arrays.
- **Evidence:** `src/game/state/game-coordinator.js:116-670` (capability wiring); `src/game/state/managers/refuel.js:8` (`import { NPC_DISPLAY_EVENTS } from './npc.js'`)
- **Found by:** Coupling & Dependencies, Structure & Boundaries

### [S-3] Writes that can fail run before charges, and failed saves stay dirty
- **Category:** S12 Resilience patterns (in-process form)
- **Impact:** High
- **Explanation:** In multi-step actions, the write that can refuse runs first, so a refusal never leaves the player charged with nothing received. Outcomes are checked in full before any of them is applied. A failed `localStorage` write keeps the state dirty and announces the failure. Another tab's write suspends saving.
- **Evidence:** `src/game/state/managers/trading.js:141` ("The cargo write can refuse the hold, so it goes before the charge"); `managers/outcome.js:117-150` (`assertAppliable`); `managers/save-load.js:128-156` (`_forceSave`: `_isDirty = true` and `SAVE_FAILED`); `src/persistence-lifecycle.js`
- **Found by:** Integration & Data

### [S-4] Actions, checks and saves follow consistent contracts
- **Category:** S6 Consistent API contracts
- **Impact:** High
- **Explanation:** Actions return `{success:false, ...refusal(key, params)}` or `{success:true}`, and checks return `{valid, reason}`. Event payloads are declared once. The save format is versioned, and the migration chain must end at the current version.
- **Evidence:** `src/game/utils/refusal.js` (`refusal`, `reasonOf`); `src/game/save-format.js:21` (`SAVE_FORMAT_VERSION = '7.0.0'`); `src/game/state/state-validators.js:250` (`applyMigrations`)
- **Found by:** Integration & Data

### [S-5] High coverage with floors that fail the build, plus tests that lock in rules
- **Category:** S11 Testability & coverage
- **Impact:** High
- **Explanation:** Overall coverage floors are 97.3% of statements and 93% of branches, and `src/game/state/**` must reach 99% and 96.5%. Convention tests (no internal mocks, rule locks, each check pinned to its action) turn the rules into failing tests.
- **Evidence:** `vitest.config.js:51-62`; `tests/unit/no-internal-mocks.test.js`; `tests/unit/source-rule-locks.test.js`; `check-matches-action.property.test.js`
- **Found by:** Security & Code Quality

### [S-6] Unexpected errors reach the player by one rate-limited route
- **Category:** S7 Robust error handling
- **Impact:** Medium
- **Explanation:** The window error handlers, event subscribers, encounter dispatch, dialogue conditions and the starmap loop all report through `reportUnexpectedError`, which applies a cooldown. Cleanup paths rethrow instead of swallowing the error.
- **Evidence:** `src/error-reporting.js:9-14`; `game-coordinator.js:945` (`reportUnexpectedError`, `UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS` in `constants.js:890`); `managers/event-system.js:149-151`; `managers/encounter-trigger.js:173`; `src/game/game-dialogue.js:262`; `src/features/navigation/StarMapCanvas.jsx:351`
- **Found by:** Error Handling & Observability

### [S-7] One effect catalogue drives both the rules and the display
- **Category:** S13 Domain modeling strength
- **Impact:** Medium
- **Explanation:** Each ship effect declares how it combines and how it is labelled. Gameplay, save loading and the UI all fold quirks and upgrades through this one catalogue, and the combat panel draws the odds the manager computes.
- **Evidence:** `src/game/utils/ship-effects.js:37` (`SHIP_EFFECTS` with `combine` and `label`); `src/game/utils/ship-capabilities.js:17` (`computeShipCapabilities`); `src/features/danger/CombatPanel.jsx:124` (`game.getCombatOdds(combat)`)
- **Found by:** Structure & Boundaries

### [S-8] Lint enforces where config lives
- **Category:** S9 Configuration discipline
- **Impact:** Medium
- **Explanation:** `no-magic-numbers`, a declarator selector and a ban on literal event names keep values in `constants.js`, `render-config.js`, `save-format.js` and `ui-config.js`. Display thresholds are kept apart from rule thresholds.
- **Evidence:** `eslint.config.mjs` (`no-magic-numbers`, the declarator selector, `EVENT_NAME_LITERAL`); `src/components/ui-config.js`
- **Found by:** Error Handling & Observability

### [S-9] Each getter's manager owns the list of events that keep it fresh
- **Category:** S2 High cohesion
- **Impact:** Medium
- **Explanation:** A panel subscribes to the event list exported next to the getter it reads, and a test re-renders a probe on each listed event (see F-14 for the limit).
- **Evidence:** `managers/trading.js:26` (`TRADE_DISPLAY_EVENTS`); `managers/combat.js:31` (`COMBAT_DISPLAY_EVENTS`); `managers/repair.js:21` (`REPAIR_DISPLAY_EVENTS`); `tests/unit/facade-getter-event-lists.test.jsx`
- **Found by:** Structure & Boundaries, Coupling & Dependencies

### [S-10] Dependency and dead-code checks are automated
- **Category:** S5 Dependency management hygiene
- **Impact:** Medium
- **Explanation:** The project has four runtime dependencies and a lockfile. knip runs with no ignore list and jscpd runs in `make all`. Aliases have a single runtime home that the tests reuse.
- **Evidence:** `package.json:46-51` (`intl-messageformat`, `react`, `react-dom`, `three`); `knip.json`; `shared-config.js`; `tests/module-paths.js`
- **Found by:** Security & Code Quality, Coupling & Dependencies

### [S-11] Small, pragmatic abstractions and cohesive utilities
- **Category:** S14 Simple, pragmatic abstractions (also S2)
- **Impact:** Low
- **Explanation:** The core seams are small: refusal, read-only view, base manager and standing. Navigation runs on a single wormhole graph.
- **Evidence:** `src/game/utils/refusal.js` (38 lines); `src/game/state/read-only-view.js` (53); `managers/base-manager.js` (95); `src/game/utils/standing.js` (38); `src/game/game-navigation.js:26` (`this.graph = getWormholeGraph(starData, wormholeData)`)
- **Found by:** Structure & Boundaries

### [S-12] Logging fits a single-player app with no backend
- **Category:** S8 Observability present
- **Impact:** Low
- **Explanation:** Manager warnings and errors carry a `[ClassName]` prefix, debug logs print only in dev, and `no-console` allows only `warn` and `error` (ADR 0004). Load repairs are shown to the player.
- **Evidence:** `src/game/state/managers/base-manager.js:70-94`; `src/game/utils/dev-logger.js`
- **Found by:** Error Handling & Observability

## Flaws/Risks

3 security finding(s) written to paad/security/agentic-architecture-2026-12-19-tramp-freighter.md

### [F-1] Combat previews and the outcome screen show the full cost, not the amount actually taken
- **Category:** 25 Business logic in the UI (secondary: 20 Weak error handling strategy)
- **Impact:** Medium
- **Explanation:** The managers cap what an outcome takes: credits at what the player holds, and fuel and condition at zero. The previews and the outcome screen build their numbers from the raw costs.
  - Preview: with ₡1,200, the Return Fire failure line says "lose the hold's cargo and ₡5,000", but the player loses ₡1,200.
  - Outcome screen: with fuel 8, Evasive is allowed (`validateCombatChoice` checks only `dump_cargo`). On success the screen shows "-15 fuel", but fuel drops by 8. Hull, engine and life support behave the same when the damage exceeds what remains.
  - `applyOutcome` returns `creditsPaid` but no applied fuel or condition amounts.
- **Evidence:**
  - `src/hooks/encounter-outcome-display.js:95-99` (`if (costs.fuel) resourceChanges.fuel = -costs.fuel;`)
  - `src/game/state/managers/outcome.js:166-185` (`caps.updateFuel(Math.max(0, state.ship.fuel - costs.fuel))`, `unpaidCredits(costs.credits, currentCredits)`)
  - `src/features/danger/CombatPanel.jsx:312-315, 366-385` (`formatCredits(COMBAT_CONFIG.RETURN_FIRE.FAILURE_CREDITS_LOSS)`)
  - `src/features/danger/PirateEncounterPanel.jsx:256-259, 289-291`
  - `src/game/state/managers/combat.js:65-74`
  - `src/game/constants.js:1033, 1044`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** One rule, `takenCosts` (`src/game/utils/taken-costs.js`), now decides what a cost takes; `OutcomeManager.applyCosts` applies it and `apply()` reports `resourcesTaken`, which the outcome screen shows as it already showed `creditsPaid`. A failed flee stores the hull it took. Combat, pirate, mechanical-failure and inspection previews read `game.previewTakenCosts`, which applies the same rule to what the ship holds now. Wider than reported: mechanical failures, inspection flee and the failed-flee hull had the same gap, and so did the pirate counter-proposal's credits: a purse short of the reduced demand now gets the kidnap/damage resolution, as one short of the full demand does, and both pirate panels say so. Narrative choice previews went to docs/backlog.md.
- **Status date:** 2026-12-19
- **Status commit:** 0079e2bd

### [F-2] One refusal is still bare text, and the lock test's regex misses it
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low
- **Explanation:** The refusal when the job board is full is a ternary of two `t()` calls with no `reasonKey`. The lock regex `/\breason:\s*t\(/` does not match it. `MissionBoardPanel` stores the result, and `messageText` falls back to the stored text, so that line stays in the old language after a language switch. The previous report's F-6 fix (marked Fixed) missed this site.
- **Evidence:** `src/game/state/managers/mission.js:94-101` (`reason: missions.active.length < MISSION_CONFIG.MAX_ACTIVE ? t('game.mission.maxActiveWithTanaka') : t('game.mission.maxActive')`); `tests/unit/refusal-keys.test.js:30-35`; `src/features/missions/MissionBoardPanel.jsx:88-89`; `src/components/message-text.js:46-48`
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** The board-full refusal is now `refusal(key)`, choosing between the two keys, so it carries `reasonKey`, and `messageText` draws it in the active language after a switch. The lock in `refusal-keys.test.js` now matches a `t(` anywhere in the `reason:` value up to the next `,`, `;` or `}`, so it catches a ternary too; widened, it flagged this site and no other.
- **Status date:** 2026-12-19
- **Status commit:** 399a4ff6

### [F-3] Encounter outcome text is translated in the managers and held in React state
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low
- **Explanation:** Managers build the outcome `description` with `t()`, and the orchestration hook keeps it in `useState`. OutcomePanel is a plain dialog with no focus trap, and LanguageSelect stays mounted in ENCOUNTER mode. On desktop, the explanation probably stays in the old language while the labels switch; this was not checked in a browser. The F-6 fix left success text out of scope.
- **Evidence:** `src/game/state/managers/combat.js:300-439` (`description` built with `t()`); `src/hooks/useEncounterOrchestration.js` (`useState(outcomeScreen)`); `src/hooks/encounter-outcome-display.js` (`explanation: rawOutcome.description`); `src/features/danger/OutcomePanel.jsx:74-81`; `src/App.jsx:498`
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Resolvers return `descriptionKey`/`descriptionParams` alongside `description` (and the badge a `badgeKey`), as refusals return `reasonKey`/`reasonParams`; locale-dependent params (credit amounts, a Cole passenger's name, a quoted demand) are keyed text, translated by `translateKeyed` (`src/i18n/keyed-text.js`). The orchestration hook stores the result as the game reported it and draws it each render, subscribed to the locale, so the explanation, badge and additional effects follow a language switch. It still draws once in the handler, so a display that fails is caught and closes the encounter. The cited `App.jsx:498` was wrong: the language picker is in `CameraControls.jsx:289`, mounted with the starmap in every view. Salvage and Cole-favor toasts stay translated once (same pattern as F-15).
- **Status date:** 2026-12-19
- **Status commit:** 6d50318a

### [F-4] The UI re-derives rules that the managers own, keyed on untyped good ids
- **Category:** 25 Business logic in the UI (secondary: 28 Magic numbers/strings)
- **Impact:** Low
- **Explanation:** Panels repeat these manager rules: the medicine check, the distress fuel check, the passenger satisfaction ladder and the salvage quantity. `CargoStack.good` is typed `string`, so a misspelt id still type-checks. Every copy agrees with the manager today. Structural only.
- **Evidence:**
  - `src/features/danger/NegotiationPanel.jsx:67` and `PirateEncounterPanel.jsx:331` (`cargo.some((item) => item.good === 'medicine')`), vs `managers/negotiation.js:183`
  - `DistressCallPanel.jsx:178`, vs `managers/distress.js:68`
  - `MissionCompleteNotifier.jsx:27-35`, vs `managers/mission.js:409-418`
  - `DistressCallPanel.jsx:495`, vs `managers/distress.js:190`
  - `src/game/state/game-state.d.ts:7` (`good: string;`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** The panels now ask the game:
  - the medicine claim (`game.hasMedicineAboard()`, one helper in the negotiation manager);
  - the distress fuel and life-support lines (`hasRespondFuel`/`hasRespondLifeSupport`, which `validateDistressChoice` also uses);
  - the passenger mood label (`getSatisfactionTier`, which the fare also uses);
  - the salvage count (`previewSalvageFit`, built on the same fit calculation as applying the loot).

  The salvage preview now shows what fits in the hold instead of always 2 parts, and the panel re-renders on cargo changes. The combat panel's engine line uses the shared `enginePenalty`; the report missed that copy. `CargoStack.good` is `GoodId`, built from `COMMODITY_TYPES`, `MISSION_CARGO_TYPES` and the new `STORY_CARGO_TYPES` (now `const`). A type test rejects a misspelt good, and a runtime test pins those lists to the English catalog that the loader checks. Weaker display-only copies (ship-condition warnings, broker recency) went to `docs/backlog.md`.
- **Status date:** 2026-12-20 UTC
- **Status commit:** a8b8ba6c

### [F-5] A rejected save can only be replaced; no copy is kept and the reason is only logged
- **Category:** 20 Weak error handling strategy
- **Impact:** Low
- **Explanation:** Every rejection shows one generic line. The specific reason goes only to the console, and the only way to keep playing is New Game, which overwrites the single save key after a confirmation. The rejected save stays in storage until then. Losing it would take a validator that wrongly rejects a good save, and none is known. Structural only.
- **Evidence:** `src/game/state/managers/save-load.js:197-199` (`this.error('Saved game rejected:', result.reason); this._failLoad(result.reason)`); `src/features/title-screen/TitleScreen.jsx:65-78, 94-98`; `src/game/save-format.js:31`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** A refused save is copied, byte for byte, to `REJECTED_SAVE_KEY` (`save-format.js`) during the load, so New Game's first write no longer destroys it. If storage is too full, the copy is dropped rather than an older one being offered. The save manager classifies each failure as `corrupted`, `incompatible`, `invalid` or `unreadable`. It calls `findUnreadableSave` before restoring, so `restoreState`'s shape is unchanged. `getLoadErrorKind()` exposes the kind; the `LOAD_FAILED` payload is unchanged. Inside the existing alert, the title screen shows a translated line for the kind. Outside the alert, a separate notice offers a link to download the copy and a button to discard it after a confirmation. The notice shows on every visit while a copy exists, not only while the load error stands. That `data:` link was checked by hand to download under the built page's content policy, and the policy guard now exempts download links. The user authorized narrowing a frozen safety-net assertion in `load-failure-safety-net.test.js` from "the load calls no setItem" to "no setItem on the save key". The stored save is still checked untouched.
- **Status date:** 2026-12-20 UTC
- **Status commit:** 08a315b5, 04254176

### [F-6] Being docked exists only as a React view mode, and the two undock paths differ
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low
- **Explanation:** The game state has no current-docked flag. The trade, refuel and repair checks never ask whether the ship is docked; only the view mode keeps those panels away from orbit, contrary to the CLAUDE.md rule that a gate belongs in the manager. `handleDock` leaves STATION without calling `game.undock()`, while `handleUndock` calls it. Skipping it changes nothing today, because nothing subscribes to `UNDOCKED`. Structural only.
- **Evidence:** `src/App.jsx:307-311` (`handleDock`), `:333-338` (`handleUndock`); `src/game/state/managers/navigation.js:300-320` (`undock`, "Future: …"); `managers/trading.js:56-75` (`validateBuy`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Docking is game state: `player.docked`, owned by NavigationManager. `dock()` sets it and `undock()` clears it, and so does a jump, before its animation. The credits set it, and Continue clears it unless the game is past the credits, so a save made while docked still resumes in orbit. A `DOCKED_CHANGED` state event carries it. The App no longer sets a STATION mode: the station is orbit with the ship docked, so all six ways in and out (the report named two) follow the game, and the HUD toggle undocks like the close button. Station business refuses with `game.nav.notDocked` in the coordinator: trade, fence, refuel, repairs and free repair, upgrades, intel and rumors, Cole's loan and payments, job accept and complete, NPC tips, loans and storage, and the conversation itself. Each action's check refuses too, and the five panel event lists include the new event. The test helpers return a docked game. Actions that a conversation's choices run besides those went to `docs/backlog.md`.
- **Status date:** 2026-12-20 UTC
- **Status commit:** e2e34678

### [F-7] The game coordinator holds the Three.js animation system and gates jumps on it
- **Category:** 3 Tight coupling (also 13)
- **Impact:** Low
- **Explanation:** A React component injects the animation system into the coordinator. `executeJump` refuses only through `isAnimating()`, reaches two levels into the animation system for the input lock, and awaits the animation. The reference is a JSDoc-only type import, so `RENDER_IN_STATE` lint does not see it. Structural only.
- **Evidence:** `src/game/state/game-coordinator.js:101` (`this.animationSystem = null`), `:688-708` (`this.animationSystem?.inputLockManager?.isInputLocked()`), `:1086-1104` (`executeJump`); `src/features/navigation/StarMapCanvas.jsx:200, 355` (`game.setAnimationSystem`)
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** The game owns whether a jump is in progress. The star map hands the coordinator a plain function that plays the animation (`setJumpAnimator`), not the animation system, and `executeJump` keeps its own `jumping` flag while it waits for that function, clearing it even when the animation throws. One `isJumping()` replaces `isInputLocked` and `isAnimating`, which reported the same window, so nothing outside the animation layer reads its fields. The animator's shape is the `JumpAnimator` type. One behaviour changed: a star map that unmounts mid-jump no longer drops the lock at once; the lock lasts until the animation settles, which it does on its own frames. No lint rule stops game state importing `@game/engine` (`RENDER_IN_STATE` covers only `@game/render-config`); with the reference gone there is nothing left for one to catch here.
- **Status date:** 2026-12-20 UTC
- **Status commit:** 97820e92

### [F-8] Jump and encounter timing depend on a UI-side calling order and on polling
- **Category:** 27 Temporal coupling
- **Impact:** Low
- **Explanation:** The encounter reveal waits only if the caller ran `onJumpStart` before `executeJump`; the only caller does. No event announces the animation lock, so QuickAccessButtons polls it every 100 ms, and `useAnimationLock` returns a new object on every render to suit that one effect. Structural only.
- **Evidence:** `src/hooks/useEncounterOrchestration.js:159-183`; `src/features/navigation/SystemPanel.jsx:172-178`; `src/features/hud/QuickAccessButtons.jsx:52-74` (`setInterval(..., ANIMATION_POLL_INTERVAL)`); `src/hooks/useAnimationLock.js:8-11` ("Returns a new object every render on purpose")
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** After F-7 the game owns whether a jump is in progress, and now marks it before the jump's state commit, where an encounter met on the jump opens. The encounter hook holds the encounter back while `game.isJumping()` is true and reveals it at the near-end point, or when the jump ends if that point never came, so no caller has to announce the jump first; the hook's `handleJumpStart`, `handleJumpComplete` and `jumpInProgressRef` are gone. A direct-data `JUMPING_CHANGED` event announces the start and end of a jump. QuickAccessButtons re-renders on it (the `JUMPING_EVENTS` list beside `isJumping`) and reads the getter, so the polling, `useAnimationLock` and `ANIMATION_POLL_INTERVAL` are gone. SystemPanel keeps `onJumpStart`/`onJumpComplete` for the App's panel and selection work.
- **Status date:** 2026-12-20 UTC
- **Status commit:** 95f7ccf8

### [F-9] `requireState()` returns the live, writable state root, and the ownership table leaves out a slice
- **Category:** 17 No clear ownership of data
- **Impact:** Low
- **Explanation:** Ownership rests on `getState()` returning a read-only view and on lint banning it in UI. `requireState()` is public, returns `this.state` itself, and is not banned. The UI calls it only as an existence check, and no UI code writes through it. Separately, the ownership table does not list `player.pendingArrival`, which NavigationManager owns. Structural only.
- **Evidence:** `src/game/state/game-coordinator.js:1046-1053` (`return this.state;`); `src/hooks/useGameEvent.js:83`; `eslint.config.mjs:13`; `src/game/state/capabilities.js:24-45` (NavigationManager row: "player.currentSystem, world.visitedSystems"); `game-coordinator.js:201-211`
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** `useInGameEvent` checks for a game with the new `assertGameLoaded()`, which returns nothing. Wider than reported: `requireState()` was not the UI's only route to writable state. The coordinator's managers are public fields, and each manager's `capabilities.getOwnState()` returns a live slice. A new lint rule, `COORDINATOR_INTERNALS_IN_UI`, bans `requireState()`, `game.state`, a `*Manager` field read through `game`, `useGame()` or `props.game`, and any `.capabilities` in UI files. It is in the UI block, the dev-admin block and a block of its own for `useGameEvent.js`, which the UI block skips so the hook can call `getState()`; each block replaces the rule's list. `lint-locks.test.js` checks 48 cases that must fail and 3 that must pass. No UI code broke the rule. The ownership table now gives NavigationManager `player.pendingArrival`. `requireState` itself stays public, since the coordinator and 270-odd test files use the root.
- **Status date:** 2026-12-19 22:15 UTC
- **Status commit:** 6cb2300b

### [F-10] `getOwnState` is a fresh wrapper for some managers and the live slice for others
- **Category:** 6 Leaky abstractions
- **Impact:** Low
- **Explanation:** For the State, Trading, Navigation, Events, Time, Danger and Debt managers, `getOwnState` builds a new wrapper on each call, so assigning a top-level key is silently lost. For Ship, NPC, Mission, Quest and others it returns the live slice. A grep found no lost write today. Structural only.
- **Evidence:** `src/game/state/game-coordinator.js`: wrappers at `:127, 142-146, 201-205, 325-327, 340-342, 396-399, 633-636`; live slices at `:174, 182, 294, 500, 541, 552, 661`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** Every `getOwnState` is now live. The seven managers whose slice is spread across the state tree (State, Trading, Navigation, Events, Time, Danger, Debt) get an object of get/set accessors over their state paths, built by the new `src/game/state/live-fields.js`, so assigning a field lands as it does for a single-object slice. The six setters that existed only to work around the lost writes (`setCurrentSystemPrices` on Trading, `setCurrentSystem`, `setPendingArrival`, `setActiveEvents`, `setDaysElapsed`, `setDebt`) are gone, and their callers assign through `getOwnState`. Navigation's cross-manager `setCurrentSystemPrices` stays. Reads are now lazy, so the `READ_UNUSED` exception in `event-lists-cover-reads.test.js` was deleted. The ownership comment in `capabilities.js` describes live fields. The test-utils debt wiring uses `liveFields` too.
- **Status date:** 2026-12-20 UTC
- **Status commit:** 716a7598

### [F-11] Capability objects do not describe what each manager actually uses
- **Category:** 23 Dependency injection misuse (also 6, 31)
- **Impact:** Low
- **Explanation:** Several managers receive capabilities they never call, and six receive a reader for the whole state. So for those managers the typedef no longer bounds what they read. The readers are read-only views, so writes stay blocked. Structural only.
- **Evidence:**
  - Unused, with wiring lines in `src/game/state/game-coordinator.js`:
    - `emit` and `markDirty`: Combat `:437-438`, Negotiation `:450-451`, Inspection `:468-469`, Distress `:479-480`, MechanicalFailure `:495-496`
    - `emit`: Refuel `:265`, InfoBroker `:385`
    - `getShipUpgrades`: Danger `:418`, Quest `:560`
    - `getPlayerCredits`: StateManager `:121`
  - Whole-state readers: `:128, 137, 366, 542, 585, 609`
  - `managers/info-broker.js:104, 168`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** First pass (f5aab692): Combat, Negotiation, Inspection, Distress and MechanicalFailure lost their unused `emit` and `markDirty`, and Refuel and InfoBroker their unused `emit`. Second pass: Danger and Quest lost their unused `getShipUpgrades`, and StateManager its unused `getPlayerCredits`, in the wiring and the typedefs. OutcomeManager, which read only `player` and `ship`, now gets `getPlayer` and `getShip` in place of the whole state, and `state-root-read-only.test.js` no longer lists it among the whole-state readers. The other five keep `getState`, and each typedef now says why. SaveLoad saves the whole state, and StateManager backs the facade's `getState`. EventEngine's authored conditions and content may read any slice. EncounterTrigger hands the state to the threat and hull calculators. InfoBroker's rumor and price builders read player, world, meta and stats. Narrowing those three would mean changing shared calculators and authored content, not the wiring.
- **Status date:** 2026-12-19 22:45 UTC
- **Status commit:** 5f7f3f1b

### [F-12] The same capability name is wired differently for different managers
- **Category:** 13 Inconsistent boundaries
- **Impact:** Low
- **Explanation:** Different managers get different wiring for the same capability name:
  - `getActiveMissions` defaults to `[]` for one manager only.
  - `getKarma` goes through the owner for one manager and reads state directly for the others.
  - `getNarrativeFlags` reads the slice directly, where the owner's getter defaults to `{}`.

  Validated saves always have these fields, so all of them return the same value today. Structural only.
- **Evidence:** `src/game/state/game-coordinator.js:642` vs `:175, 447` (`getActiveMissions`); `:514` vs `:392, 433, 444, 494, 664` (`getKarma`); `:563` vs `managers/event-engine.js:199` (`getNarrativeFlags`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Managers that do not own a slice now read it through its owner: `getKarma` through `DangerManager.getKarma`, `getActiveMissions` through `MissionManager.getActiveMissions`, and `getNarrativeFlags` through `EventEngineManager.getFlags`. Wider than reported: `emit` and `markDirty` were `.bind(this)` in 8 managers and an arrow in the rest, so a spy installed after construction reached only some of them; all are arrows now. A missing `missions` slice cannot occur (new games create it, and `addStateDefaults` sets it on load), so the `|undefined` capability types and the `|| []` in NegotiationManager are gone, along with the test that set `missions` to undefined (the user approved). Other differences are left: OutcomeManager delegates through the coordinator facade to the same targets, `updateTime` and `updateTimeWithChecksHeld` mean different things, and `getState` belongs to F-11.
- **Status date:** 2026-12-19
- **Status commit:** da2118d9

### [F-13] `npcRepGain` bypasses the effect catalogue's rule and reads quirks only
- **Category:** 10 Feature envy / anemic domain model
- **Impact:** Low
- **Explanation:** Every other effect reads both quirks and upgrades; `npcRepGain` reads quirks only. An upgrade given `npcRepGain` would be listed by `formatShipEffects` but never applied. Today only one quirk carries it. Structural only.
- **Evidence:** `src/game/state/managers/npc.js:316` (`getShipEffect('npcRepGain', this.capabilities.getShipQuirks())`); `src/game/constants.js:226`
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `NPCManager.scaledRepAmount` now reads `npcRepGain` from quirks and upgrades, and NPCManager receives `getShipUpgrades` for it, as the other effect readers do. `npc-rep-gain-upgrades.test.js` gives a real upgrade the effect for the test and checks that it scales a gain.
- **Status date:** 2026-12-19
- **Status commit:** ef1ce9be

### [F-14] Display-event lists are kept by hand, and one sits in the wrong file
- **Category:** 9 Shotgun surgery (also 6)
- **Impact:** Low
- **Explanation:** About 16 `*_EVENTS` lists must track what their getters read. The test can confirm that a listed event re-renders, but it cannot catch a missing one. No test mentions `REFUEL_DISPLAY_EVENTS` or `CURRENT_NARRATIVE_EVENTS`. `STATS_SNAPSHOT_EVENTS` stayed in the coordinator after `getStatsSnapshot` moved to `state.js` (bcb180f1). That contradicts DEVELOPMENT.md:136, and it makes `StatsSection` import the coordinator module at runtime. No list is missing an event today. Structural only.
- **Evidence:** `src/game/state/managers/refuel.js:15`; `managers/combat.js:25-37` ("A new read there needs its event here"); `src/game/state/game-coordinator.js:62` (`export const STATS_SNAPSHOT_EVENTS`); `src/features/achievements/StatsSection.jsx:4`
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** The new `event-lists-cover-reads.test.js` records which state paths each list's getters read, using a proxy over the live state. It also records the paths each listed event's `EVENT_STATE_MAP` extractor reads, and fails on a getter read that no listed event covers. A short table names what else an event announces, such as `JUMP_COMPLETED`, the prices set on arrival, and market moves. A second table names state with no event, and why. Another case requires every exported `*_EVENTS` list in the managers to be registered, so a new list can't be skipped the way `REFUEL_DISPLAY_EVENTS` and `CURRENT_NARRATIVE_EVENTS` were. Wider than reported: "no list is missing an event today" was false. `TRADE_DISPLAY_EVENTS` lacked `PRICE_KNOWLEDGE_CHANGED`, and `TIME_CHANGED`, after which the market recovers. `REFUEL_DISPLAY_EVENTS` lacked `UPGRADES_CHANGED`, the upgrades the tank size comes from. All three are added. `STATS_SNAPSHOT_EVENTS` moved beside `getStatsSnapshot` in `managers/state.js`, so `StatsSection` no longer imports the coordinator module. The test allows `previewJump` two reads it doesn't use, which come from Navigation's eager `getOwnState` wrapper (F-10).
- **Status date:** 2026-12-19 23:30 UTC
- **Status commit:** 6ba2c126

### [F-15] Save and error event payloads carry translated text instead of a catalog key
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low
- **Explanation:** `SAVES_SUSPENDED`, `SAVE_FAILED` and `UNEXPECTED_ERROR` carry `message: t(...)`, against the CLAUDE.md rule that text which stays on screen is held as a key. The suspended modal's focus trap blocks the language picker, and the other two events become passing toasts. No wrong-language case was found. Structural only.
- **Evidence:** `src/game/state/managers/save-load.js:58-62` (`{ message: t('game.save.suspended') }`), `:151-152`; `src/App.jsx:76, 695-708`; `src/components/Modal.jsx:44`
- **Found by:** Error Handling & Observability, Integration & Data
- **Status:** Fixed
- **Status reason:** The three events carry no text. `SAVES_SUSPENDED` sends `true`, and `SAVE_FAILED` and `UNEXPECTED_ERROR` send nothing, since each has only one notice. App words them: the suspended modal renders `t('game.save.suspended')` each render, and the toast handler maps each event to its key. `save-load.js` and `game-coordinator.js` no longer import `t`. The `EventPayloads` typedef maps `SAVES_SUSPENDED` to `true` and drops the other two. Verified (by `/paad:rethink`) to change nothing the player sees today: the modal's overlay sits above every language picker, and its focus trap holds the keyboard. Nine tests that read or sent `.message` were updated; `event-payload-types.test.js` now uses `LOAD_FAILED` as its typed example; the French check of the unexpected-error payload was removed, and `save-error-notices-safety-net` covers both languages on screen.
- **Status date:** 2026-12-20 UTC
- **Status commit:** c0de1d2f

### [F-16] Error reporting is inconsistent between paths
- **Category:** 34 Inconsistent error/logging conventions
- **Impact:** Low
- **Explanation:** These paths report errors differently:
  - A dialogue condition that throws calls `reportUnexpectedError`. A dialogue action that throws is only logged and shown inline.
  - `SAVE_FAILED` has no cooldown, so a full storage shows a toast on every debounced write.
  - `EventSystemManager` logs to the raw console without the class prefix.

  Structural only.
- **Evidence:** `src/game/game-dialogue.js:255-263` vs `:458-466`; `src/game/state/managers/save-load.js:150-153`; `src/App.jsx:138-147`; `managers/event-system.js:139, 150`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** First pass (44a488b6): `SAVE_FAILED` now has a cooldown, `SAVE_FAILED_NOTICE_COOLDOWN_MS`, so a full storage shows one notice per window. It shares the new `inCooldown` check in `clock.js` with `reportUnexpectedError`. The dialogue difference is now documented as deliberate rather than changed. A throwing action already shows an inline warning in the panel, and adding `reportUnexpectedError` would tell the player twice. A throwing condition hides its choice and has nowhere inline to say so. Second pass: `EventSystemManager` logs with the `[EventSystemManager]` prefix that `BaseManager` gives every other manager. The user authorized changing the three safety-net assertions in `event-system-manager.test.js` that pinned the unprefixed text. A fourth assertion, in `event-names.test.js`, got the same change.
- **Status date:** 2026-12-20 00:20 UTC
- **Status commit:** 333bdd4d

### [F-17] Comments in the event system say event names live in `constants.js`
- **Category:** 22 Configuration sprawl (comments contradict the code)
- **Impact:** Low
- **Explanation:** The comments contradict the code and CLAUDE.md: event names live in `src/game/event-names.js`. Structural only.
- **Evidence:** `src/game/state/managers/event-system.js:66` ("new events only need to be added in constants.js"), `:140` ("Check EVENT_NAMES in constants.js")
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** Both texts now name `src/game/event-names.js`. These were the only two such references in `src/`; the `docs/plans/` mentions are historical records and were left alone.
- **Status date:** 2026-12-19
- **Status commit:** 7949ca51

### [F-18] `state-validators.js` mixes five jobs that both runtime and load depend on
- **Category:** 11 Low cohesion
- **Impact:** Low
- **Explanation:** The file holds five jobs: new-game defaults, structure checks, load repairs, migrations and a runtime cargo guard. Gameplay managers import the defaults and the cargo guard from the save validator. Structural only.
- **Evidence:** `src/game/state/state-validators.js:273-363` (`createDefault*`), `:471` (`refuseUnloadableStacks`), `:1134` (`addStateDefaults`), `:1454+` (migrations); `managers/initialization.js:14-20`; `managers/quest-manager.js:10`
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Split into five modules, one job each, and deleted `state-validators.js`: `state-defaults.js`, `cargo-stack-check.js`, `save-structure.js`, `save-repairs.js`, `save-migrations.js`. Gameplay managers import only the defaults and the cargo stack rule. Imports run defaults <- structure, repairs, migrations; cargo check <- structure; structure <- repairs, with no cycle. The i18n literal lock now exempts only the three modules that hold English log reasons.
- **Status date:** 2026-12-21 08:53 UTC
- **Status commit:** ab57051b

### [F-19] `danger-utils.js` mixes several topics in one module
- **Category:** 29 "Utility" dumping ground
- **Impact:** Low
- **Explanation:** 22 files import its 21 exports. They cover restricted goods, threat tiers, karma, inspection reputation and fines, and display text. Structural only.
- **Evidence:** `src/game/utils/danger-utils.js:287` (`creditDemandRangeText()` returns formatted display text)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** Split by topic and deleted `danger-utils.js`: `restricted-goods.js`, `inspection-rules.js` (imports restricted-goods), `pirate-rules.js` and `encounter-odds.js` (karma and engine modifiers) in `src/game/utils/`. `failureFactionChanges` moved to `standing.js`, `unpaidCredits` to `credits.js`, and the display text `creditDemandRangeText` to `src/features/danger/dangerDisplayUtils.js`, so the game layer no longer builds it.
- **Status date:** 2026-12-21 09:04 UTC
- **Status commit:** 1067375c

### [F-20] Some code reads the static star data instead of the injected copy
- **Category:** 3 Tight coupling
- **Impact:** Low
- **Explanation:** The scene draws from the imported `STAR_DATA` and `WORMHOLE_DATA`. One step in the 6.x migration resolves names against static data, while the checks in the same module take the injected data. Production injects the same data, so the copies agree. Structural only.
- **Evidence:** `src/game/engine/scene.js:4-5, 79-80`; `src/game/state/state-validators.js:14, 1670` (`STAR_DATA.find(...)`); `src/main.jsx:27`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `initScene(starData, wormholeData)` draws the map `StarMapCanvas` passes from `game.starData` and `game.wormholeData`. `applyMigrations(state, starData)` hands the coordinator's map to each step, so the 6.x origin lookup resolves names against the same map `checkSave` checks them against; a name not on that map gets no origin, as an unknown name already did. Neither module imports the built-in data now; only `main.jsx` and the data files do. Production behaviour is unchanged, since `main.jsx` injects the built-in map.
- **Status date:** 2026-12-19 19:40 UTC
- **Status commit:** 0846ff51

### [F-21] The dialogue API is a by-name lookup typed as a `Pick` of the whole coordinator
- **Category:** 23 Dependency injection misuse (also 5 Circular dependencies, type-only)
- **Impact:** Low
- **Explanation:** `DialogueApi` is a `Pick<GameCoordinator, …>` over 42 names, mutators included. The constructor comment justifies the late lookup with test spies. This creates a type-only cycle that `no-import-cycles.test.js` cannot see. It has no runtime effect. Structural only.
- **Evidence:** `src/game/state/managers/dialogue.js:28-72`; `src/game/state/game-coordinator.js:296-321`
- **Found by:** Coupling & Dependencies
- **Status:** Partially fixed
- **Status reason:** The by-name lookup is gone. The coordinator builds the API as one object literal annotated `DialogueApi`, so tsc checks every name and wiring. Mutation checks: a missing entry fails tsc, and so does a mis-wired entry whose method has a different type. `dialogue-api-narrow.test.js` also checks that every entry calls the coordinator method of the same name, which covers two methods of the same type. The runtime `DIALOGUE_API` list is replaced by a literal union in the `Pick`. Calls still read the method when made, so test spies are seen. Not fixed: the type-only cycle, because `DialogueApi` still derives from `GameCoordinator`. Removing it needs an explicit interface with 15 hand-written signatures for the coordinator's `readOnlyView` wrappers (Option 2 in the session log). The test "fails when the game is built if the API names a method the game lacks" was deleted with the developer's approval, because tsc now enforces it.
- **Status date:** 2026-12-21 09:14 UTC
- **Status commit:** c6c10aa6

### [F-22] knip counts tests as project files, so exports used only by tests pass
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low
- **Explanation:** `pluralizeUnit` has no caller in `src` and survives only because two tests import it. Structural only.
- **Evidence:** `knip.json:3` (`"project": ["src/**/*.{js,jsx}", "tests/**/*.{js,jsx}"]`); `src/game/utils/string-utils.js:54` (`export function pluralizeUnit`)
- **Found by:** Security & Code Quality
- **Status:** Fixed
- **Status reason:** Wider than reported: knip in production mode found 54 exports that only tests use, not one. `knip.json` marks `src` as production code, and `npm run knip` now runs a second, production pass (`knip --production`), which ignores tests. `pluralizeUnit` was the only dead one and is deleted; its tests now check the `cargo.units` catalog key directly. Two more, `validateDialogueChoice` and `validateDialogueNode`, were re-exported by the `dialogue-trees.js` barrel for tests alone; the barrel no longer re-exports them, and the tests import them from `dialogue/validation.js`. The other 51 are used in their own file and exported for tests, and are tagged `@internal`, which the production pass skips. A new export that only tests use now fails `make all` until it is tagged or used. DEVELOPMENT.md says so.
- **Status date:** 2026-12-19
- **Status commit:** 9ee4e62b

### [F-23] Many test files still mock internal modules
- **Category:** 32 Missing or inadequate test coverage for critical paths
- **Impact:** Low
- **Explanation:** 49 files on the LEGACY list mock 89 internal targets, against ADR 0017. A ratchet stops the list from growing. Structural only.
- **Evidence:** `tests/unit/no-internal-mocks.test.js:370-544` (`LEGACY_TARGET_COUNT = 89`)
- **Found by:** Security & Code Quality
- **Status:** Fixed
- **Status reason:** All five slices (A to E). A: the `dev-logger.js` and `dev-mode.js` mocks are gone from 11 files; tests switch dev mode through the real `initDevMode()` with a stubbed `fetch` (`setDevMode` in `tests/test-utils.js`). B: 10 files render real child components and a real game in place of stubs and a mocked `GameContext`; 13 lookups that found stub-only markup now find the real element (role, accessible name, label text or class), with the same expected outcomes. C: the 7 starmap tests wrap a real `MobileProvider`; `system-panel-a11y` checks the real failed-jump toast; `NotificationContainer` is split into a context wrapper and `NotificationList`, which its test draws directly. E1: the two boot-failure tests spy on `GameCoordinator.prototype.loadGame` instead of mocking the module. E2: `scene-init-failure` feeds `initScene` a star with no type, so the real `getStarVisuals` guard throws (expected message changed, with the user's approval); `starmap-unmount-resets-star-caches` drops its `stars.js` mock for a call-through `vi.spyOn` on the module namespace, assertions unchanged; `starmap-drag-click` drops its `starmap-math` and `wormholes` mocks the same way, with a real camera in its scene stub; `starmap-input-lock` drops its `interaction`, `starmap-math` and `wormholes` mocks outright, with a real camera and star material in its scene stub; `encounter-orchestration-display-failure` breaks the outcome with a missing catalog key instead of mocking the display module; `migration-version-bump` simulates the next save-format bump with a getter spy on `SAVE_FORMAT_VERSION`. E3: `achievements-list` renders the 6 real categories; its badge expectation gained the 3 it had cut (with the user's approval). D1: the 22 `game-animation.js` mocks are gone; `starmap-input-lock` locks input with a real jump. D2: `encounter-buffering` renders the real `SystemPanel`; its jump-complete test now opens System Info mid-jump and checks the jump's end closes it (approved by the user). `app-endgame-flow` drives the real `PavonisRun`, `Epilogue` and `PostCreditsStation` through their own buttons; lookups move from stub test ids to `#pavonis-run`, the EPILOGUE heading and the Colony heading, and the panel carried through the title screen is Yumi's dialogue, the only panel the real post-credits screen opens (approved by the user). LEGACY is empty and `LEGACY_TARGET_COUNT` is 0; the ratchet stays so a new internal mock fails.
- **Status date:** 2026-12-21 UTC
- **Status commit:** c0989248 (slice A), 014f2c33 (slice B), 2668a7c5 (slice C), d741b718 (slice E1), 60dde1d4 (slice E2, scene-init-failure), 4e0c36c0 (slice E2, starmap-unmount-resets-star-caches), 9f6d828d (slice E2, starmap-drag-click), 541c8285 (slice E2, starmap-input-lock), 40fe78c2 (slice E2, encounter-orchestration-display-failure), 1e24f5e6 (slice E2, migration-version-bump), 373602bf (slice E3), 0ecd35b9 (slice D1), 7b9781f6 (slice D2, encounter-buffering), 624b0316 (slice D2, app-endgame-flow)

### [F-24] The most-imported modules are also the most-changed
- **Category:** 4 High/unstable dependencies
- **Impact:** Low
- **Explanation:** The modules nearly every file imports are also the ones changed most often:

  | Module | Importers | Recent commits |
  |---|---|---|
  | `constants.js` | ~100 | 91 |
  | `game-state.d.ts` | 99 | 60 |
  | `capabilities.js` | 31 | 95 |

  The changes are mostly additive. Structural only.
- **Evidence:** `src/game/constants.js`, `src/game/state/game-state.d.ts`, `src/game/state/capabilities.js` (`git log` counts)
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `capabilities.js` is gone: each manager declares its own `*Capabilities` typedef, and `tests/unit/capabilities-colocated.test.js` fails on a `*Capabilities` type named through `import()` or declared outside a manager file. The ownership model and slice table moved to `DEVELOPMENT.md`. `constants.js` is split into eight domain files under `src/game/constants/` (`economy`, `ship`, `navigation`, `missions`, `npcs`, `danger`, `narrative`, `game`), with no barrel, so a change to one domain's rules reaches only that domain's importers, except along the one import chain: `economy.js` imports from `game.js`, which imports from `ship.js`, so a change to `ship.js` also reaches the importers of `game.js` and `economy.js`, and a change to `game.js` also reaches the importers of `economy.js`. `game-state.d.ts` was not split: it is type-only, so a split would churn its importers for readability alone. `game.js` is the file most likely to become the next catch-all; no test pins the list of files.
- **Status date:** 2026-12-21
- **Status commit:** 323a1dca (part 1, capabilities), 05e8a6f3 (part 2, constants)

### [F-25] Path aliases are declared in several places with no sync test
- **Category:** 22 Configuration sprawl
- **Impact:** Low
- **Explanation:** `jsconfig.json`, `knip.json` and `shared-config.js` each declare the aliases. They agree today, and drift would fail loudly. Structural only.
- **Evidence:** `jsconfig.json:19+`; `knip.json:4-14`; `shared-config.js`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `tests/unit/path-aliases-agree.test.js` checks that `jsconfig.json` and `knip.json` declare the same aliases as `shared-config.js`, which Vite and Vitest read. The three copies stay, because each tool reads only its own file: with `paths` removed from `knip.json`, knip reported 19 used files as unused.
- **Status date:** 2026-12-19
- **Status commit:** a5f36262

## Coverage Checklist

Statuses count this report's findings only; routed findings are in the security file's checklist.

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Not observed | — |
| 2 | God object | Not observed | — |
| 3 | Tight coupling | Observed | #F-7, #F-20 |
| 4 | High/unstable dependencies | Observed | #F-24 |
| 5 | Circular dependencies | Observed | #F-21 (type-only) |
| 6 | Leaky abstractions | Observed | #F-10, #F-11, #F-14 |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Observed | #F-14 |
| 10 | Feature envy / anemic domain model | Observed | #F-13 |
| 11 | Low cohesion | Observed | #F-18 |
| 12 | Hidden side effects | Not observed | — |
| 13 | Inconsistent boundaries | Observed | #F-3, #F-6, #F-7, #F-12 |
| 14 | Distributed monolith | Not applicable | single process, no services |
| 15 | Chatty service calls | Not applicable | no network calls |
| 16 | Synchronous-only integration | Not applicable | no external integrations |
| 17 | No clear ownership of data | Observed | #F-9 |
| 18 | Shared database across services | Not applicable | one localStorage key, one owner |
| 19 | Lack of idempotency | Not observed | — |
| 20 | Weak error handling strategy | Observed | #F-5, #F-1 |
| 21 | No observability plan | Not observed | — |
| 22 | Configuration sprawl | Observed | #F-17, #F-25 |
| 23 | Dependency injection misuse | Observed | #F-11, #F-21 |
| 24 | Inconsistent API contracts | Observed | #F-2, #F-15 |
| 25 | Business logic in the UI | Observed | #F-1, #F-4 |
| 26 | Poor transactional boundaries | Not observed | — |
| 27 | Temporal coupling | Observed | #F-8 |
| 28 | Magic numbers/strings everywhere | Observed | #F-4 |
| 29 | "Utility" dumping ground | Observed | #F-19 |
| 30 | Security as an afterthought | See security file | see paad/security/ |
| 31 | Dead code / unused dependencies | Observed | #F-22, #F-11 |
| 32 | Missing or inadequate test coverage for critical paths | Observed | #F-23 |
| 33 | Hard-coded credentials or secrets in source | See security file | see paad/security/ |
| 34 | Inconsistent error/logging conventions | Observed | #F-16 |

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-1 |
| S2 | High cohesion | Observed | #S-9, #S-11 |
| S3 | Loose coupling | Observed | #S-2 |
| S4 | Dependency direction is stable | Observed | #S-1 |
| S5 | Dependency management hygiene | Observed | #S-10 |
| S6 | Consistent API contracts | Observed | #S-4 |
| S7 | Robust error handling | Observed | #S-6 |
| S8 | Observability present | Observed | #S-12 |
| S9 | Configuration discipline | Observed | #S-8 |
| S10 | Security built-in | See security file | see paad/security/ |
| S11 | Testability & coverage | Observed | #S-5 |
| S12 | Resilience patterns | Observed | #S-3 (in-process: save failures, multi-tab; no network) |
| S13 | Domain modeling strength | Observed | #S-7 |
| S14 | Simple, pragmatic abstractions | Observed | #S-11 |

## Hotspots

1. `src/game/state/game-coordinator.js` — the capability wiring is where most of the remaining structural flaws meet: F-9, F-10, F-11, F-12, F-14 and F-21. It also holds the animation-system reference (F-7). It is also the core that keeps managers decoupled (S-2).
2. `src/features/danger/` together with `src/hooks/encounter-outcome-display.js` — this is where the only Medium flaw lives: the preview and outcome screens disagree with applied costs (F-1). Rules are re-derived in the UI (F-4), and outcome text is held in React state (F-3).
3. `src/game/state/state-validators.js` — mixes five jobs (F-18) and reads static star data in one migration (F-20), yet it is the most heavily tested module in the state layer.

## Next Questions

1. When an encounter takes less than its nominal cost, should the player see the nominal cost, the amount actually taken, or both?
2. Is being docked a game rule, one the manager should enforce, or purely a matter of what the screen shows?
3. Should the game layer know whether a jump animation is running at all, or should jump state be owned entirely by the navigation manager?
4. Are capability typedefs meant to be a least-privilege contract? If so, what keeps them from accumulating capabilities nobody uses?
5. Which on-screen texts are allowed to stay in the language they were created in after a language switch, and is that list written down anywhere?

## Analysis Metadata

- **Agents dispatched:**
  - Structure & Boundaries: types 1, 2, 9, 10, 11, 13, 29; S1, S2, S13, S14
  - Coupling & Dependencies: types 3–8, 23, 27; S3–S5
  - Integration & Data: types 14–19, 24, 26; S6, S12
  - Error Handling & Observability: types 12, 20–22, 25, 28, 34; S7–S9
  - Security & Code Quality: types 30–33; S10, S11
  - Verifier: one agent
- **Scope:** all of `src/` (284 source files), plus `tests/`, the build and lint config, and the steering docs
- **Raw findings:** 52 (17 strengths, 35 flaws)
- **Verified findings:** 47 (16 strengths, 31 flaws). The report merges related flaws (F-9, F-11, F-14), so this report has 12 strengths and 25 flaws, and 7 are routed.
- **Filtered out:** 5. Two were dropped: dev mode "three sources", whose consequence failed, and NPCManager breadth, below the confidence threshold. Three duplicates were merged.
- **By impact:**
  - Strengths: 5 high, 5 medium, 2 low.
  - Flaws: 0 high, 1 medium, 24 low (this report's findings only; routed findings are excluded).
  - One flaw was downgraded from Medium to Low under the project's rubric (F-5).
- **Security:** 7 finding(s) written to paad/security/agentic-architecture-2026-12-19-tramp-freighter.md
- **Steering files consulted:**
  - `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`
  - `paad/adrs/0001`–`0019`
  - `paad/config/paad.md`, `paad/config/agentic-architecture.md`
  - Prior report `paad/architecture-reviews/2026-12-18-tramp-freighter-architecture-report.md`
