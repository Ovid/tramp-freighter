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

## `1cff4733` — Holding Space on a dropdown picks an option and makes the list flicker
- **File (at first sighting):** `src/components/CustomSelect.jsx:171`
- **Symbol:** `CustomSelect.handleKeyDown`
- **Bug class:** Concurrency
- **Description:**
```text
The first Space keydown opens the list, its first repeat picks the focused option and closes it, and the next opens it again. Most dropdowns re-pick their current value, so the list only flickers. Find Star has no value, so it would select the first star; with a mouse or trackpad its filter box takes the focus and ignores Space, so that needs a keyboard on a touch device. The app-wide filter in first-click.js drops only a held Enter.
```
- **Suggested fix:**
```text
At the top of handleKeyDown, for a Space keydown with e.repeat, call preventDefault() and return. Tested on a copy. Don't widen the filter in first-click.js: a test requires other held keys to pass.
```
- **Confidence:** High
- **Found by:** Concurrency & State (`claude-opus-5-6`)
- **First seen:** 2026-12-25 on branch `ovid/architecture` at `26082d35`
- **Last seen:** 2026-12-25 on branch `ovid/architecture` at `26082d35`
- **Severity:** Suggestion
