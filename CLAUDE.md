# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Worktree Directory

Use `.worktrees/` (project-local, hidden) for all git worktrees.

## Project Overview

IMPORTANT: you must NEVER BE SYCOPHANTIC or a "yes man." You have to think about what's being asked and offer honest feedback. After that, if the user insists, assume there's a reason for and you go with it.

## Commands

Scripts are in `package.json`; `DEVELOPMENT.md` explains each. The non-obvious ones:

```bash
make all                                       # lint (ESLint + CSS lints) + format + typecheck + knip + dup + test with coverage floors + build — run once the work is finished
npm test -- tests/unit/game-trading.test.js    # single file
npm test -- --testNamePattern "Bridge Pattern" # by name
```

- `npm test` already runs `vitest --run`. Args need the `--` separator: `npm test --run` silently drops the flag instead of failing.
- `npm run all` skips the CSS lints (`make lint-css`), the build and the coverage floors; `make all` runs those too.
- `make all` skips the browser suite. Also run `npm run test:e2e` once at the end of work that touches the star map, saving across tabs or the back button, what sits on top of what, or keyboard focus.

## Architecture

**Read `DEVELOPMENT.md` for architecture**: view-mode diagram, Bridge Pattern example, manager table, save system, mobile. The rules below are the ones that break things when ignored.

- **Bridge Pattern.** `GameCoordinator` (`src/game/state/game-coordinator.js`) is the imperative singleton. React reads via `useInGameEvent(eventName)` in components that render only once a game exists (`useGameEvent` before a game exists or for a direct-data event), or one-shot getters like `game.getCurrentSystem()`, and writes by calling the coordinator's methods on `useGame()`, such as `game.buyGood(goodType, qty)`. The coordinator or its manager gates every action, so there is no write layer in React. UI code can't call `game.getState()` (lint). Never copy game state into React `useState` (lint).
- **Managers.** `GameCoordinator` is a thin facade over the domain managers in `src/game/state/managers/`. Most extend `BaseManager`; all receive a capabilities object, typed by the `*Capabilities` typedef each manager declares in its own file. After a mutation, call `this.capabilities.markDirty()` (lint bans `saveGame()` in managers). `SaveLoadManager` debounces the write to `localStorage`.
- Gate a game action in its `GameCoordinator`/manager method, not only in the UI that triggers it — a UI-only gate leaves every other caller open. `check-matches-action.property.test.js` fails on a `validate*`/`can*` check that isn't pinned to its action.
- **Randomness.** Lint bans `Math.random` outside `scene.js`. Use `SeededRandom` (`src/game/utils/seeded-random.js`); encounter paths seed with `buildEncounterSeed(gameDay, systemId, encounterType, gameSeed)`, where `gameSeed` is `state.meta.seed`, so each game rolls its own encounters.
- **Wall clock.** Game code (`src/game/`) reads it only through `now()` in `src/game/utils/clock.js` (lint), and the IDs it creates use the game day, never the time.
- **View modes.** No router. `App.jsx` switches between `TITLE`, `SHIP_NAMING`, `ORBIT`, `STATION`, `ENCOUNTER`, `SHIP_LOST`, `PAVONIS_RUN`, `EPILOGUE`. Panels (trade, refuel, etc.) and narrative overlays are not view modes — they render on top via separate state. Encounters return to `ORBIT`. `STATION` is never set: it is `ORBIT` while the game says `player.docked`, changed only by `game.dock()`/`game.undock()`, and station actions refuse in orbit with `game.nav.notDocked`. `SHIP_LOST` is never set either: `App.jsx` shows it while the game holds a loss (`game.getShipLoss()`), until `game.acknowledgeShipLoss()`.
- **Text (i18n).** Player-facing text comes from the catalogs in `src/i18n/locales/{de,en,es,fr,id,ja,pt-BR,ru,zh-Hans}/` through `t(key, params)` (`@i18n/index.js`). Components call `useT()` from `@hooks/useLocale.js` instead, so they re-render on a language switch (lint bans importing bare `t` in JSX and calling `t()` at module scope). Saves hold ids (star, good, NPC, line index), never text. Anything compared, stored or used as a key is an id or a catalog key, never text from `t()` (ADR `paad/adrs/0019`). Text that stays on screen is held as a key plus ids and translated when drawn: narrative content uses `keyedContent`/`keyedChoice`, whose `systemId` param becomes the star's name when read. Update `docs/adding-a-language.md` in the same change as anything that alters how text or languages are handled; `i18n-language-guide.test.js` catches only part of it.
- **No native speakers.** We have none available to check translations. Use your best judgment, and fix what players report in tickets. A missing native review never blocks a translation or leaves it unfinished; don't ask for one.

