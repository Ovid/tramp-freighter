# ADR 0014: Bump the save version only when old data must be transformed

Date: 2026-12-06
Status: Accepted

## Context

DEVELOPMENT.md said every state-shape change must bump `SAVE_FORMAT_VERSION`
and add a migration step. In practice, commits bumped only when old data had
to change: de2e3c71 moved 5.0.0 saves to the x10 credit scale. Fields that
were only added went through `addStateDefaults` with no bump: 58e7ce87
(`missions.boardBans`), d6a7128e, dc1d1b84 and e954566d. The 2026-12-06
architecture report (F-23) flagged the gap between the doc and the practice.

## Decision

- **Transform** (rename, rescale, restructure data old saves already hold):
  bump `SAVE_FORMAT_VERSION`, write a step in `state-validators.js`, and add
  its row to `MIGRATIONS`.
- **Addition** (a new field old saves simply lack): no bump. Give it a default
  in `addStateDefaults` and validate it like any other field.

## Alternatives rejected

- **Bump on every shape change**: the step for an added field would only
  restamp the version, which adds ceremony without making a load any safer.

## Consequences

- A new field must have a default that makes sense for a save made before it
  existed.
- The version number signals data transforms, not every change to the shape.
