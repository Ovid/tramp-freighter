# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-20 12:41:01
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** 0c4c1f6eb18fd4aedda818210782c079d2f51131
* **Files changed:** 105 | **Lines changed:** +1701 / -1042
* **Diff size category:** Large

## Executive Summary

The branch (job board by id, F-10 live `getOwnState`, F-6 docked state, F-7/F-8 game-owned jump flag) is largely sound and matches its stated intent. The most serious finding: since F-8 sets the jump flag before the jump's state commit, a throw during that commit leaves `isJumping()` true for the rest of the session. That soft-locks jumping, docking and the held encounter until the page reloads. Five specialists found it independently. The other findings are Suggestions: tests that can't fail, two checks that weren't gated to match their actions, and stale documentation. Confidence is medium to high.

## Critical Issues

None found.

## Important Issues

### [I1] A throw during the jump's state commit leaves `jumping` set for the rest of the session
- **File:** `src/game/state/game-coordinator.js:1057-1074` (`GameCoordinator.executeJump`)
- **Bug:** `this.jumping = Boolean(this.jumpAnimator)` runs before `this.navigationManager.executeJump(targetSystemId)`, but only the awaited animator is inside the `try/finally`. If the commit throws while an animator is registered, nothing clears the flag: the refusal-path reset doesn't run, the `finally` doesn't run, and `JUMPING_CHANGED(false)` is never emitted. The commit can throw: `withTimeChecksHeld`, `updateLocation` (unknown system), cargo and passenger writes, and `completeJump` (quest, event and encounter work).
- **Impact:** `SystemPanel.jsx:183-190` catches the rejection, shows a toast, and play continues. From then on every `executeJump` refuses with `game.nav.alreadyJumping`, the Dock button stays disabled, and an encounter held during the commit (`revealPendingRef`) is never shown. The player is stuck until a reload. On main the lock read the animation system, which a failed commit never started, so the branch introduced this. F-7's "clears it even when the animation throws" doesn't cover the commit.
- **Suggested fix:** wrap the commit so it resets the flag and rethrows: `try { result = this.navigationManager.executeJump(...) } catch (e) { this.jumping = false; throw e; }`. Alternatively, start the `try` before the commit and emit `JUMPING_CHANGED(false)` in `finally` only if `true` was emitted. Add a test where the commit throws with an animator set, then assert that `isJumping()` is false and a second jump is accepted.
- **Confidence:** Medium (78)
- **Found by:** Logic & Correctness A, Error Handling A, Contract & Integration A, Concurrency & State A, Spec Compliance A (`claude-opus-5-5`); also noted by Logic & Correctness B and Concurrency & State B outside their partitions

## Suggestions

- **[S1]** `tests/unit/station-business-docked.test.js:75-77`: the assertion compares `gameAtNpc({ docked: true }).getMaxBuyQuantity('grain')` with itself, so it passes for any value. Delete it, or assert that the docked maximum passes `validateBuy`. (Logic & Correctness A, 85)
- **[S2]** `tests/property/animation-lock-disables-quick-access.property.test.jsx:221-297`: "should stop polling once animation completes" and "should clean up polling interval on unmount" test a poll that no longer exists, so they can't fail. Replace them with one test that renders during `holdJump`, awaits `finish`, and asserts Dock is enabled with no rerender. Rename "should poll animation state…". (Logic & Correctness B, Contract & Integration B, 65)
- **[S3]** `src/game/state/game-coordinator.js:1669-1672` and `:2229-2232`: `getFenceQuote` and `getCompletableMissions` aren't gated, but their actions (`fenceGood`, `completeMission`) now refuse with `game.nav.notDocked`. So the check and the action disagree in orbit, unlike `getMaxBuyQuantity`. Return `null` and `[]` when undocked, and add both to `station-business-docked.test.js`. (Contract & Integration A, Spec Compliance A, 63)
- **[S4]** `src/features/hud/QuickAccessButtons.jsx:3`: imports `JUMPING_EVENTS` from `game-coordinator.js`, so it is the only UI file outside `src/game` that loads the coordinator module, which is the coupling F-14 removed. Move the list somewhere the UI already imports, or record the exception in DEVELOPMENT.md. (Spec Compliance B, 65)
- **[S5]** `DEVELOPMENT.md:63-113` (and the "View modes" bullet in CLAUDE.md): both still describe STATION as a mode set on dock/undock, with `PAVONIS_RUN → STATION` and `EPILOGUE → STATION`. They don't mention `player.docked`, `DOCKED_CHANGED` or the `game.nav.notDocked` gate. A reader following them would reintroduce `setViewMode(STATION)`, which is the F-6 flaw. (Spec Compliance A, 68)
- **[S6]** `src/game/state/state-validators.js:1403-1406`: `player.docked` is filled by hand in `addStateDefaults` rather than as a row in `OPTIONAL_SAVE_FIELDS`. As a result, a malformed value is silently replaced instead of being reported by `findStructureProblem`. (Spec Compliance A, 60)
- **[S7]** `tests/unit/own-state-reads-live-state.test.js:19-23` and `own-state-writes-land.test.js:13-15` leave out Navigation's `docked` field. `navigation-manager-event-compatibility.test.js:11-17` and `cole-first-payment-hint.test.js:11-25` still pass the removed setters and build a fresh `getOwnState` on each call, so writes to `currentSystem` and `debt` are discarded there. (Contract & Integration A, 60)

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report.

