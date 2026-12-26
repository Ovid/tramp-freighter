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

## `c8d7729c` — The Spanish million-credit achievements lack "de" after a whole million
- **File (at first sighting):** `src/i18n/locales/es/story.js:25`
- **Symbol:** `achievement.trading_3.description`
- **Bug class:** Contract
- **Description:**
```text
achievement.trading_3 and trading_4 show targets of 1,000,000 and 5,000,000 through a plain {target, number}, giving "Gana 1.000.000 créditos comerciando". Intl.PluralRules('es') returns "many" for both, and CLDR's example for that form is "{0} de días". NO_MANY in i18n-catalogs.test.js exempts Spanish because no message shows such numbers, which these two do. No RAE source was checked for numbers written all in digits.
```
- **Suggested fix:**
```text
In both messages: 'Gana {target, plural, one {# crédito} many {# de créditos} other {# créditos}} comerciando'. Have a Spanish speaker confirm it first.
```
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-26 on branch `ovid/portuguese` at `71bb204a`
- **Last seen:** 2026-12-26 on branch `ovid/portuguese` at `71bb204a`
- **Severity:** Suggestion
