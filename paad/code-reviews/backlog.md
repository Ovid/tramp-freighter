# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `8151beea` — A save with no finance record is charged interest on its first day tick
- **File (at first sighting):** `src/game/state/state-defaults.js:37`
- **Symbol:** `createDefaultFinance`
- **Bug class:** Logic
- **Description:**
```text
createDefaultFinance(day) uses day only for nextCheckpoint and hard-codes lastInterestDay: 0, though its doc says the record is dated from the day the save was loaded. A save from before finance existed (before 2026-02-21), with debt and 30 or more days played, is charged a full period of interest on the first day after loading. Reproduced: day 100, debt 100000, became 103000 after one day.
```
- **Suggested fix:**
```text
Set lastInterestDay: day. New games pass 0, so they do not change. tests/integration/save-load-compat-safety-net.integration.test.js ("a save from before finance gets the starting record when it loads") pins 0 and must change too.
```
- **Confidence:** Medium
- **Found by:** Logic & Correctness (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Severity:** Suggestion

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

## `528e6668` — The DeepPartial doc says the validator treats a null section as missing
- **File (at first sighting):** `src/game/state/game-state.d.ts:629`
- **Symbol:** `DeepPartial`
- **Bug class:** Contract
- **Description:**
```text
The comment says the validator treats a null section the same as a missing one. findStructureProblem refuses null for npcs, player.factions, world.dangerFlags, ship.quirks, ship.upgrades, ship.hiddenCargo, and world.activeEvents. The comment at the top of save-migrations.js says the opposite and is right. A migration that leaves one of these null gets the whole save refused.
```
- **Suggested fix:**
```text
Say: "Save data as read from storage: any field may be missing or null. The validator accepts null for some sections and refuses it for others (save-structure.js)."
```
- **Confidence:** Medium
- **Found by:** Security (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Severity:** Suggestion

## `b9f8880a` — ADR 0013 says only abandoning a job costs a fee, but a missed deadline does too
- **File (at first sighting):** `paad/adrs/0013-failed-job-bans-the-giving-board.md:1`
- **Symbol:** `<file-scope>`
- **Bug class:** Spec Compliance
- **Description:**
```text
The title and Decision section say the fee is charged only in abandonMission. checkMissionDeadlines in managers/mission.js also charges it. Commit 2600e2d5 did this on purpose, and docs/plans/2026-12-05-job-abandon-penalty-design.md records it as an update of 2026-12-14, but the ADR was not amended.
```
- **Suggested fix:**
```text
Add a dated amendment to the ADR, as ADR 0004 has, saying a missed deadline has charged the same fee since 2026-12-14 and why.
```
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-6`)
- **First seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Last seen:** 2026-12-24 on branch `ovid/comments` at `13939585`
- **Severity:** Suggestion
