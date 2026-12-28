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

*Later (2026-12-28):* the default is labelled "Neutral".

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
- **Ship names.** `sanitizeShipName()` strips tags and truncates. Do not reuse it. *Later (2026-12-28):* it is gone. `readShipName()` follows the captain's rule instead, and keeps `<` and `>`.
- **Graphemes.** `Intl.Segmenter` is missing from some supported browsers, such as Firefox 124. Do not crash or split a grapheme there.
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

### How names and forms reach messages

- **Three implicit parameters**, given to every message by `format()` in `src/i18n/index.js`: `captainName`, `captainNamed`, and `captainForm`. Callers never pass them. The catalogue test exempts exactly these three names from the English/translation placeholder match, and nothing else.
- **`captainName`** is the custom name, or `common.captain` (the localised title in the current form) when there is none. A message where the title reads well in the same place needs no `select`.
- **`captainNamed`** is `yes` or `no`, for messages whose unnamed wording differs: `{captainNamed, select, yes {{captainName}} other {captain}}`. English needs it for lower-case "captain".
- **`captainForm`** is `masculine`, `feminine`, or `neutral`. Messages write `{captainForm, select, masculine {…} feminine {…} other {…}}`, so neutral and any unknown value take `other`.
- **The game pushes the name.** The coordinator hands every `captainNameChanged` event to `setCaptainName()`. New games, loads, failed-load rollbacks, and undone actions all re-emit every state event, so no path can leave the previous game's name behind. It is the first event in `EVENT_STATE_MAP`, so later listeners already see it.
- **Components follow through `useT()`**, whose snapshot is the translator itself. A name or form change drops the memoised translators and tells the subscribers, so each component gets a new function. An open conversation is retold on a new translator, as it already was on a new language.
- **Claims are built by `inEnglish(() => t(key))`**, and `inEnglish()` now also suspends the name and form. The other `translatorFor('en')` use, the 6.x star-name migration, changes to it too, so nothing stored or compared can hold a name.

### Storage

- **Name:** `player.captainName` in the save, `''` when unset. The save format version stays 7.1.0: a new field needs only a default. An older save has none and gets `''`. A malformed name (not a string, too long, unsafe characters) becomes `''` instead of making the save unloadable: a name is worth less than a game.
- **Form:** `trampFreighterAddressForms` in `localStorage`, a JSON object by locale, such as `{"es":"feminine"}`. Writing one locale rereads the stored object first and keeps the rest, including entries this version doesn't know, unless an earlier write failed: then this page's choices are the newer ones. Neutral is stored by removing the locale's entry. If storage fails, the choice lasts until the page closes.

### Name rules (`src/game/utils/captain-name.js`)

- **At most 12 grapheme clusters**, counted with `Intl.Segmenter`. Without it, an approximate pattern counts a base with its marks, joiners, skin tones, and flag pairs as one. The name is only ever counted, never cut, so an imperfect count cannot split a grapheme.
- **Each cluster holds at most 10 code points**, the length of the longest standard emoji sequence. Otherwise one "character" could be a thousand stacked marks.
- **Refused:** control and format characters (including directional marks, overrides, and isolates), private-use characters, lone surrogates, line and paragraph separators, and a name with nothing visible in it. ZWJ and ZWNJ are allowed, since emoji, Persian, and Indic scripts need them. Refusing with an explanation was chosen over stripping, which would change the name without saying so.
- **Everything else is literal**, `*`, `{`, `<`, and `'` included. ICU never parses a parameter's value and React escapes it.
- **Asterisks** in a name get an invisible word joiner after them when formatted, and `withEmphasis()` ignores an asterisk followed by one. The saved name is untouched. The mark for element slots is a private-use character, which a name cannot hold.
- **A name that ends in a full stop** ("Reyes Jr.") takes the place of the sentence's own, so there is one, not two. Only for a sentence that ends in the same mark: Chinese keeps its 。 after the name's own (Reyes Jr.。), as the two are different marks.
- **A right-to-left name is wrapped in directional isolates** when formatted, so it can't reorder the punctuation or numbers around it.
- **No `maxLength` on the field:** it counts UTF-16 units and cuts silently. The field accepts anything and says what is wrong.

### Interface

