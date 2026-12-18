# Agentic Code Review: ovid/event-price-balance

* **Date:** 2026-12-18 07:49:53
* **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
* **PAAD version:** 2.1.0
* **Branch:** ovid/event-price-balance -> main
* **Commit:** 6424e374ca24508ed656256aec2ee44079d2b64a
* **Files changed:** 73 | **Lines changed:** +1159 / -568 (review artifacts under `paad/` excluded)
* **Diff size category:** Large

## Executive Summary

This is the third pass over the branch, after the fixes for the review at 1e2cb6f2. Reviewers confirmed those fixes in the code: S1 and S2 (Collect Payment and held Escape), S3 and S4 (restricted goods counted once per good), and S9 (the French evasive-chance label). Their targeted test runs all passed. The game code, UI and translations have no verified bugs. The only findings are two Suggestions in the danger-system design spec, which this branch rewrote in 6424e374.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `.kiro/specs/danger-system/design.md:273, 303`: Properties 3 and 8 still name `FACTION_MODIFIERS` and `AUTHORITY_INSPECTION_SCALE`. The branch deleted the config block that defined them, and the spec now points readers to `src/game/constants.js`, which has neither name. Use `DANGER_CONFIG.FACTION_REPUTATION_SCALES` and its `OUTLAW_PIRATE_REDUCTION_SCALE` / `AUTHORITY_INSPECTION_REDUCTION_SCALE` keys (`constants.js:971-975`). New (lines promoted: caused by the block's removal). High. Spec Compliance (`claude-opus-5-5`).
- **[S2]** `.kiro/specs/danger-system/design.md:236-237`: the new text says "This spec does not copy them, so balance changes need no edit here", but the Correctness Properties below still give the tuning values (zone odds, fines, the 60% flee chance). This same branch had to edit Properties 5 and 7 for balance changes. Either write the properties in terms of the constants, or say they give current values and must be updated with them. New. Medium. Spec Compliance (`claude-opus-5-5`).

## Review Metadata

- **Agents dispatched:** Large diff, so each lens ran as two instances (A: game logic, specs, docs and their tests; B: UI, hooks, i18n and their tests), plus one language reviewer. 13 dispatches.
  - Logic & Correctness: findings (1: A 0, B 1)
  - Error Handling & Edge Cases: findings (0)
  - Contract & Integration: findings (0)
  - Concurrency & State: findings (0)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (2: A 2, B 0)
  - Language (fr): findings (1). It read the entries this diff changed.
- **Partitioning:**
  - A: `src/game`, `.kiro/specs/danger-system`, `docs`, `notes`, `uat`, `tests/fixtures`, `tests/property`, `tests/test-utils.js`, and the game-side unit tests.
  - B: `src/components`, `src/features`, `src/hooks`, `src/i18n/locales`, `tests/integration`, and the UI unit tests.
- **Scope:** 73 changed files, plus adjacent files traced from symbols in the diff:
  - `src/hooks/useFocusTrap.js`, `src/hooks/useClickOutside.js`, `src/features/station/StationMenu.jsx`, `src/features/station/PanelContainer.jsx`: Escape and focus handling.
  - `src/game/state/managers/danger.js`, `src/hooks/useDangerZone.js`, `src/features/cargo/CargoManifestPanel.jsx`, `src/features/danger/dangerDisplayUtils.js`: other users of the `danger-utils.js` helpers and the inspection chance.
  - `src/game/data/cole-missions.js`, `src/game/utils/wormhole-graph.js`, `src/game/state/managers/navigation.js`, `src/game/state/managers/outcome.js`, `src/features/narrative/NarrativeEventPanel.jsx`: favor destinations and outcome application.
  - `src/game/game-information-broker.js`, `src/game/state/managers/trading.js`: callers of `calculatePrice`.
  - `src/game/event-names.js`, `src/game/state/game-state.d.ts`.
- **Test runs (by reviewers, read-only):** `npm run typecheck` passes. Targeted files in both partitions pass, among them `inspection-flee-costs`, `cole-favor-missions`, `cole-favor-offer`, `inspection-outcomes` property, `game-trading`, `MissionCompleteNotifier`, `modal-component`, `system-panel-escape`, `system-panel-danger-warning` integration and `inspection-flee-preview`. The full suite and `make all` were not run.
- **Raw findings:** 4 (before verification)
- **Verified findings:** 2 (after verification)
- **Filtered out:** 2. Reasons are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** commit messages (26), .kiro/specs/danger-system/, docs/plans/2026-12-01-cole-favors-and-tier-6-art-design.md, docs/plans/2026-03-12-economic-events-redesign-design.md, docs/plans/2026-12-15-i18n-design.md, docs/backlog.md, the prior reviews at cba4f337 and 1e2cb6f2. No PR is open.
- **Verifier warnings:** none
