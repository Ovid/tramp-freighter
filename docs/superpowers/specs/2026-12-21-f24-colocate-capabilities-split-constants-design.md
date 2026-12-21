# F-24: colocate capability typedefs, split constants by domain

Flaw: [F-24] in `paad/architecture-reviews/2026-12-19-tramp-freighter-architecture-report.md`:
the most-imported modules (`constants.js`, `game-state.d.ts`, `capabilities.js`)
are also the most-changed.

## Why

The goal is maintainability, and better habits for future agents: a catch-all
file teaches them to keep adding to it. The work follows the usual
JavaScript/React practice of putting code where it's used and grouping it by
feature. Neither part prevents a class of bug. Both make each change smaller
and keep it local.

## Approaches

1. **Colocate each `*Capabilities` typedef with its manager, plus a guard.** Chosen.
   `capabilities.js` holds 26 unrelated contracts (`capabilities.js:723` is
   `export {}`, so it is type-only), and each of the 26 manager files imports
   exactly one of them.
2. **Split `constants.js` by domain.** Chosen, as the second step. It's the only
   one of the three files whose changes reach importers at runtime.
3. **Split `game-state.d.ts` by part of the game state.** Rejected. It's
   type-only, so a split would only make it easier to read, and it would churn
   106 importers.

Ruled out: a barrel (`index.js`) that re-exports from the old paths. F-18 ruled
it out, because it keeps every importer coupled to the whole old module.

## Part 1: each manager owns its capabilities

- Move each of the 26 `*Capabilities` typedefs into the manager file under
  `src/game/state/managers/` that uses it, and refer to it there by bare name.
- Move the header (the state ownership model and the slice-ownership table) to
  `DEVELOPMENT.md`'s manager section. Delete `src/game/state/capabilities.js`.
- Guard: a new test fails when any file in `src` refers to a `*Capabilities`
  type through `import('…')`, so each contract stays in its manager's file.
- `tests/unit/capability-interfaces.test.js` reads `capabilities.js` as text
  (`:17`). Point it at the manager files and keep the same assertions. The user
  approved this change.
- Commits: `fix(architecture): [F-24] …`, then `docs(paad): …` (the report
  status and the log).

## Part 2: constants by domain

`src/game/constants.js` becomes `src/game/constants/<domain>.js`. Each export
keeps its name and value.

| File | Exports |
|---|---|
| `economy.js` | COMMODITY_TYPES, BASE_PRICES, ECONOMY_CONFIG, INTELLIGENCE_CONFIG, FUEL_PRICING_CONFIG, DOCKING_CONFIG, RESTRICTED_GOODS_CONFIG, BLACK_MARKET_CONFIG |
| `ship.js` | SHIP_CONFIG, REPAIR_CONFIG |
| `navigation.js` | NAVIGATION_CONFIG |
| `missions.js` | MISSION_CONFIG, MISSION_CARGO_TYPES, STORY_CARGO_TYPES, PASSENGER_CONFIG, TANAKA_SUPPLY_CONFIG |
| `npcs.js` | REPUTATION_BOUNDS, REPUTATION_TIERS, NPC_VALIDATION, NPC_PERSONALITY_VALUES, NPC_INITIAL_REPUTATION, NPC_BENEFITS_CONFIG, OKONKWO_GIFT_CONFIG, COLE_DEBT_CONFIG |
| `danger.js` | PIRATE_PHASE_CHOICES, DANGER_CONFIG, THREAT_LEVEL_CONFIG, THREAT_ESCALATION, THREAT_ESCALATION_DEFAULT, THREAT_STRENGTH, INSPECTION_SEVERITY_CONFIG, COMBAT_CONFIG, NEGOTIATION_CONFIG, INSPECTION_CONFIG, FAILURE_CONFIG, DISTRESS_CONFIG, KARMA_CONFIG, FACTION_CONFIG, PIRATE_CREDIT_DEMAND_CONFIG |
| `narrative.js` | NARRATIVE_EVENT_CONFIG, CONDITION_TYPES, ACHIEVEMENTS_CONFIG, ENDGAME_CONFIG |
| `game.js` | MS_PER_SECOND, SOL_SYSTEM_ID, ALPHA_CENTAURI_SYSTEM_ID, NEW_GAME_DEFAULTS, DEFAULT_PREFERENCES, GAME_START_DATE, SEEDED_RANDOM_CONFIG, UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS, SAVE_FAILED_NOTICE_COOLDOWN_MS |

- No `index.js`. With the old file gone, an import of it fails the build and the
  import-resolution test.
- Rewrite the imports of the 98 `src` files and 257 test files with a script.
  The test diffs are import-only.
- Lint: in `eslint.config.mjs`, change the `no-magic-numbers` exemption from
  `src/game/constants.js` to `src/game/constants/**`, and update its message at
  `:108`.
- Docs: update `CLAUDE.md`, `AGENTS.md` and `DEVELOPMENT.md` (`:26`, `:294-295`,
  `:422`) to say which file each kind of rule goes in.
- `tests/unit/game-constants-values.test.js:4`: spread every domain module
  instead of the one. The assertions and fixture stay the same, and the user
  approved only this import change.
- Commits: a second `fix(architecture): [F-24] …`, then `docs(paad): …` with
  the session log's closing line.

## Constraints

- The frozen safety net (`game-constants-values.test.js`,
  `game-constants.test.js`, `import-resolution.property.test.js`, tsc) only
  changes as approved above.
- `make all` passes after each part.
- Commit messages are plain `-m` strings.

## Left to the builder

- An export that doesn't fit its domain's file: put it where its main consumer
  lives, and note it.
- Known risk: `game.js` is the file most likely to grow into the next
  catch-all. No test pins the list of files.
