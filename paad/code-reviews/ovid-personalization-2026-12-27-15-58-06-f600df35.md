# Agentic Code Review: ovid/personalization

* **Date:** 2026-12-27 15:58:06
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/personalization -> main
* **Commit:** f600df3588d782d61a709e7e35b53b4f8b6805fd
* **Files changed:** 128 | **Lines changed:** +3217 / -553
* **Diff size category:** Large

## Executive Summary

This is the second review of the branch, and the first to cover the fixes made after `c52f7385`. There are no critical or important issues. Four suggestions remain: a test that can't catch what it is named for, a gap in the new blank-ship-name check, and two places where the documents don't match the game. The reviewers checked the earlier report's fixes and found them carried out, except for the blank-name gap (S2 here). Confidence is medium in all four, though the verifier reproduced each one.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

All found by `claude-opus-5-6`. "Details" has more on each.

- **[S1]** `tests/unit/captain-name-state.test.jsx:170-181` and `:183-193`: the tests that a rename can't pay a reputation gain twice still pass if the code that prevents it is undone. Bug class: Contract. Medium. Contract & Integration A.
- **[S2]** `src/game/utils/ship-name.js:15-21` (`cleanShipName`), used at `src/features/title-screen/ShipNamingDialog.jsx:66-71`: a ship name made only of invisible characters is accepted, and the ship can't be renamed. Bug class: Logic. Medium. Logic & Correctness A, Error Handling & Edge Cases B, Spec Compliance B.
- **[S3]** `docs/plans/2026-12-27-captain-name-design.md:150-151` and `docs/adding-a-language.md:340-345`: a friendly Tanaka says "I like you, captain" to a named captain, and neither document lists that exception (`dialogue.tanaka_barnards.hint.rep`). Needs your decision. Bug class: Spec Compliance. Medium. Spec Compliance B.
- **[S4]** `docs/plans/2026-12-27-captain-name-design.md:114`, with `src/i18n/index.js:383` (`formatWith`): the rule that a name's full stop replaces the sentence's own is written for every language, but the code applies it only to ".". Chinese shows both marks. Bug class: Logic. Medium. Logic & Correctness A, Contract & Integration B, Spec Compliance A.

### Details

None of these fixes has been applied to the branch, and `make all` was not run. The verifier tried the S1 and S2 fixes on a copy.

**S1.** There is no bug in the game today. The claim key is built at `src/game/game-dialogue.js:356`, and no player reply contains the captain's name in English, so the key is the same before and after a rename however it is built. The second test calls `inEnglish()` itself and never picks a choice. The verifier put the old `translatorFor('en')(choice.textKey)` back in a copy, and the whole suite still passed.

Keep the first test, because it does check the language switch. Replace the second with this one, and drop the `inEnglish` import:

```js
it('leave the name out, even of a choice whose English says it', () => {
  const choice = ALL_DIALOGUE_TREES[npcId][nodeId].choices[index];
  const { textKey } = choice;
  choice.textKey = FRIENDLY;
  try {
    const game = createRealGame({ seed: 'claims' });
    placeAtNPC(game, npcId);
    expect(pick(game)).toBeGreaterThan(0);
    game.updateCaptainName('Reyes');
    expect(t(FRIENDLY)).toContain('Reyes');
    expect(pick(game)).toBe(0);
  } finally {
    choice.textKey = textKey;
  }
});
```

In the copy it failed on the old code ("expected 3 to be 0") and passed on the current code.

**S2.** `trim()` keeps U+200B, U+2060, U+200D, U+2800, and U+3164, so the dialog sees a name. The captain's field refuses the same characters through `VISIBLE`, and commit `ec2ce71a` added U+2800 there. The player would have to paste such a character, so this is rare. Older code accepted these names too, but the refusal of a blank name is new on this branch.

Export `VISIBLE` from `src/game/utils/captain-name.js`, then in `ship-name.js`:

```js
import { VISIBLE } from '@game/utils/captain-name.js';

export function cleanShipName(name) {
  // Trimmed last, because a removed tag or the cut can leave a space at an end
  const cleaned = name
    .replace(/<[^>]*>/g, '')
    .substring(0, SHIP_CONFIG.MAX_NAME_LENGTH)
    .trim();
  return VISIBLE.test(cleaned) ? cleaned : '';
}
```

