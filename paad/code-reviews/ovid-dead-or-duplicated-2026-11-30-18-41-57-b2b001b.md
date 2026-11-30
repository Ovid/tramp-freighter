# Agentic Code Review: ovid/dead-or-duplicated

* **Date:** 2026-11-30 18:41:57
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/dead-or-duplicated -> main
* **Commit:** b2b001bd3605c760b14e7e1c9f4c7901bb62042e
* **Files changed:** 104 | **Lines changed:** +2008 / -2290
* **Diff size category:** Large

## Executive Summary

The dedup branch is in good shape. Ten of twelve specialist passes found no correctness bug in the managers, save-load path, cargo helpers or loan logic, and the full suite passes (589 files, 5167 tests). No Critical or Important issues survived verification. The four in-scope findings are Suggestions:

- two spec and notes documents left stale by late commits
- a design question about the starmap line colour on a critically damaged ship
- missing direct tests for the new `cargo-space.js`

Three UAT-driven behaviour changes are flagged as out-of-scope additions for a keep, split or revert decision.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `.kiro/specs/tramp-freighter-core-loop/requirements.md:89`: Requirement 5.3 still says a line turns yellow when "10 to 20 percent" fuel would remain.
  - Commit b2b001bd rewrote design.md Property 13 (which validates 5.3) and tasks.md to "20% or less", matching `wormholes.js:26`, so the three spec files now disagree.
  - The test name at `tests/unit/wormhole-rendering.test.js:141` still says "10-20%".
  - Fix: update 5.3 and rename the test. (Spec Compliance A+B, `claude-opus-5-5`, High)
- **[S2]** `notes/uat.md:44`: the UAT note says deleting a `dialogue` key makes the save fail validation.
  - dc1d1b84 made the dialogue keys optional (`state-validators.js:505-514`), and `addStateDefaults` (`:1010`) fills a missing key. The note therefore steers testers away from the very case the fix made work.
  - Fix: say that deleting a dialogue key now loads and the merge fills it. (Spec Compliance B, `claude-opus-5-5`, High)
- **[S3]** `src/game/engine/wormholes.js:155-158`: `updateConnectionColors` takes only `fuelCost` from `previewJump` and ignores `valid`.
  - With hull, engine or life support at or below `CRITICAL_SYSTEM_THRESHOLD`, lines show green or yellow for jumps `executeJump` refuses (`critical_damage`).
  - main also coloured by fuel alone, but this branch rewrote these lines so the map would match the game's jump decision (9748a1cf).
  - Fix (design call): either add a distinct "blocked" colour for `!preview.valid`, or document that the colour is fuel-only. Add a `valid:false` test either way. (Logic A + Error Handling A, `claude-opus-5-5`, Medium)
- **[S4]** `src/game/utils/cargo-space.js:1-42`: the new shared hold-value and hold-space helpers (`cargoValue`, `tradeCargoUsed`, `passengerCargoUsed`, `passengerSpace`, `hasTradeCargo`) have no direct tests.
  - 49940cad deleted the `TradingSystem.calculateCargo*` tests that covered ship-personality Properties 7 and 8. Coverage is now only indirect.
  - Fix: add `tests/unit/cargo-space.test.js` or a property test tagged to Properties 7 and 8, including the missing-`buyPrice` case. (Spec Compliance B, `claude-opus-5-5`, Medium)

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report.

### Out-of-Scope Critical

None found.

### Out-of-Scope Important

None found.

### Out-of-Scope Suggestions

- **[OOSS1]** `src/game/engine/wormholes.js:11-12,104` (`createWormholeLines`), backlog id `b1713c02` (new): the module-level `wormholeConnections` and `wormholeLines` arrays are never cleared when the star map is torn down.
  - Each remount (StrictMode in dev; Return to Title followed by New Game or Load) appends connections that point at disposed lines. `updateConnectionColors` keeps iterating them, and the disposed Three.js objects are never collected.
  - Fix: clear the arrays in `createWormholeLines` or in teardown, or keep the connections on `sceneRef`. (Concurrency A, `claude-opus-5-5`, Medium)
