# Agentic Code Review: ovid/simplified-chinese

* **Date:** 2026-12-26 11:18:49
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/simplified-chinese -> main
* **Commit:** f13ec5e89801070bbab476fbb1f8c8ca386b9b8c
* **Files changed:** 91 | **Lines changed:** +4492 / -136
* **Diff size category:** Large

## Executive Summary

No critical or important problems, and 12 suggestions. No reviewer found a bug in the game's code. What a player can see is five wording slips in the Chinese and one stray space in the active-jobs list. The rest is gaps in three tests, two stale passages in the language guide, and a review config that contradicts itself. All 19 fixes from the previous review (`ovid-simplified-chinese-2026-12-26-10-37-47-0be7b07b.md`) are in place, though S5, S6, and S7 below are cases that three of them missed.

**About the fixes:** none has been applied. The replacements for S4 to S7 were run in scratch scripts against the current catalogs, but no edited test file was run. The proposed Chinese passes the typography and glossary rules; its meaning was judged by reading. Nothing was viewed in a browser. Every finding is Medium confidence.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

### Config and docs

- **[S1] The review config gives two orders for sending language reviewers** — `paad/config/agentic-review.md:6` against `:9-10`. ab3bf708 changed line 6 to "After the skill's six lenses have finished, dispatch…", but line 9 still says "Send them in the same parallel batch… as the other specialists." Following line 9 undoes the change. **Fix:** make line 9 "Send them together in one parallel batch of their own, with the same subagent type and the same standing instructions as the other specialists." Bug class: Logic. Confidence: Medium (78). Found by: Logic & Correctness, Contract & Integration, Spec Compliance (`claude-opus-5-6`).
- **[S2] The guide's Japanese section is no longer true** — `docs/adding-a-language.md:452-456`; the cause is `css/variables.css:86-88` and `src/game/render-config.js:161-163`. The guide says the browser chooses between Chinese and Japanese character shapes by `<html lang>`. The branch names `'PingFang SC', 'Microsoft YaHei'` in both font lists for every language, and a named font wins before that choice is made. On macOS and Windows, Japanese would get Simplified Chinese shapes. No shipped language is affected. **Fix:** say in the guide that both font settings name Chinese fonts, which win over `<html lang>`, so Japanese needs its own fonts ahead of them, for Japanese only: a `:root:lang(ja)` override of `--font-family-mono`, and a per-language `LABEL_CONFIG.fontFamily`. No code change is needed now. Bug class: Spec Compliance. Confidence: Medium (78); reasoned from how CSS picks fonts, not rendered. Found by: Spec Compliance (`claude-opus-5-6`).
- **[S3] The guide's list of tests that read `LOCALES` is out of date** — `docs/adding-a-language.md:386` and `:389`; the cause is `tests/unit/i18n-decimals.test.jsx:84`. The guide says three tests read it. f87664a7 made it four, and gave translators a rule the guide doesn't state: `nav.distance` must render exactly as `nav.distanceLy`, including the kind of space. **Fix:** line 389, "Four of these read `LOCALES`", naming `i18n-decimals.test.jsx` beside `save-text-free.test.js` as reading it directly. Line 386, "Decimals go through ICU (French stands in for any language), and the system panel writes a distance as the HUD does in every language: `nav.distance` must match `nav.distanceLy`". Bug class: Spec Compliance. Confidence: Medium (78). Found by: Spec Compliance (`claude-opus-5-6`).

### Tests

- **[S4] The test of what the trading advice says skips Chinese** — `tests/unit/vasquez-whisper-coverage.test.js:52` and `:81`. Both lists are `['en', 'es', 'fr']`, so nothing checks that `dialogue.vasquez_epsilon.route_advice`, `dialogue.vasquez_epsilon.trading_talk`, `npc.vasquez_epsilon.tip.1`, and `npc.osman_luyten.tip.1` name the right good in Chinese. They do today. The next language will be missed too. **Fix:** loop over `Object.keys(LOCALES)` in both places. In `goodsNamed`, change `\p{L}` to `\p{Script=Latin}` in both lookarounds, because Chinese has no spaces between words. In a script, that gave the right good for all four languages, and English still didn't find "ore" in "before". Bug class: Contract. Confidence: Medium (76). Found by: Contract & Integration (`claude-opus-5-6`).
- **[S5] The Chinese typography test misses some spaces and half-width marks** — `tests/unit/i18n-simplified-chinese-typography.test.js:41`, `:46`, and `:61`. It passes a space outside a bracket or quote, or beside a dash (`船体 （{v}%）`, `（好） 船体`, `船 —— 货`), and a half-width mark after `%`, a closing quote, or a closing bracket (`船体-{n}%, 引擎`, `“好”.`). No current message has either fault. **Fix:** replace the three patterns:

  ```js
  // :41
  /[\p{Script=Han}%”’）…—][,;:!?()]|[,;:!?()][\p{Script=Han}“‘（]/u
  // :46
  /[\p{Script=Han}%”’）…—]\.(?![\d.])/u
  // :61
  /[ \u00a0][，。；：！？、（）”’…—]|[，。；：！？、（）“‘…—][ \u00a0]|\p{Script=Han}[ \u00a0][“‘]|[”’][ \u00a0]\p{Script=Han}/u
  ```

  Add to "catches each rule": `船体 （好）`, `（好） 船体`, `他说 “好”`, `船 —— 货`, `船体-{n}%, 引擎`, `“好”, 走`, and `“好”.`. In a script, the current catalog has no hits, and each old and new example trips exactly one rule. Bug class: Logic. Confidence: Medium (79). Found by: Logic & Correctness, Error Handling & Edge Cases (`claude-opus-5-6`).
