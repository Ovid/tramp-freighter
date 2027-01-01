# Test roadmap findings

Suspected bugs in the game, found while planning or writing tests. The roadmap never fixes them: its tests record what happens today, so fixing one turns its test red. That is the signal to update the test.

## F1 — A job listed at one station can be accepted at another

**Where:** `src/game/state/managers/mission.js:210` (`validateAcceptMission`)

**Behavior:** the check looks the job up on `missions.board` by id only. After a jump and a dock, that list still holds the previous station's jobs until `refreshMissionBoard()` runs, and only `MissionBoardPanel.jsx` calls it. Reproduced with seed `q0`: list the jobs at Sol, jump to a job's destination, dock, accept it, and complete it on the spot. Credits rose by 1,734. Players can't reach it, because opening the board refreshes it first.

**Contradicts:** CLAUDE.md ("Gate a game action in its `GameCoordinator`/manager method, not only in the UI that triggers it"), and `src/game/state/managers/debt.js:595`, which refuses the same thing for Cole's favor: "A job taken at its destination would be done on the spot".

**Action:** refuse a board job whose `giverSystem` isn't the current system, or refresh the board on docking.

**Pinned by:** `tests/unit/job-board-terms.test.js` ("a job listed at the last station, before this one's board opens"). The job is accepted and pays on the spot, and it is accepted even where the player is banned from the new station's board.

## F2 — Recorded prices can differ from the prices charged

**Where:** `src/game/state/managers/navigation.js:298` (prices lock on arrival) and `:392` (fresh prices recorded on docking), and `src/game/state/managers/trading.js:605` (`recalculatePricesForKnownSystems`, fresh prices recorded when days pass)

**Behavior:** the station trades at the prices locked when the ship arrived, but the record that Market Data shows is calculated afresh. Players can make the two differ in three ways, all reproduced:

1. **A delay on arrival.** An encounter takes days before docking, such as answering a distress call: 15 of 15 distress calls. With seed `q3`, Sol's neighbor (system 1) trades tritium at 635 and records 655. In the worst case found, an event started during the delay: medicine traded at 282 and was recorded at 843.
2. **A trade, then undocking and docking again the same day.** The trade moves market conditions, which the second docking's fresh prices include. With seed `q0`, buy 20 grain at Sol and dock again: grain trades at 170 and is recorded at 187.
3. **An emergency patch while docked.** It passes 3 days, which recalculates the record. With seed `q0`, hull 15, and no credits (both set by script), all six goods differ: grain trades at 170 and is recorded at 185. Docking again doesn't correct it. Few players will meet this one: the patch is offered only for a system at 20% or below, as shown on screen, and only to a player who can't afford the cheapest repair, after any NPC discount, that would bring it to 21%. Otherwise the Repair panel hides it and the game refuses it.

Opening the Trade panel corrects the record in all three.

**Contradicts:** `dock()`'s own comment (`navigation.js:335`, "records its prices as current"), and `tests/unit/ship-rescue.test.js:55`, which requires the two to match after a rescue.

**Action:** make `dock()` record the locked prices, as `recordVisitedPrices()` (`trading.js:527`) already does. That fixes the first two ways, and the third from the next docking. For the third, also record the locked prices after the patch's days have passed.

- Don't lock prices again instead. That fixes only the delay on arrival, and anywhere the player can hold goods bought there it pays them to trade in circles: grain bought at 170 would sell back the same day at 187.
- Don't skip the current system in `recalculatePricesForKnownSystems()`. A jump passes its days before it changes the ship's location, so the record of the system being left would go stale.

**Pinned by:** `tests/unit/market-information.test.js` ("the prices recorded for the station the ship is at"), one test for each way: tritium trades at 635 and is recorded at 655, then grain trades at 170 and is recorded at 187, and at 185 after the patch. Fixing only `dock()` leaves the patch test green, so that test is the reminder to fix the third.

## F3 — A conversation stays open after the ship leaves the station

**Where:** `src/game/state/game-coordinator.js:1640` (`selectDialogueChoice`)

**Behavior:** it checks that the ship is docked, not where. Reproduced with seed `b`: start talking to Cole at Sol, jump to system 1, and dock. The conversation is still active there, and choosing a reply succeeds. Players can't reach it, because the dialogue panel ends the conversation when it closes.

