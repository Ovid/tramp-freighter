# Agentic Code Review: ovid/tutorial

* **Date:** 2026-12-23 10:58:14
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/tutorial -> main
* **Commit:** dcadd4b4585502a6825d62a10f54e15d7ec113bf
* **Files changed:** 68 | **Lines changed:** +2329 / -126
* **Diff size category:** Large

## Executive Summary

No critical bugs. There are three important ones, all in the interface: closing a crashed tutorial leaves its error box on screen, screen readers aren't told about the new step after a jump, and the open settings menu now covers the expanded HUD bar on the docked screen at 601-1050px. The game half (step rules, trade events, and saves) had no logic, contract, or security bugs, though an unfinished tutorial can come back after the credits (S1). The verifier reproduced I1, S1, S5, and S6 with throwaway tests against the real `App`, along with the DOM behavior behind I2 and the click behavior behind I3. The CSS conclusions come from reading the code, not from a browser.

## Critical Issues

None found.

## Important Issues

### [I1] Closing a crashed tutorial does nothing, so the error box stays on screen
- **File:** `src/App.jsx:741` (mount condition at 738-740)
- **Bug:** The boundary's `onClose` only calls `game.skipTutorial()`, which sets `tutorialStep` to null. `ErrorBoundary` never resets `hasError`, so its caller has to unmount it. This one is mounted on `!postCredits && (ORBIT || STATION)`, which ignores the step. Every other boundary in `App` with an `onClose` clears the state that mounts it, and so did the briefing code this replaced.
- **Impact:** The box is up to 600px wide and stays over the map or station until an encounter, the endgame, the title screen, or a reload. It offers no Reload button, because `onClose` replaces it, and **Replay tutorial** shows only the error. No reviewer found an input that makes `Tutorial` throw today, so this is a broken safety net, not a live crash. Reproduced with a forced throw.
- **Suggested fix:** Mount the boundary only while the tutorial runs: in `App`, read `useGameEvent(EVENT_NAMES.PREFERENCES_CHANGED)?.tutorialStep` and add `!= null` to the condition. Add a crash-and-Close case to `tests/integration/overlay-crash-recovery.integration.test.jsx`.
- **Confidence:** High (93)
- **Found by:** Logic & Correctness B, Error Handling B, Contract & Integration B, Concurrency & State B (`claude-opus-5-6`)

### [I2] Screen readers aren't told about the new step after a jump
- **File:** `src/features/tutorial/Tutorial.jsx:183` (cause at 97 and 119)
- **Bug:** The spec says "Each new step is announced politely to screen readers." The `aria-live` element is inside the box, and the box is removed during a jump. The jump moves the step to `sell` while the box is gone, so the box comes back as a new live region that already holds step 6. Screen readers generally announce changes to an existing live region, not the text it arrives with.
- **Impact:** This happens on every tutorial jump that plays the animation, and that jump is what the tutorial exists to teach. The first step has the same problem, because it mounts with its text in place. While the box is shrunk, only the title and "3 of 7" are announced, without the instruction. The DOM behavior was reproduced; a screen reader run would confirm the silence.
- **Suggested fix:** Keep one visually hidden live region mounted, outside the `shown` check and `App`'s view-mode condition. Fill it with the current step's text once the box is visible, and remove `aria-live` from the box so nothing is announced twice.
- **Confidence:** Medium (74)
- **Found by:** Spec Compliance B (`claude-opus-5-6`)

### [I3] The open settings menu covers the expanded HUD bar on the docked screen at 601-1050px
- **File:** `src/features/navigation/CameraControls.module.css:50`
- **Bug:** The new rule `.camera-controls:has(.settings-panel)` is more specific than `.over-station` (line 15), which keeps the corner controls at layer 30, under the expanded HUD at 40. With settings open, the controls are at 311. Opening the HUD bar doesn't close settings, because `useClickOutside` ignores clicks on the bar (reproduced at 900px wide).
- **Impact:** The menu (up to 400px tall) and the corner buttons draw over the lower left of the expanded HUD and take its clicks. On main they went underneath. It affects every player, with or without the tutorial, but closing settings clears it. `docked-layout-css.test.js` ("the corner buttons go under the expanded HUD bar") still passes, because it reads only the text of the `.over-station` rule.
- **Suggested fix:** Lower the controls again only while the bar is open, inside the existing `@media (max-width: 1050px)` block:
  ```css
  :global(body:has([data-mobile-hud][aria-expanded='true'])) .over-station {
    z-index: var(--z-hud-collapsed);
  }
  ```
  Extend the CSS test to cover the override. Limiting the raise to `body:has([data-tutorial])` isn't enough by itself, because the bug would remain while the tutorial runs. Check the result in a browser.
- **Confidence:** High (85)
- **Found by:** Contract & Integration B, Spec Compliance B (`claude-opus-5-6`)

## Suggestions

