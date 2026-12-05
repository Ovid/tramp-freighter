# ADR 0012: A pirate crew's strength comes from the hold and the hull, never outlaw reputation

Date: 2026-12-05
Status: Accepted

## Context

The pirate threat tier (weak, moderate, strong, dangerous) used to pick only
the portrait and label. The pirate threat tiers work makes it move combat
odds by up to 20 points. Design:
`docs/plans/2026-12-05-pirate-threat-tiers-design.md`.

The tier rules date from 2025-12-29 (04321a4d), when they changed nothing
the player could feel. Two of them pointed opposite to the rest of the game:

- Outlaw rep above +50 gave a Strong crew ("rival pirates").
- Outlaw rep below −50 gave a Weak one ("pirates underestimate law-abiding
  players").

Everything else says friendly outlaws make pirates easier: encounter chance
falls as outlaw rep rises, the pre-jump warning says "Outlaw reputation may
deter some pirates", and Whisper says "Run with outlaws and the lanes turn
friendlier". Winning a return fire gives +5 outlaw rep, so with the odds tied
to the tier, winning fights would earn harder fights. The only decrease is −2
for a failed illegal job, so the Weak side was close to unreachable.

A hull below 30% also gave a Strong crew. Tied to the odds, it costs a
damaged ship with a cheap hold 20 points, and nothing told the player why.

## Decision

- The tier comes from the hold's value (job cargo at the job's pay) and the
  hull only. Strong and Dangerous start at the encounter-chance thresholds
  themselves (`>=`), so a hold that draws more pirates draws a stronger
  crew.
- Outlaw reputation changes how often pirates come, not how strong they
  are.
- "Pirates smell blood": below 30% hull the crew is Strong unless the hold
  already makes it Strong or Dangerous. The encounter carries
  `threatCause: 'hull'`, and the encounter screen says "They've seen your
  damaged hull."

## Alternatives rejected

- **Keep the outlaw rules as written**: contradicts the pre-jump warning and
  makes winning fights a penalty.
- **Flip the outlaw rules** (friendly → weaker crews): agrees with the
  warning, but stacks a third reward (fewer pirates, weaker pirates, better
  fence prices) on players who are already rewarded. The hostile side would
  still almost never fire.
- **Drop the hull rule**: simpler, but loses tension we want. Showing the
  cause makes it fair instead.
- **Hull rule below the cheap-hold Weak check**: a hidden rule the player is
  never told about.

## Consequences

- A new input to the tier needs a visible cause on the encounter screen, the
  way the hull rule has one, so the player can learn the rule by playing.
- Changing the encounter-chance cargo thresholds changes the tiers too.
- The spiral from low hull is bounded: hull doesn't raise encounter chance,
  jumps are blocked at hull 20 or below until the player repairs, and
  Surrender and Dump Cargo don't depend on the tier.
