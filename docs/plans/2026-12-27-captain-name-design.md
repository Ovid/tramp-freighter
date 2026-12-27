# Captain names and forms of address

Add an optional captain name and optional grammatical preferences to Tramp Freighter Blues: UI, persistence, dialogue, catalogues, tests and documentation. Players who skip both keep today's experience. The game never needs to know anyone's gender.

Keep scope to these two features. Neither may change choices, relationships, mission eligibility, prices, rewards, randomness or any other simulation outcome.

Read first: `CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `docs/plans/2026-12-15-i18n-design.md`, `paad/adrs/0019-logic-never-keys-on-translated-text.md` and `docs/npcs.md`.

## Order of work

1. Settle how names and forms reach messages, the ICU select shape, storage, name rules and each locale's forms. Record each choice and its reason under "Decisions" below.
2. Build the infrastructure, UI and tests, with English working end to end.
3. Audit and edit the other four catalogues. Subagents may take one locale each, at most three at a time, and must read this file. If an audit shows a decision is wrong, change it here and apply it to every locale.
4. Update the documentation and run the full checks.

After compaction, reread this file.

## Captain name

Offer an optional name when starting a game and allow renaming during play, using existing UI where possible. Localise the label and hint, e.g. "Captain's name" and "Leave blank to be addressed as Captain."

Store the custom name per save, independent of the ship name. Blank input clears it. Missing names, including in old saves, resolve at display time to the localised title. Never store a translated default. Names survive language changes verbatim.

Limit names to 12 grapheme clusters, adjusted if layout testing warrants it. Trim surrounding whitespace, support international names and punctuation, and explain the limit and errors accessibly in each language. Never split graphemes or silently truncate. Handle invalid save data, control characters and unsafe directional overrides safely. Names are always literal text: never markup, ICU syntax or translation keys.

Allow wrapping. Test maximum-length wide characters and unbroken names in dialogue and narrow mobile layouts.

## Grammatical preference

In language settings, offer an optional, localised choice only where the locale benefits:

> How would you like to be addressed?
> - Avoid gendered language (default)
> - Masculine forms
> - Feminine forms
>
> This only affects how the game refers to you. You can change it at any time.

Use natural local wording, with short examples where helpful. Never label options as identities or infer a preference from a name. Both controls work by keyboard and on mobile. No mandatory onboarding.

Store the preference locally, per locale, beside the language setting and outside saves. Restore it when the player switches back. Missing, invalid, inaccessible or unsupported values resolve to neutral without erasing other locales' choices. Changes apply immediately. Do not collect or transmit either setting.

## Localisation

Extend the existing ICU system. Give messages the name, whether there is one, and the grammatical form without ordinary callers supplying them. Avoid stale names when starting, loading or switching games.

Locales declare the forms they support. Use ICU select where helpful, with natural neutral wording in `other`. Keep grammar in complete translated messages, not components. No duplicate catalogues.

Preserve English source keys, strict placeholder checks (with narrow exceptions for the implicit parameters), register, plurals, rich text, English fallback, lazy loading and synchronous formatting.

### Traps in the current code

- **Reputation claims.** `game-dialogue.js` saves claims keyed on `translatorFor('en')(choice.textKey)`. A name in that text would let a rename pay the gain again. Build keys with no name and neutral forms, and keep each English choice's unnamed text identical so existing claims match. Check other uses of `translatorFor('en')` and `inEnglish()`.
- **Memoised translations.** `translatorFor()` returns one function per language. A name or form change must also give components a new translator.
- **Emphasis.** `DialoguePanel.jsx` splits finished text on `*...*`, so an asterisk in a name would become markup.
- **Element slots.** `with-elements.jsx` marks slots with a private-use character that a name must not imitate.
- **Ship names.** `sanitizeShipName()` strips tags and truncates. Do not reuse it.
- **Graphemes.** `Intl.Segmenter` is missing from some supported browsers, such as Firefox 88. Do not crash or split a grapheme there.
- **Player-gender tests.** They read every select option. Keep the full guarantee on neutral text, check the other forms for wrong agreement, and add no broad exemptions.

## Dialogue and translation

Audit every catalogue against the English source and speaker context: dialogue, player responses, narration, missions, encounters, notifications and UI. Support names in every language. Expect French, Spanish and Brazilian Portuguese to benefit from grammatical options. Keep English and Simplified Chinese neutral unless the audit establishes a need.

Locale decisions in `docs/adding-a-language.md` are a starting point, not proof of good usage. Where a player would find one unnatural or wrong, record the evidence under "Decisions", then update the guide and its tests. Masculine and feminine forms are an opt-in exception to its rule against implying the player's gender.

Titles for an unnamed captain, to start from:

- **Spanish:** *comandante* (neutral), *capitán* (masculine), *capitana* (feminine). The glossary test rejects *capitán*; allow it only in the masculine and feminine options.
- **Brazilian Portuguese:** *comandante* for all three.
- **French:** *capitaine* for all three.

Captain Vasquez keeps they/them pronouns and a neutral title everywhere. In Spanish, check that *capitana* beside "comandante Vasquez" does not read as a difference in rank.

Review every reference to the player as Captain. A friend might use a name while a customs official keeps the rank. Preserve professional titles and references to other captains. Avoid global replacements, repetitive naming, doubled titles and constructions that inflect a name.

Improve workarounds that lost meaning, humour, intimacy or character voice. Leave equally natural neutral lines unchanged, and give the default wording equal care. Avoid mechanical suffix swaps, artificial spellings and invented pronouns.

Check agreement in adjectives, participles, titles, object pronouns, the player's own speech and third-person references. Distinguish speaker, addressee and subject. Preserve each NPC's voice and register.

## Completion criteria

- Both features work end to end, including existing saves and mid-game changes. All five catalogues are audited and edited.
- Regression tests cover defaults, save isolation, rename and reset, Unicode boundaries, unsafe input, invalid storage, language switching, independent preferences, immediate updates and each trap above.
- Tests render messages with and without a name across supported forms and registers, including plurals, fallback and NPC attribution, and show unchanged simulation behaviour.
- Desktop and mobile layouts are checked in Chrome with long names.
- `make all` passes. Pre-existing failures are distinguished from regressions and checks that could not run.
- `docs/adding-a-language.md` and other affected guidance cover both features, persistence, locale decisions, ICU examples and testing.

## Decisions

(Filled in during step 1.)
