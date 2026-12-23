# Agentic Code Review: ovid/fileoverview

* **Date:** 2026-12-24 00:43:19
* **Model:** Claude Opus 5.6 (`claude-opus-5-6`)
* **PAAD version:** 2.1.0
* **Branch:** ovid/fileoverview -> main
* **Commit:** d6e1dc811a0785decd860252a83113f81f41a5c5
* **Files changed:** 423 | **Lines changed:** +1869 / -231
* **Diff size category:** Large

## Executive Summary

Nothing here changes how the game runs: with comments stripped, every changed file under `src/` and `css/` is identical to main. The new lint rule works on every file today, but it accepts a comment style that would break a stylesheet. The rest of the findings are overviews that say something false about their file, and one gap in the viewer spec. The most serious is `css/base.css`, whose overview states the CSS load order backwards. The fixes are small, and confidence is high for 12 of the 16 findings.

## Critical Issues

None found.

## Important Issues

### [I1] The base.css overview states the CSS load order backwards
- **File:** `css/base.css:2-3`
- **Bug:** It says the file is "loaded by main.jsx before any component". `src/main.jsx` imports `App` and `BootFailure`, and so every component's CSS Module, first. `import '@css/base.css'` is its last import, and the existing build puts `@layer base` near the end of the CSS bundle. `tests/unit/css-layer-order.test.js:4-5` says shared module rules "load before base.css".
- **Impact:** This order is why the `*` reset sits in `@layer base`. Someone who trusts the overview could add an unlayered rule here, expecting component styles to win. It would silently beat the zero-specificity `:where()` shared styles. The test guards only the `*` reset.
- **Suggested fix:** "The page's reset and base elements. main.jsx imports it after every component, so the reset sits in a layer to let component styles win. Component styles live in each component's own CSS Module."
- **Confidence:** High
- **Found by:** Logic & Correctness, Error Handling & Edge Cases, Contract & Integration, Concurrency & State, Spec Compliance (`claude-opus-5-6`)
- **Bug class:** Logic

## Suggestions