## Coding Standards

### Constants
Lint (`no-magic-numbers` plus a declarator rule) keeps numeric values in config modules: game rules in `src/game/constants/<domain>.js` (`economy`, `ship`, `navigation`, `missions`, `npcs`, `danger`, `narrative`, or `game` for ids, start and defaults that belong to no one domain); rendering, the save format and UI-only settings in `src/game/render-config.js`, `src/game/save-format.js` and `src/components/ui-config.js`; sound in `src/sound/recipes.js`; languages in `src/i18n/i18n-config.js`. Event names are in `src/game/event-names.js`. The rule can't see object properties, so don't park a number in a local object literal.

### Types
JS + JSDoc, checked by `tsc` with `strict`, `noImplicitReturns`, `noFallthroughCasesInSwitch` and `noUncheckedIndexedAccess` on.
- Don't type with `any` (tested), bare `Object` or bare `Array`. Use a real shape; use `unknown` for untrusted input and narrow it.
- Shared shapes live in `src/game/state/game-state.d.ts`. Raw save data is `RawSave`, never `GameState`, until validated.
- When a type exposes a possible null, keep the existing behaviour; don't add a silent fallback.

### Numeric Display
**Round at the calculation layer, not the display layer.** Utility functions must return integers — never raw floating-point values that will be displayed to the player.
- **Credits (costs):** `ceilCredits()` (`src/game/utils/credits.js`) — always round up so the player never pays less than the true cost. Not a bare `Math.ceil()`, which charges a credit too many when float error lands a hair above a whole number.
- **Percentages (conditions, capacities):** `Math.round()` — standard rounding for display clarity.
- Never interpolate a calculation result directly into JSX without ensuring the underlying function already rounds.

### Testing
- **TDD required:** RED (one failing test) → GREEN (minimal passing code) → REFACTOR. Never batch multiple failing tests.
- **Property tests:** tag each file with a tag that resolves (tested; forms in DEVELOPMENT.md). Lint fails `numRuns` below 100.
- Don't `vi.mock` our own modules; `no-internal-mocks.test.js` enforces it. Render with a real game (`createRealGame()` + `createWrapper()`).
- **While working, run only the tests a change can affect**: the tests for the files you touched, plus every test that names a constant, fixture or helper you changed (grep for it), plus `npm run typecheck`. Run `make all` once at the end of the work; it must pass before the work is called done.

### React Patterns
- Feature utility files contain pure functions for validation/calculations
- Three.js scenes initialize once per mount, in a `useEffect` whose deps change only when the scene must be torn down or rebuilt; dispose on unmount. Read props and callbacks inside the scene through a ref updated in `useLayoutEffect`, never from the first render's closure.
- Effects are for syncing with something outside React (game events, DOM, browser APIs). Compute derived state during render; respond to a user action in its handler. `react-hooks/set-state-in-effect` enforces part of this.
- Every timer, listener, or subscription an effect or hook creates is removed in its cleanup, including hooks that live at the app root.
- Don't suppress `react-hooks/exhaustive-deps` (tested: `source-rule-locks.test.js`). Any suppression makes the React Compiler skip the whole component or hook, which silences every compiler-based lint rule there. Read a value the effect must not re-run for through a ref or `useCallback`. A value that should refresh when game state changes is computed during render, not memoized with extra deps.
- A `requestAnimationFrame`-driven Promise must `reject` when a frame throws, or its `finally` never runs. Don't add a `setTimeout` safety net around rAF work: background tabs pause rAF but still fire timers.
- Never create objects in hot loops (animation frames, frequent events)

### Accessibility (a11y)
Lint (`jsx-a11y` recommended plus `control-has-associated-label`) enforces the basics. Apply low-effort accessibility suggestions from code review.

### Git Commits
- Commit messages are plain `-m` strings; use several `-m` flags for a multi-line message.

### Style
- Every source file except tests opens with `/** @fileoverview ... */` (lint, `local/fileoverview`; `# @fileoverview` in shell). Say what the file is for and, where a reader could guess wrong, what it is not for. Don't list its contents.
- Comments explain WHY, not WHAT. Never mention task numbers in comments (tested).

# Behavior

IMPORTANT: after reading this file, you MUST say "CLAUDE.md read and understood. Ready to assist with code tasks."

When you discuss a change, never tell me how long it will take, such as "half
a day" or "a few hours." 
