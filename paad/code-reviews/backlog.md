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

## `72874a27` — Spanish calls a kidnapped, named passenger "tu pasajero", even when she is a woman
- **File (at first sighting):** `src/i18n/locales/es/game-npc.js:143`
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Description:**
```text
game.negotiation.passengerSeized says "Los piratas se llevaron a tu pasajero: {name}." The name can be Ava or Elena. app.encounterOutcome.jobKidnapped (es/app.js:58, "al pasajero") and station.jobFailed.kidnapped (es/station.js:23, "a tu pasajero") say the same. English has no gender. Generic masculine is ordinary Spanish for an unknown or indefinite passenger, so lines like "secuestrar a un pasajero" are fine; only these three, about one named person, read wrongly.
```
- **Suggested fix:**
```text
game-npc.js: "No pudiste pagar. Los piratas se llevaron a quien viajaba contigo: {name}."
app.js: "Trabajo fallido, los piratas se llevaron a quien viajaba contigo: {job}"
station.js: "{title} — los piratas se llevaron a quien viajaba contigo."
Keep the name after the colon: "a {name}" would be wrong for "Sr. Lisle".
```
- **Confidence:** Medium
- **Found by:** Contract & Integration, Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-26 on branch `ovid/portuguese` at `2533e043`
- **Last seen:** 2026-12-26 on branch `ovid/portuguese` at `2533e043`
- **Severity:** Suggestion

## `121e9448` — French calls a kidnapped, named passenger "son passager", even when she is a woman
- **File (at first sighting):** `src/i18n/locales/fr/app.js:57`
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Description:**
```text
app.encounterOutcome.jobKidnapped says "Mission échouée, son passager enlevé : {job}", and station.jobFailed.kidnapped (fr/station.js:23) says "votre passager". The job title names the person, who can be Ava or Elena. game.negotiation.passengerSeized, shown in the same outcome panel, is already neutral: "{name}, qui voyageait à votre bord". Generic masculine is ordinary French, so this is mild. The title's label "Passager : {name}" is fine.
```
- **Suggested fix:**
```text
app.js: "Mission échouée, enlèvement à bord : {job}" (keep the no-break space before the colon)
station.js: "{title} — les pirates ont enlevé la personne qui voyageait à votre bord."
```
- **Confidence:** Medium
- **Found by:** Contract & Integration, Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-26 on branch `ovid/portuguese` at `2533e043`
- **Last seen:** 2026-12-26 on branch `ovid/portuguese` at `2533e043`
- **Severity:** Suggestion
