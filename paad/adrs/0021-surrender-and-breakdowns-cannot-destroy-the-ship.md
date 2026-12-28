# ADR 0021: Surrender and breakdowns cannot destroy the ship

Date: 2026-12-28
Status: Accepted

## Context

A ship whose hull, engine, or life support reaches 0% is lost: the player is
rescued at a high price, or in hard mode dies and the save is deleted
(`docs/superpowers/specs/2026-12-28-ship-loss-design.md`). Many things damage
the ship. Some are risks the player takes, such as jumping in a worn ship,
fighting pirates, or running from customs. Others simply happen: a breakdown
on arrival, or pirates taking payment from a captain who has no money.

## Decision

Only a risk the player chose can lose the ship. Damage from surrendering, from
a breakdown, and from every way of repairing one is marked `survivable` in its
costs, and stops at 1%. A system already below 1% keeps what it has. Previews
show the damage after that limit.

Every pirate encounter starts on a screen that offers surrender, so there is
always one answer that is sure to spare the ship. A choice that isn't says so
on its card, including one that could lead to a fight with no safe way out.
The × button went from the pirate screens because it chose Flee without
showing that risk.

## Consequences

- A new cost that damages the ship must say whether the player chose the risk.
  If not, set `survivable`.
- A captain at 1% who surrenders repeatedly takes no further damage. That is
  accepted: the next jump would lose the ship, and the jump screen says so.

## Alternatives rejected

- **Everything can destroy the ship.** A breakdown rolled on arrival could end
  a hard-mode career with nothing the player could have chosen instead.
- **Block the jump at 20%, as before.** It stranded players who had no money
  for repairs, and nothing was at stake for those who had.
