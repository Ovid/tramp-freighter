# Regions, encounter choices, plurals, and language loading

Date: 2026-12-23. Status: approved by Ovid in conversation, and revised the same
day after a pushback review of the plan.

Four independent changes, built in this order, each in its own commits.

## 1. Plural forms

**Why:** a screen reader says "1 degrees per second" on the English
star-rotation slider.

- Give `navigation.rotationSpeed.valueText` a `one` form in English.
- `tests/unit/i18n-catalogs.test.js` checks every plural in every language,
  English included, against
  `Intl.PluralRules(lang).resolvedOptions().pluralCategories`.
- `many` is not required in French, Spanish, Italian, or Portuguese. It is
  required elsewhere (Russian).
- These may omit `one`, because their wording doesn't change:
  `trade.feedback.fenced` and `trade.fence.button` in every language, and
  `trade.fence.buttonLabel` in English and Spanish only.

## 2. Regions hold only stars the player can reach by lane

**Why:** a region describes trade and culture, which mean nothing at a star
that no lane from Sol reaches.

- **Every star stays in the game and on the map**, with its name, position,
  spectral type, and details. The game should appeal to astronomers, so no real
  star is ever removed. Only the region label goes.
- Of the 52 stars with no lane path to Sol, remove 51 from `REGION_MEMBERS`: 39
  in the Outer Reach, 6 Centauri, 3 Sol, 3 Sirius. 48 remain. This includes stars
  whose lanes form networks that don't connect to Sol's.
- **Delta Pavonis stays in the Outer Reach**, the one exception. The endgame
  takes the player there, and Yumi Tanaka names the region and its prices, so the
  map must agree with her.
- Those stars lose the region line in the system panel, and the 12 in inner
  regions lose their tint in the Regions view. The Outer Reach has no tint
  either, so its legend entry says "or no region".
- Test: a primary star has exactly one region if a lane path connects it to
  Sol or it is Delta Pavonis, and none otherwise. The path is computed from the wormhole data.
- This supersedes the "Off-network" column in
  `2026-12-21-cultural-regions-design.md`.

## 3. Every encounter choice takes one click

**Why:** five encounter screens ask for a confirmation and the others don't.
The cards already show odds and costs, and story events and dialogue take one
click.

- Pirate, combat, negotiation, distress call, and engine failure cards act when
  clicked, as customs inspection does.
- Remove the confirm and cancel buttons, the "select an option" prompts, the
  selected state, `useOptionChoice`, and their styles and messages in all three
  languages.
- Choosing to fight opens combat at once in the same place, so a double-click
  must not also pick a combat option. The same holds wherever one click brings
  up another set of cards.
- An encounter can open under the pointer. With reduced motion it opens within
  milliseconds of the jump, so a double-click on "Proceed" can reach a card.
  Clicks on an encounter's buttons are ignored for the first 500 ms.
- Keyboard focus starts at the encounter's title, not on its first button, so an
  Enter held from the jump chooses nothing. This covers every encounter, customs
  inspection included.
- An option the game refuses stays disabled, as now.
- The danger warning before a jump keeps its two buttons. It is a question
  about the jump, not an encounter choice.

## 4. Languages load on demand

**Why:** every player downloads all three catalogs (70 to 82 kB each,
gzipped), and a fourth passes the build's chunk warning.

- English stays built in: it is the fallback, it keys the reputation claims,
  and save migration and cargo validation read it.
- `t()` stays synchronous.
- Startup loads the stored or browser language before the first render,
  including the boot failure screen. If that download fails, the game runs in
  English and keeps the stored choice for next time.
- A download that takes more than five seconds counts as failed, at startup and
  in the picker: a stalled one never fails by itself, so startup would stay
  blank and the picker would do nothing. If it arrives later, it is kept, and
  picking the language again switches at once.
- `setLocale()` switches at once when the language is already loaded. Otherwise
  it waits for the download. If that fails, the current language stays, the
  stored choice doesn't change, and the player gets a message, shown for 8
  seconds because it holds instructions. With two quick
  switches, the last one wins, and only the last one reports a failure.
- Tests preload every language in `tests/setup`, so their synchronous
  `setLocale('fr')` calls still work.

## 5. Language codes

- `browserLocale()` doesn't change. Language codes stay bare (`zh`, `pt`).
- A test fails if a code in `LOCALES` has a hyphen. Its message says to make
  `browserLocale()` match script and region first, and to decide the fallback
  for that language.
- With plain `zh`, a Taiwan player whose first language is `zh-TW` gets the
  Chinese that ships, and can change it in the picker.
- `docs/adding-a-language.md` records this and the new loading steps.

## Approaches

| Decision | Picked | Not picked |
|---|---|---|
| Regions | Remove ids from the lists | Check reachability in `getRegion()`: some callers pass only an id |
| Encounters | One click everywhere | Confirm everywhere: safer against stray taps, but adds a click to each combat round and hid the button below the fold on inspections |
| Loading | Load on demand, preload in tests | Raise the chunk warning: every player still downloads every language |
| Hyphenated codes | A test that blocks them | Match script and region now: the right fallback differs by language, and none ships yet |

## Left to the builder

How the click guard works, the wording of the download failure message
(in all three languages), and how the build splits the catalogs.
