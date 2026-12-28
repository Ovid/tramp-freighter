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

## `e5143d94` — The language guide says a loan reminder starts with an optional space, but it starts with a required blank line
- **File (at first sighting):** `docs/adding-a-language.md:260`
- **Symbol:** `<file-scope>`
- **Bug class:** Logic
- **Description:**
```text
The bullet "Some messages start or end with a space" says dialogue.rodriguez_procyon.greeting.loanOwed starts with a space, to be kept only if the language puts a space between sentences. In all eight catalogs it starts with \n\n, a paragraph break, and rusty-rodriguez.js adds it with +=. A translator who follows the guide for a language without spaces would run the reminder into the greeting.
```
- **Suggested fix:**
```text
Say that Rusty's and Whisper's loan reminders start with \n\n, which every language keeps, inside every option if the whole message is a select.
```
- **Confidence:** Medium
- **Found by:** Logic & Correctness, Contract & Integration, Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-28 on branch `ovid/japanese` at `898fe435`
- **Last seen:** 2026-12-28 on branch `ovid/japanese` at `898fe435`
- **Severity:** Suggestion
