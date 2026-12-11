# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-11 16:16:19
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** e858ac4c66c445a11441eaa18d14ad978e67f999
* **Files changed:** 97 | **Lines changed:** +1905 / -677
* **Diff size category:** Large

## Executive Summary

The branch fixes architecture flaws F-14, F-9, F-5, F-20 and F-6 as its commits and the report's status lines describe. No specialist found a logic or contract break in the game code. The extracted inspection rules are equivalent to the code they replace, the renamed methods have no stale callers, and the 70 changed test files pass. The most important finding is documentation drift. `DEVELOPMENT.md` still tells tests to set up fixtures through `getNPCState`, which no longer stores anything for an NPC the player hasn't met. The other findings are small: a wall-clock cooldown regression, an inaccurate status line, a loose test assertion, a duplicated faction check and a missing `markDirty`. Confidence is high overall.

## Critical Issues

None found.

## Important Issues

### [I1] DEVELOPMENT.md tells fixtures to write through `getNPCState`, which now returns an unstored default
- **File:** `DEVELOPMENT.md:123` (contract change at `src/game/state/managers/npc.js:113`)
- **Bug:** The doc says "Tests that set up fixtures write `game.state` or `game.npcManager.getNPCState(id)` directly." After F-20, `getNPCState` returns `getStoredNPCState(id) ?? { ...defaults }` and stores nothing. `getQuestState` has the same split (`quest-manager.js:79-84`). The branch moved every test to `ensureNPCState`, so only the doc is stale.
- **Impact:** A test written from the doc, for example `game.npcManager.getNPCState('chen_barnards').rep = 80` on a fresh game, changes a throwaway object. The test then passes or fails for the wrong reason, with no error to point at the cause. Contributors and agents read this doc as binding.
- **Suggested fix:** Name `game.npcManager.ensureNPCState(id)` (and `ensureQuestState` for quests) in that sentence.
- **Confidence:** High
- **Found by:** Spec Compliance, Contract & Integration ×2 (`claude-opus-5-5`)

## Suggestions

- **[S1]** `src/game/state/game-coordinator.js:931-945` `reportUnexpectedError`. The notice cooldown used to compare the monotonic `event.timeStamp` and now uses the wall-clock `now()`, with no guard for negative elapsed time. If the system clock steps backwards (NTP, a manual change, VM resume), the last-resort notice is suppressed until the clock catches up. This also adds a wall-clock use that the `clock.js` doc comment doesn't list. Fix: treat `at < last` as cooldown expired, or add a monotonic helper to `clock.js` and update its comment. (Concurrency & State, Error Handling; Medium)
- **[S2]** `paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md:328`. The F-6 status line says `claimStageRewards` guards against a stale save's bad names. Its names come from the shipped `questDefinitions`, not from the save. Reword so the stale-save reason covers only `completeMission`. (Spec Compliance; Medium)
- **[S3]** `tests/unit/multi-step-commits-check-first.test.js:58`. A bare `.toThrow()` would pass on any early throw. Pin the message with `.toThrow(/nobody_here/)`, as the sibling test at line 35 does. (Logic & Correctness; Medium)
- **[S4]** `src/game/state/managers/mission.js:188-192` `completeMission`. The new faction-name pre-check is a fourth hand copy of the rule in `danger.js:311,328,358`. If the copies drift, either the pre-check lets through a name `modifyFactionRep` rejects after the splice, or it rejects a valid name. Fix: share one `assertFaction`/`isValidFaction`. (Contract & Integration; Medium)
- **[S5]** `src/game/state/managers/quest-manager.js:99-106` `ensureQuestState`. Its create branch doesn't call `markDirty()`, unlike `ensureNPCState`. Impact is near zero, because `registerQuest` seeds every record. Add the call for symmetry, or note in the F-20 status why it isn't needed. (Spec Compliance; Medium)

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
- **[OOSS1]** `src/game/state/managers/mission.js:407-430` `failMission`. It removes the job from `active`, adds it to `failed` and removes its cargo, then applies `penalties.failure` rep and faction changes. Those throw on an unknown NPC or faction name, as from a stale save. Abandon then skips the board ban, the Cole handling, the `MISSIONS_CHANGED` emit and `markDirty`; a deadline batch stops partway. The same code is on main. F-6 closed the worse half-write in `completeMission`, but this one was already reachable. Fix: check penalty names before the first write, and share that check with `completeMission`. (Error Handling; Medium) — backlog id: `abb08a38`

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (1); Error Handling & Edge Cases: findings (2); Contract & Integration: findings (3); Concurrency & State: findings (1); Security: bailed: no-boundary (both partitions); Spec Compliance: findings (3). Large diff: 2 instances per lens (12 dispatches). Partition A was `src/game/**`; partition B was `src/features`, `src/hooks`, `src/error-reporting.js`, tests, docs and `paad`.
- **Scope:** 97 changed files plus adjacent files traced by grepping the changed symbols: `src/game/constants.js`, `src/game/data/dialogue/tanaka-dialogue.js`, `src/game/data/dialogue/captain-vasquez.js` (`getQuestState`/`claimStageRewards` callers), `src/game/state/managers/ship.js` (mission cargo removal), `src/hooks/useQuestActions.js`, `src/hooks/useMissionActions.js`, `src/features/missions/MissionCompleteNotifier.jsx` (`getQuestState`/`completeMission` callers).
- **Raw findings:** 10 (before verification)
- **Verified findings:** 7 (after verification)
- **Filtered out:** 3. All were duplicates merged into I1 (×2) and S1.
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). Per `paad/config/paad.md`, it is also recorded in `docs/backlog.md`.
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** paad/architecture-reviews/2026-12-06-tramp-freighter-architecture-report.md (F-14, F-9, F-5, F-20, F-6), recent commit messages, paad/logs/rethink.md, branch name
- **Verifier warnings:** none
