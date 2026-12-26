# Agentic Code Review: ovid/simplified-chinese

* **Date:** 2026-12-26 10:37:47
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/simplified-chinese -> main
* **Commit:** 0be7b07b7b30715a868dc7bf6ee8b8ec6294c94b
* **Files changed:** 81 | **Lines changed:** +4243 / -109
* **Diff size category:** Large

## Executive Summary

No critical or important problems, and 19 suggestions. No reviewer found a bug that throws, corrupts state, or breaks a language that ships today. The most useful one to fix is S10: two Chinese messages tell a new player that interest grows daily, when the game adds it every 30 days. The rest is ten lines of Chinese wording, one inconsistent space, two weak spots in the new tests, a helper that will fail in German, and gaps in the docs. Confidence is high for the code, test, and doc findings, and medium for most of the wording.

**About the fixes:** none has been applied. The claims behind S3, S5, S6, and S7 were checked by running code against the catalogs. The Chinese replacements were checked by reading, not by running the tests on the edited text. Nothing was viewed in a browser.

In the Chinese below, `<您>` stands for `{register, select, tu {你} other {您}}`.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

### Code, tests, and docs

- **[S1] Two lists of the catalogs still leave out Chinese** — `.github/copilot-instructions.md:61` and `DEVELOPMENT.md:527`. The first says "the en, es, fr catalogs", though line 246 of the same file was updated. Step 12 of `docs/adding-a-language.md` doesn't lead to either line, so the next language will miss them too. **Fix:** make both say "one catalog folder per language", so they can't go stale. Confidence: High (88). Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`).
- **[S2] The system panel shows "10.5 光年", but the HUD and station menu show "10.5光年"** — `src/features/navigation/SystemPanel.jsx:332` and `:419`. The space is a JSX `{' '}` between the number and its unit. The guide (`docs/adding-a-language.md:327-329`) says no `{' '}` stands in such a place. **Fix:** put the unit in `nav.distance`, which only these two places use: `{distance, number, ::.0} {unit}` in en, es, and fr, and `{distance, number, ::.0}{unit}` in zh-Hans. Then call `withElements(t, 'nav.distance', { unit: <abbr …> }, { distance })` and drop the `{' '}`. The guide's sentence becomes true. Confidence: High (82). Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`).
- **[S3] The Chinese typography test misses half-width punctuation beside a placeholder** — `tests/unit/i18n-simplified-chinese-typography.test.js:26-30`. `shownTexts` (`tests/message-texts.js:15`) turns each placeholder into `0`, and the rules need a Chinese character next to the mark. So `{name}: {type}` and `{title}.` pass. No message has the fault today. **Fix:** let `shownTexts` take the stand-in, and run the half-width punctuation and Latin full stop rules with a Chinese character as well as `0`. That gives no hits on the current catalog. Add `{name}: {type}`, `{name} ({role})`, and `{title}.` to "catches each rule". Confidence: High (80). Found by: Logic & Correctness, Error Handling & Edge Cases (`claude-opus-5-6`).
- **[S4] The guide doesn't say to update the message that lists the game's languages** — `docs/adding-a-language.md:174-177`. This branch had to edit `matrix.region.language.about` in en, es, and fr. The next language will be left out of it with every test green. **Fix:** add to step 12: "Add the language to `matrix.region.language.about` in every catalog." Confidence: Medium (78). Found by: Spec Compliance (`claude-opus-5-6`).
- **[S5] `joinSentences()` will be wrong in German and Georgian, both planned** — `src/i18n/index.js:103-114`. It uses a list formatter, which gives `A. B. C.` in en, es, and fr but `A., B. und C.` in German and `A., B., C.` in Georgian. The four shipped languages are right. The guide's German and Georgian sections don't warn about it, and the test lists its languages by hand. **Fix:** `return sentences.join(locale === 'zh-Hans' ? '' : ' ');`. Japanese works today only because of the list formatter, so lines 295 and 451 of the guide must then say to add Japanese to that check. Confidence: Medium (72). Found by: Contract & Integration, Spec Compliance (`claude-opus-5-6`).
- **[S6] The test that Vasquez has no gender skips the lines most likely to give one** — `tests/unit/i18n-simplified-chinese-glossary.test.js:55-66`. `ABOUT_TANAKA` drops every key that mentions Tanaka, including `mission_4_offer`, `greeting.line.stage4Pending`, and `vasquez_epsilon.tanaka_message`, where the English calls Vasquez "they". The text is right today. **Fix:** replace the regex with the number of 他 or 她 allowed in each key, and expect none elsewhere. The counts today are:

  | Key, after `dialogue.` | Count |
  |---|---|
  | `vasquez_epsilon.greeting.metEngineer` | 1 |
  | `vasquez_epsilon.greeting.tanakaReady` | 1 |
  | `vasquez_epsilon.tanaka_message` | 4 |
  | `vasquez_epsilon.barnards_engineer.lookUp` | 1 |
  | `vasquez_epsilon.debt_cleared_tanaka_hint` | 2 |
  | `vasquez_epsilon.debt_cleared_tanaka_hint.why` | 1 |
  | `vasquez_epsilon.tanaka_recommendation` | 2 |
  | `vasquez_epsilon.tanaka_advice` | 3 |
  | `vasquez_epsilon.tanaka_advice.keepBringing` | 1 |
  | `vasquez_epsilon.tanaka_patience` | 1 |
  | `vasquez_epsilon.pavonis_prep` | 1 |
  | `tanaka_barnards.mission_4_offer` | 3 |
  | `tanaka_barnards.mission_4_yumi_backstory` | 4 |
  | `tanaka_barnards.mission_4_accepted` | 2 |
  | `tanaka_barnards.greeting.line.stage4Claimed` | 1 |
  | `tanaka_barnards.greeting.line.stage4Pending` | 1 |

  Confidence: Medium (72). Found by: Logic & Correctness (`claude-opus-5-6`).