**Contradicts:** `src/features/dialogue/DialoguePanel.jsx:110`, which says that a conversation must not outlive undocking or a jump and relies on the panel to end it, and CLAUDE.md's rule against gating only in the UI.

**Action:** end the conversation in `undock()` and `executeJump()`, or check the NPC's system in `selectDialogueChoice`.

**Pinned by:** `tests/unit/dialogue-edge-cases.test.js` ("leaves the conversation open at the next station"). The conversation with Cole is still active at system 1, and a reply succeeds there.

## F4 — A payment on a cleared debt excuses a new loan's first check-in

**Where:** `src/game/state/managers/debt.js:522` (`checkCheckpoint`)

**Behavior:** with no debt, the check returns before it marks past payments as counted (`:538`). Reproduced: pay off everything on day 0, borrow 5,000 on day 100, and pay nothing. The Finance panel already shows a payment as made, and the check-in on day 107 passes with no penalty. The next one, on day 137, counts as missed. Players can reach this.

**Contradicts:** the developer's decision of 2026-12-31 that only a payment on the present debt counts, and the Finance panel's own advice: "Pay something before each check-in".

**Action:** in the debt-free branch, also set `finance.lastCheckpointRepaid = finance.totalRepaid`. Check a loan taken on the same day the old debt was cleared too, because that branch runs only when a day passes.

**Pinned by:** `tests/unit/cole-check-in-sequence.test.js` ("excuses the first check-in of a loan taken on day …"), for a loan taken the same day the old debt was cleared and for one taken 100 days later. Both check-ins pass today.

## F5 — Goods sold back where they were bought count as earned and hauled

**Where:** `src/game/state/managers/trading.js:400-401` (`_completeSale`)

**Behavior:** every sale adds its full price to `creditsEarned` and its quantity to `cargoHauled`, wherever the goods were bought. Reproduced: buy 20 grain at Sol and sell it back, 40 times, without undocking. Credits stay at 5,000, but the totals reach 136,000 earned and 800 hauled, and the first Trading achievement unlocks. Players can reach this.

**Contradicts:** the developer's decision of 2026-12-31 that such sales don't count, and the rule already used for trade bonuses (`trading.js:271`): "so buying and reselling here can't loop".

**Action:** add to the two totals only when the goods were bought in another system. `_completeSale` already works that out as `imported`, but that is also false for goods with no recorded origin and for job cargo, so decide whether those should count. The player is still paid either way.

**Pinned by:** `tests/unit/achievements-unlock.test.js` ("counts goods sold back where they were bought"). It records 136,000 earned, 800 hauled, and the first Trading achievement, with credits still at 5,000.

## F6 — The title screen can write the save, which stops another tab from saving

**Status:** fixed 2027-01-01 in `c5b339ba`. `SaveLoadManager` ignores changes marked while a save loads, and Continue saves them. `repairStalePeriods()` never caused the write: with no debt, it changes the dates without marking the game as changed. The rest of this entry describes the game before the fix.

**Where:** `src/main.jsx:36` (loads at startup) and `src/game/state/managers/event-engine.js:292` (`queueNarrative` marks the game as changed)

**Behavior:** the save is loaded as soon as the page opens. If a story is due, loading queues it, and the game is written about half a second later, before the player clicks Continue. If the game is also open in another tab, that tab stops saving and shows "Game open in another tab". Reproduced with seed `tabs7`, 14 operations ending with fuel at 0 and the low-fuel story due. Also confirmed in Chromium with two real tabs.

**Contradicts:** the developer's decision of 2026-12-31 that the title screen must not write the save, and `suspendSaves()` (`src/game/state/managers/save-load.js:84`), which assumes that the tab that wrote "then holds the newer game".

**Action:** hold the write, or the queued story, until the player continues or starts a new game, without losing the story. Not checked: whether `repairStalePeriods()` in `debt.js` can cause the same write.

**Tested by:** `tests/integration/persistence-page-lifecycle.integration.test.js` ("opening the title screen in a second tab"), with a simulated storage event, and `tests/e2e/two-tabs.spec.js` ("a second tab on the title screen leaves the first one saving when a story is due"), in a real browser. Both pinned the bug until it was fixed.

## F7 — An unanswered story doesn't stop a jump

**Where:** `src/game/state/managers/navigation.js:127` (`previewJump`)

