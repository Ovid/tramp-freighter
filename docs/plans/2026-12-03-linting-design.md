# Linting and Type-Checking Design

Date: 2026-12-03 (branch `ovid/linting`)

Source research: `scratch/linting-research.md`.

## Goal

Add the cheap, bounded lint and type rules that block bug classes code
reviews keep finding. Two large items get their own branches later:
`noUncheckedIndexedAccess` and typechecking `tests/`.

## Out of scope (backlog)

- **`noUncheckedIndexedAccess`: 177 errors.** In JS with JSDoc there is no
  `!` operator, so each `arr[i]` in a counted loop needs a guard or a cast.
- **Typechecking `tests/`: 12,246 errors in 569 of 645 files** under the
  current settings. With `noImplicitAny` and `strictNullChecks` off for tests
  there are still 1,722, mostly TS2345 and TS2339.
- The research's "moderate" rules: `no-implicit-coercion`, `no-shadow` and
  `consistent-return`.

## 1. ESLint (`eslint.config.mjs`, `src/**` block only)

Add these 13 rules. None has a violation today:

- `eqeqeq` with `['error', 'always', { null: 'ignore' }]`
- `react/jsx-key`
- `array-callback-return`
- `no-constant-binary-expression`
- `no-self-compare`
- `no-unmodified-loop-condition`
- `no-unreachable-loop`
- `no-promise-executor-return`
- `no-unused-expressions`
- `default-case-last`
- `prefer-object-has-own`
- `react/no-unstable-nested-components`
- `react/jsx-no-constructed-context-values`

Add `no-param-reassign` with `{ props: false }` and fix its two hits:
`managers/danger.js:257` and `managers/negotiation.js:349`.

The test block keeps its current rules. Tests reassign parameters and build
objects on purpose.

## 2. TypeScript (`jsconfig.json`)

Replace `strictNullChecks` and `noImplicitAny` with `"strict": true`. Add
`noImplicitReturns` and `noFallthroughCasesInSwitch`. That gives 16 errors:

| Count | Where | Fix |
| --- | --- | --- |
| 4 | `EventCallback` under `strictFunctionTypes`: `AchievementToast.jsx:76,78`, `encounter-trigger.js:47`, `quest-manager.js:28` | Type the callback by event name. No `any`. |
| 8 | `DevPanelPreview.jsx:21-28`: the component table is typed `ComponentType<Record<string, unknown>>` | Give the table an honest type. |
| 3 | `catch` values are `unknown`: `dialogue-trees.js:105`, `save-load.js:35`, `main.jsx:156` | Narrow with `instanceof Error`. |
| 1 | `QuickAccessButtons.jsx:43` doesn't return on every path | Make each path explicit. |

The `EventCallback` fix types events by name in both directions:

- Add a payload map with entries for `achievementUnlocked` and `docked`
  only. Events not in the map stay `unknown`.
- Make `subscribe`, `unsubscribe` and `emit` generic over the event name in
  all three layers that declare them: `event-system.js`, both `subscribe`
  types in `capabilities.js`, and `game-coordinator.js`. Typing `emit` is
  what makes `tsc` reject an emitter whose payload no longer matches what
  the subscribers read. Only `navigation.js` and `achievements.js` emit the
  mapped events.

Changing those signatures is expected. If any call site other than the four
handlers needs a change, stop and bring it back for a decision rather than
widen the type.

## 3. Vitest (`vitest.config.js`)

Add `allowOnly: false` under `test`, so a stray `.only` fails the run.

## 4. CSS z-index

### Dead rules

Delete these whole rule blocks. Their selectors match nothing in `src/` or
`index.html`:

- `#game-menu` (`hud.css`)
- `#notification-area` (`hud.css`)
- `.ship-indicator` and `.ship-reticle` (`starmap-scene.css`)

### Local value

`.dev-preview-toolbar` changes from 10000 to `1`, and
`.dev-preview-container` gets `z-index: 0`. The parent
`.dev-panel-preview-overlay` creates a stacking context. The previewed
panel inside the container carries its own z-index (300, 1100, or a
full-screen fixed layer on mobile), and the container is `position:
relative`. Without `z-index: 0` it creates no stacking context, so the
panel would stack above a toolbar at `1` and hide the panel switcher and
the Close Preview button.

### Named variables

Add these to the `:root` block in `css/variables.css`. Each keeps its
current value:

| Variable | Value | Used by |
| --- | --- | --- |
| `--z-system-panel` | 150 | `.system-panel` |
| `--z-camera-controls` | 210 | `#camera-controls` |
| `--z-title-screen` | 1000 | `.title-screen` |
| `--z-notification` | 9999 | `.notification-container` |
| `--z-skip-link` | 9999 | `.skip-link` |
| `--z-dev-tools` | 9999 | `#dev-admin-btn`, `.dev-panel-preview-overlay` |

Whether toasts and dev tools should sit above `--z-modal` (1100) is out of
scope. These values keep the current stacking order.

### Check

Add `scripts/lint-css-z-index.sh`, modeled on
`scripts/lint-css-font-sizes.sh`. It:

- scans every `*.css` file under both `css/` and `src/`, with no
  exceptions. Unlike the font-size check, it needs no skip for
  `css/variables.css`: the `--z-*:` definitions never match `z-index:`, and
  the file's own rules (`.panel-base` and its mobile overrides) must stay
  checked.
- fails on any `z-index:` line that has no `var(--z-` and whose value isn't
  `0` or `1`

`calc(var(--z-modal) + 1)` in `src/features/endgame/endgame.css` passes.
`make lint-css` runs the script.

### Tests

Two tests parse a numeric z-index out of the CSS and would fail after this
change:

- `tests/unit/css-z-index-hierarchy.test.js:22`
- `tests/unit/camera-controls-css.test.js:27`

Update both to look up the variable's value in `css/variables.css`, so they
keep checking the order.

## Commits

Each commit leaves `make all` passing.

1. ESLint locks, the `no-param-reassign` fixes and `allowOnly: false`.
2. `strict` and implicit returns, with the 16 fixes.
3. Delete the dead CSS rules.
4. z-index variables, the two test updates and the check script. Run the
   script before the migration to see it fail on the raw values, and after
   to see it pass.
5. Backlog entries for `noUncheckedIndexedAccess`, typechecking `tests/` and
   the three moderate rules, with the counts above and the research's hit
   counts for the rules (the research lives in the ignored `scratch/`).

## Testing

- No new unit tests. The lint and `tsc` rules are themselves the checks.
- The z-index script is proved by the fail-then-pass run in commit 4.
- The existing suite covers the behaviour of the 16 type fixes and the two
  parameter fixes.
