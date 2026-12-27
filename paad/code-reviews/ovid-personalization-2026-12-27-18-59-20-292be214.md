# Agentic Code Review: ovid/personalization

* **Date:** 2026-12-27 18:59:20
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/personalization -> main
* **Commit:** 292be214bbd69e81fd78d925d712dc415e35ee36
* **Files changed:** 149 | **Lines changed:** +3901 / -1313
* **Diff size category:** Large

## Executive Summary

This is the fourth review of the branch. There is one important issue: on a phone in landscape, the game refuses a captain's name without visibly saying why, because the message is hidden behind the Confirm bar. There are three suggestions: the title screen can scroll but hides its scrollbar, and two design documents are partly wrong. Confidence is high in both layout problems, which were reproduced and measured in headless Chrome, and medium in the two about documents. No reviewer found a problem in the game logic, the save format, or the translations.

## Critical Issues

None found.

## Important Issues

### [I1] In a short window, the reason a captain's name is refused is hidden
- **File:** `src/components/CaptainNameField.jsx:32-35`. The message is drawn at `:63-71`, and the bar that covers it is `src/features/title-screen/ShipNamingDialog.module.css:12-18`.
- **Bug:** When a name is refused, the effect only focuses the input. The input is already in view, so little or nothing scrolls, and the message under it stays behind the opaque Confirm bar. It happens whether the player presses Enter or clicks Confirm.
- **Impact:** A sighted player presses Confirm and nothing seems to happen. All that shows is a thin red border and a line above Confirm, and the hint with the 12-character limit is out of sight too. "Captain Reyes" is 13 characters, so a likely name triggers it. The player can recover by scrolling the dialog, or by shortening or clearing the name.
- **Suggested fix:** After focusing the input, scroll the message into view. Put a new `problemRef` on the `role="alert"` div:

  ```js
  if (!problem) return;
  inputRef.current?.focus();
  problemRef.current?.scrollIntoView?.({ block: 'nearest' });
  ```

  The `?.` before the call is for jsdom, as in `src/components/CustomSelect.jsx:122`. `tests/unit/custom-select.test.jsx:77` shows how to stub it.
- **Confidence:** High
- **Bug class:** Error Handling
- **Found by:** Error Handling & Edge Cases B (`claude-opus-5-6`)

"Details" has the measurements and what was tested.

## Suggestions

All found by `claude-opus-5-6`. "Details" has more on each.

- **[S1]** `src/features/title-screen/TitleScreen.module.css:29-36`, inside the scroller at `:3-13`: the title screen's art covers its scrollbar, so on some desktops nothing shows that a menu taller than the window can scroll. Bug class: Error Handling. High. Error Handling & Edge Cases B.
- **[S2]** `docs/plans/2026-12-15-i18n-design.md:203-204`, also `:73`, `:108`, `:154`, and `:250`: the i18n design doc still states rules that this branch replaced. Bug class: Spec Compliance. Medium. Spec Compliance B.
- **[S3]** `docs/plans/2026-12-27-captain-name-design.md:129`: the new "Other work on this branch" note puts the outcome-label fix in the wrong component. Bug class: Spec Compliance. Medium. Spec Compliance B.

### Details

No fix has been applied to the branch, and `make all` was not run. The two layout fixes were tried by changing the live page in headless Chrome, not as source edits.

**I1.** Measured with "Captain Reyes of Sol" typed into the naming dialog. Positions are top to bottom, in pixels:

| Window | Action | Message | Confirm bar | Visible part of the message |
|---|---|---|---|---|
| 844x390, English | Enter or click | 269-329 | 270-330 | 1 of 60px |
| 667x375, English | Enter | 268-328 | 256-316 | none |
| 667x375, English | click | 260-320 | 256-316 | none |
| 844x390, Spanish | Enter | 283-343 | 270-330 | none |
| 844x390, Spanish | click | 274-334 | 270-330 | none |
| 667x375, Spanish | Enter | 269-329 | 256-316 | none |
| 667x375, Spanish | click | 260-320 | 256-316 | none |
| 320x568, Spanish, scrollbar takes up space | Enter | 378-460 | from 447 | 69 of 82px |

- The message shows in full at 375x667, and almost in full at 1280x480.
- **The settings menu has the same problem in one case:** at 320x568 in Spanish, after Enter, the message is entirely below the visible part of the menu.
- **The ship's field is fine.** It has `scroll-margin-bottom: 120px` (`ShipNamingDialog.module.css:53-54`), and its message was fully visible in every window tested.
- **The suggested fix worked** in every window above, for Enter and click, and in the settings menu. The input stayed in view.
- **Copying the ship field's `scroll-margin-bottom` is not enough.** It fixes the click, but not Enter.

**S1.** The art is `position: fixed`, so it is painted over the scrollbar's strip as well as the page. The first review of this branch recommended that rule as part of its fix for a menu that couldn't scroll (I1 there), and missed this effect.

The form-of-address choice makes the menu taller, so windows that fit on `main` now need to scroll. Measured in Spanish; French is the same:

| | main | This branch |
|---|---|---|
| Menu height, no save / with Continue | 364 / 439px | 542 / 617px |
| 1280x480, no save | fits | Sound is cut at the window's edge |
| 1280x480, with Continue | fits | Sound is out of sight |
| 1280x600, with Continue | fits | Sound shows; the version footer is partly cut |
| 1280x720 | fits | fits |

