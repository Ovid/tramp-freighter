# Agentic Code Review: ovid/architecture-review

* **Date:** 2026-12-06 19:23:50
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture-review -> main
* **Commit:** ed266ea19ad2966712f19298e877f8b5045562c1
* **Files changed:** 84 | **Lines changed:** +4634 / -1544
* **Diff size category:** Large

## Executive Summary

The open-encounter refactor (F-1, F-4) matches its design and plan. The game layer is sound: routing, saving, validation, facade removal and the jump refusal were all checked and confirmed. Its weak spots are the places that leave the encounter view other than by a jump. Once the encounter is saved and blocks jumps, those paths turn small UI leaks into persistent states. The most serious is the desktop HUD Dock button: clicking it during an encounter hides the encounter and blocks every jump until the page is reloaded. Confidence is medium across the board. Every finding was traced by reading the code, and no failing test confirmed any of them.

## Critical Issues

None found.

## Important Issues

### [I1] Desktop Dock during an encounter hides it and blocks every jump until a reload
- **File:** `src/App.jsx:319-333` (`handleDock`); interacts with `src/features/hud/QuickAccessButtons.jsx:97-103`, `src/game/state/managers/navigation.js:58-67` (`previewJump`) and `:205` (`dock`)
- **Bug:** On desktop, `QuickAccessButtons` disables Dock only for `!canDock || isAnimationRunning`; `panelActive` is not passed to it. Encounter panels have no backdrop, so the button is clickable. `handleDock` calls `game.dock()` and `setViewMode(STATION)` whenever `viewMode !== STATION`, ENCOUNTER included, and `NavigationManager.dock()` has no open-encounter check. Encounter panels render only in ENCOUNTER (App.jsx:604), and only `reveal()` or `handleStartGame` ever set ENCOUNTER again.
- **Impact:** The encounter stays in `world.openEncounter` but is no longer on screen. After undocking the player is in ORBIT and every jump is refused with "Finish the encounter before jumping". Only a reload followed by Continue recovers. On main the same click just discarded the React-held encounter; this branch turns it into a soft-lock. Mobile is unaffected, because MobileHUD refuses to expand while `panelActive`.
- **Suggested fix:** Have `NavigationManager.dock()` refuse while `hasOpenEncounter()`; CLAUDE.md requires game-layer gates. Return early from `handleDock` when `viewMode === ENCOUNTER`, and disable Dock while an encounter is open.
- **Confidence:** Medium
- **Found by:** Concurrency & State (B), Logic & Correctness (B) (`claude-opus-5-5`)

### [I2] Starmap lanes stay red after an encounter closes
- **File:** `src/game/state/managers/navigation.js:58-67` (`previewJump`); consumers `src/game/engine/wormholes.js:170-176` (`updateConnectionColors`), `src/features/navigation/StarMapCanvas.jsx:137-141` and `:352`
- **Bug:** `updateConnectionColors` colours a lane red (`'insufficient'`) whenever `previewJump(...).valid` is false. While an encounter is open, that is every lane. The encounter opens in the same synchronous stack as the jump's FUEL/LOCATION events, so the colour effect runs after the encounter is open. The effect's deps are `[fuel, currentSystem, shipCondition, quirks, upgrades, game]`, which do not include ENCOUNTER_CHANGED, so closing the encounter never recolours.
- **Impact:** After an outcome that changes only credits or cargo, every reachable lane stays red until fuel, location or ship condition changes. Such outcomes include cooperating with or bribing an inspection, ignoring a distress call, a 'lucky' engine failure, and a surrender paid in credits or cargo. Loading a save with an open encounter does the same through the colouring at scene creation.
- **Suggested fix:** Subscribe the colour effect to `ENCOUNTER_CHANGED` and add it to the deps, or have `updateConnectionColors` ignore code `encounter_open`, which is not about reachability.
- **Confidence:** Medium
- **Found by:** Logic & Correctness (A) (`claude-opus-5-5`)

## Suggestions

