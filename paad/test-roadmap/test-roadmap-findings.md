# Test roadmap findings

Suspected bugs in the game, found while planning or writing tests. The roadmap never fixes them: its tests record what happens today, so fixing one turns its test red. That is the signal to update the test.

## F1 — A job listed at one station can be accepted at another

**Where:** `src/game/state/managers/mission.js:210` (`validateAcceptMission`)

**Behavior:** the check looks the job up on `missions.board` by id only. After a jump and a dock, that list still holds the previous station's jobs until `refreshMissionBoard()` runs, and only `MissionBoardPanel.jsx` calls it. Reproduced with seed `q0`: list the jobs at Sol, jump to a job's destination, dock, accept it, and complete it on the spot. Credits rose by 1,734. Players can't reach it, because opening the board refreshes it first.

**Contradicts:** CLAUDE.md ("Gate a game action in its `GameCoordinator`/manager method, not only in the UI that triggers it"), and `src/game/state/managers/debt.js:595`, which refuses the same thing for Cole's favor: "A job taken at its destination would be done on the spot".

**Action:** refuse a board job whose `giverSystem` isn't the current system, or refresh the board on docking.

**Pinned by:** Phase 5. Its test will record that the job is accepted.

## F2 — After a delay on arrival, recorded prices differ from the prices charged

**Where:** `src/game/state/managers/navigation.js:298` (prices lock on arrival) and `:392` (prices recorded on docking)

**Behavior:** prices lock when the ship arrives. If an encounter then takes days, such as answering a distress call, docking records prices for the new day but the station still trades at the locked ones. Reproduced in 15 of 15 distress calls. With seed `q3`, Sol's neighbor (system 1) trades tritium at 635 and records 655. In the worst case found, an event started during the delay: medicine traded at 282 and was recorded at 843. Players can reach this. Opening the Trade panel corrects the record.

**Contradicts:** `dock()`'s own comment (`navigation.js:335`, "records its prices as current"), and `tests/unit/ship-rescue.test.js:55`, which requires the two to match after a rescue.

**Action:** decide which price is right, then either lock prices again after the delay, as the rescue does, or record the locked prices on docking.

**Pinned by:** Phase 7. Its test will record that the two differ.

## F3 — A conversation stays open after the ship leaves the station

**Where:** `src/game/state/game-coordinator.js:1640` (`selectDialogueChoice`)

**Behavior:** it checks that the ship is docked, not where. Reproduced with seed `b`: start talking to Cole at Sol, jump to system 1, and dock. The conversation is still active there, and choosing a reply succeeds. Players can't reach it, because the dialogue panel ends the conversation when it closes.

**Contradicts:** `src/features/dialogue/DialoguePanel.jsx:110`, which says that a conversation must not outlive undocking or a jump and relies on the panel to end it, and CLAUDE.md's rule against gating only in the UI.

**Action:** end the conversation in `undock()` and `executeJump()`, or check the NPC's system in `selectDialogueChoice`.

**Pinned by:** Phase 12. Its test will record that the conversation is still active.
