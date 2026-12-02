# Agentic Code Review: ovid/images-stars

* **Date:** 2026-12-02 08:53:41
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/images-stars -> main
* **Commit:** 68cbe0ad9159e9b7fcc8d65653cd834978058cd9
* **Files changed:** 49 | **Lines changed:** +487 / -75
* **Diff size category:** Large

## Executive Summary

The branch is in good shape. The star banner and achievement badges are wired correctly end to end: payloads, assets, CSS cascade, and the build script. The one real bug is in the new `CustomSelect` filter: pressing Enter when nothing matches moves keyboard focus off the filter box while the list stays open. The other three findings are small suggestions. Confidence is medium-high. Most lenses came back clean or bailed for lack of surface, and the main bug was found independently by three specialists.

## Critical Issues

None found.

## Important Issues

### [I1] Enter in the filter box with no matches moves focus to the trigger while the list stays open
- **File:** `src/components/CustomSelect.jsx:185-193` (Enter branch of `handleKeyDown` at `:130-135`)
- **Bug:** The filter input's `onKeyDown` calls `triggerRef.current?.focus()` on every Enter, assuming "the box unmounts when the list closes". `handleKeyDown` only selects and closes when `focusedIndex` is within `shown`. With a query that matches nothing (`shown.length === 0`), the list and the "No matches" box stay open, but focus jumps to the trigger.
- **Impact:** On desktop (`pointer: fine`) Find Star, a misspelt name followed by Enter leaves the user stuck. Typing and Backspace now go to the trigger, which ignores them, so the query can't be corrected without clicking back into the box or pressing Escape. The test at `tests/unit/custom-select.test.jsx:224` ("says so when nothing matches, and Enter picks nothing") doesn't check where focus goes.
- **Suggested fix:** Refocus the trigger only when the list really closes, e.g. `if (e.key === 'Escape' || (e.key === 'Enter' && activeId)) triggerRef.current?.focus();` (`activeId` is defined exactly when `focusedIndex` is in range). Extend the line-224 test with `expect(document.activeElement).toBe(box)`.
- **Confidence:** Medium (70)
- **Found by:** Logic & Correctness, Error Handling, Spec Compliance (`claude-opus-5-5`)

## Suggestions

- **[S1]** `src/components/CustomSelect.jsx:162`: `role="combobox"` doesn't take its name from content, so the five `CustomSelect`s in `src/features/dev-admin/DevAdminPanel.jsx` (622, 694, 743, 782, 828) now have no accessible name. The branch logged this in `docs/backlog.md` rather than fixing it, but per CLAUDE.md ("apply low-effort accessibility suggestions") it's five `aria-label` props. Fix them and drop the backlog entry. Commit 2b4f87d3's "behaviour unchanged" claim is wrong for these call sites. (Spec Compliance, `claude-opus-5-5`, confidence 62)
- **[S2]** `docs/new-images.md:824-827` vs `:811-816`: the older Tier 8 sentence "Locked achievements show the badge greyed out" (per-achievement) contradicts the branch's new status paragraph and code (one badge per category, greyed only when the whole category is locked). Reword or strike the older sentence. (Spec Compliance, `claude-opus-5-5`, confidence 62)
- **[S3]** `src/features/navigation/MobileCameraToolbar.jsx:50-53` duplicates `src/features/navigation/CameraControls.jsx:203-206` (star option list), and `CameraControls.jsx:93-96` / `:207-212` duplicate the parse step. Now that the filter matches label text, a drift between the copies would make desktop and mobile filter differently. Build `starOptions` once (`useMemo`) and pass it down, with one `findStar` callback. (Contract & Integration, `claude-opus-5-5`, confidence 60)

## Review Metadata

- **Agents dispatched:** (large diff: each lens split across partition A = CustomSelect/Find star, partition B = star and badge art; 12 dispatches)
  - Logic & Correctness: findings (2): A 2, B 0
  - Error Handling & Edge Cases: findings (1): A 1, B 0
  - Contract & Integration: findings (1): A 1, B 0
  - Concurrency & State: findings (0): A clean, B `bailed: concurrency-state no-surface`
  - Security: `bailed: security no-boundary` (A and B)
  - Spec Compliance: findings (3): A 2, B 1
- **Scope:** Changed files (49, including 28 new binary images) plus adjacent files traced one level.
  - Partition A: `src/features/dev-admin/DevAdminPanel.jsx` (other `CustomSelect` caller), `src/hooks/useClickOutside.js` and `src/features/station/StationMenu.jsx` (document Escape/click-outside interplay with the new `stopPropagation`), and `tests/unit/panel-container-escape.test.jsx`, `tests/unit/camera-controls-mobile-switch.test.jsx`, `tests/unit/mobile-camera-toolbar-css.test.js`.
  - Partition B: `src/features/portraits/Portrait.jsx` and `src/features/portraits/portrait-url.js` (callees), `src/game/data/achievements-data.js` and `src/game/state/managers/achievements.js` (toast payload source), `src/game/data/star-data.js` (spectral `type` values), and `tests/unit/portrait.test.jsx`, `tests/unit/system-panel-css.test.js`.
- **Raw findings:** 7 (before verification)
- **Verified findings:** 4 (after verification)
- **Filtered out:** 3. Two duplicate reports of I1 were merged. The Tab-in-filter focus-loss claim was rejected: it can't be confirmed by reading the code, and current browsers keep the sequential-focus starting point, so revisit only if UAT shows focus jumping to the top of the page.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** recent commit messages (d90b6c5f..68cbe0ad), docs/new-images.md (Tier 7, Tier 8), notes/uat.md, docs/backlog.md
- **Verifier warnings:** none
