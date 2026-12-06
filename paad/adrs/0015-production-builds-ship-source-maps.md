# ADR 0015: Production builds ship source maps

Date: 2026-12-06
Status: Accepted

## Context

`vite.config.js` sets `build.sourcemap: true`, and `make deploy` copies all of
`dist/`, maps included. The 2026-12-06 architecture review flagged this as a
security misconfiguration: the maps publish the original source, comments and
the dev-admin panel included.

The repository is public on GitHub. The maps publish nothing that isn't
already there. A secret committed to the source would be public whether or not
maps ship, and one the game uses at runtime would be in the bundle anyway.

## Decision

Keep `build.sourcemap: true` for production builds.

## Alternatives rejected

- **Turn maps off, or use `'hidden'`**: gives up readable stack traces from
  the deployed game and protects nothing.

## Consequences

- If the repository becomes private, revisit this: the maps would then expose
  source that is otherwise unpublished.
- Secrets never go in `src/`. Source maps don't decide that; the bundle does.
