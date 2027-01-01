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

## `5e3f32b9` — Test setup gives each language 5 seconds to load, so a very busy machine fails test files with nothing wrong
- **File (at first sighting):** `tests/setup.js:33`
- **Symbol:** `<file-scope>`
- **Bug class:** Logic
- **Description:**
```text
The setup loop awaits setLocale(code) for every language. Each first load races LANGUAGE_TIMEOUT_MS (5000), a limit meant for players' downloads. When importing a catalog takes longer, the top-level await throws and the whole file fails with "Download timed out" and "(0 test)". Seen once, at a load average of about 49. Cutting the limit to 20 ms reproduces it.
```
- **Suggested fix:**
```text
Before the loop in tests/setup.js, await every loader in CATALOG_LOADERS (src/i18n/catalog-loaders.js) with Promise.all. The modules are then cached, and setLocale resolves well inside the limit. Tried in a scratch copy with the limit at 20 ms: the failing files passed. Don't raise LANGUAGE_TIMEOUT_MS, which is a game setting.
```
- **Confidence:** Medium
- **Found by:** Logic & Correctness (`claude-opus-5-6`)
- **First seen:** 2027-01-01 on branch `ovid/test-roadmap` at `6ca3bd51`
- **Last seen:** 2027-01-01 on branch `ovid/test-roadmap` at `6ca3bd51`
- **Severity:** Suggestion
