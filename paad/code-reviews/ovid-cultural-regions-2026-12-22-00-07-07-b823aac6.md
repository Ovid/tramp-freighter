# Agentic Code Review: ovid/cultural-regions

* **Date:** 2026-12-22 00:07:07
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/cultural-regions -> main
* **Commit:** b823aac61b409d8fb8cb1e26f903e8a691eefd4a
* **Files changed:** 80 | **Lines changed:** +1934 / -8
* **Diff size category:** Large

## Executive Summary

The regions code is sound. Five lenses traced the price factor through every caller of `calculatePrice`, the `in_region` condition, the event-price ceiling, the dock events and the panel, and found no defect in any of them. The one Important finding is a process gap, not a code bug: `make balance` fails on HEAD (the trader band), and nothing on the branch records a decision to accept that. The rest are French text fixes and one stale doc step. Confidence is high: every finding was checked against the code, and the balance failure was reproduced.

## Critical Issues

None found.

## Important Issues

### [I1] Trader balance band fails on HEAD, and no decision is recorded
- **File:** `src/game/constants/economy.js:122-124` (`REGION_CHEAP_FACTOR` / `REGION_DEAR_FACTOR`); `tests/balance/bands.js:26-32`; `docs/balance-log.md` (unchanged)
- **Bug:** `npm run balance` fails at HEAD: "trader: median payoff Infinity, want by 280" and "trader: stall rate 0.2, want at most 0.1" (seeds balance-4, 10, 11, 19, 20, 27). The spec's Goals say "The balance bots still pass their bands, retuned only with Ovid's say". Plan Task 4 Step 3 says to trace the seeds, then stop and report, and Step 5 says to state the balance outcome. The trace was done and reported: the two `docs/backlog.md` entries added in b823aac6 blame the bot's policy, not the economy. But no decision was recorded. There is no balance-log entry, and no change to the band, the bot or the factors.
- **Impact:** `make all` doesn't run `make balance`, so the branch looks green while a goal the spec names is unmet. If it merges, every later economy change starts from a red baseline and can't tell its own failures from this one.
- **Suggested fix:** Ovid decides, and the decision goes in the repo before merging. Either a `docs/balance-log.md` entry that accepts the failing trader band and points at the "Trader bot stalls are policy faults…" backlog entry, or an approved change to the band or the bot.
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-5`)

## Suggestions

- [S1] `src/i18n/locales/fr/narrative.js:94` (`narrative.dock_region_outer_reach.0`): the French text calls the region "la Frange extérieure", but its catalog name is "Confins" (`fr/regions.js:13`), which the system panel and Yumi (`fr/dialogue-tanaka.js:266`) also use. A French player sees two names for one region. Fix: "Dans les Confins, personne ne demande ce que vous transportez. …" (High; Logic & Correctness, Contract & Integration, Spec Compliance, Language (fr); `claude-opus-5-5`)
- [S2] `src/i18n/locales/fr/narrative.js:88` (`narrative.dock_region_eridani_federation.1`): "Respecte la ligne, spatial." addresses the player with a masculine noun, a calque of "spacer". The i18n design doc says the player is written gender-neutral. Fix: "Respecte la ligne, capitaine." (Medium; Language (fr); `claude-opus-5-5`)
- [S3] `src/i18n/locales/fr/dialogue-traders.js:101` (`dialogue.rodriguez_procyon.region_talk`): "La Sphère de Sol, petit." is masculine. Rodriguez says "capitaine" everywhere else, and the catalog renders "kid" as "partenaire" (`dialogue-station.js:278`). Fix: "La Sphère de Sol, capitaine." (Medium; Language (fr); `claude-opus-5-5`)
- [S4] `docs/region-images.md:25-27`: step 3 says to delete the image's line from `PENDING_ART` in `tests/unit/portrait-assets.test.js`, but that list is gone now that all nine images have landed. Fix: drop the step, or say the test requires every region icon and scene to exist. (Medium; Spec Compliance; `claude-opus-5-5`)

## Review Metadata

- **Agents dispatched:** each lens ran as two instances (A: economy, trading, regions data, conditions, narrative events, balance tests; B: SystemPanel, NPC dialogue, i18n catalogs, images)
  - Logic & Correctness: findings (2: A 1, B 1)
  - Error Handling & Edge Cases: findings (0: A clean, B clean)
  - Contract & Integration: findings (2: A clean, B 2)
  - Concurrency & State: bailed: no-surface (A and B)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (4: A 1, B 3)
  - Language (fr): findings (3)
- **Scope:** changed files (80) plus adjacent files traced one level: `src/game/game-information-broker.js`, `src/game/state/save-repairs.js`, `src/game/state/managers/initialization.js`, `src/game/state/managers/trading.js` (callers of `TradingSystem.calculatePrice`, which now applies the region factor); `src/game/game-events.js` (event-price ceiling via `getGalaxyMaxNormalPrice`); `src/game/state/managers/event-engine.js` (caller of `evaluateCondition`, supplies `context.system`); `src/game/data/npc-data.js` (forms of address for French register); `src/game/data/star-data.js` (`primary` field used by `getRegion`); `tests/balance/bands.js`, `docs/balance-log.md` (balance goal); `docs/plans/2026-12-15-i18n-design.md` (French gender rule)
- **Raw findings:** 11 (before verification)
- **Verified findings:** 5 (after verification)
- **Filtered out:** 6. Three were rejected:
  - a first-in-region dock event can displace the wealthy-passenger tip on that dock (specified priority; the tip can still fire on a later dock)
  - NPC region lines hard-code their goods (they match `REGION_TRADE` today; the spec asks for in-character prose)
  - the panel sentence's wording differs from the plan (the spec says "e.g."; the shipped form avoids an agreement problem)

  Three were merged into S1. Details are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** docs/superpowers/specs/2026-12-21-cultural-regions-design.md, docs/superpowers/plans/2026-12-21-cultural-regions.md, paad/adrs/0020-starting-routes-cap-guaranteed-profit.md, recent commit messages, branch name
- **Verifier warnings:** none
