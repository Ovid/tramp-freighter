# Agentic Code Review: ovid/normalize-languages

* **Date:** 2026-12-27 23:48:37
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/normalize-languages -> main
* **Commit:** 5cbe5f2eb40f17a44ab6e935e0d8af31a6893d83
* **Files changed:** 58 | **Lines changed:** +1142 / -370
* **Diff size category:** Large

## Executive Summary

The game code and all six catalogs came through clean, and the fixes made since the review at 12e3db6e are correct. The one finding is in a test: the check that every NPC's first words follow the form of address can pass when a player would see no difference. No line in the game is wrong today. Confidence is high, as the gap was shown with the real test helper.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** The stranger-greeting test passes when only the unused `register` branch follows the form of address: `tests/unit/i18n-captain-messages.test.js:266-277`

### Details

#### [S1] The stranger-greeting test passes when only the unused `register` branch follows the form
- **File:** `tests/unit/i18n-captain-messages.test.js:266-277`
- **Bug class:** Logic
- **Bug:** Many messages have one wording for *tu* and one for *vous*. `messageFor` (tests/captain-forms.js) makes the choices about the captain and leaves both of those wordings in the text. The test compares that text, so a term of address in either wording makes the three forms differ, even in the one the NPC never uses with a stranger. With the form moved to the *tu* wording of Cole's `heatLow` in Spanish or French, the test sees three texts and the player sees one.
- **Impact:** A translator can put the term in the wrong wording and get a green run. The spec says "A test holds this". Cole's new lines have the form in only one wording on purpose, so the mistake is an easy one to make.
- **Suggested fix:** Compare the text as a stranger hears it, using the file's own `format` helper and the NPC's `register` from `ALL_NPCS`. Don't require a difference in the other wording: *du*, *tú*, and *tu* have no formal term on purpose.
- **Confidence:** High (95)
- **Found by:** Logic & Correctness (A), Spec Compliance (A) (`claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 1, B: 0)
  - Error Handling & Edge Cases: findings (A: 0, B: 0)
  - Contract & Integration: findings (A: 0, B: 0)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: findings (A: 0); B `bailed: security no-boundary`
  - Spec Compliance: findings (A: 1, B: 0)
  - Language (de): findings (0). It read the entries this diff changed.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
  - Language (pt-BR): findings (0). It read the entries this diff changed.
  - Language (zh-Hans): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: `src/i18n/index.js`, `src/components`, tests, docs, and `notes/uat.md`. B: the locale catalogs. Reviewers read the diff and files from disk instead of having them in their prompts.
- **Scope:** the changed files. Adjacent files, listed because they call or test what changed: `src/game/game-dialogue.js`, `src/game/data/npc-data.js`, `src/game/data/narrative-events.js`, `src/game/data/cole-missions.js`, `src/game/data/dialogue/`, `src/game/state/managers/debt.js`, `src/game/state/managers/npc-favors.js`, `src/game/utils/npc-text.js`, `src/components/LanguageSelect.jsx`, `src/hooks/useLocale.js`, and `tests/unit/i18n-*.test.js`.
- **Raw findings:** 2 (before verification)
- **Verified findings:** 1 (1 suggestion)
- **Filtered out:** 1, merged into S1
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/superpowers/specs/2026-12-27-form-of-address-every-language-design.md`, commit messages, branch name
- **Verifier warnings:** none
