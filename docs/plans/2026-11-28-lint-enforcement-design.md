# Lint Enforcement Design

**Branch:** `ovid/linting`
**Goal:** Replace CLAUDE.md prose rules with deterministic checks wherever a tool can enforce them, fix the existing violations, then delete (or shorten) the prose.

## Principle

A CLAUDE.md rule is **deleted** only when a tool covers it fully. A rule a tool covers partly is **shortened to a one-line pointer** to the check. Rules about intent (TDD order, "why" comments, `Math.ceil` for credits, hot-loop allocation, Three.js disposal) stay as prose.

## Verified baseline (2026-11-28)

| Check | Violations today |
|---|---|
| `Math.random` outside `scene.js` | 6 |
| `Date.now` in `src/game` | 13 (7 IDs, 3 seed defaults, 2 save timestamps, 1 cache-buster) |
| `no-console` | 34 in 16 files |
| `getState()` in UI dirs | 1 (`DevAdminPanel.jsx`) |
| `process.env.NODE_ENV` | 2 |
| `prefer-const` | 1 |
| explicit `numRuns` < 100 | 1 |
| `saveGame()` in managers | 0 |
| `../` imports in `src` | 417 (2 dynamic) |
| `no-magic-numbers` (ignore 0,1,-1,2,100; excl. constants/data) | ~118 |
| `const X = <number>` outside `constants.js` | 7 |
| react-hooks v7 recommended | 23 (15 set-state-in-effect) |
| jsx-a11y | not yet measured |
| `tsc --checkJs` (non-strict) | 147, before manager annotations |
| jscpd (min 40 tokens, no max-lines, excl. data) | 92 clones, 2.32% |
| test stderr | 0 bytes |

Known tool limits (verified against tool source):

- `no-magic-numbers` ignores bare literal initializers (`const X = 5`) and object properties. The extra `no-restricted-syntax` rule closes the declarator gap.
- react-hooks `purity` flags impure calls only during render. It does not replace the `Math.random` ban.
- `no-restricted-imports` ignores dynamic `import()`.
- jsx-a11y recommended turns `control-has-associated-label` **off**, so it has to be enabled explicitly.
- jscpd skips any file over 1000 lines by default, so `--max-lines` must be raised.

## Decisions

- **Date.now:** banned in `src/game/**`. The legitimate uses move behind `src/game/utils/clock.js`, the only exempt file.
- **IDs:** `${prefix}_${gameDay}_${seeded suffix}`; encounters use `gameDay` + `systemId`. No save-format change.
- **Imports:** every `../` in `src` is banned; `./` is still allowed. The rewrite is done by script.
- **Magic numbers:** allow 0, 1, -1, 2 and 100. Exempt `constants.js`, `src/game/data/**` and tests.
- **Type checking:** `jsconfig.json` with `checkJs`, covering all of `src`, non-strict; `tsc --noEmit` runs in `npm run all`.
- **Import order:** `simple-import-sort`, grouped as packages → `@game`/`@hooks`/`@context` → `@components`/`@features` → `./` → `.css`.
- **Scope:** everything lands on this branch.

## Order of work

Each step is one commit or a few. `npm run all` passes after every commit. Each step's CLAUDE.md edit goes in with it.

1. **Config cleanup:** delete the dead `js/**` block and the repeated `no-console: off` lines. Remove the `process` global from both blocks so `no-undef` catches `NODE_ENV`, and delete the 2 test-only branches.
2. **Small rules:** `no-var`, `prefer-const`, `saveGame` ban in managers, `numRuns` < 100 selector in tests, `getState` ban in `src/features`, `src/components` and `src/hooks` (`useGameEvent` exempt).
3. **Randomness:** ban `Math.random` (`scene.js` exempt). Move the 6 sites to `SeededRandom`, each fix TDD (same seed gives the same output).
4. **Clock:** add `clock.js`. Fix the 7 IDs, TDD (advancing the wall clock does not change the ID).
5. **Logging:** `no-console`, exempting the logger modules.
6. **Aliases:** run a one-off codemod (kept outside the repo) on the 417 imports. Fix the 2 dynamic imports by hand, then turn on the `../*` ban.
7. **Import order:** `simple-import-sort` with autofix.
8. **Magic numbers:** `no-magic-numbers` plus the declarator rule. Move the values into `constants.js`.
9. **React hooks:** the full recommended preset. Write a test for each component before refactoring its effects.
10. **Accessibility:** jsx-a11y recommended plus `control-has-associated-label`. Measure first, then fix.
11. **Type checking:** add `jsconfig.json` (with the paths from `shared-config.js`) and the `typescript` devDependency. Annotate the 27 managers with their capability typedefs and fix the errors. Remove `capabilities.js` from knip's `ignore`.
12. **Outside ESLint:**
    - jscpd in `npm run all` with a 2.32% threshold.
    - A `tests/setup.js` guard that fails a test on an unmocked `console.warn` or `console.error`.
    - A Claude Code PreToolUse hook in `.claude/settings.json` that blocks `git commit` with `$(` or `<<`, set to block if the hook fails.
13. **Final CLAUDE.md pass.**

## Risks

- Steps 6 and 7 touch nearly every file. Merge or rebase other open branches first.
- Step 9 changes runtime behaviour, so its tests come first.
- The console guard can't see code paths that check `isTestEnvironment` (backlog item).
- The jscpd threshold is a ratchet on a percentage, not a ban on new clones.
