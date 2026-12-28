# Losing the ship: rescue in normal mode, death in hard mode

Date: 2026-12-28
Status: draft, awaiting Ovid's approval

Items marked **(call)** are Claude's proposals, not Ovid's decisions.

## Why

Nothing that goes wrong with the ship matters. A ship with a system at or below 20% can't jump, repairs are cheap, a broke captain gets a free patch, and a system that reaches zero in a fight has no effect. Ovid: "You can't die. Also, who cares if life support drops to zero? We don't have actual consequences."

Neglect and bad gambles should be frightening, so that repairing, fleeing, and turning down a job are real decisions.

## Goals

- A hull, engine, or life support that reaches zero loses the ship.
- **Normal mode:** the captain is rescued and loses nearly everything but the career.
- **Hard mode:** permadeath. The captain dies, the save is deleted, and nothing carries over.
- Both modes share the same danger rules, odds, and warnings. Only the ending differs.
- Every loss follows from a risk the player was shown and took.

## Non-goals

- Different prices, odds, or wear in hard mode.
- Anything inherited by the next captain, a hall of fame, or new achievements.
- Protecting the save from a player who copies browser storage by hand.
- Changing how often encounters happen, or how Cole's existing rules work. The tow is a new cause of heat, not a change to the others.

## Anti-goals

- A death the player had no safe way to avoid.
- A random roll that destroys a ship just for flying worn.
- A rescue that is cheaper than looking after the ship.
- A hard-mode save that survives death through a reload, a second tab, or a late autosave.

## Approaches

- **A. Zero means lost, with a forecast (chosen).** The 20% jump lock goes. Worn systems wear faster, and the jump screen shows the condition on arrival. Trade-off: hull does most of the killing, and careful players rarely lose a ship.
- **B. A shown, rising chance of disaster on each worn jump.** Tense and simple, but one unlucky roll ends a career, and encounters already supply luck.
- **C. Keep the 20% lock and let only fights kill.** The smallest change, but life support still wouldn't matter.

Ovid picked A as amended after a check of its premises (`paad/logs/rethink.md`, 2026-12-28): surrendering and breaking down can't finish the ship.

## Rules

### When the ship is lost

- The ship is lost when any system's condition, rounded as the player sees it, is 0%. **(call)** Using the rounded number means that "0%" on screen always means lost.
- It is checked in two places: after a jump's wear, and after an encounter choice's costs. Setting a condition from the dev panel doesn't trigger it. **(call)**
- If a jump's wear loses the ship, no arrival encounter or story event runs.
- If two systems reach zero together, the cause shown is the first of hull, engine, life support. **(call)**

### What can and can't destroy it

| Source | Can destroy the ship? |
|---|---|
| Jump wear | Yes; the forecast shows it |
| Fleeing or fighting pirates, including the wear of a successful escape or return fire | Yes |
| Running from customs | Yes |
| Pirates' damage after a surrender or a demand the player can't pay | No, stops at 1% |
| A breakdown and every way of handling it | No, stops at 1% |
| Answering a distress call | No. Refused when its cost would lose the ship, extending today's life support check **(call)** |

Damage that stops at 1% leaves a system already below 1% where it is.

Surrender is offered on the first pirate screen, so that screen always has a safe choice. A player who flees or fights has taken a risk.

### Wear

- The 20% jump lock is removed. The `critical_damage` refusal and its dialog go with it.
- A system at or below 20%, rounded as the player sees it, **when the jump starts** wears three times as fast for that jump. The multiplier applies per system, on top of quirks and upgrades. Crossing 20% during a jump changes nothing until the next one.
- Three is a starting value to tune (see Balance).
- From 20%, before quirks and upgrades: hull lasts 4 jumps (6 points each), engine 7 jumps (3 each), life support about 13 days of travel (1.5 a day).

### Repairs

Unchanged. The free patch still lifts a system at or below 20%, rounded the same way, to 21% for three days' delay when the captain can't afford a repair, and systems can still be cannibalized. Being broke costs time, not the ship.

## What the player sees

### Starting a game

The new-game screen, where the player names the captain and ship, gains a choice, with Normal selected:

