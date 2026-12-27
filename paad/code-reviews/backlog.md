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

## `9a23c2d9` — The Chinese label for the distress call bonus says the ship meets more distress signals
- **File (at first sighting):** `src/i18n/locales/zh-Hans/game-ship.js:107`
- **Symbol:** `game.ship.effect.distressChance`
- **Bug class:** Contract
- **Description:**
```text
The label says "chance of encountering distress signals". The effect does something else: calculateDistressCallOdds() in combat.js, its only reader, adds it to the odds that the player's own distress call works in a fight. How often a ship in distress is met comes from DISTRESS_CONFIG.CHANCE alone. The text shows on the Sensitive Sensors quirk and in the combat panel.
```
- **Suggested fix:**
```text
Replace the prefix 遇到求救信号的几率： with 呼救成功率：, keeping the rest of the message, and add /遇到求救信号/u to REJECTED in i18n-simplified-chinese-glossary.test.js. Tested: the full suite passes.
```
- **Confidence:** High
- **Found by:** Contract & Integration, Language (de) (`claude-opus-5-6`)
- **First seen:** 2026-12-27 on branch `ovid/german` at `061025f1`
- **Last seen:** 2026-12-27 on branch `ovid/german` at `061025f1`
- **Severity:** Suggestion

## `79306bbb` — The Spanish label for the distress call bonus reads as a chance of meeting distress calls
- **File (at first sighting):** `src/i18n/locales/es/game-ship.js:128`
- **Symbol:** `game.ship.effect.distressChance`
- **Bug class:** Translation
- **Description:**
```text
"Probabilidad de llamadas de socorro" is plural, like the label for meeting pirates below it, so it reads as how often distress calls come in. The effect raises the odds that the player's own distress call works in a fight (calculateDistressCallOdds() in combat.js, its only reader). English, French, and Portuguese use the singular name of the combat option, which is terse but not wrong.
```
- **Suggested fix:**
```text
Replace the prefix "Probabilidad de llamadas de socorro:" with "Probabilidad de éxito de la llamada de socorro:", keeping the rest, including the no-break space before %. Add /probabilidad de llamadas de socorro/iu to REJECTED in i18n-spanish-glossary.test.js. Tested: the full suite passes.
```
- **Confidence:** Medium
- **Found by:** Language (de) (`claude-opus-5-6`)
- **First seen:** 2026-12-27 on branch `ovid/german` at `061025f1`
- **Last seen:** 2026-12-27 on branch `ovid/german` at `061025f1`
- **Severity:** Suggestion