The mouse wheel works, so nothing is out of reach. English and German have no form choice, and fit at every desktop size tested. Browsers whose scrollbars take up no space are probably unaffected.

The fix is to keep the art outside the scroller:

- `.title-screen` stays the fixed box, without `overflow-y`, and the art goes back to `position: absolute`.
- `.menu-content` gets a wrapper beside the art: `position: absolute; inset: 0; overflow-y: auto; display: flex; justify-content: center`.
- The `:has(> .title-screen-art)` rules move to `.title-screen-art + .menu-scroller`, with `align-items: flex-start; box-sizing: border-box; padding-top: 3vh`.
- The two modals stay outside the wrapper.

Tried in the page, this shows the scrollbar, keeps the art still, and doesn't clip the open language list. The menu didn't move at 1280x900, 375x667, or 844x390. The layout without the art was not tested. `tests/unit/title-screen-mobile.test.js:27-31` pins the current rules, so it needs updating. No smaller fix was found.

**S2.** The doc is kept up to date after its work was finished: it was last edited on 2026-12-26 and has a dated "Later" note. `docs/adding-a-language.md:8-9` sends readers to it.

| Lines | What it says | What is true now |
|---|---|---|
| `:203-204` | The player is written gender-neutral, with "no ICU `select` for now" | Neutral is only the default. Messages that use `captainForm`: 38 in French, 98 in Spanish, and 59 in Portuguese. |
| `:250` | Placeholders match English "apart from `register` and `captainRegister`" | The test also exempts `captainName`, `captainNamed`, and `captainForm`. |
| `:154` | `register` and `captainRegister` are the "one exception" | The three captain parameters reach every message. |
| `:108` | Reputation claims are keyed through `translatorFor('en')` | `src/game/game-dialogue.js:356` uses `inEnglish(() => t(choice.textKey))`. The branch corrected this in ADR 0019, but not here. |
| `:73` | `useT()` returns a translator that is stable for each locale | It now also changes with the captain's name and form. |

Line 108 matters most: `translatorFor('en')` doesn't leave the captain's name out, so code that followed it could let a rename earn the same reputation twice.

Fix: correct `:108` in place, and add one dated "Later (2026-12-27)" note at the gender bullet for the rest. Point it to the captain-name design and to "The captain's name and form" in the language guide.

**S3.** The note says of the encounter option cards that "a long outcome label wraps". Commit `5ee464e3` changed the result screen shown after a choice, not the cards: it removed `flex-shrink: 0` from `.change-label` in `src/features/danger/OutcomePanel.module.css:196-200`. `OptionCard.module.css` has an unrelated `.outcome-label`, which makes the two easy to confuse. Someone moving this work off the branch would miss `OutcomePanel.module.css`.

Fix: end the bullet at "on a phone.", then add: "On the result screen (`OutcomePanel.module.css`), a long label wraps on a narrow phone."

**Not checked:** real phones, an open on-screen keyboard (which leaves less room, so probably makes I1 worse), a real screen reader, Firefox, Safari, Windows or Linux scrollbars, I1 in other languages, and S1 with a load error, a repair notice, or browser zoom. The "with Continue" sizes in S1 were simulated with a copy of the New Game button.

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 0, B: 0)
  - Error Handling & Edge Cases: findings (A: 0, B: 2)
  - Contract & Integration: findings (A: 0, B: 0)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: findings (A: 0, B: 0)
  - Spec Compliance: findings (A: 0, B: 3)
  - Language (de): findings (0). It read the entries this diff changed.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
  - Language (pt-BR): findings (0). It read the entries this diff changed.
  - Language (zh-Hans): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A (60 files): `src/game`, `src/i18n/index.js`, `src/hooks`, `App.jsx`, `DialoguePanel.jsx`, `src/features/danger`, their tests, the integration tests, `DEVELOPMENT.md`, `AGENTS.md`, `docs/specs`, and the ADRs. B (85 files): the other components, the naming dialog, the title screen, the settings menus, the station CSS, the catalogs, their tests, the language guide, the design doc, and `notes/uat.md`. Reviewers read the diff and files from disk instead of having them in their prompts.
- **Coverage gaps the reviewers reported:** Security B and Concurrency & State B only scanned the catalogs, and read half B's tests, CSS, and guide in part or by pattern. Error Handling B did not read the test diffs in its half, and checked the catalogs mainly by script. Contract & Integration B read some long table cells in the language guide only in part.
- **Scope:** the changed files, except the earlier reports and the discard log. Adjacent files, listed because they use the changed code or are used by it: `TitleScreen.jsx`, `cole-missions.js`, `narrative-events.js`, `narrative-text.js`, `news-snippets.js`, `npc-data.js`, `src/game/data/dialogue/`, `event-system.js`, `ship.js`, `save-load.js`, `save-structure.js`, `live-fields.js`, `useGameEvent.js`, `with-elements.jsx`, `refusal.js`, `src/features/dev-admin/`, `StationPeople.jsx`, `Epilogue.jsx`, `CustomSelect.jsx`, `ime.js`, `first-click.js`, and the tests that name the changed helpers.
- **Raw findings:** 5 (before verification)
- **Verified findings:** 4 (1 important, 3 suggestions)
- **Filtered out:** 1 (see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0. The two pieces of layout work in the third review are now recorded in the design doc as kept on purpose.
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/plans/2026-12-27-captain-name-design.md`, the earlier reports and the discard log, commit messages, branch name
- **Verifier warnings:** none
