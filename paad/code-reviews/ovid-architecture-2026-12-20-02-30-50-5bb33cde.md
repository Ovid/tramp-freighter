# Agentic Code Review: ovid/architecture

* **Date:** 2026-12-20 02:30:50
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/architecture -> main
* **Commit:** 5bb33cdea9a29aef537337216cd3f4cd7b07727c
* **Files changed:** 57 | **Lines changed:** +1416 / -174
* **Diff size category:** Large

## Executive Summary

The branch (safety-net tests, finite-number save check, F-15 text-free save/error events, F-5 kept copy of a refused save, F-4 panels asking the game for its rules) is in good shape. Twelve of thirteen reviewers found no bug in the code paths. The one Important finding is that F-5's kept copy stops being reachable from the game as soon as the player starts a new game, which defeats half of F-5's stated purpose. The rest are a stale DEVELOPMENT.md save section, an incomplete backlog citation and an ambiguous French pronoun. Confidence in this review is high.

## Critical Issues

None found.

## Important Issues

### [I1] After New Game, the player can no longer reach the kept copy of a refused save
- **File:** `src/features/title-screen/TitleScreen.jsx:59` (also `src/game/state/managers/save-load.js:86-92`, `:164-165`)
- **Bug:** `const rejectedSave = loadError ? game.getRejectedSave() : null;` offers the download only while `getLoadError()` is non-null. New Game's first successful save clears `_loadError` and `_loadErrorKind` (save-load.js:164-165). Every later boot loads the new save cleanly, so the link never appears again. `getRejectedSave()` has no other caller, and nothing removes `REJECTED_SAVE_KEY`.
- **Impact:** A player who sees "A copy has been kept", starts New Game and only later wants the old save can't get it back from the game, only through DevTools, and the copy uses storage quota forever. This contradicts the `getRejectedSave` doc comment ("Kept after a new game is written, so it can still be fetched"), the comment at `save-format.js:32-33`, and F-5's status ("so New Game's first write no longer destroys it").
- **Suggested fix:** Offer the download whenever `getRejectedSave() !== null`, apart from `loadError`, ideally with a discard action that removes `REJECTED_SAVE_KEY`. Alternatively, reword the doc comments, the F-5 status and the `copyKept` text to say the copy is offered only until New Game.
- **Confidence:** Medium (70)
- **Found by:** Logic & Correctness A, Contract & Integration A, Spec Compliance A (`claude-opus-5-5`)

## Suggestions

- **[S1]** `DEVELOPMENT.md:287,296`: the Save System section is stale after F-5. Line 287 still says "single key 'trampFreighterSave' … no file export", and line 296 doesn't mention the four failure kinds, `getLoadErrorKind()`, `REJECTED_SAVE_KEY` or the download link. Update both, and optionally add the rejected key to the wipe steps at :300-302. (Spec Compliance A, High, 80)
- **[S2]** `docs/backlog.md:574`: the new "UI copies of the ship-condition warning…" entry cites `MechanicalFailurePanel.jsx:157,168` but leaves out `:180` (the LIFE_SUPPORT threshold, which mirrors `managers/ship.js:349`), and cites `CombatPanel.jsx:228` where the comparison is now at `:229`. (Spec Compliance B, Medium, 60)
- **[S3]** `src/i18n/locales/fr/ui.js:19,21` (`title.loadError.incompatible`, `title.loadError.invalid`; weaker at `:23` `title.loadError.unreadable`): the reason is shown right after `title.loadError`, which ends "…Une nouvelle partie la remplacera." So "Elle a été enregistrée…" / "Elle contient…" first reads as the new game. Name the noun: "Cette sauvegarde a été enregistrée…", "Cette sauvegarde contient…", and optionally "…pendant le chargement de la sauvegarde." (Language (fr), Medium, 65)

## Review Metadata

- **Agents dispatched:** (Large diff, partitioned A = save/load, events, title screen, App; B = F-4 panels, typed good ids; 2 instances per lens)
  - Logic & Correctness: A findings (1), B findings (0)
  - Error Handling & Edge Cases: A findings (0), B findings (0)
  - Contract & Integration: A findings (2), B findings (0)
  - Concurrency & State: A findings (0), B findings (0)
  - Security: A findings (0), B findings (0)
  - Spec Compliance: A findings (3), B findings (2)
  - Language (fr): findings (1)
- **Scope:** 57 changed files plus adjacent files traced one level: `src/hooks/useGameEvent.js`, `src/game/event-names.js`, `src/game/state/event-state-map.js` (subscribers and emitters of the changed SAVES_SUSPENDED/SAVE_FAILED/UNEXPECTED_ERROR/LOAD_FAILED payloads); `vite.config.js`, `index.html` (CSP for the new `data:` download link); `src/game/mission-generator.js`, `src/features/trade/TradePanel.jsx`, `src/game/state/managers/initialization.js` (callers of the retyped `COMMODITY_TYPES`/`MISSION_CARGO_TYPES`/`GoodId`); `src/game/state/managers/combat.js` (owner of the shared engine penalty)
- **Raw findings:** 9 (before verification)
- **Verified findings:** 4 (after verification)
- **Filtered out:** 5. Two were merged into I1. Three were rejected: the duplicated failure-kind derivation in `loadGame` (no mismatch today); `stack.qty` still using `typeof` (`Number.isInteger` on the next line already rejects non-finite values); the salvage count read from config in `DistressCallPanel` (the panel and the manager read the same single constant, and the copied clamp now comes from `previewSalvageFit`). One part of S1 was also rejected: after the documented wipe, the copy is not offered again, because with no save the load error stays null. Details are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** recent commit messages (b2879fe3, 31753379, c0de1d2f, 08a315b5, a8b8ba6c and the doc commits), `paad/architecture-reviews/2026-12-19-tramp-freighter-architecture-report.md` (F-4, F-5, F-15), `paad/logs/fix-architecture.md`, `paad/logs/rethink.md`, `docs/backlog.md`, `docs/plans/2026-02-24-restore-state-design.md`
- **Verifier warnings:** none