### Out-of-Scope Critical
None found.

### Out-of-Scope Important
None found.

### Out-of-Scope Suggestions
- **[OOSS1]** `src/game/state/managers/navigation.js:221-288` (`NavigationManager.dock`), backlog id `d5e38345`, status new (also recorded in `docs/backlog.md`): `dock()` refuses only when an encounter is open. The station check (`st > 0`) and the no-jump check exist only in `QuickAccessButtons.jsx`, and `GameCoordinator.dock()` adds no gate. Any other caller sets `player.docked`, which now opens every station action. On main this was already a UI-only gate. (Logic & Correctness A, Concurrency & State A, 62)

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (A: 3, B: 1); Error Handling & Edge Cases: findings (A: 1, B: 0); Contract & Integration: findings (A: 3, B: 1); Concurrency & State: findings (A: 2, B: 0); Security: findings (A: 0), bailed (B: no-boundary); Spec Compliance: findings (A: 5, B: 1); Language (fr): findings (0)
- **Partitioning:** Large diff, so each lens ran twice. A: `src/game`, `src/i18n`, `docs`, `paad`, `DEVELOPMENT.md`, `tests/unit`. B: `src/App.jsx`, `src/components`, `src/features`, `src/hooks`, `tests/integration`, `tests/property`, `tests/test-utils.js`, `tests/fixtures`. Language (fr) ran once.
- **Scope:** the 105 changed files plus adjacent files traced from `isJumping` / `JUMPING_CHANGED` / `DOCKED_CHANGED` / `setJumpAnimator` / `acceptMission` / `startOfferedJob` / `player.docked` / `getOwnState`: `src/game/state/managers/base-manager.js`, `save-load.js`, `quest-manager.js`, `dialogue.js`, the mission generator, `src/features/station/*`, `src/features/navigation/SystemPanel.jsx`, and `src/hooks/useGameEvent*.js`
- **Raw findings:** 17 (before verification)
- **Verified findings:** 9 (after verification)
- **Filtered out:** 8. Seven were merged duplicates (I1 from 5 reports, S2 from 2, S3 from 2, OOSS1 from 2). One was rejected: Spec Compliance A's three "leftover" own-slice setters, because credits, karma and openEncounter are not fields of any `getOwnState` wrapper, so F-10's stated scope holds. Details are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** `paad/architecture-reviews/2026-12-19-tramp-freighter-architecture-report.md` (F-6, F-7, F-8, F-10, S:F-2), `paad/logs/fix-architecture.md`, `paad/logs/rethink.md`, recent commit messages, branch name
- **Verifier warnings:** none
- **Note:** the Verifier said the security backlog's legacy entry ("save check does not look at several numeric ship fields") may already be resolved: `ship.hull`, `ship.engine` and `ship.lifeSupport` now appear in `OPTIONAL_SAVE_FIELDS` with `isNumber` checks. A human should check it.