```
(•) Normal   If your ship is lost, you are rescued, at a heavy price.
( ) Hard     If your ship is lost, you die. The save is deleted.
```

- The mode can't be changed once that screen is submitted. The coordinator enforces this, not only the screen.
- The Ship Status panel names the mode. **(call)**
- Existing saves are normal mode.

### Before a jump

The jump section shows every system's condition now and on arrival, computed by the same code that applies the wear:

```
On arrival:  Hull 58% → 56%   Engine 71% → 70%
             ⚠ Life support 12% → 3%
```

- A system at or below 20% now or on arrival is marked, by text or icon as well as color.
- Leaving with a system at or below 20% asks for confirmation every time, even when the player has turned jump warnings off. **(call)** The dialog names the failing systems. It replaces the danger-zone dialog for that jump by including its content, so there is never more than one.
- If the forecast is 0%, the dialog says that the ship will not survive the jump. The jump is still allowed. Focus starts on Cancel. **(call)**

### In an encounter

Each choice that could destroy the ship at its present condition says so in words, for example "Could destroy your ship". It uses the damage this ship would take, after quirks and upgrades, and covers success as well as failure. Damage that stops at 1% is previewed as what it would really take.

The warning also looks one step ahead. Fight and Flee on the first pirate screen can lead to the combat screen, which has no surrender. Each says so, for example "If this fails, you may not survive the fight". Fight does when Return Fire could destroy the ship, because its card shows what Return Fire would take, even if there is cargo to dump. When even a successful Return Fire could destroy the ship, Fight says "Could destroy your ship" instead, because "If this fails" would imply that winning is safe. Flee does when a failed escape could leave the player there with no choice that is sure to spare the ship. Dump Cargo is such a choice only when there is cargo to dump.

The × button goes from the first pirate screen, the combat screen, and the negotiation screen, where it picks Flee without showing the risk. The player leaves by choosing a card. Combat and negotiation stop accepting "flee", which nothing offers there any more. Other panels keep their ×.

### When the ship is lost

One new full screen serves both modes. After a jump it appears when the animation ends, as encounters do. The flight stops at a random point well short of the destination, with no arrival effect. The HUD is hidden from the start of that flight, or it would show the rescue's bill before the loss. It replaces the encounter's outcome panel.

**Normal, the rescue:** what failed and where, an itemized list of what was lost, and a button to continue.

**Hard, the death:** the captain's and ship's names, the date, the place, what failed and how, the epilogue's career statistics, and a button to the title screen. The tone is restrained, not mocking. **(call)**

## The rescue

Applied at once and saved before the screen appears, so reloading can't avoid it. The save records that the screen is due, and a reload returns to it until the player continues.

- **Cargo:** everything in the hold and the hidden compartment is lost. Goods stored with an NPC are safe.
- **Jobs:** every active job fails through `MissionManager.failMission` (ADR 0007), with its usual penalties and no contract fee, because the player didn't walk out. The rescue screen lists them, so they don't also raise separate failure notices.
- **Time:** 21 days pass. **(call)** They count as any other days do, so a check-in with Cole can be missed, a favor settled or offered, interest charged, and an NPC's loan defaulted. Jobs fail before the days are counted, so none is charged as expired. The rescue screen lists all of these results.
- **Prices:** the station's prices are fixed again once the 21 days have passed, so Trade, Market Data, and any event's banner agree. This is the only time that they change while the ship stays in a system. The hold is empty by then, so it can't make trading back and forth pay.
- **Money:** the tow costs ₡20,000, added to Cole's debt even if the player has the credits or had cleared the debt. **(call)** Credits are kept. The tow is added after the 21 days, so no interest or check-in applies to it during the rescue. It raises Cole's heat by 8, the base amount of any loan (`HEAT_BORROW_BASE`), because he worries about a borrower who loses ships. Repaying the ₡20,000 at once cools the same 8. It has no other effect of a loan: the next check-in doesn't move, and there is no early repayment fee.
- **Stake:** a captain left with less than ₡10,000 after the 21 days is lent the difference, so they have ₡10,000 to start again. It is part of the tow: it is added to Cole's debt with the ₡20,000, raises no heat beyond the tow's 8, and has no other effect of a loan. The rescue screen lists it. Without it, losing the cargo leaves most traders with nothing to trade (see Balance).
- **Ship:** every system below 30% is raised to 30%. **(call)** Upgrades, quirks, and fuel are unchanged.
- **Place:** the ship is at the system it had reached. When the player continues, it docks there by the ordinary route, with the usual fee and dock events. Every connected system has a station.

