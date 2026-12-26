# Agentic Code Review: ovid/simplified-chinese

* **Date:** 2026-12-26 11:39:52
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/simplified-chinese -> main
* **Commit:** 9bf4f283977dbf8228e4f102e5f21a43361a9e7f
* **Files changed:** 93 | **Lines changed:** +4649 / -152
* **Diff size category:** Large

## Executive Summary

One important problem and five suggestions. In Chinese, 17 lines of dialogue run a stage direction into the speech, so a character seems to say "shakes head" aloud (I1). The rest are two gaps in the typography test, a third that hid the stray spaces in those 17 lines, loose spacing after some labels, and one stiff line of Tanaka's. Nobody found a bug in the game's logic, and no reviewer found a wrong or incomplete fix from the previous review (`ovid-simplified-chinese-2026-12-26-11-18-49-f13ec5e8.md`).

**About the evidence:** I1 was confirmed by rendering one line in headless Chrome on macOS with the game's font stack, not by running the game. No fix has been applied. The proposed texts for I1, and the regexes and test code for I1 and S1 to S3, were run in scratch scripts against the current catalogs.

## Critical Issues

None found.

## Important Issues

### [I1] In Chinese, 17 dialogue lines run a stage direction into the speech
- **File:** `css/base.css:40-42` is the cause. The lines are in `src/i18n/locales/zh-Hans/`: `dialogue-traders.js:16, 59, 69, 73`, `dialogue-cole.js:225, 289`, and `dialogue-station.js:142, 144, 150, 185, 220, 222, 229, 259, 288, 290, 296`.
- **Bug:** `withEmphasis()` (`src/features/dialogue/DialoguePanel.jsx:32-37`) removes the asterisks from `*action*` and wraps the action in a bare `<em>`. No stylesheet has a rule for `em`, so the browser's italic is all that marks it. dec4f6d9 turned slanting off for Chinese, and the Chinese fonts have no italic face, so the action looks the same as the speech around it: `就是台机器？摇摇头 这你就错了，船长。`
- **Impact:** Rodriguez, Vasquez, Osman, Kowalski, and Liu mix narration into their speech, mostly when the player borrows, repays, or collects stored cargo. The language guide (`docs/adding-a-language.md:208-210`) says this text is drawn as emphasis. English, French, and Spanish are unaffected. Another 21 Chinese messages, all loan reminders, are wholly inside asterisks; they lose only emphasis and need no change. Other italics in Chinese lose only decoration.
- **Suggested fix:** use full-width brackets, the usual Chinese way to mark an action in dialogue. They also remove the stray spaces and need no CSS.
  1. In those 17 messages only, change `*X* ` with its trailing space to `*（X）*` with none: `.replace(/\*([^*]+)\* ?/gu, '*（$1）*')`. For example, `就是台机器？*（摇摇头）*这你就错了，船长。` Keep the asterisks, because `i18n-catalogs.test.js` requires them wherever the English has them.
  2. Add this to `tests/unit/i18n-simplified-chinese-typography.test.js`. It lists exactly those 17 keys today and none after the change:

     ```js
     // Chinese has no italics, so brackets are all that part an action from speech
     it('puts an action in the middle of speech in brackets', () => {
       const bare = Object.keys(ZH_HANS).filter(
         (key) =>
           !/^\s*\*[^*]*\*$/u.test(ZH_HANS[key]) &&
           ZH_HANS[key].replaceAll(/\*（[^*]*）\*/gu, '').includes('*')
       );
       expect(bare).toEqual([]);
     });
     ```
  3. In the guide, add to the `*action*` bullet: "Emphasis is slanted text. A language with slant turned off (Chinese) also needs brackets inside the asterisks around an action in the middle of speech: `*（摇摇头）*`, with no space after it." Point to it from "Slanted text" (`:332-333`) and from the Japanese section (`:469-471`), which recommends the same CSS.
- **Bug class:** Spec Compliance
- **Confidence:** High (84). Not checked in Safari, Firefox, on Windows, or on a phone.
- **Found by:** Spec Compliance (`claude-opus-5-6`), both instances independently

## Suggestions

- **[S1] The typography test can't see a space hidden by an asterisk** — `tests/unit/i18n-simplified-chinese-typography.test.js:78-84` (`typographyProblems`). The rules read the raw message, where `*` stands between the character and the space, so they miss the stray space in all 17 lines of I1. **Fix:** fix I1 first, since removing only the spaces runs the action into the speech. Then start the function with `const shown = message.replaceAll('*', '');`, commented "The dialogue panel removes the asterisks around an action", use `shown` in both `shownTexts` calls, and add `'好。*走* 好'` to "catches each rule". With `*` removed, the rules flag exactly those 17 messages, and none after I1. Bug class: Spec Compliance. Confidence: High (85). Found by: Spec Compliance (`claude-opus-5-6`).
- **[S2] The half-width punctuation rules miss a mark after a digit, a Latin letter, or 》** — the same file, `:42`, `:47`, and `:62` (`RULES`). `罗斯154, 走`, `NPC: 好`, `《好》, 走`, `罗斯154. 走`, and `《好》 走` all pass. Many star names end in a digit. No message has the fault today. **Fix:** replace the three patterns:

  ```js
  // half-width punctuation
  /[\p{Script=Han}%”’）》…—][,;:!?()]|[,;:!?()][ \u00a0]?[\p{Script=Han}“‘（《]/u
  // a Latin full stop
  /[\p{Script=Han}%”’）》…—]\.(?![\d.])|(?<!\.)\.[ \u00a0]?[\p{Script=Han}“‘（《]/u
  // a space beside full-width punctuation
  /[ \u00a0][，。；：！？、（）》”’…—]|[，。；：！？、（）《“‘…—][ \u00a0]|\p{Script=Han}[ \u00a0][“‘《]|[”’》][ \u00a0]\p{Script=Han}/u
  ```

  Add `'罗斯154, 走'`, `'《好》, 走'`, `'罗斯154. 走'`, and `'《好》 走'` to "catches each rule". The catalog has no hits, and every old and new example gives exactly one problem. Bug class: Error Handling. Confidence: High (80). Found by: Error Handling & Edge Cases (`claude-opus-5-6`).
