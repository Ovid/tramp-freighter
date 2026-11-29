# Agentic Code Review: ovid/architecture

* **Date:** 2026-11-29 22:32:24
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** efcada037e15db3b7d3df60e6a9162d0139b17e1
* **Files changed:** 40 | **Lines changed:** +1256 / -454
* **Diff size category:** Large

## Executive Summary

The branch (F-15 error reporting, F-18 synchronous dialogue, F-22 save lifecycle, save section shape checks) is largely sound: the dialogue, star-map and trade-panel changes verified clean, and the full suite passes. Three Important issues were confirmed. The most serious is that the new stats validator rejects saves damaged by issue #57, which the adjacent credits repair was written to rescue. The other two are notification bugs: the uncaught-error toast can repeat for the whole session, and the "saves suspended" notice can be lost. Confidence is high on the first and medium on the rest.

## Critical Issues

None found.

## Important Issues

### [I1] New stats validator rejects saves the issue #57 repair exists to rescue
- **File:** `src/game/state/state-validators.js:519-524` (`isValidStats`, called at :485; rejection surfaces at `src/game/state/game-coordinator.js:648-651`)
- **Bug:** Before ea533547, selling an unpriced good made `totalRevenue` NaN. That NaN went into both `player.credits` and `stats.creditsEarned` (via `stats[key] = (stats[key] || 0) + delta`), and JSON stores both as `null`. `restoreState` repairs only `player.credits === null` → 0. The new `isValidStats` requires every counter to be a number, so `creditsEarned: null` fails and the whole save is refused with "Save data failed structure validation". On main, stats were not validated and these saves loaded. (The finance half of the specialists' claim was not confirmed: `applyWithholding` never wrote NaN into `player.finance`.)
- **Impact:** Reintroduces the #57 data loss through a different field. One bad lifetime counter discards the whole game, and no other reader is this strict (achievements uses a `typeof` guard, `updateStats` uses `|| 0`).
- **Suggested fix:** Next to the credits repair in `restoreState`, set `null` stat counters to 0 before validating (or let `isValidStats` accept `null`). Extend the #57 regression test in `tests/unit/restore-state.test.js` so `stats.creditsEarned = NaN` before the JSON round-trip.
- **Confidence:** High
- **Found by:** Logic & Correctness, Error Handling, Contract & Integration, Spec Compliance (`claude-opus-5-5`)

### [I2] One uncaught error makes the "Something went wrong" notice repeat for the rest of the session
- **File:** `src/App.jsx:117-121`
- **Bug:** The effect depends on `[unexpectedError, notificationCtx]`. `NotificationProvider` passes `useNotification()`'s return value, a new object literal on every render, as the context value. Every show/fade/remove (`setNotifications`) re-renders App with a new `notificationCtx`. The effect then runs again with the same stale `unexpectedError` (`useGameEvent` keeps its last value) and calls `showError` again, which queues another notice and starts the cycle over.
- **Impact:** A single uncaught error produces a toast that never stops. The 10 s cooldown in `error-reporting.js` cannot help, because the repeat comes from React, not from new errors. `tests/integration/unexpected-error-notice.integration.test.jsx` only checks that one notice is visible.
- **Suggested fix:** Pull out `const showError = notificationCtx?.showError` and make the effect depend on `[unexpectedError, showError]`. `showError` is already a stable `useCallback` (its chain back to `fadeOutAndRemove` has stable deps). Apply the same change to the SAVE_FAILED effect, which fixes OOSI1. Add a fake-timer test that runs a notice through its full lifecycle (duration plus fade) and asserts `showError` is called exactly once. Memoising the context value does **not** work: the value must include `notifications`, which changes on every show/fade/remove, so the memo returns a new object anyway. *(Revised in pushback, 2026-11-29.)*
- **Confidence:** Medium
- **Found by:** Logic & Correctness (`claude-opus-5-5`)

### [I3] A SAVES_SUSPENDED event sent before App subscribes is lost, so the tab stops saving silently
- **File:** `src/main.jsx:71-73` (registration), `src/game/state/managers/save-load.js:44-55`, `src/App.jsx:60` and `:611-622`
- **Bug:** `registerPersistenceLifecycle` runs inside `initializeGame()`, before `createRoot().render()`. React 18 commits asynchronously, so App subscribes later. `SAVES_SUSPENDED` is not in `EVENT_STATE_MAP`, so `useGameEvent`'s subscribe-time re-read returns null. Nothing exposes `_suspended`, and `suspendSaves` returns early when called a second time. A storage event that lands in that window sets `_suspended = true` with nobody listening.
- **Impact:** After that, `markDirty`, `flushSave` and `_forceSave` silently do nothing and no modal ever appears. This is the silent data-loss case the F-22 modal exists to prevent. The window is short: another tab's debounced write only has to land while this tab is booting.
- **Suggested fix:** When suspended, have `markDirty` send `SAVES_SUSPENDED` again instead of returning silently. Keep `suspendSaves`'s early return so the timer cleanup runs once. Every dropped write starts with `markDirty`, so the modal opens at the first mutation after App subscribes, which is the first moment progress could be lost. Add a test: suspend with no subscriber, subscribe, call `markDirty`, and assert the event arrives. Rejected alternatives: registering the storage listener after the first commit loses any boot-time storage event outright (the browser does not replay them), so the tab never suspends and later overwrites the other tab's save. An `EVENT_STATE_MAP` entry cannot reach `SaveLoadManager._suspended`, because extractors only see `game.getState()`. *(Revised in pushback, 2026-11-29.)*
- **Confidence:** Medium
- **Found by:** Error Handling, Concurrency & State (`claude-opus-5-5`)

## Suggestions

- **[S1]** `src/persistence-lifecycle.js:17-35`: a page restored from the back/forward cache never got the storage events sent while it was cached, so its next `markDirty` can overwrite another tab's newer save. Replacing `beforeunload` with pagehide/visibilitychange makes the page bfcache-eligible in Firefox (per web.dev; not reproduced here). Fix: on `pageshow` with `event.persisted`, compare the stored save's timestamp with `lastSaveTime` and call `suspendSaves()` if the stored one is newer. (Concurrency & State, Medium)
- **[S2]** `src/game/state/managers/save-load.js:11-12`: the `event.key === null` branch fires on `localStorage.clear()` (main.jsx's "Clear Save and Restart"), but the message still says the game "was saved in another tab". Pass the cause into `suspendSaves` or use neutral wording. (Spec Compliance, Medium)
- **[S3]** `tests/unit/trade-restricted-badge-render.test.jsx:114,135`, `tests/unit/trade-restricted-hint-all-items.test.jsx:15,21`, `tests/unit/trade-panel-a11y.test.jsx:21-39`: these tests still call `localStorage.removeItem('restrictedExplained')`, which no longer does anything, and the a11y mock of `useTradeActions` lacks `dismissRestrictedHint`. Delete the removeItem lines, reset with `game.setPreference('restrictedExplained', false)` where needed, and add `dismissRestrictedHint: vi.fn()` to the mock. (Contract & Integration, Medium)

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

#### [OOSI1] Save-failure notice re-queues on every notification context change — backlog id: `3a8cf15e`
- **File:** `src/App.jsx:111-115`
- **Bug:** The SAVE_FAILED effect depends on `[saveFailedEvent, notificationCtx]`. It has the same unstable-context loop as I2, so one save failure keeps re-showing the same notice.
- **Impact:** Repeated toasts after a single save failure. This is identical on main (main `App.jsx:107-112`).
- **Suggested fix:** The same change as I2: make the effect depend on `[saveFailedEvent, showError]`, where `showError` is the stable callback pulled from the context. Memoising the context value does not fix it (see I2). *(Revised in pushback, 2026-11-29.)*
- **Confidence:** Medium
- **Found by:** Logic & Correctness (`claude-opus-5-5`)
- **Backlog status:** new

### Out-of-Scope Suggestions

- **[OOSS1]** `src/features/navigation/StarMapCanvas.jsx:273-274` (`animate`): the loop calls `requestAnimationFrame` before running the frame body, so a throw in a frame repeats about 60 times a second and never reaches the ErrorBoundary. With this branch's error reporter, the player also gets a toast every 10 s. The frame-first ordering is the same on main; this branch only re-indented the lines. — backlog id: `698a00c9` (new)
- **[OOSS2]** `src/features/navigation/StarMapCanvas.jsx:146-334` (`StarMapCanvas` mount effect) and `src/game/engine/scene.js` `initScene`: a throw partway through setup leaves the canvas, listeners, `game.setAnimationSystem`, the WebGL renderer and a scheduled rAF loop in place, because React gets no cleanup function from an effect that throws. Main's try/catch here only logged and rethrew. — backlog id: `40a818f0` (new)

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (2) [A: 2, B: clean]; Error Handling & Edge Cases: findings (4) [A: 2, B: 2]; Contract & Integration: findings (3) [A: 2, B: 1]; Concurrency & State: findings (2) [A: 2, B: clean]; Security: bailed: no-boundary [A: clean, B: `BAIL: security no-boundary`]; Spec Compliance: findings (2) [A: 2, B: clean]. Large diff, so each lens ran as 2 instances. Partition A covered persistence, error reporting and state (`src/error-reporting.js`, `src/persistence-lifecycle.js`, `src/main.jsx`, `src/App.jsx`, `ErrorBoundary.jsx`, `constants.js`, `game-coordinator.js`, the save-load/state/achievements managers, `save-load.js`, `state-validators.js`, and their tests). Partition B covered the star map, engine, dialogue, trade and docs (`StarMapCanvas.jsx`, `scene.js`, `game-animation.js`, `DialoguePanel.jsx`, `useDialogue.js`, `TradePanel.jsx`, `useTradeActions.js`, `DEVELOPMENT.md`, `docs/backlog.md`, and their tests).
- **Scope:** the 40 changed files, plus adjacent files traced by caller/callee greps: `src/game/state/managers/initialization.js` and `dialogue.js` (callers of the validators and dialogue facades), `src/hooks/useAnimationLock.js` (game-animation consumer), `src/hooks/useGameEvent.js` and `src/game/state/capabilities.js` / `base-manager.js` (event and markDirty plumbing). The Verifier also read `src/hooks/useNotification.js`, `src/game/state/managers/trading.js`, `tests/unit/restore-state.test.js` and the three trade tests named in S3.
- **Raw findings:** 13 (before verification)
- **Verified findings:** 9 (after verification)
- **Filtered out:** 4. Three were merged duplicates: the #57 stats finding was reported by 4 lenses and the SAVES_SUSPENDED finding by 2. One was rejected: Contract & Integration A's "restricted hint shown again after the localStorage key moved" is recorded as developer-approved in the F-22 status reason. The unconfirmed finance half of the #57 finding was also dropped.
- **Out-of-scope findings:** 3 (Critical: 0, Important: 1, Suggestion: 2)
- **Out-of-scope additions:** 0
- **Backlog:** 3 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). Per `paad/config/paad.md`, these are also mirrored to `docs/backlog.md`.
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** recent commit messages (main..HEAD), `paad/architecture-reviews/2026-11-27-tramp-freighter-architecture-report.md` (F-15, F-18, F-22), `paad/logs/rethink.md`, the `docs/backlog.md` additions, the branch name
- **Verifier warnings:** none
- **Note:** The Verifier hashed backlog IDs with SHA-256 using `|` separators. The orchestrator recomputed them to the spec'd format, the first 8 hex characters of sha1(file + symbol + bug-class + first-seen date).
