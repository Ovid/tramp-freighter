# First-Run Tutorial

## Why

The game has grown complex enough that new players need help learning how to play. Today a new game opens the Captain's Briefing, one long page of text. It never mentions achievements, mentions settings only in an aside about the antimatter view, and recommends electronics and parts without saying that both are restricted at Sol, where every game starts. The customs fine is ₡10,000 and the player starts with ₡5,000. In the March 2026 new-player UAT, that first trade left the player broke.

The hard part of the game is how the steps connect: buy, jump, sell. So the player learns by making a first trade run in their own game.

## Goals

- A new player finishes the tutorial having docked, bought, jumped, and sold.
- It can be skipped at any point with one click.
- It can be replayed from settings, in the current game, wherever the ship is.
- Every player is told where achievements and settings are, including one who skips.
- The briefing stops steering beginners into restricted goods.

## Non-goals

- Protecting the first run. Credits, days, pirates, and customs are real.
- Teaching everything. Jobs, people, upgrades, the info broker, and encounters stay in the briefing or explain themselves.
- A practice game separate from the player's own, or a reward for finishing.
- Highlighting or dimming parts of the screen.

## What would make this a failure

- It blocks a control, or a step leaves the player stuck.
- It says a step is done when it isn't, such as counting pirates taking cargo as a sale.
- It covers the button it's asking the player to press.
- It nags someone who skipped it.

## Research

