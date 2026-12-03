# ADR 0010: Pirate tribute spares job cargo; the player's own choices do not

Date: 2026-12-03
Status: Accepted

## Context

Every percentage cargo loss took its share of job cargo: pirate tribute,
a successful counter-offer, a failed medicine claim, and Dump Cargo. The job
still paid in full, because completion only checked that a job stack
existed. Design: `docs/plans/2026-12-03-job-cargo-pirate-loss-design.md`.

## Decision

- Pirate tribute never takes job cargo. The pirates take cargo only when
  their share of the trade cargo (stacks without a `missionId`), rounded
  down per stack, is at least one unit. Otherwise they demand cash, which
  can lead to kidnapping or ship damage. Pirates get cargo or cash, never
  nothing.
- A percentage loss spares job stacks unless its costs opt in. Dump Cargo
  opts in, because it is the player's choice.
- A delivery job completes only with its full quantity aboard, counting the
  hold and the hidden compartment. Any shortfall from an outcome fails the
  job at once.
- When an old save loads, a job that is already short has its quantity
  lowered to what is aboard, so it stays completable as it was.

## Alternatives rejected

- **Pirates take job cargo and the job fails**: matches kidnapping and the
  Cole favors design, but we chose the cash demand as the source of tension.
- **Pay scaled to the cargo left**: needs new pay rules and UI that nothing
  else in the game uses.
- **"Any trade cargo" means pay in cargo**: one unit of grain would make
  tribute free, because the share rounds down to zero.
- **Fail short jobs on load**: needs a new notice type and penalizes the
  player for an old bug.

## Consequences

- A new source of percentage cargo loss spares job cargo unless it opts in.
- Every path that pays pirates in cargo checks `hasTradeCargo` with the
  percent it will take.
- Only jobs already in progress in old saves can pay in full for a short
  delivery.
