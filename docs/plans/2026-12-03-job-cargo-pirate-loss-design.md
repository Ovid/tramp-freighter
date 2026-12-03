# Job cargo and pirate losses

## Problem

Any percentage cargo loss takes a share of job cargo along with everything
else: pirate tribute (20%), a successful counter-offer (10%), a failed
medicine claim, and Dump Cargo (50%). `outcome.js` applies `cargoPercent` to
every stack without checking `missionId`. The job still pays in full, because
`hasMissionCargo` only checks that a stack with the job's ID exists, not how
much is in it. UAT saw tribute take 7 → 6 Prohibited Tech and a dump take
15 → 8 freight, and both jobs paid in full.

## Decision

Tribute spares job cargo. When the hold holds only job cargo, the pirates
fall back to the cash demand, and a player who can't pay faces kidnapping or
ship damage. That raises the tension, and it is on purpose.

Dump Cargo is the player's own choice, so it does jettison job cargo. A job
left short fails.

Rejected:

- Pirates take job cargo and the job fails. This was consistent with
  kidnapping and the Cole favors design, but we chose the cash demand and
  kidnapping as the source of tension instead.
- Pay scaled to the cargo left. It would need new pay rules and UI, and
  nothing in the game works that way.

## Rules

1. Tribute never takes job cargo. Tribute means accepting the demand, a
   successful counter-offer, or a failed medicine claim.
2. A hold with only job cargo has no "trade cargo". Pirates demand cash, and
   then go on to kidnapping or ship damage as they do now.
3. Dump Cargo jettisons its share of every stack, job stacks included.
4. A delivery job completes only when its full `missionCargo.quantity` is
   aboard, counting the hold and the hidden compartment together. A job left
   short by an outcome fails at once, and the outcome screen lists it as a
   job lost.

## Changes

1. **`hasTradeCargo`** (`src/game/utils/cargo-space.js`) stops counting
   stacks with a `missionId`. The pirates' choice between cargo and cash
   (`negotiation.js`) and the text in both tribute panels already call it.
2. **Percentage loss** (`src/game/state/managers/outcome.js`) skips job
   stacks by default. Dump Cargo (`combat.js`) sets a flag on its costs that
   lets the loss reach job stacks. A new source of percentage loss spares
   jobs unless it opts in. Add the flag to the outcome cost type in
   `game-state.d.ts`.
3. **Job cargo check** (`src/game/state/managers/mission.js`):
   `hasMissionCargo` adds up the job's stacks across the hold and the hidden
   compartment and compares the total with `missionCargo.quantity`.
   `completionBlocker` and `failMissionsDueToCargoLoss` both call it, so this
   one change fixes completion and failure together.
4. **Dump Cargo warning** (`src/features/danger/CombatPanel.jsx`): a pure
   function takes the cargo, the active jobs and the dump percentage, and
   returns the titles of the jobs a dump would fail. The option shows them
   in a warning, and shows nothing when the list is empty.

## Known limits

- Losses round down, so a dump never takes a job's single item, such as
  Cole's package.
- A save from before this change can hold a job that is already short. That
  job can no longer complete, and it fails at its deadline.
- Dump Cargo with an empty hold is still a free, sure escape that costs only
  fuel. This was true before this change, and it is logged in
  `docs/backlog.md`.

## Tests

Write each test first and watch it fail before writing the code:

- Tribute leaves job stacks untouched and takes its share of the trade
  stacks.
- A hold with only job cargo gets the cash demand.
- Dump Cargo cuts job stacks, and the job fails and is listed in
  `failedJobs`.
- `completionBlocker` blocks a job whose cargo is short, and allows one
  whose full quantity is split between the hold and the hidden compartment.
- The warning function returns the titles of the jobs a dump would fail,
  and an empty list when none would.

## Cleanup

Remove the two backlog entries this change resolves: "Delivery missions pay
in full after partial cargo loss" and "Pirate tribute takes client mission
cargo with no consequence".
