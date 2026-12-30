# Architecture Report — tramp-freighter

* **Date:** 2026-12-30
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Commit:** 9c4469594374e0bd294727455d93898877daa03b
* **Languages:** JavaScript (ES modules, JSDoc checked by `tsc` with `strict`), React 18, Three.js 0.188, Vite, Vitest + fast-check
* **Key directories:** `src/game/state/` (coordinator, save pipeline), `src/game/state/managers/` (domain managers), `src/game/` (calculators, constants, data, star map engine), `src/features/` (panels), `src/hooks/`, `src/components/`, `src/i18n/`, `src/sound/`
* **Scope:** full repository

## Repo Overview

Tramp Freighter Blues is a single-player space-trading game that runs in the browser. It has no backend, and saves are kept in `localStorage`. `src/` holds about 300 source files that are not stylesheets or translation catalogs, plus catalogs for 8 languages. `tests/` holds about 1,000 files. `GameCoordinator` is an imperative facade over 31 managers; React reads through event hooks and getters, and writes by calling its methods.

This is the second report of the day. The first, `2026-12-30-tramp-freighter-architecture-report.md`, reviewed `582e7d3e`, and its flaws have since been worked. It is kept because it records what became of each one. This run looked hardest at the code changed since then.

The developer asked for flaws that should be addressed, and nothing found just to be found. One flaw meets that bar, so this report has far fewer than the template's usual 10 to 25.

## Strengths

### [S-1] A quote and its action share one calculation
- **Category:** S6 Consistent API contracts
- **Impact:** High
- **Explanation:** A jump checks itself with the same preview the player saw, and a payment starts from its own quote. In 600 random games, a specialist found no quote that differed from the charge.
- **Evidence:** `src/game/state/managers/navigation.js:127` (`previewJump`, reused at `:224`) and `:198` (`#wearAfter`); `src/game/state/managers/debt.js:308` (`quotePayment`, reused at `:380`)
- **Found by:** Integration & Data

### [S-2] A save works at any point, and a new kind of encounter can't skip validation
- **Category:** S12 Resilience patterns (also S10)
- **Impact:** High
- **Explanation:** Random play made about 152,000 save and load round trips, and no valid save was found to be rejected. In a separate run, 1,178 open encounters were saved, loaded, and then resolved. The table of encounter checks is typed by the encounter union, so a missing kind fails the type check.
- **Evidence:** `src/game/state/save-structure.js:58`, excerpt: "const ENCOUNTER_CHECKS = {"; `:563` (`OPTIONAL_SAVE_FIELDS`). In 92 of those loads there was no game to load and no error. That fits hard-mode deaths, which delete the save; this was inferred, not traced case by case.
- **Found by:** Integration & Data, Structure & Boundaries, Security & Code Quality

### [S-3] A failed write never discards the newer game
- **Category:** S7 Robust error handling (also S12)
- **Impact:** High
- **Explanation:** A failed save stays pending. Continue writes unsaved changes first, and if that write fails it keeps the game in memory and doesn't load the older save.
- **Evidence:** `src/game/state/managers/save-load.js:236-239` (`loadGame`), excerpt: "if (this._isDirty) return this.capabilities.getState();"
- **Found by:** Error Handling & Observability, Integration & Data

### [S-4] Actions that advance time are all or nothing, and run in a stated order
- **Category:** S12 Resilience patterns (also S3)
- **Impact:** High
- **Explanation:** A loss is saved, or a dead captain's save deleted, only after the undoable work ends. Encounter and story checks run at points the caller names, so none sees a half-finished jump. The undo was read, not tested with injected errors.
- **Evidence:** `src/game/state/game-coordinator.js:940` (`_undoIfThrows`), `:2185` (`_commitLoss`); `src/game/state/managers/encounter-trigger.js:120, 137, 156`
- **Found by:** Integration & Data, Coupling & Dependencies

### [S-5] A new game keeps nothing from the last one
- **Category:** S13 Domain modeling strength (also S1)
- **Impact:** High
- **Explanation:** Game state is one replaceable object, and the one manager that caches per-game data is cleared on every start and load. After 20 random careers, a new game's state matched one from a fresh coordinator.
- **Evidence:** `src/game/state/game-coordinator.js:816` (`initNewGame`), `:902` (`_registerEventEngine`)
- **Found by:** Structure & Boundaries

### [S-6] The game owns an encounter, its phase, and its routing
- **Category:** S1 Clear modular boundaries (also S3)
- **Impact:** High
- **Explanation:** React only picks the panel. That is why the encounter panels could leave `App.jsx` without a change in behavior.
- **Evidence:** `src/game/state/managers/danger.js:594` (`_routeChoice`); `src/features/danger/EncounterScreen.jsx`
- **Found by:** Structure & Boundaries

