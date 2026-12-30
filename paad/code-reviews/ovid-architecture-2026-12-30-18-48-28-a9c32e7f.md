# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-30 18:48:28
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** a9c32e7f838ebe06dd24171d7edac99a39f2be95
* **Files changed:** 125 | **Lines changed:** +2836 / -1590
* **Diff size category:** Large

## Executive Summary

No critical issues. The code moved out of `App.jsx` behaves as it did on main. Two issues are important: the standalone station viewer no longer loads, and a save left open on a lucky engine failure can lock the player in that encounter after the update. The rest are suggestions, two of them about fixes recorded as complete that leave part of the flaw open. One finding is security-related; see the security report. Confidence is high: the verifier reproduced most of the findings by running the code.

## Critical Issues

None found.

## Important Issues

### [I1] The station viewer and its scripts no longer load
- **File:** `src/features/station-3d/station-scene.js:13`
- **Bug:** The file now imports `@/download.js`. The game resolves that through Vite, but `scripts/stations/viewer/app.js` loads the same file without a build. The import map in `scripts/stations/viewer/index.html:9-17` has no entry for it, and `scripts/stations/cdp.mjs` doesn't serve `src/download.js`. Opening the viewer in headless Chrome gave `Failed to resolve module specifier "@/download.js"`.
- **Impact:** The viewer draws nothing, and every script that opens it fails, including `shots.mjs` and `measure.mjs`. `DEVELOPMENT.md` names `check.mjs` as the real-browser test of this renderer. The game itself is unaffected, and `make all` doesn't catch this.
- **Suggested fix:** Add `"@/download.js": "/download.js"` to the import map and serve that file from `cdp.mjs`. Add a test that every bare import reachable from `station-scene.js` has an import-map entry.
- **Confidence:** High
- **Bug class:** Logic
- **Found by:** Logic & Correctness (`claude-opus-5-6`)

### [I2] A save left open on a lucky engine failure can lock the player in it after the update
- **File:** `src/game/state/managers/mechanical-failure.js:116` (the refusal is at `:141-148`)
- **Bug:** Main made one roll for all systems, then one for luck. The branch rolls once for each system in danger, then for luck. `validateMechanicalFailureChoice(type, 'lucky')` ignores the saved `luckyNegated` flag and rolls again, so it can disagree with an encounter that main saved.
- **Impact:** The panel offers only the lucky button, which is refused every time with "Luck did not undo this failure". Docking and jumping are refused while the encounter is open, and a reload returns to it. Only New Game gets out, and it abandons the save. The verifier reproduced this. It needs the `lucky_ship` quirk, hull below 50, engine below 30, and a save left on that panel when the new build arrives, so it is rare and can happen only once. In a simulated run, about 95% of such lucky engine failures (221 of 231) were refused.
- **Suggested fix:** Have `DangerManager._routeChoice` pass the open encounter's saved `luckyNegated`, and check that instead of rolling again. Add a test that loads a saved lucky engine failure whose new roll disagrees.
- **Confidence:** High
- **Bug class:** Logic
- **Found by:** Logic & Correctness, Contract & Integration (`claude-opus-5-6`)

## Suggestions

1 security finding(s) written to `paad/security/code-review-ovid-architecture-2026-12-30-18-48-28-a9c32e7f.md`

