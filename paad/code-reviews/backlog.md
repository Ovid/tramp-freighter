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

## `5a19c588` — Language guide says the captain tests need nothing more, but two hand-kept lists do
- **File (at first sighting):** `docs/adding-a-language.md:485`
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Description:**
```text
Row 485 says every captain test fails until it has its entry and the rest needs no change. MAN_OR_WOMAN in tests/unit/i18n-captain-messages.test.js is one shared regex, so a language missing from it passes unchecked. Row 508 lists tests/unit/i18n-captain.test.js as covering every language, but its title list is written by hand and never compared with LOCALES.
```
- **Suggested fix:**
```text
Say in row 485 that the bare words for a man and a woman go in MAN_OR_WOMAN, and any "captained" wording in the exemption beside it, and that nothing fails without them. Add i18n-captain.test.js to "Change these" for its title list. Sturdier: key MAN_OR_WOMAN by language and assert that its keys equal those of LOCALES.
```
- **Confidence:** High
- **Found by:** Contract & Integration, Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-28 on branch `ovid/indonesian` at `ee02bebe`
- **Last seen:** 2026-12-28 on branch `ovid/indonesian` at `ee02bebe`
- **Severity:** Suggestion

## `b68ee906` — Spanish mining-strike banner has two colons in a row
- **File (at first sighting):** `src/i18n/locales/es/narrative.js:266`
- **Symbol:** `event.mining_strike.description`
- **Bug class:** Contract
- **Description:**
```text
TradePanel prints the event name and a colon, then the description, which has its own colon: "Huelga minera: Huelga de trabajadores: escasean el mineral y el tritio".
```
- **Suggested fix:**
```text
Los trabajadores están en huelga y escasean el mineral y el tritio
```
- **Confidence:** Medium
- **Found by:** Verifier (`claude-opus-5-6`)
- **First seen:** 2026-12-28 on branch `ovid/indonesian` at `ee02bebe`
- **Last seen:** 2026-12-28 on branch `ovid/indonesian` at `ee02bebe`
- **Severity:** Suggestion