- **[S7] Four mobile HUD labels break the guide's rule against a space between Chinese and digits, and no test checks the rule** — `src/i18n/locales/zh-Hans/hud.js:51-54` (`hud.mobile.fuel`, `.hull`, `.engine`, and `.lifeSupport`) and `docs/adding-a-language.md:71`. They are the only four in the catalog, and 船体 85% reads well where there is no room for a colon. **Fix:** keep the labels, and add the exception to the guide: "except between a label and its value in the mobile HUD". Add the rule `/\p{Script=Han} [\dA-Za-z]|[\dA-Za-z%] \p{Script=Han}/u` to the typography test, with those four keys excepted. Confidence: Medium (70). Found by: Logic & Correctness, Spec Compliance (`claude-opus-5-6`).
- **[S8] The guide says nicknames stay as they are, but the Chinese ones are translated by meaning** — `docs/adding-a-language.md:68`; `src/i18n/locales/zh-Hans/npcs.js:27`, `:46`, and `:67`. Rusty is 老锈, Lucky is 好运, and Whisper is 低语者. The Chinese is good and consistent, but a later reviewer following the guide would report it. **Fix:** add to the guide's Chinese cell: "Nicknames and Whisper's alias are translated by meaning: 老锈, 好运, 低语者." Confidence: Medium (68). Found by: Spec Compliance (`claude-opus-5-6`).
- **[S9] The guide doesn't mention the label-wrapping problem this branch fixed** — `docs/adding-a-language.md:313-341`; the fix is at `src/features/navigation/SystemPanel.module.css:129-130`. The next label and value row, or Japanese, can meet the same bug. **Fix:** add beside "Slanted text": "**Line breaks.** Chinese and Japanese break between any two characters, so a long value can squeeze its label to one character a line. Give the label `word-break: keep-all`, as `src/features/navigation/SystemPanel.module.css` does." Confidence: Medium (62). Found by: Spec Compliance (`claude-opus-5-6`).

### Chinese translation

Paths are under `src/i18n/locales/zh-Hans/`. Except where noted, each was found by Language (zh-Hans) (`claude-opus-5-6`).

