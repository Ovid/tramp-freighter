# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---


## `d5e38345` — dock() has no game-side gate for a stationless system or a jump in progress
- **File (at first sighting):** `src/game/state/managers/navigation.js:221`
- **Symbol:** `NavigationManager.dock`
- **Bug class:** Logic
- **Description:** NavigationManager.dock() refuses only when an encounter is open. The station check (currentSystem.st > 0) and the no-jump-in-progress check live only in QuickAccessButtons.jsx (canDock, isAnimationRunning). Any other caller of game.dock() sets player.docked, which now unlocks every station action gated by game.nav.notDocked. GameCoordinator.dock() adds no gate either.
- **Suggested fix:** Refuse in NavigationManager.dock() when the current system has no station, and in GameCoordinator.dock() while isJumping(), each with a catalog key in en and fr. Add a check-matches-action case.
- **Confidence:** Medium
- **Found by:** Logic & Correctness, Concurrency & State (`claude-opus-5-5`)
- **First seen:** 2026-12-20 on branch `ovid/architecture` at `0c4c1f6e`
- **Last seen:** 2026-12-20 on branch `ovid/architecture` at `0c4c1f6e`
- **Severity:** Suggestion