### [S-7] Dependency direction is enforced, and the lint rules are themselves tested
- **Category:** S4 Dependency direction is stable (also S5, S11)
- **Impact:** High
- **Explanation:** There are no import cycles, and the files added today get every rule meant for them.
- **Evidence:** `eslint.config.mjs:87` (`UI_IN_GAME`); `no-import-cycles.test.js` and `lint-locks.test.js` pass
- **Found by:** Coupling & Dependencies, Security & Code Quality

### [S-8] Each getter's refresh events sit beside it, and a test checks the list
- **Category:** S3 Loose coupling
- **Impact:** Medium
- **Explanation:** Components need not know what a getter reads. The test records what each getter really reads and compares it with the list.
- **Evidence:** `tests/unit/event-lists-cover-reads.test.js` passes; the `*_EVENTS` lists in `src/game/state/managers/`
- **Found by:** Coupling & Dependencies

### [S-9] Stalled downloads and lost graphics contexts become ordinary failures
- **Category:** S8 Observability present (also S7)
- **Impact:** Medium
- **Explanation:** Languages and 3D stations share one stall check. Each station failure is logged once and brings the painting back. A lost map context reaches the error screen, which offers a way out.
- **Evidence:** `src/download.js:16` (`rejectIfStalled`); `src/features/station-3d/station-show.js:144` (`giveUp`); `src/features/navigation/StarMapCanvas.jsx:493`
- **Found by:** Error Handling & Observability

## Flaws/Risks

### [F-1] A failed engine repair does exactly what a successful one does
- **Category:** 24 Inconsistent API contracts (the nearest fit: the result says "failed", and the state it produces is the same as for success)
- **Impact:** Medium
- **Explanation:** Emergency Restart and Jury-Rig show a chance of success, but both outcomes cost the same and leave the same state. The chance changes only the message and the Success or Failure label. After a failure, the game says the ship is still stranded, in all eight languages, and it isn't.
- **Failure scenario:** The engine fails at 25% condition. The player picks Emergency Restart and reads "Emergency restart failed. Engine condition worsened and you remain stranded." The panel closes, and the next jump works at once. Reproduced through the real coordinator, comparing the whole state before and after:

| Choice | Chance shown | Engine after success | Engine after failure | Next jump after a failure |
|---|---|---|---|---|
| Emergency Restart | 50% | 25 → 15 | 25 → 15 | works |
| Jury-Rig | 75% | 25 → 20 | 25 → 20 | works |

- **Also:** Emergency Restart is never better than Jury-Rig. It has a lower chance and twice the wear, and neither costs credits or days. A player who believes the text may pay ₡10,000 and two days for Call for Help to avoid being stranded, which can't happen.
- **Evidence:** `src/game/state/managers/mechanical-failure.js:244` (`resolveEmergencyRestart`) and `:275` (`resolveJuryRig`); both branches of the first return "costs: emergencyRestartCosts(), rewards: {},". Text: `src/i18n/locales/en/game-ship.js:86, 92`, and `danger.js:262`, excerpt: "The ship is stranded until repairs are completed." Only display code reads `success` for these choices.
- **History:** The behavior dates from the first version (`a2b11430`, 2025-12-29). Equal wear is deliberate (`src/game/constants/danger.js:231`). `docs/specs/danger-system/requirements.md:137-141` says that an engine failure "SHALL strand the player", but not what a failed repair does. No backlog entry or decision covers it. `116f2aa0` fixed the same kind of mismatch in Call for Help today.
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** A failed repair leaves the ship adrift for 2 days before the engine runs, and a Jury-Rig takes 1 day even when it works. The chance now decides something, and Emergency Restart is the quicker gamble: 1 day and 10 wear on average, against 1.5 days and 5 wear. The cards and outcomes name the days in all eight languages.
- **Status date:** 2026-12-30 21:34 UTC
- **Status commit:** 2d604739

