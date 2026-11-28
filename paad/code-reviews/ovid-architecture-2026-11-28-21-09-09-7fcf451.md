# Agentic Code Review: ovid/architecture

* **Date:** 2026-11-28 21:09:09
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** 7fcf451879150814e7cd28343bff64dd7b9f34ff
* **Files changed:** 148 | **Lines changed:** +1689 / -975
* **Diff size category:** Large

## Executive Summary

Overall, the F-5 read-only-view work holds up: 12 specialists across 6 lenses traced writes through views, Proxy behaviour, save serialisation, view caching and event ordering, and found them sound. The full suite passes (4948 tests). It has two real regressions, though. The worst is Critical: a mission accepted from a reopened Mission Board stores read-only proxies in live `missions.active`, so the next passenger-satisfaction change throws during jumps or encounter resolution. Separately, the stage-5 `range_extender` quest reward is no longer installed. Confidence is high on both: each was reproduced by a probe, and the first was found independently by three specialists.

## Critical Issues

### [C1] Accepting a mission from a reopened Mission Board stores read-only views in `missions.active`; passenger-satisfaction writes then throw
- **File:** `src/game/state/managers/mission.js:58-65` (`acceptMission`). The cause is `src/game/state/game-coordinator.js:806-810` (`getState` now returns `readOnlyView(this.state)`).
- **Bug:** `useGameEvent` (`src/hooks/useGameEvent.js:33-36`) seeds its state from `game.getState()`, so for `MISSIONS_CHANGED` every `missions.board[i]` is a Proxy. `MissionBoardPanel` calls `refreshMissionBoard()` on mount. When the board was already generated today, that function returns early without emitting (`mission.js:436-439`), so the panel keeps the proxied board. `handleAccept` passes a proxy to `acceptMission`, whose shallow `{ ...mission, ... }` copies the nested proxies (`passenger`, `requirements`, `rewards`, `missionCargo`, `destination`) into the raw active list. The next `mission.passenger.satisfaction = ...` (`mission.js:282`, `:293`) throws `TypeError: Game state is read-only here`.
- **Impact:** This is a runtime crash in a gameplay path. `OutcomeManager.applyRewards` and `applyCosts` (`outcome.js:59`, `:146`) call `modifyAllPassengerSatisfaction`, so an encounter applies only some of its effects, throws before `markDirty`, and the resolution crashes. The poisoned state persists until a save/load round trip. No test covers it, because test fixtures write `game.state` directly. This is the same leak this branch fixed for cargo stacks in `updateCargo`; missions were missed.
- **Suggested fix:** In `acceptMission`, deep-copy the argument with `JSON.parse(JSON.stringify(mission))` and spread the copy. Missions are JSON-safe because saves serialise them, and `structuredClone` throws on Proxies. Add a test that accepts `game.getState().missions.board[0]` and then calls `updatePassengerSatisfaction`.
- **Pushback (2026-11-28):** The original fix, looking the mission up by id in the raw board, was rejected. 18 test files pass missions that were never on the board, so a lookup with no fallback breaks them, and a fallback to the argument keeps the leak open. An audit of every `push` and spread site in `src/game/state/managers/` found that `acceptMission` is the only action that stores an object a caller passed in, so no unwrap helper is needed.
- **Confidence:** High (85)
- **Found by:** Contract & Integration-A, Error Handling-B, Concurrency-A (`claude-opus-5-5`). Contract-A reproduced the throw with a vite-node probe.

## Important Issues

