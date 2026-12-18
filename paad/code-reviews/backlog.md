# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---



## `d95fbb21` — Coordinator and NavigationSystem take their lane maps separately; nothing checks they match
- **File (at first sighting):** `src/game/state/game-coordinator.js:90`
- **Symbol:** `GameCoordinator.constructor`
- **Bug class:** Spec Compliance
- **Description:** GameCoordinator receives starData/wormholeData and, separately, a NavigationSystem built by the caller from its own arrays (main.jsx:28-30, tests/test-utils.js createRealGame). Jumps, validateJump, getConnectedSystems, route indicators and Info Broker connected-system intel read the NavigationSystem graph; favors, rumors and economic events read the coordinator's wormholeData. Nothing asserts the two maps are the same arrays. No player impact today: production passes the same arrays.
- **Suggested fix:** Have the coordinator build its default NavigationSystem from this.starData/this.wormholeData, or assert that an injected one was built from the same arrays.
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-18 on branch `ovid/architecture` at `989be5d5`
- **Last seen:** 2026-12-18 on branch `ovid/architecture` at `989be5d5`
- **Severity:** Suggestion
