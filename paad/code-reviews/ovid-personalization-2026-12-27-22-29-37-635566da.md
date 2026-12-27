# Agentic Code Review: ovid/personalization

* **Date:** 2026-12-27 22:29:37
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/personalization -> main
* **Commit:** 635566da5e66fce1c284e7f9699885a644027ef6
* **Files changed:** 156 | **Lines changed:** +4278 / -1387
* **Diff size category:** Large

## Executive Summary

This is the fifth review of the branch. No reviewer found a bug in the game logic, the save format, the interface, or the translations. There is one suggestion: the design doc's list of unrelated layout work is out of date, because two commits made after its last edit are missing from it. Those two commits are also outside the doc's scope, so they need a decision. Confidence is high in all three items. No layout was checked in a browser this time.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `docs/plans/2026-12-27-captain-name-design.md:125-130`: the note "Other work on this branch" says two pieces of layout work use neither feature, but there are now four. Bug class: Contract. High. Contract & Integration B, Spec Compliance B (`claude-opus-5-6`).

### Details

**S1.** The note was last edited in `32ff80ac`. Two later commits add layout work that uses neither the captain's name nor the form of address: `635566da` (encounter labels, in six stylesheets) and `4175c480` (station service buttons). The note is there to record unrelated work that was kept on purpose, so someone checking the branch's scope, or moving this work off it, would miss both. The game itself isn't affected.

If both commits stay (see OOSA1 and OOSA2), replace the section with the text below. If one moves off the branch, leave out its bullet. If both move, the note is already correct. The bullets on option cards and the People list are unchanged.

```markdown
### Other work on this branch

Some layout work uses neither feature. All of it makes room for long words, and was kept here on purpose:

- **Encounter option cards** share one stylesheet, `OptionCard.module.css`. Long words break inside a card on a phone. On the result screen (`OutcomePanel.module.css`), a long label wraps on a narrow phone.
- **Encounter labels** stay inside their boxes on a phone. Long words break in the headings of the jump warning and negotiation panels, the risk cards, the distress call's cost labels, and the failure type. In the combat and pirate panels, the threat badge drops below its label when it can't fit beside it.
- **The station People list** puts a person's standing under their role at every width. Beside the name, a long name and a long standing didn't both fit in German.
- **The station service buttons** share the People list's row, which no longer has an empty third column. Their thumbnails now shrink on a phone, as the portraits do, so a long service name fits.
```

**The fourth review's fixes.** Reviewers read the fixes for its four findings and found nothing wrong with them. They did not measure the two layout fixes (its I1 and S1) again.

**Not checked:** any layout in a browser, including the new rules in `4175c480`, `635566da`, and the title screen's scroller (`13a38d99`). Those were checked by reading the CSS and running its tests. `make all` was not run. Reviewers ran many individual test files, and all passed. Contract & Integration A also ran the typecheck, which passed.

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

Both are the same kind of work as the two additions in the third review, which were kept and recorded in the design doc.

### [OOSA1] Encounter labels wrap or break inside their boxes on a phone
- **File:** `src/features/danger/CombatPanel.module.css:412-422`. The same commit also changes:
  - `PirateEncounterPanel.module.css:314-324`
  - `DangerWarningDialog.module.css:353-363`
  - `DistressCallPanel.module.css:522-526`
  - `MechanicalFailurePanel.module.css:387-391`
  - `NegotiationPanel.module.css:332-336`
  - `tests/unit/encounter-label-wrap-css.test.js` (new)
- **Addition:** Commit `635566da` stops long words and threat badges from crossing their box's border at 320px. All the rules apply only up to 600px.
- **If it moves:** a trial merge of this commit alone onto `main` conflicts only in `PirateEncounterPanel.module.css`.
- **Suggested intent source:** `docs/plans/2026-12-27-captain-name-design.md`, "Keep scope to these two features"
- **Confidence:** High
- **Found by:** Spec Compliance A (`claude-opus-5-6`)

### [OOSA2] Station service buttons make room for long names
- **File:** `src/features/station/StationPeople.module.css:34`, also `:17-19` and `:101-108`, with tests in `tests/unit/docked-layout-css.test.js` and `tests/unit/npc-tier-badge-css.test.js`
- **Addition:** Commit `4175c480` removes the empty third column from the row that people and services share. It also applies the 48px phone thumbnail to services, not only to people. This keeps "Ravitaillement" inside its button at 320px.
- **If it moves:** it builds on the People list commits (`596f3882` and `c45b331e`), which were kept, so it should move only together with them.
- **Suggested intent source:** the same line of the design doc
- **Confidence:** High
- **Found by:** Spec Compliance A, Spec Compliance B (`claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 0, B: 0)
  - Error Handling & Edge Cases: findings (A: 0, B: 0)
  - Contract & Integration: findings (A: 0, B: 1)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: findings (A: 0, B: 0)
  - Spec Compliance: findings (A: 1, B: 2)
  - Language (de): findings (0). It read the entries this diff changed.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
  - Language (pt-BR): findings (0). It read the entries this diff changed.
  - Language (zh-Hans): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A (61 files): `src/game`, `src/i18n/index.js`, `src/hooks`, `App.jsx`, `src/features/danger`, `src/features/dialogue`, `src/features/navigation`, their tests, the integration tests, `DEVELOPMENT.md`, `AGENTS.md`, `docs/specs`, and the ADRs. B (90 files): the other components, the naming dialog, the title screen, the station CSS, the catalogs, their tests, the language guide, the two design docs, and `notes/uat.md`. Reviewers read the diff and files from disk instead of having them in their prompts.
- **Coverage gaps the reviewers reported:**
  - Security A did not read the CSS or the test diffs in its half. Security B only scanned the translated catalogs, and did not read most of its tests and CSS.
  - Concurrency & State A read few of the test diffs. Concurrency & State B only searched the catalogs, docs, and most tests by pattern.
  - Error Handling B did not see the end of the Chinese changes, or read all of the player-gender tests.
  - Spec Compliance B read most of its half's tests as changed lines only.
  - The French reviewer rendered only the *vous* branches, and read the *tu* branches in the source. The Spanish reviewer saw long rendered lines cut short, and relied on the source for those.
- **Scope:** the changed files, except the earlier reports and the discard log. Adjacent files, listed because they use the changed code or are used by it: `src/game/constants/npcs.js`, `cole-missions.js`, `narrative-events.js`, `npc-data.js`, `src/game/data/dialogue/`, `ship.js`, `event-system.js`, `save-load.js`, `save-structure.js`, `useGameEvent.js`, `CustomSelect.jsx`, the rest of `src/features/dialogue/` and `src/features/danger/`, `StationPeople.jsx`, the other station stylesheets, `src/features/endgame/`, `src/features/dev-admin/`, and the tests `ship-manager`, `language-select`, `css-module-usage`, and `refusal-params-follow-language`.
- **Raw findings:** 4 (before verification)
- **Verified findings:** 3 (1 suggestion, 2 out-of-scope additions)
- **Filtered out:** 0. The four raw findings overlapped: two were merged into S1, one was split into OOSA1 and OOSA2, and one was merged into OOSA2. Parts of the proposed wording were rejected (see `paad/logs/agentic-review.md`).
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 2
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/plans/2026-12-27-captain-name-design.md`, the earlier reports and the discard log, commit messages, branch name
- **Verifier warnings:** none
