# ADR 0013: A failed job bans the giving board; only abandoning costs a fee

Date: 2026-12-05
Status: Accepted

## Context

`docs/plans/2026-12-05-job-abandon-penalty-design.md` adds two penalties for
walking out on a job: a 30-day ban from the giving station's job board, and a
10% fee. The first draft applied both only to abandoning. A missed deadline
cost only the rep hit, so once a job was doomed, letting it lapse was always
cheaper than abandoning it. The penalty reached only players who clicked
Abandon.

## Decision

The ban is set in `failMission`, so every failure sets it: abandoning, a
missed deadline, seized cargo, a kidnapped passenger. The station doesn't care
why the job wasn't done. Cole's jobs (`source === 'cole'`) set no ban.

The fee is charged in `abandonMission` only. That departs from ADR 0007's
"abandoning costs what failing costs" on purpose: abandoning gets the job
slot and the hold back early, and the fee is the price of that.

## Alternatives rejected

- **Ban on abandon only**: letting a job lapse dodges the ban, so the
  penalty only reaches players who abandon openly.
- **Ban on abandon and missed deadline only**: needs two call sites and
  breaks ADR 0007's one-failure-path rule. Seized cargo and kidnapping still
  leave the job undone.

## Consequences

- A new way to fail a job gets the ban through `failMission`.
- A Cole job that misses its deadline must not ban the board where Cole gave
  it. The `source` check guards that.

## Amendment (2026-12-14)

A missed deadline charges the same fee as abandoning, in
`checkMissionDeadlines`. Without it, waiting out a doomed job was cheaper than
abandoning it. Seized cargo and a kidnapped passenger still charge no fee, so
the title and the Decision's "in `abandonMission` only" no longer hold.