### [I1] Tanaka stage-5 reward `range_extender` is silently not installed
- **File:** `src/game/state/game-coordinator.js:468` (`addShipUpgrade: (upgrade) => this.shipManager.addUpgrade(upgrade)`), with `src/game/state/managers/ship.js:186-192`
- **Bug:** Quest rewards now go through `ShipManager.addUpgrade`, which looks only in `SHIP_CONFIG.UPGRADES`. `range_extender` (`quest-definitions.js:82`) exists only in `SHIP_CONFIG.QUEST_UPGRADES` (`constants.js:420`), so the call returns `{success:false, reason:'Unknown upgrade'}`. `QuestManager._applyRewards` (`quest-manager.js:134-136`) ignores that result. On main, the closure pushed any id.
- **Impact:** After stage 5, `ship.upgrades` and the save don't include the upgrade Tanaka's dialogue says the player has, and `HAS_UPGRADE range_extender` (`event-conditions.js:102`) can never be met. The only test, `slice-owner-writes.test.js:192-199`, covers `advanced_sensors`, which is in `UPGRADES`.
- **Suggested fix:** In `addUpgrade`, use the existing `getUpgradeDefinition(upgradeId)` (`ship.js:169-174`), which checks both tables. Add a `range_extender` reward test, and update the "dev admin only" docstring.
- **Confidence:** High (92)
- **Found by:** Logic & Correctness-A, Spec Compliance-B (`claude-opus-5-5`). Reproduced with a scratch vitest file.

## Suggestions

- [S1] `game-coordinator.js:999-1001` (`getActiveEventForSystem`) and `:1729-1731` (`getCompletableMissions`) still return live records, although `DEVELOPMENT.md:120` says every facade getter returns a read-only view. Wrap both in `readOnlyView` and add seeded fixtures to `state-root-read-only.test.js`. Found by Spec Compliance-A (72).
- [S2] `tests/unit/state-root-read-only.test.js:112-133`: `BaseManager.readOnlyGetters` already wraps every `get*` capability, so this test would still pass if `readState` (`game-coordinator.js:85`) went back to returning raw state. That makes the F-5 Status reason's "shown to fail on a raw wiring" stale. Test the raw capabilities passed to the constructors, or reword the Status reason. Found by Spec Compliance-A (75).
- [S3] `DEVELOPMENT.md:206` says a manager "writes only through `getOwnState`", but StateManager, NavigationManager, DangerManager and TradingManager also write through setter capabilities. DebtManager's `getOwnState` (`game-coordinator.js:518-521`) still includes `debt`, which StateManager now owns, and a write to it would be silently lost. Reword the doc: "A manager writes its own slice through `getOwnState`, and other slices only through their owners' setter capabilities." Leave `getOwnState` unchanged, because `DebtManager.getDebt()` (`debt.js:34-36`) reads `debt` from it, and nothing writes it. Found by Logic & Correctness-A (62). *Pushback (2026-11-28): the optional "drop `debt` from `getOwnState`" fix was rejected because it would make `getDebt()` return `undefined`.*

## Review Metadata

- **Agents dispatched:** Logic & Correctness: findings (2: A=2, B=0) · Error Handling & Edge Cases: findings (1: A=0, B=1) · Contract & Integration: findings (1: A=1, B=0) · Concurrency & State: findings (1: A=1, B=0) · Security: bailed: no-boundary (A and B) · Spec Compliance: findings (3: A=2, B=1). Large diff, so each lens ran as 2 instances (12 dispatches). Partition A: read-only-view.js, capabilities.js, game-coordinator.js, base-manager.js, state.js, ship.js, trading.js, outcome.js, save-load.js, DEVELOPMENT.md and their tests. Partition B: npc.js, danger.js, dialogue.js, event-engine.js, info-broker.js, navigation.js, repair.js, game-dialogue.js, game-navigation.js, yumi-tanaka.js, adjacent files and the remaining test rewrites.
- **Scope:** the 148 changed files, plus these adjacent files, traced from callers and callees of the new owner methods and of the getters now returning views: `src/game/state/managers/{events,quest-manager,mission,encounter-trigger,initialization,debt,achievements}.js`, `src/game/game-information-broker.js`, `src/game/engine/wormholes.js`, `src/features/dev-admin/DevAdminPanel.jsx`, `src/features/endgame/EndCredits.jsx`, `src/hooks/useGameEvent.js`, `src/App.jsx`
- **Raw findings:** 8 (before verification)
- **Verified findings:** 5 (after verification)
- **Filtered out:** 3 (duplicates merged: three reports of the mission-view leak became C1, and two reports of the range_extender regression became I1; no false positives rejected)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** paad/architecture-reviews/2026-11-27-tramp-freighter-architecture-report.md ([F-5] Status reason), recent commit messages (ea67ad39..7fcf4518), branch name, docs/backlog.md diff
- **Verifier warnings:** none