- **[S1] An unfinished tutorial reappears after the credits** — `src/App.jsx:738`; the fix belongs in `src/game/state/game-coordinator.js:2434`. Nothing ends a running tutorial when the credits finish, and `App` hides the box only while the colony's docked screen shows. The HUD's Dock button works there, and undocking brings the box back; this repeats after each Continue until the player ends the tutorial. Reproduced with a finished game saved at `wrap_up`. Fix: call `this.tutorialManager.skip()` in `enterPostCredits()` when a step is set, which also repairs existing saves, and add a test. Confidence: Medium (76). Found by: Concurrency & State A (`claude-opus-5-6`).
- **[S2] With no working star map, the tutorial names missing buttons, and the instructions can't be opened** — `src/features/tutorial/Tutorial.jsx:150`, also `src/features/tutorial/tutorialText.js:68-72`. The achievements and settings buttons are drawn only inside `StarMapCanvas`, which an error message replaces if WebGL is missing. The skip notice and last step still point to them, and the tutorial can't be replayed. Main showed the briefing once at the start of a new game even without a map, and this branch removes that. Fix: pass a "map available" flag from `App` and leave out the button and replay text when it is false. Rendering those controls outside the map's boundary would restore the instructions too. Confidence: Medium (68). Found by: Error Handling B (`claude-opus-5-6`).
- **[S3] On a phone, the wrap-up text and skip notice ignore an open system panel that covers the buttons they name** — `src/features/tutorial/tutorialText.js:70`, and the same condition at `src/features/tutorial/Tutorial.jsx:150`. Both test only `atStation && isMobile`, but a phone's system panel covers the toolbar too. Fix: use `isMobile && (atStation || panel !== null)`, and `viewingSystemId !== null` in `Tutorial.jsx`. The existing "on the star map" wording fits. Add the case to `tutorial-text.test.js`. Confidence: Medium (66). Found by: Logic & Correctness B (`claude-opus-5-6`).
- **[S4] On phones with a home indicator, `--tutorial-height` can be about 33px too small** — `src/features/tutorial/Tutorial.jsx:112`. The code stores the border-box height, but the observer watches the content box, so a change in padding alone goes unseen. If the box is already shrunk when the player docks or opens a system panel, a focused control can stop behind it. The last button still scrolls clear. Fix: `observer?.observe(box, { box: 'border-box' })`. Confidence: Medium (76). Found by: Concurrency & State B (`claude-opus-5-6`).
- **[S5] "Replay tutorial" leaves a shrunk box shrunk, so it can look like it did nothing** — `src/features/tutorial/Tutorial.jsx:89`, triggered from `src/features/navigation/CameraControls.jsx:105`. The shrink choice resets only when the room around the box changes. Pressed at step 1 with the box shrunk, the button changes nothing on screen (reproduced). It affects a replay during a running tutorial, not one started after Skip or Done. Fix: reset `shrunk` on a restart, using an explicit signal such as a run counter as the component's key; comparing steps misses a replay from the starting step. Confidence: Medium (72). Found by: Concurrency & State B (`claude-opus-5-6`).
- **[S6] An encounter reopens a box the player had shrunk** — `src/App.jsx:739`, with the state at `src/features/tutorial/Tutorial.jsx:89`. An encounter unmounts `Tutorial`, so the choice is lost, while a jump with no encounter keeps it (reproduced). Fix: hold the shrink choice in `App`, and handle S5's reset there too. Confidence: Medium (64). Found by: Concurrency & State B (`claude-opus-5-6`).
- **[S7] On a phone in orbit, the `pick` step drops advice the spec says to show** — `src/features/tutorial/tutorialText.js:22`. The text is cut to two messages, and the comment says the rest "shows on arrival". For `pick` it doesn't, because opening the system panel shrinks the box. Unless they expand the box, a phone player never sees `pickPanel` (fuel, days, and the restricted cargo warning), and one who reaches `pick` in orbit also misses the medicine suggestion. The system panel itself still lists restricted cargo. Fix: exempt `pick` from the cut and update `tutorial-text.test.js`, which pins the current result. If the cut is intended, record it in the spec and correct the comment. Confidence: Medium (72). Found by: Spec Compliance B (`claude-opus-5-6`).
- **[S8] The spec puts the box at the bottom right beside a station panel; the code puts it at the bottom left** — `src/features/tutorial/Tutorial.module.css:32`. The code looks deliberate: a comment and a test say the services on the right are still needed. If so, correct the Placement section of the spec, which gives the opposite reason. Confidence: High (88). Found by: Spec Compliance B (`claude-opus-5-6`).
- **[S9] Three places still say that naming the ship opens the briefing** — `src/features/title-screen/ShipNamingDialog.jsx:42`, `tests/unit/ship-naming-dialog.test.jsx:21`, and `notes/uat.md:124`. The two comments justify a `preventDefault()` by a modal that no longer opens, and the UAT note tells testers to close it. Fix: correct the comments, or remove the guard and its test if nothing needs them. In `uat.md`, say to press **Skip tutorial** before scripted lookups, because the box repeats button names. Confidence: High (80). Found by: Contract & Integration A and B, Spec Compliance B (`claude-opus-5-6`).
- **[S10] The z-index table in DEVELOPMENT.md omits the tutorial's layers** — `DEVELOPMENT.md:396`. Add `--z-tutorial` (310), `--z-tutorial-under-bar` (25), and `--z-tutorial-on-map` (5), and describe the settings menu's raised layer as it stands after I3 is fixed. Confidence: High (80). Found by: Contract & Integration A (`claude-opus-5-6`).
- **[S11] The source tree in DEVELOPMENT.md omits `src/features/tutorial/`** — `DEVELOPMENT.md:477`. Add it between `trade/` and `upgrades/`. `cargo-storage/` was already missing before this branch and can go in with the same edit. Confidence: High (85). Found by: Logic & Correctness A, Spec Compliance A (`claude-opus-5-6`).
- **[S12] The French tutorial doesn't use the panel's term for wormhole connections** — `src/i18n/locales/fr/tutorial.js:29` and `:30`, keys `tutorial.systemInfo` and `tutorial.pickFromList`. The list is headed « Liaisons par trou de ver », but the tutorial calls it « la liste des trous de ver », and the panel has a separate row labelled « Trous de ver : ». Proposed: « Appuyez sur {systemInfo} pour afficher les liaisons par trou de ver, et choisissez-en une. » and « Choisissez une des liaisons par trou de ver de la liste. » Confidence: Medium (65). Found by: Language (fr) (`claude-opus-5-6`).

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] The region legend is hidden on phones while the tutorial runs
- **File:** `src/features/navigation/RegionLegend.module.css:75`
- **Addition:** At 600px or less, the legend is hidden whenever the box exists, shrunk or not. The Regions button still tints the map, but the key to the colors is missing. The CSS comment says there is no room for both. If kept, record it in the spec; hiding the legend only while the box is expanded is another option.
- **Suggested intent source:** `docs/superpowers/specs/2026-12-23-tutorial-design.md`, which asks the box to stay clear of the legend, and only on desktop
- **Confidence:** Medium (75)
- **Found by:** Spec Compliance B (`claude-opus-5-6`)

