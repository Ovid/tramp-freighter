# ADR 0017: Tests don't `vi.mock` our own modules

Date: 2026-12-15
Status: Accepted

## Context

A whole-file mock of one of our modules hides that module's behaviour from
the test. In 440172a8 the mechanical failure panel's test mocked
`useGameEvent.js`, so no test could notice the panel dropping an event
subscription. A missing mock export already fails loudly; the danger is a
mock that hides the wiring under test, so removing the wiring passes. 70 test
files mock something under `src/` today; 26 of them mock `useGameEvent`.

## Decision

`tests/unit/no-internal-mocks.test.js` rejects `vi.mock` / `vi.doMock` of any
module under `src/`, except `@game/engine/scene`, whose `initScene` needs
WebGL. That mock must spread `importOriginal()`. Mocks whose path is not a
string literal are rejected, so the lock can resolve every target.

Existing mocks sit on a `LEGACY` map (file → allowed targets) with a stale
check and a pinned `LEGACY_TARGET_COUNT`. The count catches net growth, not a
swap that removes one entry and adds another, so review rejects any added
`LEGACY` line. The `useGameEvent` mocks are converted now and never allowed
on `LEGACY`. Adding a test to a legacy file converts that file in the same
change (review, not the lock).

Update (2026-12-21): architecture flaw F-23 converted every legacy file.
`LEGACY` is empty and `LEGACY_TARGET_COUNT` is 0.

Tests use `createRealGame()` + `createWrapper()`; to force one answer, they
`vi.spyOn` the real game.

## Alternatives rejected

- **Legacy list without a count**: adding an entry turns the failure green.
- **Leave `useGameEvent` mocks for opportunistic conversion**: the next
  event-wiring fix can land in one of those 26 files and repeat 440172a8.
- **Shape-check mocks against real exports**: a missing export already fails
  loudly; with internal mocks gone there is little left to check.
- **Ban `vi.spyOn` on game objects**: 250 calls, many legitimate, and a spy on
  a renamed method already fails.

## Consequences

- Component tests are slower and need a real game set up into the state
  under test.
- Converting a legacy file lowers `LEGACY_TARGET_COUNT` in the same change.
- Revisit `vi.spyOn` if a stubbed return value that no longer matches the
  real one ever lets a bug through.
