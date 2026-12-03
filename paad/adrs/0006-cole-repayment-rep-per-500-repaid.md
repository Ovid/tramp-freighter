# ADR 0006: Cole repayment reputation is earned per ₡500 repaid, once-only payoff bonus

Date: 2026-12-01
Status: Accepted

## Context

Marcus Cole's reputation now lowers the interest on the player's debt
(`docs/plans/2026-11-30-npc-services-design.md`), from 5% at Warm to 20% at
Family. Three of Cole's reputation rules had no limit:

- Every payment gave `max(1, floor(amount / 500))`, so paying in small chunks
  earned more than paying the same total at once.
- Every payment that brought the debt to 0 gave +15, every time.
- Every borrow gave +1.

Borrowing ₡100 and repaying it at once earned +17 for a ₡10 fee, at any
station, with no heat left over, because clearing the debt resets heat. Docking
fees and fines that reopen a zero debt led into the same +15.

## Decision

- Payment reputation comes from the running total repaid: a payment earns
  `floor(newTotalRepaid / 500) - floor(oldTotalRepaid / 500)`. How the
  player splits payments doesn't change the total earned.
- The +15 debt-cleared bonus is given once per game, behind a saved flag.
  The save validator defaults it to `true` for saves that have already
  cleared a debt, so old saves don't get it again.
- Borrowing gives no reputation.

## Alternatives rejected

- **One-time payoff bonus only**: borrow-repay still earns +2 per cycle, and
  paying in ₡100 chunks still earns +1 per click.
- **Fix only the docking-fee path**: the borrow-repay loop and fines stay
  open.
- **Keep +1 per payment but limit it to once per game day**: it would keep a
  "Cole respects frequent payers" feel, but it still rewards splitting a
  payment across days and needs a new saved field.

## Consequences

- Paying off the starting ₡10,000 still gives about +20, plus +15 once, as it
  did for players who paid in ₡1000 chunks. Players who paid in ₡100 chunks
  get less than before.
- Reputation already farmed in existing saves is kept.
- Any new Cole reputation source tied to money must be counted from
  cumulative totals or be once-only, never per call.

## Note, 2026-12-03

Every credit amount was multiplied by 10
(`docs/plans/2026-12-03-credit-scale-x10-design.md`). The divisor is now
₡5,000 and the starting debt ₡100,000. The rule itself is unchanged, and so is
the reputation a player earns for repaying the same share of their debt.
