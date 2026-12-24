# Agentic Code Review: ovid/fileoverview

* **Date:** 2026-12-24 01:03:20
* **Model:** Claude Opus 5.6 (`claude-opus-5-6`)
* **PAAD version:** 2.1.0
* **Branch:** ovid/fileoverview -> main
* **Commit:** 04cc2d3adb9313c29c10efaf991697d0ed9ca332
* **Files changed:** 425 | **Lines changed:** +2007 / -233
* **Diff size category:** Large

## Executive Summary

Nothing here changes how the game runs: with comments stripped, every changed file under `src/` and `css/` is identical to main. The new lint rule, its tests, and the fixes made since the last review held up. What remains is seven overviews that say something false about their own file, all Suggestions. The clearest is `Button.jsx`, which claims to be the app's standard button when only two screens use it. Confidence is high for that one and medium for the other six, because the facts are certain but how strictly to read an overview is a judgement.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `src/game/data/danger-events.js:2`: says it "Registers danger encounters with the event engine", but it only exports an array; `GameCoordinator._registerEventEngine()` (`game-coordinator.js:873-876`) registers it on every new game and restore. **Fix:** "The danger encounters as event definitions: when each may fire, and which goes first. GameCoordinator registers them with the event engine, and the encounters' own managers play them out." Correct the older comment above `DANGER_EVENTS` in the same edit: resolution is not in DangerManager but in each encounter's manager, and the two checks it mentions are `MechanicalFailureManager.checkMechanicalFailure` and `DistressManager.checkDistressCall`. The last review rejected this one as shorthand; the verifier reversed that because the sentence is never true of this file. (Medium; Logic, Contract, Concurrency; class: Logic)
- **[S2]** `src/components/styles/panel.module.css:2-3`: says a panel's own module "always overrides it", but `.fullscreen-mobile` (lines 63-67) is doubled on purpose so that it beats the panel's own size on phones, and nearly every panel uses it. A phone override written on the strength of "always" silently loses. **Fix:** "Shared panel look. Zero specificity (:where) so a panel's own module overrides it: Vite emits a composes: dependency after the module that composes it, so source order can't be relied on. The exception is .fullscreen-mobile, which must beat the panel's own size on phones. Not @layer: jsdom can't parse it, and every component test would fail." (Medium; Logic; class: Logic)
- **[S3]** `src/components/Button.jsx:2-5`: says it "Provides a consistent button interface across the application", but only `Epilogue.jsx` and `PavonisRun.jsx` import it, and the overview of `Button.module.css` says so. **Fix**, replacing the first two paragraphs: "The button on the Pavonis run and epilogue screens. Other screens style a plain <button>, often with styles/button.module.css." (High; Logic, Contract, Spec Compliance; class: Logic)
- **[S4]** `src/features/danger/inspectionUtils.js:2-3`: claims "the reputation and debt each choice could cost", but its only reputation preview is for cooperating; `InspectionPanel.jsx:112-121` works out the bribe and flee ones. **Fix:** "Works out what the inspection panel previews: the restricted goods aboard, how cooperating would change reputation, and the debt each choice could add. The panel works out the other reputation changes itself." (Medium; Logic, Contract; class: Logic)
- **[S5]** `src/components/styles/hud-section.module.css:2` and `src/features/hud/HUD.module.css:2-3`: say every HUD block shares the labelled rows, but the job list uses nothing from this file and the button block uses only its section wrapper. **Fix:** "The sections and labelled rows most HUD blocks share; the job list has its own look. :where() keeps these at zero specificity, so a component's own rule always wins." In `HUD.module.css`: "Places the desktop HUD on the screen. Most rows inside share hud-section.module.css." (Medium; Logic, Contract; class: Logic)
- **[S6]** `src/game/save-format.js:3`: says "Changing a value here changes how existing saves load", but `MARK_DIRTY_DEBOUNCE_MS` only sets the autosave delay. **Fix:** "The save format: what is written to localStorage, under which key, and when. Changing anything but the autosave delay can affect saves players already have." (Medium; Spec Compliance; class: Spec Compliance)
- **[S7]** `src/game/utils/inspection-rules.js:2-3`: says the inspection's resolver and panel both apply these rules, but `determineInspectionSeverity` is called only by `encounter-trigger.js:345`, when an inspection starts. **Fix:** "The customs rules, kept in one place so that starting an inspection, resolving it, and previewing it in the panel all agree." (Medium; Spec Compliance; class: Spec Compliance)

All seven were found by reviewers running `claude-opus-5-6`.

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report.

This finding is also in `docs/backlog.md`. Remove it from both.

### Out-of-Scope Critical

None found.

### Out-of-Scope Important

None found.

### Out-of-Scope Suggestions

- **[OOSS1]** `src/game/game-dialogue.js:10-11` (backlog id: `9b72cf89`, new): the overview documents `showDialogue(npcId, nodeId)` and `selectChoice(npcId, choice)`, but both also need `game` as their third argument and read it at once, so a call written from the overview throws. It also lists the file's contents over 27 lines, which the new Style rule forbids. The branch skipped the file because it already had the tag. **Fix:** "Runs NPC conversations: works out what an NPC says and which replies the player may choose, and applies the reply chosen. DialogueManager holds the current conversation." (Medium; Spec Compliance, `claude-opus-5-6`; class: Spec Compliance)

## Review Metadata

- **Agents dispatched:** two instances of each lens (A: `src/game`, `src/i18n`, `src/sound`, scripts, root configs, docs, and tests; B: `src/features`, `src/components`, `src/hooks`, `src/context`, `css`, `index.html`, and the files directly in `src/`), and one language reviewer per language
  - Logic & Correctness: findings (A 3, B 5)
  - Error Handling & Edge Cases: findings (A 2, B 1)
  - Contract & Integration: findings (A 3, B 5)
  - Concurrency & State: findings (A 3, B 1)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (A 3, B 3)
  - Language (es): bailed: no-changed-text
  - Language (fr): bailed: no-changed-text
- **Scope:** all 425 changed files. Adjacent, because they read the changed files as text or run the rule: `package.json`, `Makefile`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`, and the tests `source-rule-locks`, `i18n-language-guide`, `css-module-usage`, `css-layer-order`, `shared-config-version`, `check-matches-action`, and `dialogue-file-size-constraint`. Not every overview was traced line by line. The least checked are the star, wormhole, and region data, some of the constants, the French overviews' claims about tu and vous, and the one-line CSS Module overviews.
- **Checks run:** ESLint on the whole repository, the type check, and 18 test files including `lint-locks`, all passing. `make all` was not run.
- **Raw findings:** 29 (before verification)
- **Verified findings:** 8 (after verification)
- **Filtered out:** 21: 15 rejected and 6 merged as duplicates. Reasons are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** commit messages, `CLAUDE.md`'s Style section, `docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md`
- **Verifier warnings:** none
