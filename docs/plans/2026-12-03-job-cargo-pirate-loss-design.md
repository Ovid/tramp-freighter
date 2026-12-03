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
2. The pirates take cargo only when their share of the trade cargo (the
   stacks without a `missionId`) comes to at least one unit. The share is
   rounded down per stack, so a hold with only job cargo, or with only a
   few trade units, gets the cash demand, which goes on to kidnapping or ship
   damage as it does now. A token unit of trade cargo never makes tribute
   free.
3. Dump Cargo jettisons its share of every stack, job stacks included.
4. A delivery job completes only when its full `missionCargo.quantity` is
   aboard, counting the hold and the hidden compartment together. A job left
   short by an outcome fails at once, and the outcome screen lists it as a
   job lost.

## Changes

1. **`hasTradeCargo(cargo, percent)`** (`src/game/utils/cargo-space.js`)
   is true only when some stack without a `missionId` would lose at least
   one unit at `percent`, using the same rounding as the percentage loss in
   `outcome.js`. Accepting the demand and a successful counter-offer
   (`negotiation.js`) and the text in both tribute panels already call it.
   They pass the percent the outcome will use: the encounter's
   `demandPercent` for accepting the demand, and `SUCCESS_CARGO_PERCENT`
   for a successful counter-offer. A failed medicine claim does not check
   today, and always returns `cargoPercent`. It must check too, with
   `demandPercent`, and when the check fails it gets the same cash demand
   as accepting the demand. Player-facing text that says the hold has no
   cargo (the panels and the credit-demand outcome) is reworded, because
   the credit demand now also applies to a hold with job cargo or too
   little trade cargo.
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
5. **Old saves** (`addStateDefaults` in `src/game/state/state-validators.js`):
   a save from before this change can hold a job whose cargo is already
   short, from an earlier tribute or dump, or from job cargo stored with an
   NPC, which loading already drops. On load, each active job whose stacks
   in the hold and the hidden compartment add up to more than zero but less
   than `missionCargo.quantity` has its quantity lowered to that total. This
   runs after the NPC storage cleanup. The job stays completable, as it was
   before this change. Without it, the job would never be offered at its
   destination, with no reason shown, and the next cargo outcome would fail
   it as "its cargo is gone" while the cargo was still aboard.

## Known limits

- Losses round down, so a dump never takes a job's single item, such as
  Cole's package.
- A job from an old save that was already short still pays in full (change
  5). This happens only for jobs already in progress when the change ships.
- Dump Cargo with an empty hold is still a free, sure escape that costs only
  fuel. This was true before this change, and it is logged in
  `docs/backlog.md`.

## Tests

Write each test first and watch it fail before writing the code:

- Tribute leaves job stacks untouched and takes its share of the trade
  stacks.
- A hold with only job cargo gets the cash demand.
- A hold with job cargo and a trade stack too small to lose a unit (such as
  4 units at 20%) gets the cash demand, and so does a counter-offer on a
  stack under 10 units at 10%. A failed medicine claim on such a hold gets
  the cash demand too.
- Dump Cargo cuts job stacks, and the job fails and is listed in
  `failedJobs`.
- `completionBlocker` blocks a job whose cargo is short, and allows one
  whose full quantity is split between the hold and the hidden compartment.
- The warning function returns the titles of the jobs a dump would fail,
  and an empty list when none would.
- Loading a save lowers a short job's quantity to what is aboard, counting
  the hidden compartment, and leaves full jobs and jobs with nothing aboard
  alone.

## Cleanup

Remove the two backlog entries this change resolves: "Delivery missions pay
in full after partial cargo loss" and "Pirate tribute takes client mission
cargo with no consequence".
