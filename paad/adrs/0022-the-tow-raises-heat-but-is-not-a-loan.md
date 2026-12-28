# ADR 0022: The tow raises heat but is not a loan

Date: 2026-12-28
Status: Accepted

## Context

When the ship is lost in normal mode, Marcus Cole pays ₡20,000 for the tow and
adds it to the debt, even if the player has the credits or had cleared the
debt. Borrowing from Cole does three things besides raising the debt: it raises
his heat, pulls the next check-in closer, and starts a period in which early
repayment carries a fee.

## Decision

The tow raises Cole's heat by the base amount of any loan
(`HEAT_BORROW_BASE`), because he worries about a borrower who loses ships. It
does not move the next check-in, and it carries no early repayment fee. The
player didn't ask to borrow, and may pay it back at once.

It includes a stake: a captain left with less than ₡10,000 is lent the
difference with the tow. The stake raises no heat of its own.

## Why a stake

The rescue takes the cargo, and a trader keeps most of their money in cargo.
Without a stake, 4 of 30 `mixed` careers rescued at the first dock on or after
day 100 paid Cole off within 500 days, and none of the `trader` careers did.
With it, all 30 of each did. A rescue the player can't recover from would be a
death that takes longer.

## Consequences

- `DebtManager.addTow()` is separate from `borrow()`. A new effect of
  borrowing doesn't reach the tow unless someone adds it there.
- `make balance` checks that at least 80% of rescued `mixed` careers pay Cole
  off by day 500 (`BANDS.rescued`).