- **[S10] The briefing and the opening say interest grows every day** — `instructions.js:9` (`instructions.goal.debt`) and `ui.js:44` (`title.shipNaming.story`). The English says only "Interest is ticking". The Chinese says 利息每天都在累积 ("interest accrues every day") and 利息一天天在涨 ("interest rises day by day"). The game adds interest every 30 days, and the finance panel says so. A new player may rush small repayments to avoid a daily charge that doesn't exist. **Fix:** use `利息越滚越多` ("the interest keeps compounding") in both places. Confidence: High (80) for the briefing; the opening is a looser idiom, about 65. Found by: Contract & Integration, Language (zh-Hans) (`claude-opus-5-6`).
- **[S11] Father Okonkwo describes his own home as somewhere else** — `dialogue-cole.js:170` (`dialogue.okonkwo_ross154.region_talk`). "Its people" is 那里的人 ("the people over there"), but he lives in that region and the player has just asked about it. **Fix:** `这里的人`. S12 changes the same line. Confidence: Medium (78).
- **[S12] Father Okonkwo calls the player 孩子 ("child") and the formal 您 in the same breath** — `dialogue-cole.js:129`, `:135`, `:142`, `:153`, `:158`, and `:170`. A Chinese elder who says 孩子 says 你, so the pair sounds like a translation slip. **Fix:** keep 您, which the tests require, and say 朋友 ("friend") as his friendly greeting does. In `.greeting.warm`, `.greeting.hostile`, `.faith_talk`, `.skeptical`, and `.region_talk`, replace 孩子 with `朋友`. In `.help`, use `当然，亲爱的朋友。`. Confidence: Medium (74).
- **[S13] The result of a bribe is hard to parse** — `game-encounters.js:34` (`game.inspection.bribeAccepted`). "You doubt this stays off the books" is 你怀疑这事不会真的不留记录. 怀疑 can mean "suspect" or "doubt", and with the double negative one reading says the opposite of the English. **Fix:** `检查员收下你的信用点，挥手放行。不过你总觉得，这事迟早会留下记录。` Confidence: Medium (72).
- **[S14] Vasquez sounds disdainful of Tanaka** — `dialogue-cole.js:341` (`dialogue.vasquez_epsilon.tanaka_patience`). A name followed by 那种人 usually means "that sort of person", with contempt. **Fix:** start the line with `“要让田中这样的人信任你，得花时间。` Confidence: Medium (68).
- **[S15] "Weighs on your conscience" is copied word for word** — `game-encounters.js:46` (`game.distress.ignore`), 这个决定压在你的良心上. **Fix:** `这个决定让你良心不安。` Confidence: Medium (65).
- **[S16] "That makes you very interesting" is copied word for word** — `dialogue-traders.js:261` (`dialogue.whisper_sirius.mixed_reputation_comment`), 这让<您>非常有意思. It isn't idiomatic, and it leans toward "amusing", which loses Whisper's menace. **Fix:** `在我这一行，像<您>这样的人，格外值得留意。` Confidence: Medium (63).
- **[S17] 有去无回 suggests that Tanaka's sister died** — `dialogue-tanaka.js:44` (`dialogue.tanaka_barnards.why_pavonis`) and `:122` (`dialogue.tanaka_barnards.mission_4_yumi_backstory`). For "One-way trip" the Chinese says "went and never came back", but Tanaka hopes to find her. Her other lines use 单程. **Fix:** `十年前，乘殖民船子午线号。单程。` in the first, and `十年前，她加入了子午线号的殖民任务。单程前往孔雀座δ。` in the second. Confidence: Medium (63).
- **[S18] Rusty's hull "has bent"** — `dialogue-traders.js:50` (`dialogue.rodriguez_procyon.maintenance_matters`). For "when the hull flexes under stress", 弯了 describes lasting damage, not normal flexing. **Fix:** `船体受力时微微变形`. Confidence: Medium (61).
- **[S19] "Count what you know" is copied word for word** — `dialogue-station.js:250` (`dialogue.liu_wolf359.right_moment`). 数数 means counting items one by one, and doesn't go with 知道什么. **Fix:** `想清楚你知道什么，猜猜他们知道什么，再瞧瞧谁在冒汗。` Confidence: Medium (60).

## Review Metadata

- **Agents dispatched:** (the counts are before duplicates were merged)
  - Logic & Correctness: findings (A: 0, B: 2)
  - Error Handling & Edge Cases: findings (A: 0, B: 1)
  - Contract & Integration: findings (A: 3, B: 1)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (A: 5, B: 2)
  - Language (zh-Hans): findings (13). First run, so it read every catalog in full.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: code, CSS, docs, and their tests (26 files). B: the catalogs and their tests (55 files).
- **Scope:** the 81 changed files, plus adjacent ones: `InspectionPanel.jsx`, `MechanicalFailurePanel.jsx`, `CombatPanel.jsx`, `game-navigation.js`, and `mission-text.js` (callers of `unitList`); `Modal.jsx`, `useClickOutside.js`, `useFocusTrap.js`, `PanelContainer.jsx`, and `SystemPanel.jsx` (other key handlers); `App.jsx`, `useLocale.js`, `LanguageSelect.jsx`, `BootFailure.jsx`, `ship.js`, `danger-facts.js`, `CameraControls.jsx`, and `StarMapCanvas.jsx` (readers of the language); and `tests/message-texts.js` and the other i18n tests.
- **Raw findings:** 27 (before verification)
- **Verified findings:** 19 (after verification)
- **Filtered out:** 8. Three were rejected and five merged into others; `paad/logs/agentic-review.md` has the reasons.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`
- **Intent sources consulted:** commit messages, `docs/adding-a-language.md`, `docs/plans/2026-12-15-i18n-design.md`. There is no pull request, and no plan for Chinese itself.
- **Verifier warnings:** none
