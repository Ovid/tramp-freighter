# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `df5da7bc` — The "daily" economic event chance is rolled once per jump, not once per day
- **File (at first sighting):** `src/game/state/managers/time.js:49`
- **Symbol:** `TimeManager.updateTime`
- **Bug class:** Logic
- **Description:**
```text
updateTime(newDays) calls rollEconomicEvents(newDays) once however many days passed, and jumps and delays advance several days in one call. The chance is documented as "Daily chance per eligible system", and updateEvents says "Call it once a day". So events depend on jump length: at the 2026-12-25 chances, daily rolls give about 193 mining strikes per 300 days, and one roll every 4 days about 50. The chances were tuned with per-jump rolls.
```
- **Suggested fix:**
```text
Roll each day from oldDays + 1 to newDays, then lower the chances with make balance. Do it together with the one-event-per-type break in updateEvents, so the retune happens once. If per-jump rolling is intended, correct the two comments instead.
```
- **Confidence:** High
- **Found by:** Logic & Correctness (`claude-opus-5-6`)
- **First seen:** 2026-12-25 on branch `ovid/uat` at `e95cfb48`
- **Last seen:** 2026-12-25 on branch `ovid/uat` at `e95cfb48`
- **Severity:** Suggestion

## `cad75316` — The docs say the star map's scene effect has empty deps and that its loop never sets React state
- **File (at first sighting):** `DEVELOPMENT.md:311`
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Description:**
```text
DEVELOPMENT.md (lines 311 and 772) and CLAUDE.md (line 64) say the Three.js scene is built in an empty-deps useEffect. The deps in StarMapCanvas.jsx are [game, starData], and in MatrixSphere.jsx [map, failed]. DEVELOPMENT.md line 317 also says the animation loop never sets React state, but animate() calls setFrameError so that a failed frame reaches the ErrorBoundary. Someone following the docs could remove that call and hide frame errors.
```
- **Suggested fix:**
```text
Say that the effect's deps are the game and its star data, which don't change during a mount, and that the loop sets React state only to report a failed frame. Correct DEVELOPMENT.md lines 311, 317, and 772, and CLAUDE.md line 64.
```
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-30 on branch `ovid/three-js-upgrade` at `0832b15f`
- **Last seen:** 2026-12-30 on branch `ovid/three-js-upgrade` at `0832b15f`
- **Severity:** Suggestion
