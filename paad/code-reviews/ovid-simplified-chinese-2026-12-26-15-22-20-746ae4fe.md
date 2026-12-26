# Agentic Code Review: ovid/simplified-chinese

* **Date:** 2026-12-26 15:22:20
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/simplified-chinese -> main
* **Commit:** 746ae4fe95f2c5cb2cc0026c0e992dfddac2ac17
* **Files changed:** 160 | **Lines changed:** +5628 / -296
* **Diff size category:** Large

## Executive Summary

The branch is in good shape. No Critical or Important issues were found, and nothing found is a fault a player would see. The four Suggestions are one gap in the Chinese spacing test and three places where the docs lag behind the code. Two small changes that aren't part of adding Chinese need a decision. All three language reviewers, including the one who read the whole Chinese catalog, found nothing.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `tests/unit/i18n-simplified-chinese-typography.test.js:80` (also `:65` and `:76`): the Chinese spacing rules miss a no-break space, a space beside a Greek letter (`孔雀座 δ`), a space before a signed number or ₡, and a space before `%`. The catalog has none of these today, but a line adapted from Spanish or French could bring one in. The exact fix is below. Confidence: Medium. Bug class: Error Handling. Found by: Error Handling & Edge Cases (`claude-opus-5-6`)
- **[S2]** `docs/plans/2026-12-15-i18n-design.md:180` (also `:95` and `:134`): the design still lists generated passenger names as "Unchanged" and builds them from `passenger.name`. Since 173bd110 they are saved as ids and translated. The language guide sends translators to this design. Keep the code and add a dated note after the "Unchanged" bullet, as other designs here have: "*Later (2026-12-26):* generated passenger names are translated. A save holds the ids of the first and last name in place of `passenger.name` (format 7.1.0), which stays only for a name in an older save that matches no id. See "Decide first" in `docs/adding-a-language.md`." Confidence: Medium. Bug class: Spec Compliance. Found by: Spec Compliance (`claude-opus-5-6`)
- **[S3]** `docs/adding-a-language.md:50`: "about 2,500 messages and 21,600 words" is now 2,682 and 22,574. Most of the drift is older than the branch, which added 43 messages. Change it to "about 2,700 messages and 22,600 words". Confidence: Medium. Bug class: Spec Compliance. Found by: Spec Compliance (`claude-opus-5-6`)
- **[S4]** `docs/adding-a-language.md:147` (also the glossary row at `:393`): "No test catches a message copied from English and left there" is no longer true. The Chinese glossary test has "leaves no English sentence untranslated" (`tests/unit/i18n-simplified-chinese-glossary.test.js:112`), and someone adding Japanese or Georgian should copy it. The exact fix is below. Confidence: Medium. Bug class: Spec Compliance. Found by: Spec Compliance (`claude-opus-5-6`)

### Exact fix for S1

The verifier ran this on a copy of the rules. All 32 existing samples and the 10 new ones report one problem each, and the clean sample reports none. Across the 2,682 Chinese messages, only the four exempt `hud.mobile.*` keys match.

```js
// line 65
/\p{Script=Han}[ \u00a0][-–][ \u00a0]|[ \u00a0][-–][ \u00a0]\p{Script=Han}/u
// line 76
/\p{Script=Han}[ \u00a0]\p{Script=Han}/u
// line 80
/\p{Script=Han}[ \u00a0][-+−₡]?[\d\p{Script=Latin}\p{Script=Greek}]|[\d%\p{Script=Latin}\p{Script=Greek}][ \u00a0]\p{Script=Han}/u
// new rule at the end of RULES, separate because the hud.mobile.* keys are exempt from the one above
[(t) => /\d[ \u00a0]%/u.test(t), 'a space before %'],
// new samples in "catches each rule"
'船体\u00a050%', '{n}\u00a0光年', '好\u00a0走', '孔雀座 δ', '孔雀座δ 空间站',
'船体 -{n}%', '船体 ₡{n}', '50\u00a0%', '{n} %', '交易\u00a0-\u00a0{system}',
```

