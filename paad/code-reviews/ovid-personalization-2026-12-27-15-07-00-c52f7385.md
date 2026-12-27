# Agentic Code Review: ovid/personalization

* **Date:** 2026-12-27 15:07:00
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/personalization -> main
* **Commit:** c52f7385e9deabbb9b30840cb262f3691fea6488
* **Files changed:** 104 | **Lines changed:** +2558 / -414
* **Diff size category:** Large

## Executive Summary

The feature works end to end, and no reviewer found a problem in how names are saved, loaded, or kept out of reputation claims. There are no critical issues and three important ones. The most visible is that the new form-of-address choice pushes the Sound button off the title screen on a phone in landscape, in Spanish, French, and Portuguese. Thirteen suggestions remain, five of them gaps in tests and docs. Confidence is high in eight of the sixteen findings and medium in the other eight.

## Critical Issues

None found.

## Important Issues

### [I1] The form-of-address choice pushes the Sound button off a title screen that can't scroll
- **File:** `src/components/LanguageSelect.jsx:68`; the container is `src/features/title-screen/TitleScreen.module.css:3-14`
- **Bug:** `.title-screen` is `position: fixed; height: 100vh` with no overflow rule, and `body` hides overflow. In Spanish, French, and Portuguese the new radio group makes the menu taller than a short window. Measured in headless Chrome, in Spanish (the bottom edge of each item, in px):

  | Window | No save | With a Continue button | English, no save |
  |---|---|---|---|
  | 844×390 | menu 554, last radio 396, Sound 494 | Sound 569 | 376, fits |
  | 667×375 | menu 553, last radio 395, Sound 493 | Sound 568 | 375, fits |
  | 320×568 | menu 655, Sound 594 | Sound 664 | 393, fits |
  | 375×667 | 639, fits | menu 709, Sound 648 (only the footer is cut) | fits |

- **Impact:** On a phone in landscape the player can't reach the Sound button, and the last form option is cut off. English with a save already ran slightly over in landscape before this branch.
- **Suggested fix:** Let the overlay scroll, and pin the art:

  ```css
  .title-screen {
    /* keep align-items: center above this, for browsers without `safe` */
    align-items: safe center;
    overflow-y: auto;
  }

  .title-screen-art {
    position: fixed;
  }
  ```

  The verifier measured this combination, injected as a stylesheet: the title and Sound are both reachable, the art stays put, and the language list isn't clipped. It also works when the art is missing. `overflow-y: auto` alone scrolls the art away, and a scroller on `.menu-content` clips the open language list.
- **Confidence:** High
- **Bug class:** Error Handling
- **Found by:** Error Handling & Edge Cases B (`claude-opus-5-6`)

### [I2] Escape while composing Chinese or Japanese closes the settings menu and loses the typed name
- **File:** `src/components/CaptainNameField.jsx:54-56`; the listener that acts on it is `src/hooks/useClickOutside.js:53-61`
- **Bug:** The field checks `isComposing` only for Enter, so Escape reaches the document listener in `useClickOutside`, which closes the menu. The verifier reproduced it in the desktop and phone menus. The naming dialog isn't affected.
- **Impact:** A player who presses Escape to cancel one candidate word loses the whole name and the menu. Chinese is a shipped language. `notes/uat.md:137` says that while composing, "Enter, Escape, and the arrows must all do nothing."
- **Suggested fix:** In the field's `onKeyDown`, do what `CustomSelect` does, and add an Escape test for both menus:

  ```js
  if (isComposing(e)) {
    e.stopPropagation();
    return;
  }
  if (e.key === 'Enter') onEnter();
  ```

