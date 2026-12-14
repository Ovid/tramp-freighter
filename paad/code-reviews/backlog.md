# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---


## `137669b8` — Economic events, intel price noise and paid rumours ignore the per-game seed
- **File (at first sighting):** `src/game/game-events.js:76`
- **Symbol:** `EconomicEventsSystem.updateEvents`
- **Bug class:** Logic
- **Description:** Economic event trigger (game-events.js:76 `event_${type}_${system}_${day}`), event duration (game-events.js:147 `duration_${id}`), intel price manipulation (game-information-broker.js:84 `intel_${system}_${day}`) and paid rumours (game-information-broker.js:163 `rumor_${day}_${count}`) seed SeededRandom from day/system only, not `state.meta.seed`. Every new game gets the same economic events, durations, intel noise and rumours on a given day. Tanaka research-supply flavour (tanaka-dialogue.js:618) likewise.
- **Suggested fix:** Pass the game seed into EconomicEventsSystem.updateEvents/createEvent and the InformationBroker intel/rumour generation; wrap each seed string in `withGameSeed(state.meta.seed, ...)`. An empty seed keeps old saves' rolls. Or comment the call sites if a shared economy is intended.
- **Confidence:** Medium
- **Found by:** Logic & Correctness, Contract & Integration, Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Last seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Severity:** Suggestion

## `416725e0` — Outcome panel says "All cargo lost" when hidden-compartment cargo survives
- **File (at first sighting):** `src/features/danger/OutcomePanel.jsx:383`
- **Symbol:** `formatResourceChange`
- **Bug class:** Spec Compliance
- **Description:** formatResourceChange returns 'All cargo lost' for a 100% cargo change, which encounter-outcome-display.js maps from `costs.cargoLoss === true`. OutcomeManager.applyCosts empties only the main hold (`updateCargo([])`); `ship.hiddenCargo` survives. Commit 5445da70 fixed this wording on the option cards but not on the Outcome panel.
- **Suggested fix:** Label a 100% cargo change as the hold's cargo lost (matching MechanicalFailurePanel/PirateEncounterPanel), and add a test rendering OutcomePanel with `resourceChanges.cargo = -100`.
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Last seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Severity:** Suggestion

## `ed382e3e` — Wei Chen repeats the karma first impression on every low-reputation visit
- **File (at first sighting):** `src/game/data/dialogue/wei-chen.js:70`
- **Symbol:** `WEI_CHEN_DIALOGUE.greeting.text`
- **Bug class:** Logic
- **Description:** The greeting appends getKarmaFirstImpression whenever rep < WARM_MIN, with no `context.metBefore` check, so a returning low-rep captain hears "You again..." followed by a first-impression line every visit. Whisper and Vasquez were gated on metBefore by 9e4842ec/ad6b89b1; Wei Chen is the remaining caller. Its comment ("new or low-reputation encounters") may mean this is deliberate.
- **Suggested fix:** Add `&& !context.metBefore` to the condition, as whisper.js:79 does, or keep it and reword the comment to state the intent.
- **Confidence:** Medium
- **Found by:** Logic & Correctness (`claude-opus-5-5`)
- **First seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Last seen:** 2026-12-14 on branch `ovid/backlog` at `907b1471`
- **Severity:** Suggestion
