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

## `0a77aeac` — Spanish and French call the wealthy passenger a man beside a portrait of a woman
- **File (at first sighting):** `src/i18n/locales/es/narrative.js:162`
- **Symbol:** `narrative.passenger_wealthy_tip.0`
- **Bug class:** Contract
- **Description:**
```text
"tu pasajero adinerado" (es) and "votre riche passager" (fr/narrative.js:184) are masculine. The event always shows narrative/passenger_wealthy, an older woman, and docs/extra-npcs.md gives her pronouns as she/her.
```
- **Suggested fix:**
```text
es: 'Tu servicio impresiona a tu pasajera adinerada.' fr: 'Votre service impressionne votre riche passagère.' Also in docs/backlog.md; remove both entries.
```
- **Confidence:** Medium
- **Found by:** Verifier (`claude-opus-5-6`)
- **First seen:** 2026-12-26 on branch `ovid/portuguese` at `b818dadb`
- **Last seen:** 2026-12-26 on branch `ovid/portuguese` at `b818dadb`
- **Severity:** Suggestion