### [OOSA2] The open settings menu now sits above station panels, even with no tutorial running
- **File:** `src/features/navigation/CameraControls.module.css:50`
- **Addition:** An open menu moves from layer 210 to 311, above station panels (300), for every player. The CSS comment gives the reason: the last step asks for this menu, which opens where the box is. This entry covers only the unrequested layer change; the bug it causes over the HUD bar is I3, which needs its own fix either way. If kept, record it in the spec, or limit it to `body:has([data-tutorial])`.
- **Suggested intent source:** `docs/superpowers/specs/2026-12-23-tutorial-design.md`
- **Confidence:** Medium (66)
- **Found by:** Spec Compliance B (`claude-opus-5-6`)

### [OOSA3] The box starts shrunk in any window 500px high or less
- **File:** `src/components/ui-config.js:70`, used at `src/features/tutorial/Tutorial.jsx:86`
- **Addition:** On a phone held sideways, a new game shows only "First run 1 of 7". The first instruction and **Skip tutorial** both need a press on [+] first, which conflicts with the goal "It can be skipped at any point with one click." Commit dcadd4b4 describes the change, but the spec doesn't. If kept, record the trade-off in the spec, or show **Skip tutorial** in the shrunk box.
- **Suggested intent source:** `docs/superpowers/specs/2026-12-23-tutorial-design.md`
- **Confidence:** Medium (70)
- **Found by:** Spec Compliance B (`claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:** the diff is over 500 lines, so two instances of each lens ran over disjoint files. A had the game state, manager, saves, catalogs, docs, and their tests (33 files). B had `App.jsx`, the tutorial component, panels, camera controls, CSS, and their tests (35 files). Agents read the diff and the source from files, not from their prompts.
  - Logic & Correctness: findings (A 1, B 2)
  - Error Handling & Edge Cases: findings (A 0, B 2)
  - Contract & Integration: findings (A 2, B 3)
  - Concurrency & State: findings (A 1, B 4)
  - Security: A findings (0), B bailed: `no-boundary`
  - Spec Compliance: findings (A 3, B 7)
  - Language (es): findings (1). It read the entries this diff changed.
  - Language (fr): findings (1). It read the entries this diff changed.
  - Verifier: ran
- **Scope:** all 68 changed files. Adjacent, traced as callers and callees of the changed code: `src/features/trade/TradePanel.jsx`, `src/game/state/managers/navigation.js`, `src/game/state/managers/base-manager.js`, `src/hooks/useGameEvent.js`, `src/hooks/useMediaQuery.js`, `src/context/NotificationContext.jsx`, `src/i18n/with-elements.jsx`, `src/features/navigation/StarMapCanvas.jsx`, `src/features/station/PanelContainer.jsx`, `src/features/station/StationMenu.jsx`, `src/components/Modal.jsx`, `src/features/hud/`, and `src/game/engine/scene.js`.
- **Raw findings:** 27 (before verification)
- **Verified findings:** 18 (after verification: 3 important, 12 suggestions, and 3 out-of-scope additions)
- **Filtered out:** 9 (6 merged, 3 rejected; see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 3
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/superpowers/specs/2026-12-23-tutorial-design.md`, `docs/superpowers/plans/2026-12-23-tutorial.md`, the commit messages, and the branch name. There is no PR.
- **Verifier warnings:** none
