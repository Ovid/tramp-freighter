# Agentic Code Review: ovid/test-roadmap

* **Date:** 2027-01-01 00:47:39
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/test-roadmap -> main
* **Commit:** 6ca3bd51eb67b6a72b2f7545b6ea668157a39987
* **Files changed:** 85 | **Lines changed:** +2668 / -4663
* **Diff size category:** Large

## Executive Summary

This is the second review of phases 13 to 20 of the test roadmap. Its subject includes the commits that fixed the first review's findings, and no reviewer found a fault in those fixes. One important finding is left: the two-tab browser tests freeze both tabs at the same instant, which hides the kind of bug that one of them exists to catch. The verifier proved that by building the bug. The rest is two tests that check less than their names say, and one older weakness in the test setup. No game code changed on this branch. Confidence is high.

## Critical Issues

None found.

## Important Issues

### [I1] The two-tab tests can't see a second tab rewriting an unchanged game
- **File:** `tests/e2e/two-tabs.spec.js:44`, in `openSecondTab`
- **Bug:** every save carries the time it was written. The tests fix both tabs' clocks at the same instant, so when the second tab writes a game it hasn't changed, it stores exactly the bytes already there. A browser doesn't report such a write to other tabs, so the first tab never hears of it. In real play the time differs, and the first tab stops saving.
- **Impact:**
  - "a second tab on the title screen leaves the first one saving" (`:113`) passes when it should fail. With a game built so that the title screen always writes the save, which is the kind of bug in finding F6, it still passed 2 of 2 times. With the fix below it failed 2 of 2 times.
  - Line 85 expects no notice in the first tab after the second tab's Continue. That is false in real play: Continue alone causes a write 500 ms later, which stops the first tab.
- **Suggested fix:** tried, and all seven tests in the file passed 5 of 5 times.
  1. In `openSecondTab`, set a later time, such as `2026-01-01T00:01:00Z`, with a comment saying why.
  2. Change line 85 to `toBeVisible()`. Left as it is, it would race the 500 ms save delay.
  3. Optional, not tried: in the test at `:113`, check that the notice is hidden before `jumpAndSave(page)`. Otherwise the failure is a 30-second timeout on a button that the notice covers.
- **Confidence:** High
- **Found by:** Concurrency & State (`claude-opus-5-6`)

## Suggestions

- **[S1]** `tests/integration/panel-animation-hide.integration.test.jsx:90`: "a jump from the dock leaves the station and its trade panel" passes even if the jump never undocks the ship. Opening the map already takes the station and the panel off the page, so every check is true before the jump starts. `tests/unit/docked-state.test.js` covers the undocking rule. After `jumpFromRoutes()`, and again after `finishJump()`, add `expect(game.isDocked()).toBe(false)` and `expect(screen.queryByText('Back to station', BUTTON)).toBeNull()`. Each fails with the undocking removed, and both pass on the real game. High confidence. Found by Spec Compliance (phase 13, W163).
- **[S2]** `tests/property/trade-panel-delegation.property.test.jsx:129`: "says why a good can't be bought, for exactly those that can't" checks only that an error box is there, so an empty or wrong reason passes. `tests/integration/trade-panel-buy-safety-net.integration.test.jsx` checks both reasons. Compare `item.querySelector('.validation-message.error')?.textContent` with `prices[good] > credits ? 'Insufficient credits' : undefined`; that passes on the real game. This is the weakest finding here. Medium confidence. Found by Logic & Correctness.

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report. Remove its entry from
> `docs/backlog.md` as well.

### Out-of-Scope Critical

None found.

### Out-of-Scope Important

None found.

### Out-of-Scope Suggestions

- **[OOSS1]** backlog id: `5e3f32b9` (new). `tests/setup.js:33`: the setup loads every language under the game's own 5-second download limit. On a very busy machine a load can take longer, and then a whole test file fails with "Download timed out" and "(0 test)". Seen once, at a load average of about 49, with this review's agents running. Before the loop, add `await Promise.all(Object.values(CATALOG_LOADERS).map((load) => load()));`. Tried with the limit cut to 20 ms: four files that failed then passed. Medium confidence. Found by Logic & Correctness.

## Review Metadata

- **Agents dispatched:** two instances of each lens (12), each with half of the diff. Half A was the documents, configuration, and package files, `tests/e2e`, `tests/fixtures`, `tests/integration`, `tests/unit`, and `tests/test-utils.js`. Half B was `tests/property`.
  - Logic & Correctness: A findings (1), B findings (1)
  - Error Handling & Edge Cases: A findings (0), B findings (0)
  - Contract & Integration: A findings (0), B findings (0)
  - Concurrency & State: A findings (1), B findings (1)
  - Security: A bailed: no-boundary, B bailed: no-boundary
  - Spec Compliance: A findings (1), B findings (0)
  - Language (de), Language (es), Language (fr), Language (id), Language (ja), Language (pt-BR), Language (ru), Language (zh-Hans): each bailed: no-changed-text
  - Verifier: one instance. It was given the findings in condensed form, and read the diff and the files itself.
- **Scope:** all 85 changed files. Adjacent files named to the verifier: `tests/setup.js`, `tests/react-test-utils.jsx`, `src/persistence-lifecycle.js`, `src/App.jsx`, `src/download.js`, `src/i18n/`, and the managers in `src/game/state/managers/`. The specialists were told to follow the changed tests' imports into `src/` themselves.
- **Checks run:**
  - Before the review, on this commit: `make all` passes (970 files, 12,390 tests passed and 10 skipped), and so do all 25 browser tests.
  - All 27 changed property test files pass (102 tests), in every run several reviewers finished.
  - The verifier tried its fixes, and the bugs they should catch, in scratch copies.
  - The mutation runs on the roadmap's `Landed:` lines were not repeated.
- **Raw findings:** 5 (before verification)
- **Verified findings:** 4 (after verification)
- **Filtered out:** 1, which repeats an entry in `docs/backlog.md`. It and three rejected parts are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). Also added to `docs/backlog.md`, as `paad/config/paad.md` asks.
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** phases 13 to 20 of `paad/test-roadmap/test-roadmap.md`, weak tests W148 to W213 in `test-suite-analysis.md`, findings F6 and F8 to F10 in `test-roadmap-findings.md`, and the branch's commit messages
- **Verifier warnings:** none
