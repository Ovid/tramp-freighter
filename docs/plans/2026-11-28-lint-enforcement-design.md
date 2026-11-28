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
| `prefer-const` | 3 (1 in `src`, 2 in tests) |
| explicit `numRuns` < 100 | 1 |
| `saveGame()` in managers | 0 |
| `../` imports in `src` | 417 (2 dynamic, 35 into the root `css/` folder) |
| `no-magic-numbers` (ignore 0,1,-1,2,100; excl. constants/data) | 122 |
| `const X = <number>` outside `constants.js` | 7 |
| react-hooks v7 recommended | 22 in `src` (15 set-state-in-effect), 3 in tests |
| jsx-a11y | 34 in 10 files, measured after the react-hooks step: control-has-associated-label 12, label-has-associated-control 9, click-events-have-key-events 4, no-noninteractive-element-interactions 4, no-static-element-interactions 2, no-noninteractive-tabindex 1, no-redundant-roles 1, no-autofocus 1 (`DevAdminPanel.jsx` has 17) |
| `tsc --checkJs` (non-strict) | 147, before manager annotations |
| jscpd (min 40 tokens, no max-lines, excl. data) | 92 clones, 2.32% |
| test stderr | 0 bytes |

Known tool limits (verified against tool source):

- `no-magic-numbers` ignores bare literal initializers (`const X = 5`) and object properties. The extra `no-restricted-syntax` rule closes the declarator gap; it needs a second selector for negative literals (`const X = -5` is a `UnaryExpression`), with `-1` still allowed.
- react-hooks `purity` flags impure calls only during render. It does not replace the `Math.random` ban.
- `no-restricted-imports` ignores dynamic `import()`, so a `no-restricted-syntax` selector on `ImportExpression` bans `import('../…')`.
- jsx-a11y recommended turns `control-has-associated-label` **off**, so it has to be enabled explicitly.
- jscpd skips any file over 1000 lines by default, so `--max-lines` must be raised.
- A Claude Code hook that exits with any code other than 0 or 2 does not block the tool call. Failing closed needs `"onFailure": "block"` (Claude Code v2.1.295 or later).

## Decisions

- **Date.now:** banned in `src/game/**`. The legitimate uses move behind `src/game/utils/clock.js`, the only exempt file.
- **IDs:** `${prefix}_${gameDay}_${seeded suffix}`; encounters use `gameDay` + `systemId`. No save-format change.
- **Imports:** every `../` in `src` is banned; `./` is still allowed. The rewrite is done by script. The root `css/` folder gets a new `@css` alias in `shared-config.js`, `knip.json` and `jsconfig.json`; no CSS files move.
- **Logging:** `no-console` allows `warn` and `error`, so real failures still reach players' consoles; only `console.log` is banned, and `dev-logger.js` is exempt. Test output is policed by the `tests/setup.js` guard. See ADR 0004.
- **Magic numbers:** allow 0, 1, -1, 2 and 100. Exempt `constants.js`, `src/game/data/**` and tests.
- **Type checking:** `jsconfig.json` with `checkJs`, covering all of `src`, non-strict; `tsc --noEmit` runs in `npm run all`.
- **Import order:** `simple-import-sort`, grouped as packages → `@game`/`@hooks`/`@context` → `@components`/`@features` → `./` → `.css`.
- **Scope:** everything lands on this branch.

## Order of work

Each step is one commit or a few. `npm run all` passes after every commit. Each step's CLAUDE.md edit goes in with it.

1. **Config cleanup**, in two commits:
    - **1a.** Delete the dead `js/**` block and the repeated `no-console: off` lines. Remove the `isTestEnvironment` flag at every layer: the coordinator, `BaseManager`, `InitializationManager`, the capability objects, the `capabilities.js` typedefs and the tests that pass or assert it. Nothing reads the flag.
    - **1b.** Remove the `useStarmap` test fallback in `StarmapContext.jsx`. The 24 tests that depend on it get a `StarmapProvider` or a `vi.mock`, and the test of the fallback itself is deleted. Then remove the `process` global so `no-undef` catches `NODE_ENV`. It can't go in 1a, because `StarmapContext.jsx` reads `process.env` until this step.
2. **Small rules:** `no-var`, `prefer-const`, `saveGame` ban in managers, `numRuns` < 100 selector in tests, `getState` ban in `src/features`, `src/components` and `src/hooks` (`useGameEvent` exempt).
3. **Randomness:** ban `Math.random` (`scene.js` exempt). Move the 6 sites to `SeededRandom`, each fix TDD (same seed gives the same output).
4. **Clock:** add `clock.js`. Fix the 7 IDs, TDD (advancing the wall clock does not change the ID).
5. **Logging:** `no-console` with `allow: ['warn', 'error']`, exempting `dev-logger.js`. Move the remaining `console.log` sites to `devLog`.
6. **Aliases:** add the `@css` alias, then run a one-off codemod (kept outside the repo) on the 417 imports. The codemod also rewrites the 2 dynamic imports. Then turn on the `../*` ban, plus the `ImportExpression` selector for new dynamic ones.
7. **Import order:** `simple-import-sort` with autofix.
8. **Magic numbers:** `no-magic-numbers` plus the declarator rule. Move the values into `constants.js`.
9. **React hooks:** the full recommended preset, in `src` and tests. Write a test for each component before refactoring its effects.
10. **Accessibility:** jsx-a11y recommended plus `control-has-associated-label`. Measure first, then fix.
11. **Type checking:** add `jsconfig.json` (with the paths from `shared-config.js`) and the `typescript` devDependency. Annotate the 27 managers with their capability typedefs and fix the errors. Remove `capabilities.js` from knip's `ignore`.
12. **Outside ESLint:**
    - jscpd as a devDependency, in `npm run all`. Measure the duplication percentage at this step, after steps 6–11, and use it as the threshold. If the alias rewrite makes import blocks match, ignore import blocks or raise `--min-tokens`, and record that here. Measured at this step: 72 clones, 2.47% of lines (874 of 35,324). No clones were import blocks, so `--min-tokens` stays 40. The threshold is 2.48, because jscpd fails when the exact figure (2.474%) exceeds it.
    - A `tests/setup.js` guard that fails a test on an unmocked `console.warn` or `console.error`.
    - A Claude Code PreToolUse hook in `.claude/settings.json` that blocks `git commit` with `$(` or `<<`. It sets `"onFailure": "block"`, and the script exits 2 on its own errors.
13. **Final CLAUDE.md pass.**

## Risks

- Steps 6 and 7 touch nearly every file. Merge or rebase other open branches first.
- Step 9 changes runtime behaviour, so its tests come first.
- The jscpd threshold is a ratchet on a percentage, not a ban on new clones.