- **[S1]** `src/hooks/useEncounterOrchestration.js:59-63` (`reveal`), `:153-155`: `reveal()` clears `combatContext` but not `outcomeScreen`. If the player jumps or docks from an OutcomePanel (the encounter is already closed, so both are allowed), the next encounter's reveal shows the stale outcome in place of the new panel. Fix: `setOutcomeScreen(null)` in `reveal()`. Found by Concurrency & State (B) and Spec Compliance (B).
- **[S2]** `src/game/state/managers/danger.js:538-551` with `combat.js:175-186` (`_nextRoll`): `_roller` lives only in memory. After a failed initial flee is saved in phase `combat`, a reload replays draws 1 and 2, so a second evasive attempt is sure to fail and the player can learn the rolls by reloading. Fix: save a roll counter in `OpenEncounter` and fast-forward the roller on restore. Found by Logic & Correctness (A) and Contract & Integration (A).
- **[S3]** `src/game/state/managers/danger.js:467-476`, `:483-505` (`chooseEncounterOption` / `_routeChoice`): only pirate choices are validated. An unknown choice for an inspection, distress call or engine failure makes the resolver throw. The catch then closes the encounter at no cost and saves it. This is reachable only through direct callers today. Fix: refuse unknown choices against a per-type list before the `try`. Found by Error Handling (A) and Concurrency & State (A).
- **[S4]** `src/hooks/useEncounterOrchestration.js:94-131` (`handleEncounterChoice`): `showSalvage` and `transformOutcomeForDisplay` now run outside the try. On main they were inside it. If either throws after the game closes the encounter, the player is left on a blank ENCOUNTER view with no button. Fix: run the result switch through the same catch path (`leaveEncounter()` plus `ENCOUNTER_FAILED_MESSAGE`). Found by Logic & Correctness (B) and Error Handling (B).
- **[S5]** `tests/unit/encounter-dismiss-flee.test.jsx:53-57, 71, 84, 97, 110, 123`: `onClose` is no longer passed to any panel, so `expect(onClose).not.toHaveBeenCalled()` can never fail. Delete the variable and these assertions. Found by Contract & Integration (B).

Notes (not bugs; stale wording the verifier confirmed): `tests/integration/app-non-pirate-encounters.integration.test.jsx:189` ("-> resolveEncounter"), `tests/integration/app-encounter-resolution-paths.integration.test.jsx:308` ("escalated_combat phase"), and `docs/backlog.md:127-128` (the dev panel "emits ENCOUNTER_TRIGGERED"; it now calls `startEncounter`).

## Review Metadata

- **Agents dispatched:** Logic & Correctness — findings (4); Error Handling & Edge Cases — findings (2); Contract & Integration — findings (3); Concurrency & State — findings (4); Security — bailed: no-boundary (B), no findings (A); Spec Compliance — findings (1). Each lens ran as 2 instances: A = `src/game/**` plus game-layer tests, B = App/hooks/features plus UI and integration tests, with Spec B also covering docs and Security B covering ADR 0015. The diff was handed over as partitioned files in the scratchpad rather than inline in the prompt.
- **Scope:** 84 changed files plus these adjacent files, traced one level out from `chooseEncounterOption`/`openEncounter`/`hasOpenEncounter`/`closeEncounter` and from the removed facade resolvers: `src/game/state/managers/{combat,distress,inspection,negotiation,mechanical-failure,save-load,outcome}.js`, `src/game/game-navigation.js`, `src/features/navigation/SystemPanel.jsx`, `src/features/danger/OutcomePanel.jsx`. The specialists also traced `src/game/engine/wormholes.js`, `src/features/navigation/StarMapCanvas.jsx` and `src/features/hud/QuickAccessButtons.jsx`.
- **Raw findings:** 14 (before verification)
- **Verified findings:** 7 (after verification)
- **Filtered out:** 7. 5 were merged as duplicates. 2 were rejected: the stale comments and docs, which are wording rather than bugs, and the SystemPanel ORBIT-before-refusal case, which can't be reached because DangerWarningDialog's backdrop blocks the dev panel.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** docs/plans/2026-12-06-open-encounter-design.md, docs/plans/2026-12-06-open-encounter.md, the 2026-12-06 architecture report (F-1, F-4), ADR 0014, recent commit messages
- **Verifier warnings:** none
