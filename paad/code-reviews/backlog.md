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

## `e214c6ac` — The game does not start on the oldest browsers AGENTS.md lists, because isLocale calls Object.hasOwn
- **File (at first sighting):** `src/i18n/index.js:55`
- **Symbol:** `isLocale`
- **Bug class:** Error Handling
- **Description:**
```text
isLocale() calls Object.hasOwn, which Firefox 88-91, Chrome 90-92 and Safari 14-15.3 lack, and nothing polyfills it. For a player whose stored or browser language the game has, it throws in readStoredLocale(), and again in the catch, so initLocale() rejects. main.jsx awaits it outside its try, so the page stays blank, without the boot failure screen. AGENTS.md lists Chrome 90+, Firefox 88+ and Safari 14+.
```
- **Suggested fix:**
```text
Use Object.prototype.hasOwnProperty.call in isLocale and getCaptainForm, or raise the browser floor in AGENTS.md. Other code also calls Array.prototype.at and structuredClone, so the working floor is about Chrome 98, Firefox 94 and Safari 15.4.
```
- **Confidence:** Medium
- **Found by:** Error Handling & Edge Cases (`claude-opus-5-6`)
- **First seen:** 2026-12-27 on branch `ovid/personalization` at `c52f7385`
- **Last seen:** 2026-12-27 on branch `ovid/personalization` at `c52f7385`
- **Severity:** Suggestion