- **[S1]** `src/features/station-3d/station-scene.js:209-211` (`createStationScene`), with `prepare.js:71-72`: **the graphics driver's reason for rejecting a shader is lost during a load.** The branch keeps the reason only in `rejection`, but `checkAll()` throws its own message, with just the shader's name, before `orStop()` can throw `rejection`. On main the reason was logged. The tests pass because the fake never marks the rejected program as unusable, and the "belt" test expects only `'belt'`. **Fix:** in `prepare()`, throw `rejection ?? error` from the compile and warm-up steps, and have the belt test expect `/made to fail/`. Confidence: High. Bug class: Logic. Found by: Logic & Correctness (`claude-opus-5-6`).
- **[S2]** `src/game/state/managers/save-load.js:235` (`loadGame`): **Continue still discards the newer game when its save fails.** `flushSave()` ignores a failed write, so with storage full `loadGame` replaces the live game with the older save and reports no error. Reproduced: 9,999 credits went back to 1,000. The loss was on main too, but F-8 names "or after a failed write" and is marked Fixed. **Fix:** have `flushSave` report a failed write, and have `loadGame` then keep the live game. Don't count suspended or ended careers as failures. Test it with a `setItem` that throws. Confidence: Medium. Bug class: Error Handling. Found by: Error Handling & Edge Cases, Spec Compliance (`claude-opus-5-6`).
- **[S3]** `docs/adding-a-language.md:511`: **the language guide names the wrong file.** It says to set `dir` beside `lang` in `src/App.jsx`, but the branch moved that code to `src/hooks/usePageForView.js:83`. CLAUDE.md requires updating the guide in the same change. **Fix:** name the new file. Confidence: High. Bug class: Contract. Found by: Contract & Integration (`claude-opus-5-6`).
- **[S4]** `eslint.config.mjs:491-499`: **the new `src/i18n/**` lint block turns off the ban on importing bare `t` for JSX files there.** In flat config, its `no-restricted-imports` replaces the one for `src/**/*.jsx`. No file breaks the rule today. **Fix:** add a `src/i18n/**/*.jsx` block that also lists `BARE_T_IN_JSX`, and a case in `lint-locks.test.js`. Confidence: Medium. Bug class: Contract. Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`).
- **[S5]** `Makefile:55` (`audit`): **`make audit` stops before its second list when the first finds an advisory.** `npm audit` then exits non-zero, and make stops at the first failing line. This was confirmed with an equivalent recipe, not with `npm audit` itself. **Fix:** write the first command as `-npm audit --omit=dev`. The second list includes the first, so the target still fails. Confidence: Medium. Bug class: Contract. Found by: Contract & Integration (`claude-opus-5-6`).
- **[S6]** `tests/unit/danger-colors.test.js:6`: **F-9 is recorded as fixed and tested, but the danger stylesheets still write out the color scale.** The architecture report (line 227) and the fix log say the panels "hold no color of their own, which a test checks". The test reads only the `.js` and `.jsx` files. Eight stylesheets in `src/features/danger/` still have 68 lines with `#ffaa00`, `#ff6b6b`, `#ff0000`, or `#88ff00`, all of which have tokens. Changing `--color-danger` would leave the outcome screen, option cards, and combat text on the old red. The literals are older than the branch; the claim and the test are new. **Fix:** replace them and have the test read `*.module.css`, or mark F-9 partly fixed. Confidence: High. Bug class: Spec Compliance. Found by: Spec Compliance (`claude-opus-5-6`).

## Review Metadata

- **Agents dispatched:** two instances of each lens (12), each with half of the diff. Half A was the game layer, i18n, sound, 3D stations, and build config. Half B was the React app and the docs.
  - Logic & Correctness: findings (3)
  - Error Handling & Edge Cases: findings (1)
  - Contract & Integration: findings (4)
  - Concurrency & State: findings (0)
  - Security: findings (1); the half B instance bailed: `no-boundary`
  - Spec Compliance: findings (3)
  - Language (de), Language (es), Language (fr), Language (id), Language (ja), Language (pt-BR), Language (zh-Hans): findings (0) each. Each read the one entry this diff changed.
  - Verifier: one instance
- **Scope:** all changed files except the generated reports in `paad/`; `package-lock.json` was read by the Security lens only. Adjacent files, traced from the callers and callees of changed code:
  - Mechanical failure: `encounter-trigger.js`, `managers/danger.js`
  - Finance and cargo: `FinancePanel.jsx`, `managers/trading.js`, `npc-favors.js`, `DevAdminPanel.jsx`
  - Saving: `state/save-load.js`, `save-repairs.js`, `save-migrations.js`, `initialization.js`, `persistence-lifecycle.js`, `main.jsx`, `TitleScreen.jsx`
  - Jobs, dialogue, and quests: `MissionBoardPanel.jsx`, `dialogue-trees.js`, `game-dialogue.js`, `tanaka.js`
  - Encounter screens: `useEncounterOrchestration.js`, `CombatPanel.jsx`, `NegotiationPanel.jsx`, `OutcomePanel.jsx`, `EncounterErrorBoundary.jsx`, `inspectionUtils.js`
  - Shared UI, star map, 3D, i18n, and sound: `matrix-scene.js`, `PanelContainer.jsx`, `Modal.jsx`, `ErrorBoundary.jsx`, `NotificationContainer.jsx`, `NotificationContext.jsx`, `view-modes.js`, `useGameEvent.js`, `useMobileLayout.js`, `useGameSound.js`, `scene.js`, `SystemPanel.jsx`, `RotationSpeedSlider.jsx`, `ShipLossScreen.jsx`, `AchievementToast.jsx`, `Station3d.jsx`, `catalog-loaders.js`, `sound-engine.js`
- **Raw findings:** 12 (before verification)
- **Verified findings:** 9 (after verification)
- **Filtered out:** 3. Each was the second report of a finding above (I2, S2, and S4). None was rejected.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Security:** 1 finding(s) written to `paad/security/code-review-ovid-architecture-2026-12-30-18-48-28-a9c32e7f.md`; security backlog: 0 new, 0 re-confirmed on this machine
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** the architecture report of 2026-12-30 and its security companion, `paad/logs/fix-architecture.md`, and the branch's commit messages. The branch has no open PR.
- **Verifier warnings:** none