- **Confidence:** Medium (79, the reviewers' figure from before it was reproduced)
- **Bug class:** Logic
- **Found by:** Logic & Correctness B, Error Handling & Edge Cases B (`claude-opus-5-6`)

### [I3] The "unchanged simulation" test compares one jump, not three
- **File:** `tests/unit/captain-name-state.test.jsx:244-247`
- **Bug:** The test checks no result. Jump 1 opens a pirate encounter, so jumps 2 and 3 are refused with `game.nav.encounterBeforeJump`, and the day stays at 3. The verifier ran the test's own steps to confirm it.
- **Impact:** This is the only test that neither feature changes choices, relationships, prices, rewards, or randomness. It compares the purchase, the job board, the dialogue, and the first jump, but no encounter outcome, second arrival, or later day.
- **Suggested fix:** Assert that each step succeeds, and resolve the open encounter between jumps through `chooseEncounterOption`, so its outcome is compared too.
- **Confidence:** High
- **Bug class:** Spec Compliance
- **Found by:** Spec Compliance A (`claude-opus-5-6`)

## Suggestions

All found by `claude-opus-5-6`. Entries marked † have more under "Details".

- **[S1]** † `src/i18n/index.js:268-274` (`setCaptainForm`): a form choice can be undone in two ways. If another tab resets a language to neutral, this tab writes the old form back. If storage can be read but not written, choosing a form in one language undoes this session's choice in another. Both were reproduced; both need rare conditions. Bug class: Logic. High. Logic & Correctness A, Error Handling A, Contract & Integration A, Concurrency & State A and B, Spec Compliance A.
- **[S2]** † `src/i18n/locales/en/dialogue-traders.js:71` and five other keys: they call a named captain "captain" where the design doc's "Who uses the name" gives the name, so the same person can say "Reyes" and "captain" in one conversation. Every catalog follows the English. **Decided 2026-12-27:** use the name in three of the lines, and make the other three exceptions to the rule; see "Details". Bug class: Logic. High. Logic & Correctness B, Contract & Integration B, Spec Compliance B.
- **[S3]** † `tests/unit/i18n-{french,spanish,brazilian-portuguese}-player-gender.test.js` (`genderOf` and the patterns): the "keeps to the chosen form" tests miss many swapped options. No current text is known to be wrong. Bug class: Logic. High. Logic & Correctness B, Error Handling B.
- **[S4]** `tests/unit/i18n-spanish-glossary.test.js:11` with `tests/unit/i18n-captain-messages.test.js:148-160`: every glossary rule now reads only the neutral, unnamed text, though only the *capitán* rule needed that. A rejected term such as *barco* would pass in a chosen form, and *capitán* in a named, neutral line is read by neither test. Fix: run the *capitán* rule on the neutral form with and without a name, and every other rule on each entry of `CAPTAINS`; loop over `named` in the second test too. Bug class: Contract. High. Contract & Integration B, Spec Compliance B.
- **[S5]** `docs/adding-a-language.md:505-515`: it lists `i18n-captain-messages.test.js` as needing no change for a new language, but the test has a hand-written `TITLE` map and fails without the new entry. Its Vasquez check (line 137) also matches only Latin and Chinese spellings, so in another script it would pass without checking anything. Fix: add a "Change these" row for both, take the file out of the other list, and have the Vasquez test assert that it found a line in each catalog. Bug class: Contract. High. Contract & Integration B.
- **[S6]** `src/features/title-screen/ShipNamingDialog.jsx:96`: the captain's field comes first and has the focus, and Enter there starts the game with the default ship name, which the player can never change. Two tests pin this, but the design doc doesn't mention it. **Decided 2026-12-27:** this is not intended. The ship can't be renamed later, so the player must always be able to choose its name before the game starts. Fix: make Enter check the captain's name and move to the ship field, and update `ship-naming-dialog.test.jsx:39-47` and `captain-settings.test.jsx:73-74`. Also decided: refuse a blank ship name. Today Confirm, or Enter in the ship field, turns one into "Serendipity" without saying so. Keep the dialog open, say what is wrong (a new message in all six catalogs), and focus the ship field. Treat a name with nothing left after `sanitizeShipName` removes its tags the same way. "Serendipity" stays as a suggestion the player can pick. `tests/property/ship-naming-default-name.property.test.jsx` and `tests/property/ship-name-sanitization-dialog.property.test.jsx` expect the default, so they need updating, as do tests that confirm without naming the ship. Bug class: Error Handling. Medium. Error Handling B.
- **[S7]** `src/i18n/index.js:252` (`getCaptainForm`): every message now calls `Object.hasOwn`, which Firefox 88 lacks, though `captain-name.js:19` and the design doc name that browser. Before, a player there whose language the game lacks still got English. Fix, together with OOSS1: use `Object.prototype.hasOwnProperty.call` in both places, or raise the browser versions in `AGENTS.md:145-149` and name a newer browser in the comment. Bug class: Error Handling. Medium. Error Handling A.
- **[S8]** `src/game/utils/captain-name.js:17` (`VISIBLE`): a name made only of U+2800, the blank Braille pattern, is accepted, so lines show a gap where the title was. The design refuses a name with nothing visible in it. Fix: add `\u2800` to the excluded class, and a test row. Bug class: Error Handling. Medium. Error Handling A, Spec Compliance A.
- **[S9]** `src/i18n/index.js:306` (`shownCaptainName`): a name that ends in a full stop doubles the sentence's own: "Good to see you again, Reyes Jr.. Your ship's looking better". Fix: in `formatWith`, drop one of the two when the name is directly followed by a full stop, or record it as an accepted limit. Bug class: Error Handling. Medium. Error Handling B.
- **[S10]** `tests/unit/i18n-captain.test.js:36`: the design's completion criteria ask for a test of names and forms when a message falls back to English, and there is none. No bug was found in the code by reading it. Fix: remove a key from a loaded catalog, then check `t()` with a name, without one, and with a form set. Bug class: Spec Compliance. Medium. Spec Compliance A.
- **[S11]** `DEVELOPMENT.md:228`, `270`, and `288`: the manager and ownership tables don't say that `StateManager` owns `player.captainName`. Fix: add it in all three places. Bug class: Spec Compliance. High. Spec Compliance A.
- **[S12]** † `src/i18n/locales/es/dialogue-tanaka.js:299` (`dialogue.faction.attitude.extremeLow`): "Su reputación le precede" keeps *le* after the player chooses a form. The design says polite lines then use *lo* or *la*, and the line the game adds this to may already do so. The neutral *le* is right. Bug class: Translation. Medium. Language (es).
- **[S13]** † `src/i18n/locales/zh-Hans/story.js:69` (`epilogue.reputation.remembered`): the Chinese drops "the name", so a named captain reads as a third person in a passage that calls the player 你. The other five languages keep it. Bug class: Translation. Medium. Language (zh-Hans).

### Details

None of these has been applied to the branch, and `make all` was not run.

**S1:** the verifier ran four versions of the module against each case. Only a flag that records whether memory is ahead of storage is right in all of them, and it keeps the stored format:

| Fix | Another tab reset to neutral | Write fails, storage has an older value | Write fails, storage has no value | No storage |
|---|---|---|---|---|
| Current code | wrong | wrong | right | right |
| `readStoredForms() ?? forms` | right | wrong | wrong | right |
| Store `'neutral'` | right | wrong | right | right |
| The `unsaved` flag | right | right | right | right |

```js
let unsaved = false; // beside `forms`

// in setCaptainForm:
forms = { ...(unsaved ? forms : (readStoredForms() ?? forms)), [locale]: form };
if (form === 'neutral') delete forms[locale];
try {
  globalThis.localStorage?.setItem(FORMS_STORAGE_KEY, JSON.stringify(forms));
  unsaved = false;
} catch {
  unsaved = true;
}
```

Add a two-tab test, and one where only `setItem` throws.

**S2:** the verifier checked every English message that contains "captain" against `npc-data.js` and the condition that shows it.

| Key (`dialogue.` omitted) | English line | Why it should use the name |
|---|---|---|
| `rodriguez_procyon.just_machine` | `dialogue-traders.js:71` | says *tu* |
| `rodriguez_procyon.ask_tip` | `dialogue-traders.js:79` | says *tu*, at warm or above; `retrieve_cargo` already says "Sure thing, Reyes" |
| `vasquez_epsilon.greeting.metBefore` | `dialogue-cole.js:182` | says *tu*; `letterDelivered`, nearly the same sentence, uses the name |
| `yumi_delta_pavonis.r3_meridian` | `dialogue-tanaka.js:249` | says *tu*, on the third visit |
| `kowalski_alpha_centauri.greeting.trusted` | `dialogue-station.js:227` | a trusted line, though a station master may count as an official |
| `tanaka_barnards.greeting.line.friendly` | `dialogue-tanaka.js:181` | a friendly line, though a bare "Captain." and a nod suits the character |

Arguable, and fine to leave: `vasquez_epsilon.greeting.firstMeeting`, `liu_wolf359.greeting.neutral`, and the `greeting.loanDueToday` lines of Rodriguez, Vasquez, and Kowalski. The first two are strangers' lines, which `docs/adding-a-language.md:340-342` lets keep the rank. The loan notices are added to a greeting that may already use the name.

**Decided 2026-12-27:**

- **Use the name** in `rodriguez_procyon.just_machine`, `rodriguez_procyon.ask_tip`, and `vasquez_epsilon.greeting.metBefore`, because the same person already uses it in a close match. Write `{captainNamed, select, yes {{captainName}} other {captain}}` in all six catalogs, with each language's own title.
- **Keep the title** in `yumi_delta_pavonis.r3_meridian`, `kowalski_alpha_centauri.greeting.trusted`, and `tanaka_barnards.greeting.line.friendly`. Yumi's "Captain" is teasing. The other two are formal, and use the name later, when it has been earned. List the three as exceptions under "Who uses the name" in the design doc, and in `docs/adding-a-language.md`.
- The arguable lines above stay as they are.

**S3:** the verifier showed the masculine text to a feminine player in every message whose two forms differ:

| Language | Messages with two forms | Swap not caught |
|---|---|---|
| French | 38 | 16 |
| Spanish | 97 | 24 (not counting lines with *capitán*, which another test catches) |
| Portuguese | 59 | 20 |

The patterns miss shapes such as "Je t'avais prévenu", "Lo estaba esperando", and "meu filho". Separately, `genderOf('mon pote')` and `genderOf(', cara')` return `feminine`, and the comment that "autre" isn't matched is false. Fix: for every message with a `captainForm` select, assert that swapping the two options makes the check fail, with a short allowlist that gives a reason for each one-word title. Also class `pote` and `cara` as masculine, and correct the comment.

**S12 and S13:** no native speaker has checked these.

| | New text |
|---|---|
| S12, polite option only | ` Su reputación {captainForm, select, masculine {lo} feminine {la} other {le}} precede, y no es buena.` (keep the space at the start) |
| S13 | `虫洞网络里的人们记得{captainNamed, select, yes {{captainName}这个名字} other {你}}——那个信守诺言、在关键时刻伸出援手的商人。你没有被遗忘。` |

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

- **[OOSS1]** `src/i18n/index.js:55` (`isLocale`), backlog id `e214c6ac`: the game doesn't start on the oldest browsers `AGENTS.md` lists, because `isLocale` calls `Object.hasOwn`. It throws in `readStoredLocale()` and again in the `catch`, so `initLocale()` rejects and the page stays blank. Traced by reading, not run in an old browser. Fix it together with S7. Bug class: Error Handling. Medium. Error Handling A. Backlog status: new. Also in `docs/backlog.md`.

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 3, B: 3)
  - Error Handling & Edge Cases: findings (A: 4, B: 6)
  - Contract & Integration: findings (A: 1, B: 4)
  - Concurrency & State: findings (A: 2, B: 1)
  - Security: findings (A: 0, B: 0)
  - Spec Compliance: findings (A: 5, B: 2)
  - Language (de): findings (0). It read the entries this diff changed.
  - Language (es): findings (2). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
  - Language (pt-BR): findings (0). It read the entries this diff changed.
  - Language (zh-Hans): findings (1). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: `src/game`, `src/i18n/index.js`, `src/hooks`, `App.jsx`, `DialoguePanel.jsx`, their tests, `DEVELOPMENT.md`, and the ADR. B: the components, the naming dialog, the settings menus, the catalogs, their tests, the language guide, and the design doc. Reviewers read the diff and files from disk instead of having them in their prompts.
- **Scope:** the 104 changed files, plus these adjacent files, which use the changed code or are used by it: `with-elements.jsx`, `refusal.js`, `event-system.js`, `save-load.js`, `ship.js`, `live-fields.js`, `save-structure.js`, `useGameEvent.js`, `encounter-outcome-display.js`, `dialogue-trees.js` and `src/game/data/dialogue/`, `npc-data.js`, `npc-text.js`, `keyed-text.js`, `GameContext.jsx`, `message-text.js`, `ime.js`, `first-click.js`, `CustomSelect.jsx`, `useFocusTrap`, `useClickOutside`, `TitleScreen.jsx` and its CSS, `epilogue-data.js`, and `Epilogue.jsx`.
- **Raw findings:** 34 (before verification)
- **Verified findings:** 16 in scope after verification, merged from 29 raw findings, plus 1 out of scope split from S7
- **Filtered out:** 5 rejected and 13 merged (see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/plans/2026-12-27-captain-name-design.md`, commit messages, branch name
- **Verifier warnings:** none