Change its doc comment to "or '' if nothing visible is left". Add `'\u200B'`, `'\u2800'`, and `'\u3164'` to the `fc.constantFrom` list in `tests/property/ship-naming-default-name.property.test.jsx`. In the copy all five characters came back as `''`, the 30 related test files passed, and so did the typecheck.

**S3.** The rule gives the name to anyone in their friendly, trusted, or family lines, with exactly three exceptions. The line is "I like you, captain. But I don't know you well enough yet for what comes next." (`src/i18n/locales/en/dialogue-tanaka.js:199-200`). It also shows to a friendly player, commonly at a reputation of 45 to 49, below the 50 that her third stage needs. The earlier review didn't mention it.

There are two choices:

- **Record a fourth exception (recommended).** She says she doesn't know the captain well enough yet, the line also shows below friendly, and in normal play it comes before she first uses the name. In both documents, "three warm lines" becomes four. Add the key to the "keeps the title in %s" list in `tests/unit/i18n-captain-messages.test.js`.
- **Use the name.** Write `{captainNamed, select, yes {{captainName}} other {captain}}` in all six catalogs, with each language's own title. It would then also name the player below friendly, which the rule for neutral lines forbids.

Either way, add the earlier review's decision on loan notices, which neither document records: "The notices that a loan is due (`greeting.loanDueToday`) keep the title too, since they follow a greeting that may already use the name."

**S4.** A captain called "Reyes Jr." gets 又见面了，Reyes Jr.。 in Chinese. Three reviewers read this as a gap in the code. The verifier recommends leaving the code alone and correcting the document, because the dot belongs to the name and 。 ends the Chinese sentence. The Chinese reviewer was about 90% sure that both marks should stay, citing the publishing standard CY/T 154-2017. The verifier couldn't confirm that from a primary source, and the reviewer found no clause on exactly this case, so a native speaker should check it.

- Design doc, line 114, add: "Only for a sentence that ends in the same mark: Chinese keeps its 。 after the name's own (Reyes Jr.。), as the two are different marks."
- `docs/adding-a-language.md:348` ("A name is any text"), add: "If it ends in a full stop, the game drops a "." that follows it, but no other mark, such as 。."
- In `tests/unit/i18n-captain.test.js`, "ends a sentence once after a name that ends in a full stop": after `await setLocale('zh-Hans')`, expect `dialogue.rodriguez_procyon.greeting.trusted` to contain `Reyes Jr.。`, then switch back to `en`.

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 2, B: 0)
  - Error Handling & Edge Cases: findings (A: 0, B: 1)
  - Contract & Integration: findings (A: 2, B: 1)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: findings (A: 0, B: 0)
  - Spec Compliance: findings (A: 3, B: 2)
  - Language (de): findings (0). It read the entries this diff changed.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
  - Language (pt-BR): findings (0). It read the entries this diff changed, except that it didn't compare `dialogue.faction.*` with the English.
  - Language (zh-Hans): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: `src/game`, `src/i18n/index.js`, `src/hooks`, `App.jsx`, `DialoguePanel.jsx`, their tests, `DEVELOPMENT.md`, `AGENTS.md`, `docs/specs`, and the ADR. B: the components, the naming dialog, the title screen, the settings menus, the catalogs, their tests, the language guide, and the design doc. Reviewers read the diff and files from disk instead of having them in their prompts.
- **Scope:** the changed files, except the earlier report and the discard log. Adjacent files, listed because they use the changed code or are used by it: the unchanged components that call `useT()`, `TitleScreen.jsx`, `CustomSelect.jsx`, `first-click.js`, `useClickOutside.js`, `useFocusTrap`, `with-elements.jsx`, `ship.js`, `save-load.js`, `save-structure.js`, `useGameEvent.js`, `GameContext.jsx`, `src/game/data/dialogue/`, `npc-data.js`, and `Epilogue.jsx`.
- **Raw findings:** 11 (before verification)
- **Verified findings:** 4, merged from 8 raw findings
- **Filtered out:** 3 rejected and 4 merged (see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/plans/2026-12-27-captain-name-design.md`, the decisions in the earlier report, commit messages, branch name
- **Verifier warnings:** none