A full repair of all three systems from zero costs ₡15,000, so the rescue always costs more than the repairs it replaces. A test should hold that relationship.

The rescue is not a loss of the career: quests, reputation, story flags, and achievements stay, apart from the penalties of the failed jobs and whatever the 21 days bring.

## The death

- The save is deleted synchronously in the same step that decides the ship is lost, before anything is drawn.
- Deleting also cancels the pending autosave, clears the dirty flag, and blocks further writes for that game. Otherwise the debounce or the flush on closing the page would recreate the save. Starting a new game allows writes again.
- A tab whose saves are suspended, because another tab wrote the save later, must not delete that save. The message about the other tab stays on top, as it does today, and the death screen need not show.
- Deleting the save already suspends other tabs through the storage event.
- The game stays in memory for the death screen only. Leaving or reloading goes to a title screen with no Continue.
- A copy of a refused save (`REJECTED_SAVE_KEY`) is left alone. It is an older save that the game couldn't load.

## Technical constraints

- The rules live in the managers behind `GameCoordinator`, not in React. Text goes through the catalogs in all eight languages, and state holds ids, never text.
- The mode is a new field in `state.meta`. It and the pending rescue record are additions, with defaults for old saves and validation on load, so the save version doesn't change (ADR 0014).
- The loader also refuses a save holding a job whose destination is present but not a number, because that job could never be delivered. This goes beyond losing the ship, and was kept on purpose after code review.
- Numbers go in the constants modules.
- A choice that throws is undone today (`_undoIfThrows`). The deletion can't be undone, so it must come after everything that can throw.
- The new screen is a view mode, with a page title and focus moved to its heading.

## Edge cases

- **A system already at zero or below 20% in an old save:** nothing happens on load. The next jump forecasts and applies wear by the new rules. A system at 0% makes any jump fatal, and the dialog says so. The patch or a repair fixes it.
- **A failed flee that zeroes the hull:** the ship is lost at once, and the fight does not go on to its next screen.
- **The Pavonis Run:** it is a story sequence, not a jump, so it can't lose the ship. After the credits, nothing here applies.
- **A story event waiting when the ship is lost:** in normal mode it shows after the rescue screen. In hard mode it goes with the save.

## Balance

Measured on 2026-12-28 with 30 seeds of four bots for 300 days, with triple wear and no safeguards on surrender or breakdowns: bots that repair early lost a ship in 1 of 240 careers, and bots that repair late in 153 of 240. The bots ignored the forecast.

The rescue was measured the same day, applied once at the first dock on or after day 100, over 30 seeds of up to 500 days. Without the stake, 4 of 30 `mixed` careers and none of the `trader` careers paid off Cole; with it, all 30 of each did, as they do with no rescue. The lost cargo caused it, not the tow: without the tow's debt and heat, just as few paid off.

- After the change, run `make balance`. Its existing bands must still hold in normal mode.
- Add a check that a bot which repairs early and refuses fatal forecasts loses its ship in fewer than 1 career in 20. **(call)**
- Add a check that a rescue doesn't end a career: of `mixed` bot careers whose ship is wrecked on the first jump on or after day 100, at least 8 in 10 pay off Cole within 500 days. **(call)**
- If life support still rarely matters, raise its own multiplier rather than the shared one.

## Documentation

`DEVELOPMENT.md`, the view-mode line in `CLAUDE.md`, and the in-game instructions describe the new rules. One ADR records why surrender and breakdowns can't destroy the ship, and another why the tow raises heat but has no other effect of a loan, and why it includes a stake.

## Left to the builder

Names, file layout, component structure, exact wording in every language, the look of the screens within the existing style, and which existing art to use.
