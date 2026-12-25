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

## `b7034c46` — Double-clicking Purchase at the info broker buys a second system's report
- **File (at first sighting):** `src/features/info-broker/InfoBrokerPanel.jsx:167`
- **Symbol:** `renderIntelligenceItem`
- **Bug class:** Logic
- **Description:**
```text
The Purchase button has no double-click guard. A purchase sets that system's lastVisit to 0, so sortIntelligenceByPriority moves its row down and the next system's Purchase button takes its place. The second click buys that report too. Reproduced in a new game with 5,000 credits: two systems bought for 2,000 credits. The guard on the rumor button lasts one animation frame and does not cover this button.
```
- **Suggested fix:**
```text
Wrap the handler in firstClickOnly from src/components/first-click.js. Every row's button is then guarded, so the second click is ignored whichever row it lands on. Add a case to tests/unit/row-action-double-click.test.jsx.
```
- **Confidence:** High
- **Found by:** Logic & Correctness (`claude-opus-5-6`)
- **First seen:** 2026-12-25 on branch `ovid/architecture` at `c249a758`
- **Last seen:** 2026-12-25 on branch `ovid/architecture` at `c249a758`
- **Severity:** Important
