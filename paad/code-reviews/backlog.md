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

## `4db7f278` — The debt invariants still say Cole's cut of a sale is taken from revenue, not profit
- **File (at first sighting):** `docs/plans/2026-02-21-cole-debt-system-design.md:150`
- **Symbol:** `<file-scope>`
- **Bug class:** Spec Compliance
- **Description:**
```text
The "Debt invariants" section says the cut of a sale is ceil(revenue × lien rate). Since b740159d (2026-12-21) TradingManager._completeSale charges it on the sale's profit, never below 0, and a job is charged on its whole pay. docs/balance-log.md records the change. tests/property/cole-debt.property.test.js cites this section as the rule it validates, so a reader could take the correct code for a bug.
```
- **Suggested fix:**
```text
At lines 150-151, say the cut is ceil(profit × lien rate) for a sale, where profit is never below 0, and ceil(pay × lien rate) for a job. The Auto-Withholding steps at lines 82-86 have the same old formula, but they are part of the original design record, so changing them is optional.
```
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-31 on branch `ovid/test-roadmap` at `e2c5bf59`
- **Last seen:** 2026-12-31 on branch `ovid/test-roadmap` at `e2c5bf59`
- **Severity:** Suggestion