**Behavior:** the check refuses a jump for a lost ship or an open encounter, but not for a story waiting for an answer. Reproduced with seed `q0`: undock and dock at Sol to open `dock_sol_first`, then jump to a neighbor. The jump succeeds, and the story is still open during the inspection that follows. In normal play the story window covers the map, so only a player whose story window has crashed can reach this.

**Contradicts:** the developer's decision of 2026-12-31, and CLAUDE.md's rule against gating only in the UI.

**Action:** first let the player close a story whose window crashed (backlog, "A narrative event that crashes its panel crashes it again after Reload"). Only then refuse the jump. In the other order, a crashed story would trap the player at that star for good.

**Pinned by:** `tests/unit/story-cooldown-chain.test.js` ("lets the ship jump with a story unanswered"). The jump succeeds, and the story is still open afterwards.

## F8 — In the simulated browser, docking after a jump from the map leaves the station undrawn

**Status:** not seen in a real browser. Chromium drew the station at once in all 8 tries on the built game: with and without reduced motion, the trade panel opened first, and WebGL. Treat this as a fragile spot in the code, not as a bug players meet.

**Where:** `src/App.jsx:114` (`if (mapOpen && !docked) setMapOpen(false)`), with `useGameEvent` (`src/hooks/useGameEvent.js`)

**Behavior:** in jsdom, dock, open the map with Routes, jump from it, and dock on arrival. The game docks the ship, but the station appears only when something else redraws `App`.

`App` sets its own state while it renders, so React renders it twice in a row. In React 18.3.1, `useSyncExternalStore` compares the second pass with the first, sees no change, and never records that the docked flag went to false. The next dock sends true, which equals the old record, so React skips the redraw. Any other redraw of `App` in between corrects the record, which is probably what happens in a browser; that part was not traced.

**Contradicts:** `useGameEvent`'s own contract, "Re-renders the caller only when an emit brings a value that is not Object.is-equal to the last", and the comment above the station's view mode in `App.jsx`: "The game owns docking, so the station is orbit with the ship docked".

**Action:** don't set state during render there. Treat the map as open only while `mapOpen && docked`, and clear `mapOpen` in the handlers that dock. `MobileHUD.jsx` also sets state while it renders and reads game events, so check it too.

**Pinned by:** `tests/integration/panel-animation-hide.integration.test.jsx` ("after a jump from the map, the station shows only once something else redraws the screen"). `tests/e2e/star-map.spec.js` ("docking after a jump from the map shows the station") checks that the browser gets it right.

## F9 — An open settings menu covers the combat and mechanical failure screens

**Where:** `src/features/danger/CombatPanel.module.css` and `src/features/danger/MechanicalFailurePanel.module.css` (`.panel`)

**Behavior:** in a window 760 pixels wide, open the settings menu while either screen shows. The menu is drawn over the screen and takes its clicks: the screen sits on layer 300, and the open menu on 311. Confirmed in Chromium with the browser's own hit test. On a phone nothing covers them, because the HUD can't be opened during an encounter.

**Contradicts:** the other encounter screens, which set `z-index` to `--z-modal`. The first pirate screen stays on top of the same menu.

**Action:** set `z-index` and `--z-fullscreen-mobile` to `--z-modal` in both files, and add them to `MODAL_PANELS` in `tests/unit/danger-warning-mobile-zindex.test.js`.

**Pinned by:** `tests/e2e/layers-and-focus.spec.js` ("the combat screen is under it" and "the mechanical failure screen is under it").

## F10 — Keyboard focus is lost between the screens of an encounter

**Where:** `src/hooks/usePageForView.js` (moves the focus only when the view mode or the map changes)

**Behavior:** choose Fight, Negotiate, or Surrender on the pirate screen. The next screen opens, but the focus falls to the page's body, so a keyboard player starts again from the top of the page and a screen reader announces nothing. Confirmed in Chromium.

**Contradicts:** the hook's own comment, "Otherwise a view change drops keyboard focus to the page body", and what it does when an encounter opens: it focuses the new screen's title.

**Action:** focus the new screen's title whenever the encounter's phase changes or an outcome appears.

**Pinned by:** `tests/e2e/layers-and-focus.spec.js` ("... drops the focus on the page's body", for each of the three choices).