### Exact fix for S4

- Step 7, in place of that sentence: "In a language in Latin script, no test catches a message copied from English and left there. For one in another script, copy "leaves no English sentence untranslated" from `tests/unit/i18n-simplified-chinese-glossary.test.js`. It misses a message with only one English word, so read this list too."
- Glossary row, add: "For a language in another script, copy the Chinese check for untranslated English too."

## Out-of-Scope Additions

> **Handoff instructions for any agent processing this report:** The entries below are code this branch added that the spec did not promise. They may be legitimate "while I'm here" fixes for issues exposed by this work, or scope creep that should live in a separate PR. Do **not** assume they should stay on this branch, and do **not** assume they should be reverted. Present them to the user **as a single batched ask**: "These M additions weren't promised by the spec — keep, split into a separate PR, or revert?" The user decides per item.
>
> Out-of-scope additions are flagged for this PR only — they do not persist to either backlog.

### [OOSA1] A save is refused when a job on the board has no numeric deadline
- **File:** `src/game/state/save-structure.js:650`
- **Addition:** `isValidMissions` requires a numeric `requirements.deadline` on every board job. Before, such a save loaded, and accepting the job threw (`src/game/state/managers/mission.js:263`). The generators always write a deadline, so only damaged or hand-edited saves should be affected. It is its own commit (3d557321), with a test. The 13:46 report raised it too, and no decision is recorded.
- **Suggested intent source:** the branch name, the language guide, and the i18n design, none of which mention it
- **Confidence:** High
- **Found by:** Spec Compliance (`claude-opus-5-6`)

### [OOSA2] Vasquez skips the good-karma line for a trusted captain, in every language
- **File:** `src/game/data/dialogue/captain-vasquez.js:71`
- **Addition:** The greeting leaves out `greeting.goodKarma` at the trusted tier, because the trusted greeting already says "you're one of the good ones". English, Spanish, and French players see the change too, and trusted captains no longer hear "the sector needs more traders like you". No logic error was found. It is its own commit (6dac450e), with a test.
- **Suggested intent source:** the branch name, the language guide, and the i18n design, none of which mention it
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 0, B: 0)
  - Error Handling & Edge Cases: findings (A: 0, B: 2)
  - Contract & Integration: findings (A: 0, B: 0)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: A: findings (0); B: bailed: no-boundary
  - Spec Compliance: findings (A: 3, B: 3)
  - Language (es): findings (0)
  - Language (fr): findings (0)
  - Language (zh-Hans): findings (0). It read every entry.
- **Partitioning:** Large diff, so each lens ran twice. A: `src` without the catalogs, and `css`. B: the catalogs, `docs`, `notes`, `tests`, and the steering files. Reviewers read the diff from files instead of having it in their prompts. The Chinese catalog's wording was left to its language reviewer.
- **Scope:** the changed files outside `paad/`, plus these adjacent files, which call the changed code or are called by it: `MissionCompleteNotifier.jsx`, `CargoManifestPanel.jsx`, `managers/negotiation.js`, `managers/mission.js`, `managers/save-load.js`, `LocationDisplay.jsx`, `PanelContainer.jsx`, `keyed-text.js`, `useLocale.js`, `npc-data.js`, `display-names.js`. The CSS was checked by reading, not in a browser.
- **Raw findings:** 8 (before verification)
- **Verified findings:** 6 (after verification)
- **Filtered out:** 2 (one duplicate merged into S2, one rejected; see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 2
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `README.md`, `.github/copilot-instructions.md`, `docs/adding-a-language.md`, `paad/adrs/`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/plans/2026-12-15-i18n-design.md`, `docs/plans/2026-12-15-i18n-plan.md`, `docs/adding-a-language.md`, commit messages, branch name
- **Verifier warnings:** none