- **The ship is always named before the game starts**, since it can't be renamed later. Enter in the captain's field checks that name and moves to the ship's field. A ship name that is blank, or has nothing visible left once its tags are removed, is refused with an explanation. "Serendipity" is only a suggestion. *Later (2026-12-28):* a blank ship name becomes the default, "Rocinante", and the field says so. Tags are kept as typed. There are no suggestions.
- The name field is in the ship-naming dialog, above the ship name (below the suggestions it was out of sight at 1280×900, while the submit button never is), and in the desktop and mobile settings menus. The form of address sits under the language picker, so it is on the title screen as well, and appears only for a language that declares forms (*later:* for every language, see "Forms per locale"). *Later (2026-12-28):* the form of address is in the naming dialog instead of on the title screen, and still in the settings menus. With no suggestions, the captain's name is simply the first field.

Checked in Chrome with 龘×12 and W×12: the naming dialog, title screen, settings, dialogue, and epilogue, at desktop width and at 320 px (dialogue at 375 px). The name wraps or fits everywhere and nothing overflows, so the limit stays at 12.

### Other work on this branch

Some layout work uses neither feature. All of it makes room for long words, and was kept here on purpose:

- **Encounter option cards** share one stylesheet, `OptionCard.module.css`. Long words break inside a card on a phone. On the result screen (`OutcomePanel.module.css`), a long label wraps on a narrow phone.
- **Encounter labels** stay inside their boxes on a phone. Long words break in the headings of the jump warning and negotiation panels, the risk cards, the distress call's cost labels, and the failure type. In the combat and pirate panels, the threat badge drops below its label when it can't fit beside it.
- **The station People list** puts a person's standing under their role at every width. Beside the name, a long name and a long standing didn't both fit in German.
- **The station service buttons** share the People list's row, which no longer has an empty third column. Their thumbnails now shrink on a phone, as the portraits do, so a long service name fits.

### Forms per locale

*Later (2026-12-27):* every language now offers all three forms, and the control always shows. See the [design for a form of address in every language](../superpowers/specs/2026-12-27-form-of-address-every-language-design.md). The table is what this design first gave each language.

| Locale | Forms | Unnamed title |
|---|---|---|
| en | neutral only: no agreement | Captain |
| fr | masculine, feminine | capitaine (all) |
| es | masculine, feminine | comandante / capitán / capitana |
| pt-BR | masculine, feminine | comandante (all) |
| zh-Hans | neutral only: no agreement, no pronoun for the player | 船长 |
| de | neutral only: an adjective after *du bist* doesn't agree | Captain |

German shipped after this document was written, so it is a sixth catalogue. It gets the name in the same lines as the others. Leaving it out would make a named captain anonymous in one language.

What the audits found:

- **French:** « capitaine » has one form only as a form of address. With an article or a possessive it has a gender, and one line had already slipped through (« compter sur son capitaine »). The gender test now looks for possessives too.
- **Spanish:** *capitán* or *capitana* beside "comandante Vasquez" was kept. No line compares the two, merchant and airline usage overlaps them, and Vasquez is the senior of the two anyway. In military usage *comandante* outranks *capitán*, so a native speaker should confirm it. Polite lines use *lo* or *la* in the chosen forms, but "ayudarle" stays in all of them.
- **Brazilian Portuguese:** no line needed *o senhor* or *a senhora* for the player, since *você* already carries every formal character.
- **Chinese:** no line needed a form. In two of Tanaka's lines a bare 船长 meant Vasquez but could have meant the player, so they now say 巴斯克斯.
- **German:** no line needed a form.
- **Lines that mention Vasquez take no form**, unless Vasquez says them, because the gender tests can't tell whom a form describes there.

### Who uses the name

- **A name replaces the title, never joins it.** "Captain {captainName}" would double the title for a player who types "Captain Reyes".
- **People close to the captain use it:** NPCs who say *tu* (`register` in `npc-data.js`) and anyone in their friendly, trusted, or family lines. Officials, enforcers, and strangers keep the rank: Cole always, customs, and the cold and neutral lines of everyone else.
- **Four warm lines keep the title:** `dialogue.yumi_delta_pavonis.r3_meridian`, where Yumi's "Captain" is teasing, and `dialogue.kowalski_alpha_centauri.greeting.trusted` and `dialogue.tanaka_barnards.greeting.line.friendly`, where two formal people use the name only later, once it has been earned. The fourth is `dialogue.tanaka_barnards.hint.rep`, where Tanaka says she doesn't know the captain well enough yet; it also shows below friendly. The notices that a loan is due (`greeting.loanDueToday`) keep the title too, since they follow a greeting that may already use the name.
- **At most one use per message**, and only where the source addresses the captain directly. Mentions of captains in general, Captain Vasquez, and the player's own replies to Vasquez don't change.
