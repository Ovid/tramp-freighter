# ADR 0004: `no-console` bans `console.log` and allows `warn` and `error`

Date: 2026-11-28
Status: Accepted

## Context

The lint-enforcement design (`docs/plans/2026-11-28-lint-enforcement-design.md`)
turns on `no-console`. The only logger, `src/game/utils/dev-logger.js`, prints
only when `DEV_MODE` is on, and its doc comment says that real failures use
`console.warn`/`console.error` directly. Most of the 34 console calls in `src`
are those failures: save errors, `ErrorBoundary`, game start-up, dialogue and
event subscriber errors.

## Decision

`no-console: ['error', { allow: ['warn', 'error'] }]`, with `dev-logger.js`
exempt. Debug output goes through `devLog`. In tests, the `tests/setup.js`
guard fails a test on an unmocked `console.warn` or `console.error`.

## Alternatives rejected

- **Ban every console method outside the logger module**: real errors would
  have to go through `devWarn` and would stop showing up for players, or each
  call site would need an `eslint-disable` comment.
- **Add an always-on `logError`/`logWarn` and route every call through it**:
  this gives one choke point but means more changes and more tests, and
  nothing needs that choke point yet.

## Consequences

- Nothing stops someone from writing a `console.warn` where a `devWarn` would
  do. Review has to catch that.
- If errors are ever sent to a remote reporter, revisit the always-on logger
  alternative.

## Amendment (2026-12-18)

`BaseManager.warn` always prints, like `BaseManager.error`; a manager's
dev-only note goes through `BaseManager.log`. Before this, `warn` was
dev-only despite its name, and faults a stale save causes (an unknown
queued narrative, a penalty naming an unknown NPC or faction) were never
printed in production.
