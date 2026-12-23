# Agentic Code Review: ovid/remove-star-map-button

* **Date:** 2026-12-23 19:03:46
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/remove-star-map-button -> main
* **Commit:** 880e917e848956d1e239d81dfe056532628f3ed1
* **Files changed:** 43 | **Lines changed:** +277 / -230
* **Diff size category:** Large

## Executive Summary

The button removal and the rename are complete in all three languages, and no test lost its meaning to the rename. There is one Important finding: after buying at the station, the tutorial tells the player to press Routes while the tutorial's own box, or the open Trade panel, hides that button. Four specialist findings reported it, and the verifier reproduced it in a browser. The four suggestions are small.

## Critical Issues

None found.

## Important Issues

### [I1] The docked tutorial says "Press Routes" while the tutorial box or the station panel covers Routes
- **File:** `src/features/tutorial/tutorialText.js:55-58` (`bar` at `:48-51`); the covering box is `src/features/tutorial/Tutorial.module.css:29-37`
- **Bug:** Buying completes the `buy` step with Trade still open, so `pick` normally starts with a station panel open. With the full HUD, the text ignores `stationPanelOpen` and says only "Press Routes…". Two things can cover that button:
  - **The tutorial box.** `.beside-panel` puts it over the HUD's lower rows, which its comment says "docked players don't need". Routes is in those rows.
  - **The Trade panel**, which is centered and drawn above the HUD.

  On main, the text named the Star map button in the right column, so neither mattered.

  Measured in headless Chromium, on the `pick` step in English unless noted:

  | Window | Routes |
  |---|---|
  | 1440 wide, 900 or 820 high | Clear of the box |
  | 1440 wide, 700 to 800 high | Fully covered by the box |
  | 1440 wide, 700 to 860 high, Spanish and French | Fully covered by the box (longer text) |
  | 1440 wide, 740 or 700 high, `jump` step | Covered by the box |
  | 1536x730 | Fully covered by the box |
  | 1280x720 | Clear while the box is shrunk, as it starts; covered once the player expands it |
  | 1280x630 | Covered even while the box is shrunk |
  | 1051 to 1080 wide, 900 high | Covered by Trade |
  | 1120 to 1200 wide, 900 high | Center and right edge covered by Trade |
- **Impact:** On a common laptop window, the button a new player is told to press after buying can't be seen, and a click there does nothing. The tutorial spec lists this as a failure: "It covers the button it's asking the player to press". The player can close the panel, shrink the box, or press Next step, so it isn't Critical.
- **Suggested fix:** In `findSystem`, when a station panel is open and the HUD isn't the bar, put a new message first, such as "Close this panel first.", then `tutorial.systemInfo`. `tutorial.closePanel` can't be reused, because it also says to open the bar. Add the message in all three languages. Change the `['systemInfo']` expectation and its comment at `tests/unit/tutorial-text.test.js:112-115`, the CSS comment, and the spec's Placement paragraph. With the panel closed, the box moves to the bottom center, and Routes was clear at every size tested, down to 1280x630 and 1051x900. Starting the box shrunk, or moving it off that row, would not fix every case.
- **Confidence:** High
- **Bug class:** Logic
- **Found by:** Logic & Correctness, Error Handling & Edge Cases, Contract & Integration (`claude-opus-5-6`)

## Suggestions

- **[S1] A star picked on the docked map can't be brought back after "Back to station", and the edited comment says it can.** `src/App.jsx:373-375`, with `:412-417`. Star map was the only button that reopened the map without changing the selection. Reproduced: docked at Sol, press Routes, pick Barnard's Star, Back to station, Routes. The panel shows Sol while the selection ring stays on Barnard's Star. At least correct the comment. To fix the behavior too, call `handleCloseSystemPanel()` on both ways back to the station: the Back to station button and the `mapOpen` branch of `handleDock`. Don't delete the `isMobile` split: at the colony, desktop still shows the kept panel. Bug class: Concurrency. Confidence: High. Found by: Concurrency & State (`claude-opus-5-6`).
- **[S2] On a docked phone, the tutorial's last step says both buttons are "on the star map" but not how to get there.** `src/i18n/locales/en/tutorial.js:36`, `es/tutorial.js:40`, `fr/tutorial.js:41-42`, chosen at `src/features/tutorial/tutorialText.js:81-86`. The text used to name a button on that screen. The shortest way now is Undock, one tap. When `atStation`, name it, for example "Press {undock} to see both buttons on the star map." Add `undock` to `NAMED_BUTTONS`, all three catalogs, and the test. Commit 699934e4 says Find Star also opens the map while docked, but on a docked phone it isn't there. Bug class: Contract. Confidence: Medium. Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`).
- **[S3] A comment still explains the colony by the removed button.** `src/features/navigation/StarMapCanvas.jsx:666-669`. "The colony has no Star map button" no longer sets it apart, since no screen has one. Say instead that Routes opens the map from the docked screen but doesn't uncover it at the colony. Bug class: Contract. Confidence: Medium. Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`).
- **[S4] The station design doc still records the Star map button as a decision.** `docs/plans/2026-12-22-retheme-station-design.md:54`, `:229-230`, also `:107` and `:114`. The doc marks other overtaken decisions "superseded", so these read as current. Mark `:54` and `:229-230` superseded, drop "and Star map" from `:107`, and start `:114` with Routes. Lines 139 and 175 are historical and can stay. Bug class: Contract. Confidence: Medium. Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`).

## Review Metadata

- **Agents dispatched:** 14, two instances of each lens (A: `src`; B: `tests` and `docs`) because the diff is over 500 lines, plus one reviewer per language
  - Logic & Correctness: findings (3)
  - Error Handling & Edge Cases: findings (2)
  - Contract & Integration: findings (4)
  - Concurrency & State: findings (1)
  - Security: bailed: no-boundary (both instances)
  - Spec Compliance: findings (6)
  - Language (es): findings (0), changed entries only
  - Language (fr): findings (0), changed entries only
- **Scope:** the 43 changed files, plus adjacent files traced from the changed names: `src/features/hud/`, `src/features/instructions/InstructionsModal.jsx`, `src/features/navigation/SystemPanel.jsx`, `src/features/navigation/StarMapCanvas.jsx`, `src/features/tutorial/Tutorial.module.css`, `src/components/ui-config.js`, `src/i18n/`, `tests/unit/i18n-*.test.js`
- **Raw findings:** 16 (before verification)
- **Verified findings:** 5 (after verification)
- **Filtered out:** 11: 8 merged into other findings and 3 rejected (see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** the three commit messages, the branch name, `docs/superpowers/specs/2026-12-23-tutorial-design.md`, `docs/plans/2026-12-22-retheme-station-design.md` (no PR exists)
- **Verifier warnings:** none
