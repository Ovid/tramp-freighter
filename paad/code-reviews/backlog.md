# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---


## `137669b8` — Economic events, intel price noise and paid rumours ignore the per-game seed
- **File (at first sighting):** `src/game/game-events.js:76`
- **Symbol:** `EconomicEventsSystem.updateEvents`
- **Bug class:** Logic
- **Description:** Economic event trigger (game-events.js:76 `event_${type}_${system}_${day}`), event duration (game-events.js:147 `duration_${id}`), intel price manipulation (game-information-broker.js:84 `intel_${system}_${day}`) and paid rumours (game-information-broker.js:163 `rumor_${day}_${count}`) seed SeededRandom from day/system only, not `state.meta.seed`. Every new game gets the same economic events, durations, intel noise and rumours on a given day. Tanaka research-supply flavour (tanaka-dialogue.js:618) likewise.
- **Suggested fix:** Pass the game seed into EconomicEventsSystem.updateEvents/createEvent and the InformationBroker intel/rumour generation; wrap each seed string in `withGameSeed(state.meta.seed, ...)`. An empty seed keeps old saves' rolls. Or comment the call sites if a shared economy is intended.
- **Confidence:** Medium
- **Found by:** Logic & Correctness, Contract & Integration, Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Last seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Severity:** Suggestion

