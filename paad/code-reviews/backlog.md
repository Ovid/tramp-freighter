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

## `5b2ce9e7` — The paid price rumor doesn't say whether to buy or to sell
- **File (at first sighting):** `src/i18n/locales/en/game-npc.js:77`
- **Symbol:** `game.broker.rumor.price`
- **Bug class:** Error Handling
- **Description:**
```text
generateRumor() names the reachable system with the lowest price for a good, but the message says only that its "prices are pretty good" there. To a trader that can as well mean high prices, good for selling. A player who takes it that way pays for the rumor and sells at the worst price on the network. The Chinese is as unclear. The first German translation took it the wrong way.
```
- **Suggested fix:**
```text
Say that the good is cheap. English: "Word on the street is that you can buy {good, select, …} cheap at {system} right now." Chinese: end with 特别便宜 in place of 价格相当不错. Keep the select as it is. Two tests match the English words: information-broker-coverage.test.js and rumor-event-reachability.test.js.
```
- **Confidence:** Medium
- **Found by:** Error Handling & Edge Cases (`claude-opus-5-6`)
- **First seen:** 2026-12-27 on branch `ovid/german` at `19614e76`
- **Last seen:** 2026-12-27 on branch `ovid/german` at `19614e76`
- **Severity:** Suggestion
