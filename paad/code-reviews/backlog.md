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

## `7c1d4d02` — A late passenger job is reported as a failed delivery
- **File (at first sighting):** `src/i18n/locales/en/station.js`
- **Symbol:** `station.jobFailed.late`
- **Bug class:** Error Handling
- **Description:**
```text
StationMenu.jsx jobFailedText() uses station.jobFailed.late for every expired job, passenger jobs included. The text then reads "Passenger: Ava Chen to Sol — delivery to Sol was not completed in time." The French, Spanish, and Brazilian Portuguese messages use a goods-delivery word too.
```
- **Suggested fix:**
```text
Use wording that fits every job type, such as "{title} — the deadline has passed (destination: {destination}).", and change the fr, es, and pt-BR entries to match, keeping both placeholders.
```
- **Confidence:** Medium
- **Found by:** Error Handling & Edge Cases (`claude-opus-5-6`)
- **First seen:** 2026-12-27 on branch `ovid/german` at `77dd43cb`
- **Last seen:** 2026-12-27 on branch `ovid/german` at `77dd43cb`
- **Severity:** Suggestion

## `81d294ea` — Spanish on-time bonus speaks of handing over goods on a passenger job
- **File (at first sighting):** `src/i18n/locales/es/jobs.js`
- **Symbol:** `jobs.board.onTimeBonus`
- **Bug class:** Error Handling
- **Description:**
```text
MissionBoardPanel.jsx shows jobs.board.onTimeBonus only on passenger jobs, but the Spanish says "si se entrega a tiempo", which is said of goods. French ("en cas d'arrivée à l'heure") and Brazilian Portuguese ("se chegar no prazo") speak of arriving.
```
- **Suggested fix:**
```text
Replace "si se entrega a tiempo" with "si llega a tiempo", keeping the no-break space before %.
```
- **Confidence:** Medium
- **Found by:** Error Handling & Edge Cases (`claude-opus-5-6`)
- **First seen:** 2026-12-27 on branch `ovid/german` at `77dd43cb`
- **Last seen:** 2026-12-27 on branch `ovid/german` at `77dd43cb`
- **Severity:** Suggestion