- **[S3] No test catches a space between two placeholders that both hold Chinese** — the same file, `:124-131`. `{question} {terms}。` passes, because each placeholder is filled with `0`. It is the shape of the English `hud.activeMissions.abandon.message`, so it is an easy one to copy. Every current message is right. **Fix:** widen the `{good}` test's pattern to `/[ \u00a0]\{good\}|\}[ \u00a0]\{/u`, expect `['finance.panel.payAllWithFee']` (two amounts of money, and the only match today), and rename the test "puts no space before the name of a good, or between two placeholders". Bug class: Error Handling. Confidence: Medium (68). Found by: Error Handling & Edge Cases (`claude-opus-5-6`).
- **[S4] Labels ending in ： are followed by an extra space, and the guide says that reads well** — `docs/adding-a-language.md:329-331`; the spaces are at `StationMenu.jsx:133` and `:139`, `UpgradesPanel.jsx:309`, `RepairPanel.jsx:549`, `:621`, and `:628`, `TradePanel.jsx:198`, `ErrorBoundary.jsx:38`, and `BootFailure.jsx:21`. The right half of ： is already blank, so `{' '}` leaves a visibly wide gap, as in `距太阳系： 4.2光年`. The project's own typography test rejects `： ` inside a message. Nothing is misread. **Fix:** end the en, es, and fr messages with a space, leave Chinese as it is, and remove those `{' '}`. The keys are `station.menu.system`, `station.menu.distanceFromSol`, `upgrades.panel.credits`, `repair.panel.tier.trusted`, `repair.panel.tier.family`, `trade.panel.eventName`, `components.errorBoundary.errorLabel`, and `app.boot.errorLabel`. In the guide, change "Some messages start with a space" (`:214`) to "start or end", and say that `{' '}` stays only where no ： comes before it. If that is too much for a small gap, correct only the guide's sentence. This fix was not tried. Bug class: Spec Compliance. Confidence: Medium (66). Found by: Spec Compliance (`claude-opus-5-6`).
- **[S5] Tanaka's "There is something else I need" is a word-for-word copy** — `src/i18n/locales/zh-Hans/dialogue-tanaka.js:111` (`dialogue.tanaka_barnards.mission_3_complete`). `我还需要一件事` is not how Chinese asks for a favor, though the meaning is clear. Tanaka's other lines about the same request are natural. **Fix:** change the last quote to `“我还有一件事想拜托{register, select, tu {你} other {您}}。一件私事。”` Bug class: Translation. Confidence: Medium (66). Found by: Language (zh-Hans) (`claude-opus-5-6`).

## Review Metadata

- **Agents dispatched:** (the counts are before duplicates were merged)
  - Logic & Correctness: findings (A: 0, B: 0)
  - Error Handling & Edge Cases: findings (A: 0, B: 2)
  - Contract & Integration: findings (A: 0, B: 0)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: A: findings (0); B: bailed: no-boundary
  - Spec Compliance: findings (A: 2, B: 2)
  - Language (zh-Hans): findings (1). The diff adds the whole catalog, so it read every entry.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: code, CSS, docs, the review config, and their tests. B: the catalogs and their tests. The language reviewers ran in a second batch, after the lenses. Agents were given the diff and file contents as files to read, not pasted into their prompts.
- **Scope:** the 93 changed files, plus adjacent ones: `InspectionPanel.jsx`, `MechanicalFailurePanel.jsx`, `CombatPanel.jsx`, `game-navigation.js`, and `mission-text.js` (callers of `unitList`); `StationMenu.jsx`, `LocationDisplay.jsx`, and `with-elements.jsx` (distance text); `stars.js` (reads `LABEL_CONFIG.fontFamily`); `Modal.jsx`, `CameraControls.jsx`, `MobileCameraToolbar.jsx`, and `PanelContainer.jsx` (key handlers); and `useLocale.js`, `App.jsx`, `LanguageSelect.jsx`, `main.jsx`, `tests/translations.js`, and `tests/i18n-literal-hits.js` (language handling). Reviewers followed the trail into `DialoguePanel.jsx`, `UpgradesPanel.jsx`, `RepairPanel.jsx`, `TradePanel.jsx`, `Tutorial.jsx`, `ErrorBoundary.jsx`, and `BootFailure.jsx`.
- **Raw findings:** 7 (before verification)
- **Verified findings:** 6 (after verification)
- **Filtered out:** 1, merged into I1. Nothing was rejected whole; `paad/logs/agentic-review.md` has the parts that were.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `.github/copilot-instructions.md`
- **Intent sources consulted:** branch name, commit messages, `docs/adding-a-language.md`, `docs/plans/2026-12-15-i18n-design.md`, `notes/uat.md`, and the two previous reviews. No pull request was consulted, and there is no plan for Chinese itself.
- **Verifier warnings:** none
