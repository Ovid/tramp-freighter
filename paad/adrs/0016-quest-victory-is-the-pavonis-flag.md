# ADR 0016: A won game is `meta.victory`, not a quest stage

Date: 2026-12-13
Status: Accepted

## Context

The Tanaka quest has two ways of saying "finished". `advanceQuest` sets
`completedDay` when the stage reaches `victoryStage` (6), and
`isQuestComplete` checks that stage. The Pavonis Run sets `meta.victory`.
The quest defines stages 1–5 only, and no player path advances to stage 6:
the last dialogue advance enters stage 5, and winning goes through the run.

The rules-into-code design gates `advanceQuest` on `canAdvanceQuest`, which
calls `canStartStage` for the next stage, and `canStartStage` refuses a stage
with no definition. That makes stage 6 unreachable by any
action.

## Decision

`advanceQuest` refuses past the last defined stage. A won game is
`meta.victory` and nothing else. The branch in `advanceQuest` that sets
`completedDay` goes, and `isQuestComplete` is deleted or reads
`meta.victory`. The guard that refuses when `completedDay` is already set
stays, and so does the field in `QuestState`: a save from before this change
can carry it, and the guard keeps that quest closed.

## Alternatives rejected

- **Treat the victory stage as always startable**: keeps a "quest complete"
  state that no player reaches, beside the flag that does mean it.

## Consequences

- Tests that need a finished quest write that state directly.
- A future quest that ends through `advanceQuest` needs a stage definition
  for its last stage, or this ADR revisited.