- **[S6] The Vasquez gender test ignores 他们 and 她们, and skips Vasquez's tips** — `tests/unit/i18n-simplified-chinese-glossary.test.js:78-93`. The English calls Vasquez "they", so 他们 ("several people") is the literal mistake, and the test removes it before counting. It also doesn't look at `npc.vasquez_epsilon.tip.*`. The text is right today. **Fix:** strip only `/其他/gu`, accept keys that start with `npc.vasquez_epsilon.`, and expect one each in `dialogue.vasquez_epsilon.explore_more` and `dialogue.vasquez_epsilon.region_talk`, where 他们 means other people. Rename `TANAKA_PRONOUNS` to fit, for example `OTHERS_PRONOUNS`. In a script, those were the only two counts that changed. Bug class: Logic. Confidence: Medium (64). Found by: Logic & Correctness, Spec Compliance (`claude-opus-5-6`).

### Chinese translation

Paths are under `src/i18n/locales/zh-Hans/`. Except for S7, the bug class is Translation, and each was found by Language (zh-Hans) (`claude-opus-5-6`).

- **[S7] The active-jobs list puts a space between a number and a Chinese word** — `hud.js:10` (`hud.activeMissions.cargoProgress`). It shows `3/5 谷物`. The guide allows a space there only in the mobile HUD, and the job board writes the same data without one. The typography test can't see it, because it fills every placeholder with the same stand-in. **Fix:** `'{held}/{needed}单位{good}'`, as `jobs.board.cargo` does, and an assertion that no Chinese message matches `/[ \u00a0]\{good\}/u`. Only this one does today. Bug class: Error Handling. Confidence: Medium (74). Found by: Error Handling & Edge Cases, Contract & Integration (`claude-opus-5-6`).
- **[S8] Wei Chen's "I help other captains avoid the same mistakes" is ungrammatical** — `dialogue-traders.js:123` and `:125` (`dialogue.chen_barnards.backstory_2` and `dialogue.chen_barnards.bad_deal`). 别 means "don't", which can't follow 帮 ("help"). **Fix:** in both, change 现在我帮别的船长别犯同样的错 to `现在我帮别的船长避免犯同样的错`. Confidence: Medium (74).
- **[S9] Praise for Father Okonkwo's way with words reads as "you flatter me"** — `dialogue-cole.js:152` (`dialogue.okonkwo_ross154.agree.gift`). For "You have a gift for words, Father", 真会说话 is what one says to a flatterer, and he has just complimented the player. **Fix:** `{captainRegister, select, tu {你} other {您}}口才真好，神父。` Confidence: Medium (68).
- **[S10] Cole's intimidation job uses the wrong word for "message"** — `missions.js:17` (`mission.cole.cole_intimidation.description`). For "Your arrival is the message", 口信 is a spoken message that someone delivers, so a player may look for one to deliver. **Fix:** `停靠指定的空间站。你人一到，对方自然明白。` Confidence: Medium (68).
- **[S11] A rumor says a system is "going through" a festival** — `game-npc.js:73` (`game.broker.rumor.event`). 经历 is for hardships, so it doesn't fit celebrations. **Fix:** put the verb inside each option, as the French does: `我听说{system}{event, select, mining_strike {正在闹劳工纠纷} medical_emergency {正面临健康危机} festival {正在举行节日庆典} other {的市场行情有些反常}}。也许值得去看看。` Confidence: Medium (66).
- **[S12] Whisper says pirates look for a full hold** — `dialogue-traders.js:258` (`dialogue.whisper_sirius.what_draws_them`). The English says "a hold worth {low}", and the game goes by what the cargo is worth. 满舱货物 is "a full hold of cargo", so a player could think that a half-empty hold of valuable goods is safe. **Fix:** change 满舱货物价值{low} to `舱里的货价值{low}`. Confidence: Medium (61).

## Review Metadata

- **Agents dispatched:** (the counts are before duplicates were merged)
  - Logic & Correctness: findings (A: 1, B: 2)
  - Error Handling & Edge Cases: findings (A: 0, B: 2)
  - Contract & Integration: findings (A: 2, B: 1)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (A: 3, B: 2)
  - Language (zh-Hans): findings (6). The diff adds the whole catalog, so it read every entry.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: code, CSS, docs, and their tests (33 files). B: the catalogs and their tests (58 files). The language reviewers ran in a second batch, after the lenses.
- **Scope:** the 91 changed files, plus adjacent ones: `InspectionPanel.jsx`, `MechanicalFailurePanel.jsx`, `CombatPanel.jsx`, `game-navigation.js`, and `mission-text.js` (callers of `unitList`); `StationMenu.jsx`, `LocationDisplay.jsx`, and `with-elements.jsx` (distance text); `Modal.jsx`, `useLocale.js`, `App.jsx`, `LanguageSelect.jsx`, and `main.jsx` (key handlers and readers of the language); readers of `LABEL_CONFIG.fontFamily`; and the other i18n tests. Reviewers followed the trail into `PanelContainer.jsx`, `CameraControls.jsx`, `MobileCameraToolbar.jsx`, and `vasquez-whisper-coverage.test.js`.
- **Raw findings:** 19 (before verification)
- **Verified findings:** 12 (after verification)
- **Filtered out:** 7. Two were rejected and five merged into others; `paad/logs/agentic-review.md` has the reasons.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`
- **Intent sources consulted:** branch name, commit messages, `docs/adding-a-language.md`, `docs/plans/2026-12-15-i18n-design.md`, and the previous review. There is no pull request, and no plan for Chinese itself.
- **Verifier warnings:** none
