# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `50bf8a5a` — The information broker says "Last visited N days ago" for a system never visited
- **File (at first sighting):** `src/features/info-broker/infoBrokerUtils.js:79`
- **Symbol:** `formatVisitInfo`
- **Bug class:** Contract
- **Description:**
```text
Buying intelligence stores lastVisit: 0 with source INTELLIGENCE_BROKER. formatVisitInfo special-cases only the ORBIT source, so days later the listing reads "Last visited 10 days ago" for a system the player has never been to. Reproduced through the normal purchase path.
```
- **Suggested fix:**
```text
Give the INTELLIGENCE_BROKER source its own line, such as "Report bought N days ago", with a new key in the en, es, and fr catalogs.
```
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Severity:** Suggestion

## `43d0149d` — The encounter outcome screen hides a kidnapping's karma and reputation cost
- **File (at first sighting):** `src/game/state/managers/outcome.js:296`
- **Symbol:** `applyCosts`
- **Bug class:** Contract
- **Description:**
```text
When pirates seize a passenger, applyCosts changes karma by -2 and civilian standing by -8 and discards the applied amounts. apply() reports only what the rewards changed, so transformOutcomeForDisplay gets karmaApplied 0 and an empty factionRepApplied, and the outcome screen lists no karma or reputation change. Reproduced.
```
- **Suggested fix:**
```text
Collect the values modifyKarma and modifyFactionRep return in applyCosts, return them, and add them to karmaApplied and factionRepApplied in apply(). Update the doc comment on apply() with it.
```
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Severity:** Suggestion

## `d86a97ca` — The danger warning's pirate odds leave out the jump's own engine wear
- **File (at first sighting):** `src/game/state/game-coordinator.js:1934`
- **Symbol:** `previewEncounterChances`
- **Bug class:** Contract
- **Description:**
```text
The preview reads the ship before the jump, but the jump rolls after its wear is committed. With the engine from 50 up to just under 51, one point of wear takes it below the poor-condition threshold, so the roll applies the 1.1 multiplier and the preview does not, nor does it list the engine as a factor. Reproduced: 5% shown, 5.5% rolled.
```
- **Suggested fix:**
```text
Compute the preview from the condition NavigationSystem.applyJumpDegradation would leave, so it matches the roll. Update the doc comment on previewEncounterChances with it.
```
- **Confidence:** Medium
- **Found by:** Contract & Integration (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Severity:** Suggestion