- **[OOSS2]** `src/features/danger/DangerWarningDialog.jsx:61-66`, backlog id `9c18fb92` (new): the dialog's fallback factions object is a hand-written literal rather than `createDefaultFactions()`. It is latent drift: the values agree today.
  - This overlaps the existing docs/backlog.md entry "Danger warning hand-builds a partial game state". (Contract B, `claude-opus-5-5`, Medium)

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] Starmap warning threshold changed from 10–20% to 20% or less
- **File:** `src/game/engine/wormholes.js:22-29`, `src/game/constants.js:158-159`
- **Addition:** `FUEL_WARNING_RANGE {LOW:10, HIGH:20}` became `FUEL_WARNING_REMAINING: 20`, so a jump that leaves under 10% fuel, which used to be drawn green, is now yellow. This is a player-visible rule change; the dedup report's I1 covered only the cost input. The spec was then edited to match (see S1).
- **Suggested intent source:** commits 60a811ae and b2b001bd (UAT); not in the dedup report
- **Confidence:** High
- **Found by:** Spec Compliance A+B (`claude-opus-5-5`)

### [OOSA2] Profit display for salvaged cargo with a zero or missing buy price
- **File:** `src/features/trade/tradeUtils.js:21-37,49-55`
- **Addition:** `calculateProfit` treats a missing `buyPrice` as 0 and returns `percentage: null` when the cost is zero, and `formatProfitText` then omits the percentage. "Break even" becomes "Profit: +N".
- **Suggested intent source:** commit 4595450f (UAT); the dedup report's S1 covered only cargo-value sums
- **Confidence:** Medium
- **Found by:** Spec Compliance A (`claude-opus-5-5`)

### [OOSA3] Missing `buyPrice` shown as 0 in the cargo displays
- **File:** `src/features/cargo-storage/CargoStoragePicker.jsx:75`, `src/features/trade/TradePanel.jsx:280,407`, `src/features/dev-admin/DevAdminPanel.jsx:806,818`, `src/features/cargo/CargoManifestPanel.jsx:88`
- **Addition:** `?? 0` on every displayed buy price. The effect in play is small, because the save loader already repairs a missing `buyPrice`.
- **Suggested intent source:** commit 38aa8796 (UAT)
- **Confidence:** Medium
- **Found by:** Spec Compliance A (`claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** two instances per lens (partition A: features, hooks, utils, engine, data, css; partition B: constants, game-dialogue, game-trading, mission-generator, game/state):
  - Logic & Correctness: findings (1)
  - Error Handling & Edge Cases: findings (1)
  - Contract & Integration: findings (1)
  - Concurrency & State: findings (1)
  - Security: bailed: security no-boundary (both instances)
  - Spec Compliance: findings (8)
- **Scope:** the 104 changed files, plus adjacent files traced in Phase 1:
  - `src/features/ship-status/ShipStatusPanel.jsx` (caller of `getUpgradeDefinition`)
  - `src/game/state/managers/save-load.js` (load path through `state-validators`)
  - Read by specialists and the verifier while tracing: `src/game/engine/scene.js`, `src/game/state/managers/navigation.js`, `src/features/danger/DangerWarningDialog.jsx`, `src/features/missions/MissionCompleteNotifier.jsx`
- **Raw findings:** 12 (before verification)
- **Verified findings:** 9 (after verification)
- **Filtered out:** 3. All were duplicates merged into another finding: the wormhole `valid` flag (2 → 1), the requirements.md band (2 → 1) and the fuel-threshold addition (2 → 1). None was rejected.
- **Out-of-scope findings:** 2 (Critical: 0, Important: 0, Suggestion: 2)
- **Out-of-scope additions:** 3
- **Backlog:** 2 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). OOSS1 was also added to `docs/backlog.md` per `paad/config/paad.md`; OOSS2 was already covered there.
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** `paad/dedup-reviews/ovid-dead-or-duplicated-2026-11-30-14-49-06-ba89fbc.md`, `paad/code-reviews/ovid-dead-or-duplicated-2026-11-30-17-16-48-1377e6e2.md`, recent commit messages, branch name, `.kiro/specs/tramp-freighter-core-loop/*`, `notes/uat.md`, `docs/backlog.md`
- **Verifier warnings:** none