- **[S1]** `eslint.config.mjs:133-134`: `local/fileoverview` accepts any comment style in any file type, so `# @fileoverview A.` or `<!-- @fileoverview A. -->` at the top of a CSS file passes lint, Prettier only reformats it, the build succeeds, and the browser drops the first rule (in `css/variables.css`, the design tokens); text before the doctype in `index.html`, and an uncommented tag line in a shell script, pass too. No file does this today. **Fix:** choose the pattern by the extension of `context.filename`, and add the wrong-style cases to `fail` in `tests/unit/lint-locks.test.js`. The verifier tested these against all 437 tracked non-test source files and five bad cases: JS, TS, and CSS `/^(?:#!.*\n)?\/\*\*[\s*]*@fileoverview[ \t]+[^\s*-]/`; HTML `/^(?:<!doctype html>\s*)?<!--\s*@fileoverview[ \t]+[^\s-]/i`; shell `/^(?:#!.*\n)?#[ \t]*@fileoverview[ \t]+\S/`. (High; Error Handling; class: Error Handling)
- **[S2]** `src/features/cargo/cargoUtils.js:2-3`: says it formats age, quantity, and price "for the cargo manifest", but the manifest uses only the age; quantity and price go to `TradePanel.jsx` and `CargoStoragePicker.jsx`. **Fix:** "Formats a cargo stack's age, quantity, and price for the panels that list cargo." (High; Logic, Contract, Spec Compliance; class: Logic)
- **[S3]** `src/features/trade/TradePanel.jsx:2-3`: says TradingManager decides what is allowed for "buying, selling, hiding, and fencing", but hiding belongs to ShipManager (`game-coordinator.js:1877-1899`). **Fix:** "The trade panel: buying, selling, hiding, and fencing goods. TradingManager decides what may be bought, sold, or fenced, and at what price; ShipManager decides what may be hidden." (High; Contract, Spec Compliance; class: Contract)
- **[S4]** `src/components/ErrorBoundary.jsx:2-3`: says it logs crashes, but it logs nothing, and its own comment says React does. Main's comment made the same claim. **Fix:** "The general error boundary: shows a fallback screen in place of the components it wraps when one of them crashes. React does the logging." Correct lines 76 and 112, which say the same, in that edit. (High; Error Handling, Contract, Spec Compliance; class: Error Handling)
- **[S5]** `src/features/endgame/PostCreditsStation.module.css:2-3`: says the colony reuses the station menu's look, but it takes nothing from `StationMenu.module.css`: the colony is a floating panel and the docked screen fills the window. Main's comment was already stale. **Fix:** "Look of the post-credits colony's panel. The docked screen has its own look, in StationMenu.module.css." (High; Logic, Contract, Spec Compliance; class: Logic)
- **[S6]** `src/game/state/save-load.js:2-3`: says migrating and checking a save is SaveLoadManager's job, but `GameCoordinator.restoreState()` does both; and "exactly as stored" is untrue of writes, because `saveGame()` drops `dialogue` and stamps the time. **Fix:** "Reads and writes the save in localStorage. A write leaves out any open conversation and stamps the time. A read does no checking or migrating: GameCoordinator.restoreState does both." (High; Logic, Contract, Concurrency, Spec Compliance; class: Logic)
- **[S7]** `src/components/ui-config.js:2`: "Settings only the React UI reads" is false, because `src/i18n/index.js:9` reads `LANGUAGE_TIMEOUT_MS` before anything renders. Main already said "only". **Fix:** "Settings for the interface, such as display timings and layout. The game's rules live in src/game/constants/." (High; Logic, Concurrency, Spec Compliance; class: Logic)
- **[S8]** `eslint.config.mjs:2-3`: says `tests/unit/lint-locks.test.js` "proves each lock still fires", but `eqeqeq`, `no-param-reassign`, `react/jsx-key`, and others appear in no test, so a config block could switch one off and the test would still pass. **Fix:** "ESLint configuration: the project's own rules as well as the shared presets. tests/unit/lint-locks.test.js checks that the locks it lists still fire." (High; Logic, Contract; class: Logic)
- **[S9]** `src/features/achievements/standing-labels.js:2-3`: says the encounter panels' karma and faction names are in `dangerDisplayUtils.js`, but the karma names are chosen in `DistressCallPanel.jsx:573`. **Fix:** "Names for karma and faction standing in the achievements dialog. The encounter panels use their own: faction names in dangerDisplayUtils.js, and karma names in DistressCallPanel.jsx." (High; Logic, Contract; class: Logic)
- **[S10]** `src/game/state/state-defaults.js:2-3`: says it holds the starting value of "each part of the state", but credits, debt, location, the ship, the world, preferences, and meta start in `managers/initialization.js`. **Fix:** "Starting values for the sections that new games and loaded saves both have to build, such as missions and faction standing. The rest of a new game is in managers/initialization.js." (High; Logic, Error Handling, Contract, Concurrency, Spec Compliance; class: Logic)
- **[S11]** `src/features/achievements/AchievementToast.module.css:2-3`: "Other notices use NotificationContainer.module.css" leaves out the illegal-cargo alert, which has its own `RumorAlert.module.css` and the same spot on screen. **Fix:** "Look of the toast for an unlocked achievement. Notices from the notification queue use NotificationContainer.module.css." (High; Logic, Spec Compliance; class: Logic)
- **[S12]** `src/components/condition-class.js:2-3`: says every screen takes the rounded percentage from here, but only the encounter panels do; the HUD, repair, and ship status screens round it themselves. **Fix:** "The colour class for a ship condition on every screen, and the rounded percentage the encounter panels show. Other screens round it themselves." (Medium; Contract, Spec Compliance; class: Contract)
- **[S13]** `src/components/ErrorBoundary.module.css:2-3`: "The app has already failed when it shows" is false when the boundary wraps one panel, where the fallback offers Close and the game carries on. **Fix:** "Look of the message shown in place of whatever crashed, from one panel to the whole app. It relies only on base.css, not on shared component styles, because the whole app may have failed." (Medium; Logic, Error Handling, Contract; class: Logic)
- **[S14]** `src/game/state/event-state-map.js:1`: says "each game event", but 22 of the 48 are left out on purpose, and that decides between `useInGameEvent` and `useGameEvent`. **Fix:** "Says which piece of state each state event stands for. Events that announce something happening, such as a failed save, are not here." (Medium; Error Handling, Spec Compliance; class: Error Handling)
- **[S15]** `docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md:105`: showing coverage when the run is newer than the file lets wrong figures through: a test weakened after the run leaves an old, higher figure, and a run of one test file makes near-zero figures look fresh. The planned `make deploy` is safe, but `make build`, `make preview`, and `make all` are not. **Fix:** "Coverage is shown only in a build started by the command that has just run the whole suite with coverage, such as `make deploy`. Every other build says 'not measured'." (Medium; Concurrency; class: Concurrency)

## Review Metadata

- **Agents dispatched:** two instances of each lens (A: `src/game`, `src/i18n`, `src/sound`, scripts, root configs, docs, and tests; B: `src/features`, `src/components`, `src/hooks`, `src/context`, `css`, `index.html`, and the files directly in `src/`), and one language reviewer per language
  - Logic & Correctness: findings (A 7, B 7)
  - Error Handling & Edge Cases: findings (A 6, B 4)
  - Contract & Integration: findings (A 7, B 9)
  - Concurrency & State: findings (A 4, B 2)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (A 5, B 9)
  - Language (es): bailed: no-changed-text
  - Language (fr): bailed: no-changed-text
- **Scope:** all 423 changed files. Adjacent, because they read the changed files as text or run the rule: `package.json`, `Makefile`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`, and the tests `source-rule-locks`, `i18n-language-guide`, `css-module-usage`, `check-matches-action`, and `dialogue-file-size-constraint`. Not every overview was checked line by line: the reviewers read some CSS Module, data, engine, and catalog overviews without tracing each claim.
- **Raw findings:** 60 (before verification)
- **Verified findings:** 16 (after verification)
- **Filtered out:** 44: 15 rejected and 29 merged as duplicates. Reasons are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** commit messages, `CLAUDE.md`'s Style section, `docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md`
- **Verifier warnings:** none