- [Andersen et al., CHI 2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf), 45,000 players and three games: tutorials helped only in the most complex game. There, help shown when needed beat an up-front manual (40% more levels completed). Restricting players to the taught action showed no benefit. The authors warn that the results may not carry over to commercial games.
- [Nielsen Norman Group](https://www.nngroup.com/articles/mobile-tutorials/), a small study of mobile apps: people who read a tutorial did no better than those who skipped it, and rated the tasks as harder.
- [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/include-interactive-tutorials/): interactive tutorials beat an instructions screen.

## Approaches

1. **The game tracks the step (chosen by Ovid).** The current step is saved with the game. Successful actions move it on, and the box on screen only shows it. It is accurate, survives a reload, and can be tested without the interface. It adds a little saved state.
2. **The box infers steps from what changes on screen.** This is less code, but the game announces no trades, so cargo lost to pirates could look like a sale and salvage could look like a purchase.
3. **Derive steps from what the player has ever done.** Rejected: in a replay every step would already be complete.

## What the player sees

```
FIRST RUN  3 of 7                        [–]
Buy something to sell in another system.
Medicine is cheap here. Goods marked
RESTRICTED can get you fined and seized,
so leave them for now.

[Next step]                  [Skip tutorial]
```

The box replaces the briefing that opens after the ship is named. The briefing stays under Instructions in settings. The box teaches only how to play, so the ship-naming dialog tells the story the briefing opened with: years of hauling, an old ship, the debt to Marcus Cole, and the wish to retire.

- **Skip tutorial** ends it at once. A notice then says where achievements and settings are and that the tutorial can be replayed from settings. It stays up about as long as the arrival-gift notice (8 seconds).
- **Next step** moves on without doing the step. It is the way out when a step can't be done, such as buying with a full hold.
- **The [–] button** shrinks the box to its title and, before the last step, **Skip tutorial**, so skipping always takes one click. Shrinking is interface state and isn't saved.
- The last step has a **Done** button in place of the other two.

### Steps

Step ids are permanent, since saves hold them.

| # | Id | Completes when | Draft text |
|---|---|---|---|
| 1 | `dock` | The ship docks. Passed over if already docked when the step is reached | Every trade starts at a station. Press **Dock** to go aboard. |
| 2 | `finance` | The Finance panel opens | Open **Finance** to see what you owe Marcus Cole, and when the next interest lands. |
| 3 | `buy` | The player buys a good that isn't restricted here | Open **Trade** and buy something to sell in another system. *(At Sol:)* Medicine is cheap here and sells for more elsewhere. *(Everywhere:)* Goods marked **RESTRICTED** can be seized and get you fined, so leave them for now. Other systems restrict other goods, so check again before you jump. |
| 4 | `pick` | The panel opens for a system connected to this one by wormhole. Any jump also completes it | Press **Routes** to list the wormhole connections. Pick one. *(At Sol:)* Alpha Centauri and Barnard's Star both allow medicine. *(Everywhere:)* Its panel shows the fuel and days the jump costs, and warns if your cargo is restricted there. |
| 5 | `jump` | A jump succeeds | Press **Jump to System**. If the panel says your cargo is restricted there, pick another system first: a customs fine can cost more than you have. |
| 6 | `sell` | The player sells, or fences, goods bought in another system | Dock and sell your cargo in **Trade**. Prices differ from system to system, and that difference is your living. While you're docked, **Refuel** and check **Repairs**. |
| 7 | `wrap_up` | The player presses Done | You know the ropes. The trophy button shows your **achievements**. The gear button opens **settings**: sound, language, jump warnings, **Instructions**, and **Replay tutorial**. |

Rules:

- `finance` comes before `buy` so that buying leads straight to jumping. A player who jumps as soon as `buy` completes then still has the jump and the sale counted.
- At Sol, `buy` suggests medicine, and `pick` suggests Alpha Centauri or Barnard's Star. Of the goods allowed at Sol, medicine is the only one that reliably pays: on day 0, grain and ore lose money at all eight neighbors and tritium at five. Those two neighbors are the only ones where medicine is legal. This is a suggestion: any unrestricted good still completes `buy`, and any connected system completes `pick`. Away from Sol, both steps leave the suggestion out.
- The step decides what completes it; where the player is decides the wording. The text never names a button the player can't get to from there. The drafts above are for the usual place. The others:
  - `finance` and `buy` in orbit: dock first.
  - `jump` with no connected system's panel open: press **Routes** and pick a connected system. Routes opens the map from the docked screen too.
- Only the current step can complete. The one exception is that a jump during `pick` completes both `pick` and `jump`.
- Buying a restricted good doesn't complete `buy`, and the text already says why. It isn't refused.
- The starting grain was bought at Sol, so selling it elsewhere completes `sell`.
- Button names inside the text come from the buttons' own messages, as the briefing does with `withElements`, so the two can't drift apart.
- The RESTRICTED mark in Trade covers only the current system. Medicine is unmarked and cheap at Sol but restricted in contested systems, which are six of Sol's eight neighbors. The system panel already lists cargo restricted at the destination, so `pick` and `jump` send the player there. This is advice only: they can still jump.
- Where the HUD is the bar across the top (phones, and the docked screen at 1050px or less), **Dock** and **Routes** are hidden until the bar is opened. Any text that names either button needs its own wording there: open the bar at the top first. An open panel disables the bar, so the text says to close the panel first. The open bar covers the box. On a phone in orbit, that wording leaves out the rest of the step's text, which would fill the map, except where medicine is allowed. So `pick` doesn't say there what a system's panel shows; `jump` repeats the restricted cargo warning.
- On a phone, the docked screen covers the achievements and settings buttons. There, the wrap-up text and the skip notice must say they're on the star map, and to press **Undock** to get there. If a station panel covers **Undock**, the wrap-up text says to close it first.

### When it shows

It shows in orbit and at the station, including the star map opened from the dock. It is hidden during encounters and their outcomes, a jump in progress, the Pavonis run, the epilogue, and the colony after the credits. It returns at the same step.

Dialogs, narrative events, and notices appear above it. Station panels appear below it, since the box explains what to do in them.

### Placement

- **Desktop:** it must not cover the button a step asks for, and the right side holds most of them: the station's list of services, and the system panel with **Jump to System** at its foot. So it sits at the bottom center, between the HUD and that side. While a station panel is open in the center, it moves to the bottom left, over the HUD's lower rows, because the steps still ask for the services on the right. Routes is in those rows, so any text that names it says to close the panel first, which moves the box back. If the window is too narrow to clear the panel, it starts shrunk. It is above panels and below dialogs, and must stay clear of the region legend, **Back to station**, and the dev-only gear.
- **Phone:** along the bottom, above the star map's toolbar. While a full-screen panel is open, it starts shrunk, so it covers less of it. While the box shows, the docked screen and every full-screen panel, including the system panel, get extra space at the bottom equal to the box's current height, full or shrunk. Their last buttons (**Undock**, **Jump to System**, and the last **Sell** row) can then always scroll clear of it.

- **Short windows:** in a window 500px high or less, such as a phone on its side, the box starts shrunk. Open, it would leave no room to scroll the buttons it names into view.
- **Region legend:** at 600px wide or less, the legend is hidden while the box shows, since there is no room for both. The map keeps its tints.
- **Settings menu:** while open, it and the corner buttons sit above the box and station panels, with or without a tutorial, because the last step asks for the menu and it opens where the box is. The expanded HUD bar still covers them.

### Starting and replaying

- It starts by itself only when a new game's ship is named, and does so for every new game, even if the player skipped it in an earlier one. Loading any save never starts it; a save made mid-tutorial resumes at its step.
- Settings gains a **Replay tutorial** button beside Instructions, on desktop and phone. It starts at step 1, or step 2 if docked, and closes the settings menu. Pressing it mid-tutorial starts over.
- The button is hidden in the colony after the credits, where there is nothing to trade.

### Accessibility

- The box is a labelled region, not a dialog. It never takes focus, and Escape doesn't skip it.
- Each new step is announced politely to screen readers.
- Its buttons are reachable by keyboard, and on phones are at least 44px.
- If focus is on a button that disappears when the step changes or the tutorial ends, focus moves somewhere sensible and isn't lost.

## The briefing

Change the cargo advice in all three languages. English draft:

> Your hold has 20 units of grain — enough to start, but raw commodities like grain and ore have thin margins. The real money is in manufactured goods: {electronics}, {parts}, {medicine}. Some goods are restricted in some systems, and customs can seize them and fine you more than you have, so look for the RESTRICTED mark before you buy and check the system panel before you jump. Your {manifest} will show you what you're hauling.

Add a sentence saying where achievements and settings are. Otherwise the briefing stays as it is.

## Constraints from the code

- **State.** The step is a saved preference, `tutorialStep`: a step id, or null when the tutorial isn't running. Null is the default, so older saves load unchanged with no format bump (ADR 0014). `restrictedExplained` is the precedent. A value that isn't a string or null makes preferences malformed, as with the other fields. An unknown id is treated as null, since a hint isn't worth refusing a save.
- **Rules live in the game.** A manager decides when a step completes. The coordinator exposes starting, skipping, moving on, and reporting that Finance or a system panel was opened, which only the interface knows. The game checks that a reported system really is connected.
- **Trades need announcing.** No event exists for a purchase or sale. `buyGood` and `_completeSale` must report success, whether by event or capability. `_completeSale` covers both ordinary and fence sales. Whether the stack was imported must be read before the sale removes it.
- **Docking and jumps** already emit `DOCKED` and `JUMP_COMPLETED`. Use `DOCKED`, not `DOCKED_CHANGED`, which also fires on load.
- **Click and Escape handling.** `useClickOutside` closes a panel on any click outside it, so the box needs its own exemption there, as notifications have. Don't give the box `data-panel`: Escape would then stop closing other panels.
- **Text** goes in all three catalogs, and the i18n tests and language guide rules apply.
- **Existing tests** that start a new game close the briefing first (about a dozen files look for "Close modal"). They need to change with it.

## Testing

- **Game:** each step completes on its action and on nothing else. Cover pirates taking cargo, salvage, a restricted purchase, selling goods bought here, and a refused jump. Also cover replaying while docked, skipping, and the save round trip, including an old save and an unknown id. Buying and then jumping without opening a system panel must count both `pick` and `jump`.
- **Suggested trade:** medicine is legal at Sol, Alpha Centauri, and Barnard's Star, and sells for more than its Sol price on arrival at both from a day 0 start. A later price or restriction change then can't leave the advice wrong.
- **Interface:** a new game shows the box and not the briefing. It hides and returns around an encounter. Clicking it leaves an open panel open. Skipping shows the notice. The wording follows the player: `finance` and `buy` in orbit, `pick` in orbit, and `jump` after the panel is closed.
- **By eye:** no step's button is covered at any size: desktop, a short window (800px high), a window under 1050px, and a phone (scrolled to the end of the docked screen, Trade, and the system panel), in English, French, and Spanish.

## Calls made while writing this

These weren't discussed. Ovid should check them:

- The **Next step** button, so a step can't trap anyone.
- A restricted purchase doesn't complete `buy`.
- Cargo restricted at the destination gets a warning in the text, not a block or a suggested route.
- On desktop, the box moves aside when a station panel opens.
- It starts in every new game. Remembering a skip would need storage outside the save.
- The box can be shrunk, and starts shrunk over full-screen panels on a phone.
- No **Replay tutorial** button after the credits.
- The skip message is a notice that fades, so skipping takes one click.

## Left to the builder

Names of files, managers, events, and methods; how the box is styled within the existing look; whether trades report by event or capability; final wording, within the drafts above.
