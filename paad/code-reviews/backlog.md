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

## `9b180fd9` — Return Fire and hidden-cargo previews put a job title after a second colon in six languages
- **File (at first sighting):** `src/i18n/locales/en/danger.js:50`
- **Symbol:** `danger.combat.returnFireFailureJobs`
- **Bug class:** Logic
- **Description:**
```text
danger.combat.returnFireFailureJobs and danger.inspection.hiddenPenalty end in "jobs failed: {jobs}", and a job title has a colon of its own: "jobs failed: Cargo Run: Ore to Sirius". Same in de, es, fr, pt-BR, and zh-Hans. The result screen uses a dash. In hiddenPenalty the debt clause also follows the last job's cost, though the debt comes from the fine.
```
- **Suggested fix:**
```text
In every catalog, write "; jobs failed — {jobs}" with the language's own dash and semicolon spacing, and in hiddenPenalty move the hasDebt clause to just after the fine. Add both keys to BESIDE_COLON in tests/unit/i18n-catalogs.test.js, and update the three tests that pin "jobs failed:". Do it together with the Indonesian lines, or the check fails.
```
- **Confidence:** Medium
- **Found by:** Logic & Correctness, Error Handling & Edge Cases (`claude-opus-5-6`)
- **First seen:** 2026-12-28 on branch `ovid/indonesian` at `d6c3e6c2`
- **Last seen:** 2026-12-28 on branch `ovid/indonesian` at `d6c3e6c2`
- **Severity:** Suggestion
