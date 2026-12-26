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

## `0edbe9f9` — Spanish calls the woman on a job card "este pasajero" when the hold is too full
- **File (at first sighting):** `src/i18n/locales/es/game-npc.js:14`
- **Symbol:** `<file-scope>`
- **Bug class:** Error Handling
- **Description:**
```text
game.mission.noRoomForPassenger says "para este pasajero". The job board prints it on the job's card, beside the person's name and portrait, and refugee and wealthy passengers are women. The wording is older than ovid/portuguese. game.mission.notAtPassengerDestination says "del pasajero" too, but no screen shows it. The glossary test misses both, because it only looks for "tu pasajero" and "al pasajero". Generic lines such as "un pasajero" are fine.
```
- **Suggested fix:**
```text
es/game-npc.js:14: replace "para este pasajero:" with "para llevar a esta persona:".
es/game-npc.js:18: "No estás en el destino de quien viaja contigo."
tests/unit/i18n-spanish-glossary.test.js:69: /(?<!\p{L})(?:tu|al|este|del) pasajero(?!\p{L})/iu
Make all three together: the wider pattern fails until both messages change.
```
- **Confidence:** Medium
- **Found by:** Error Handling & Edge Cases, Contract & Integration, Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-26 on branch `ovid/portuguese` at `c861a2d4`
- **Last seen:** 2026-12-26 on branch `ovid/portuguese` at `c861a2d4`
- **Severity:** Suggestion

## `84591365` — French calls the woman on a job card "ce passager" when the hold is too full
- **File (at first sighting):** `src/i18n/locales/fr/game-npc.js:16`
- **Symbol:** `<file-scope>`
- **Bug class:** Error Handling
- **Description:**
```text
game.mission.noRoomForPassenger says "pour ce passager". The job board prints it on the job's card, beside the person's name and portrait, and refugee and wealthy passengers are women. The wording is older than ovid/portuguese. game.mission.notAtPassengerDestination says "du passager" too, but no screen shows it. The glossary test misses both, because it only looks for "votre passager" and "son passager". "un passager" and the title's label "Passager : {name}" are fine.
```
- **Suggested fix:**
```text
fr/game-npc.js:16: replace "pour ce passager" with "pour embarquer cette personne" (keep the no-break space before the colon).
fr/game-npc.js:20: "Vous n’êtes pas à la destination de la personne qui voyage à votre bord."
tests/unit/i18n-french-glossary.test.js:43: /(?<!\p{L})(?:(?:votre|son|ce|du) (?:riche )?passager|on se plaint)(?!\p{L})/iu
Make all three together: the wider pattern fails until both messages change.
```
- **Confidence:** Medium
- **Found by:** Error Handling & Edge Cases, Contract & Integration, Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-26 on branch `ovid/portuguese` at `c861a2d4`
- **Last seen:** 2026-12-26 on branch `ovid/portuguese` at `c861a2d4`
- **Severity:** Suggestion
