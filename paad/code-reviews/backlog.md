# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `364ecc67` — A kidnapped Cole passenger's cost in Cole reputation and heat is never shown
- **File (at first sighting):** `src/game/state/managers/outcome.js:307`
- **Symbol:** `applyCosts`
- **Bug class:** Logic
- **Description:**
```text
When pirates seize Cole's passenger, failMission takes 5 Cole reputation and adds 15 heat if the favor was mandatory. The kidnap branch of applyCosts returns only karma and faction changes, so neither the outcome screen nor a dock notice mentions it. Lost cargo does report the same cost.
```
- **Suggested fix:**
```text
Have failMissionById read previewColeFavorFailure before failing a Cole job and return the job with that cost. Return it from apply in its own optional field and word it with a new message in en, es, and fr. Keep the faction change in kidnapFactionRep so it isn't counted twice.
```
- **Confidence:** High
- **Found by:** Logic & Correctness A (82), Contract & Integration A (88), Spec Compliance A (80), Spec Compliance B (76) (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Severity:** Suggestion

## `d0a11d47` — A kidnapping closes a job board without telling the player
- **File (at first sighting):** `src/game/state/managers/mission.js:709`
- **Symbol:** `failMissionById`
- **Bug class:** Logic
- **Description:**
```text
failMissionById drops the bannedFrom that failMission returns and queues no pendingFailureNotices entry, unlike the missed-deadline and lost-cargo paths. The player loses the board for 30 days and learns it only by opening the board.
```
- **Suggested fix:**
```text
Queue a notice with bannedFrom and a kidnapped flag, add the flag to the notice type, and give StationMenu its own message for it in en, es, and fr. The existing late and cargoLost texts would both be wrong.
```
- **Confidence:** High
- **Found by:** Logic & Correctness A (82), Logic & Correctness B (80), Contract & Integration A (88) (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Severity:** Suggestion

## `9075b426` — A full period's interest can be charged the day after new debt, if the player had been debt-free
- **File (at first sighting):** `src/game/state/managers/debt.js:168`
- **Symbol:** `applyInterest`
- **Bug class:** Logic
- **Description:**
```text
applyInterest returns early at zero debt and leaves lastInterestDay frozen. If 30 or more days have passed since it when debt returns, the next day tick charges a full period. checkCheckpoint already resets its own due day at zero debt.
```
- **Suggested fix:**
```text
At zero debt, set finance.lastInterestDay to the current day before returning. This also gives a debt cleared and re-borrowed inside one period a full new period, so confirm that rule is wanted. Add a test for debt that starts after a long debt-free stretch.
```
- **Confidence:** High
- **Found by:** Logic & Correctness A (88) (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Severity:** Suggestion

## `af473055` — The broker list ranks systems the player only orbited as recently visited
- **File (at first sighting):** `src/features/info-broker/infoBrokerUtils.js:19`
- **Symbol:** `getIntelligencePriority`
- **Bug class:** Logic
- **Description:**
```text
getIntelligencePriority reads only lastVisit. An orbit-only entry has no prices but an ageing lastVisit, so for 30 days it sorts below stale systems whose prices the player has, though it is charged at the never-visited rate.
```
- **Suggested fix:**
```text
Return PRIORITY.NEVER_VISITED when option.source is SOURCES.ORBIT, before the lastVisit checks.
```
- **Confidence:** High
- **Found by:** Logic & Correctness B (82) (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Severity:** Suggestion

## `5222ddfc` — A notice shown with a chained narrative step stops focus moving to the new text
- **File (at first sighting):** `src/features/narrative/NarrativeEventPanel.jsx:43`
- **Symbol:** `NarrativeEventPanel`
- **Bug class:** Concurrency
- **Description:**
```text
The focus effect compares currentEvent with the live event prop. If a choice both chains and shows a toast, App re-renders in the same batch with the new step as the prop, the two match, and focus stays on a reused button. No shipped event reaches this today.
```
- **Suggested fix:**
```text
Keep the first step with const [firstEvent] = useState(event) and compare against that, or focus the text on every step as the docs/backlog.md entry on unread choices proposes.
```
- **Confidence:** Medium
- **Found by:** Concurrency & State B (78) (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Severity:** Suggestion

## `4ad1f5d2` — getBaseIntelligenceCost's doc says the price follows how stale the prices are
- **File (at first sighting):** `src/game/game-information-broker.js:35`
- **Symbol:** `getBaseIntelligenceCost`
- **Bug class:** Spec Compliance
- **Description:**
```text
Known systems are repriced every day, so the prices are not stale. The cost depends on lastVisit, the days since the entry was last set.
```
- **Suggested fix:**
```text
Say the price is set by how long ago the player's entry was last set, and that a system with no entry, or only orbited, costs the most.
```
- **Confidence:** Medium
- **Found by:** Spec Compliance A (62) (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `e14af53c`
- **Severity:** Suggestion