## Coverage Checklist

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Not observed | — |
| 2 | God object | Not observed | — |
| 3 | Tight coupling | Not observed | — |
| 4 | High/unstable dependencies | Not observed (known case in the backlog) | — |
| 5 | Circular dependencies | Not observed | — |
| 6 | Leaky abstractions | Not observed | — |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Not observed | — |
| 10 | Feature envy / anemic domain model | Not observed | — |
| 11 | Low cohesion | Not observed | — |
| 12 | Hidden side effects | Not observed | — |
| 13 | Inconsistent boundaries | Not observed | — |
| 14 | Distributed monolith | Not applicable (client-only app) | — |
| 15 | Chatty service calls | Not applicable (client-only app) | — |
| 16 | Synchronous-only integration | Not applicable (client-only app) | — |
| 17 | No clear ownership of data | Not observed | — |
| 18 | Shared database across services | Not applicable (client-only app) | — |
| 19 | Lack of idempotency | Not observed | — |
| 20 | Weak error handling strategy | Not observed | — |
| 21 | No observability plan | Not observed | — |
| 22 | Configuration sprawl | Not observed | — |
| 23 | Dependency injection misuse | Not observed | — |
| 24 | Inconsistent API contracts | Observed | #F-1 |
| 25 | Business logic in the UI | Not observed | — |
| 26 | Poor transactional boundaries | Not observed | — |
| 27 | Temporal coupling | Not observed | — |
| 28 | Magic numbers/strings everywhere | Not observed (known case in the backlog) | — |
| 29 | "Utility" dumping ground | Not observed | — |
| 30 | Security as an afterthought | Not observed | — |
| 31 | Dead code / unused dependencies | Not observed | — |
| 32 | Missing or inadequate test coverage for critical paths | Not observed (small gaps, below the bar) | — |
| 33 | Hard-coded credentials or secrets in source | Not observed | — |
| 34 | Inconsistent error/logging conventions | Not observed | — |

"Not observed" means that nothing new met the bar. Flaws already in the backlog, or accepted in earlier reports, were not listed again.

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-5, #S-6 |
| S2 | High cohesion | Not observed as a separate finding | — |
| S3 | Loose coupling | Observed | #S-4, #S-6, #S-8 |
| S4 | Dependency direction is stable | Observed | #S-7 |
| S5 | Dependency management hygiene | Observed | #S-7 |
| S6 | Consistent API contracts | Observed | #S-1 |
| S7 | Robust error handling | Observed | #S-3, #S-9 |
| S8 | Observability present | Observed | #S-9 |
| S9 | Configuration discipline | Not observed as a separate finding | — |
| S10 | Security built-in | Observed | #S-2 |
| S11 | Testability & coverage | Observed | #S-7 |
| S12 | Resilience patterns | Observed | #S-2, #S-3, #S-4 |
| S13 | Domain modeling strength | Observed | #S-5 |
| S14 | Simple, pragmatic abstractions | Not observed as a separate finding | — |

## Hotspots

1. `src/game/state/managers/mechanical-failure.js`: the only flaw (F-1), and the subject of two fixes earlier today.
2. `src/game/state/save-structure.js` and `src/game/state/managers/save-load.js`: a strong core to protect (S-2, S-3).
3. `src/game/state/game-coordinator.js`: the undo and the loss commit depend on their order (S-4).

## Next Questions

1. Is a failed engine repair meant to strand the player (F-1)?
2. What is Emergency Restart for, when Jury-Rig is better on both numbers (F-1)?

## Analysis Metadata

- **Agents dispatched:** Structure & Boundaries (flaw types 1, 2, 9, 10, 11, 13, 29; S1, S2, S13, S14); Coupling & Dependencies (3–8, 23, 27; S3–S5); Integration & Data (14–19, 24, 26; S6, S12); Error Handling & Observability (12, 20–22, 25, 28, 34; S7–S9); Security & Code Quality (30–33; S10, S11); and one Verifier. All ran as `paad:paad-analyst` and were read-only on the repository.
- **Scope:** full repository, medium size, so one instance of each specialist. Most attention went to the changes since `582e7d3e`.
- **Raw findings:** 18 (15 strengths, 3 flaws)
- **Verified findings:** 10 (9 strengths, 1 flaw)
- **Filtered out:** 8 (6 strengths merged or dropped, 2 flaws dropped)
- **Flaws dropped, though their facts are true:**
  - A story met on a jump opens over the flight animation, while an encounter waits. The stories read as scenes in flight, and no state goes wrong.
  - No test covers the time limit on the 3D renderer's own download, the after-credits Close on a crashed station, or some focus calls in `usePageForView.js`. All of them work today.
- **By impact:** 7 high, 2 medium, 0 low among strengths; 0 high, 1 medium, 0 low among flaws
- **Limits:** "reproduced" means run against the real game outside a browser. Nothing was checked in a browser, and `make all` was not run. The translation text (apart from F-1), stylesheets, and Python station scripts were not reviewed.
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/adrs/, docs/backlog.md, the first report of 2026-12-30, paad/config/paad.md, paad/config/agentic-architecture.md
