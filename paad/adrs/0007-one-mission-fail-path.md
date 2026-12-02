# ADR 0007: Every mission failure goes through one `failMission`

Date: 2026-12-01
Status: Accepted

## Context

A job fails in three places: `checkMissionDeadlines`,
`failMissionsDueToCargoLoss` and the kidnap branch of `OutcomeManager`. Each
had its own copy of the penalties, and they had drifted: only the deadline
path cost Cole rep, and the kidnap path called `abandonMission`, which
refuses an unabandonable job, so a kidnapped passenger on a Cole job stayed
aboard. Cole favor jobs (`docs/plans/2026-12-01-cole-favors-and-tier-6-art-design.md`)
add another penalty, +15 heat for a failed mandatory job, which would have
needed a fourth copy.

## Decision

`MissionManager.failMission(mission, reason)` removes the job, clears its
cargo, applies `penalties.failure`, −5 Cole rep for `source === 'cole'` and
+15 heat when `mandatory`. All three fail paths call it. Abandoning stays a
separate, player-chosen action that respects `abandonable`; once allowed, it
also calls `failMission`, so abandoning costs what failing costs (the confirm
dialog promises "any penalties"). Before this, abandon kept its own copy
without faction penalties, and abandoning a passenger job just before its
deadline dodged the -3 civilians.

## Alternatives rejected

- **Patch each path**: a smaller diff, but it keeps three copies, and the
  drift between them is what caused the bug.
- **Make Cole's passenger unkidnappable**: hides the kidnap bug for Cole
  jobs only, and drops a danger the design wants.

## Consequences

- Any new failure penalty is added once, in `failMission`.
- Each fail path keeps only its own trigger logic (what failed and why) and
  its own notice (deadline notices, failed-job titles from cargo loss).
- A new way to fail a job must call `failMission`, never splice
  `missions.active` itself.
