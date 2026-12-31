# Adding a language

What it takes to add a language to the game: the steps, the rules a translation
must follow, the code that assumes something about the language, and what each planned
language needs beyond that.

English, French, German, Spanish, Brazilian Portuguese, Indonesian, Simplified
Chinese, Japanese, and Russian ship today. Georgian is planned. Why the system works this way is in
`docs/plans/2026-12-15-i18n-design.md`.

**Contents**

1. [How translation works](#1-how-translation-works)
2. [Decide first](#2-decide-first)
3. [Steps](#3-steps)
4. [Writing the messages](#4-writing-the-messages)
5. [Code that depends on the language](#5-code-that-depends-on-the-language)
6. [Tests](#6-tests)
7. [What each planned language needs](#7-what-each-planned-language-needs)
8. [Keeping this guide current](#8-keeping-this-guide-current)

## 1. How translation works

- Every string the player sees is a message in a catalog: a folder per language,
  `src/i18n/locales/<code>/`, split into files by area. Each folder's `index.js`
  merges its files into one flat set of dotted keys.
- **English is the source.** Its keys are the `MessageKey` type. A translation
  has the same keys and the same placeholders.
- Messages use ICU MessageFormat, through `intl-messageformat`. Plurals,
  numbers, and choices are written inside the message.
- `t(key, params)` in `src/i18n/index.js` formats a message in the active
  language. Components use `useT()` from `src/hooks/useLocale.js`.
- A key missing from a translation shows the English. A parameter missing from
  the call throws.
- The game starts in the stored choice, then the first of the browser's
  languages it has, then English. The choice has its own `localStorage` key.
- **Saves hold ids, never text**, so a new language needs no save change or
  migration (ADR 0019, `paad/adrs/0019-logic-never-keys-on-translated-text.md`).
- **English is built in; every other language is downloaded when used.**
  `src/i18n/catalog-loaders.js` has one dynamic import per language, and the
  build gives each its own file. `initLocale()` loads the first language before
  the first screen. `setLocale()` switches at once if the language is loaded, and
  otherwise once it arrives, so `t()` is synchronous. If a download fails, or
  takes more than five seconds, the language doesn't change. At startup, that
  means English, and the stored choice is kept for the next visit. In the
  picker, the player gets a message. A download that arrives too late is still
  kept, so picking the language again switches at once. If the player picks two languages quickly, the
  last one wins.

- **The captain can have a name and a grammatical form**, and every message can
  use them without being passed anything. The name belongs to the game and is
  saved with it (`player.captainName`). The form belongs to the browser, one
  choice per language, in `localStorage` under `trampFreighterAddressForms`.
  See [The captain's name and form](#the-captains-name-and-form).

The English catalog has about 2,700 messages and 22,600 words. About 720 of the
messages are dialogue.

## 2. Decide first

Settle these before translating. Changing one later means rereading the whole
catalog.

| Decision | Notes | French chose | Spanish chose | Brazilian Portuguese chose | Simplified Chinese chose | German chose | Indonesian chose | Japanese chose | Russian chose |
|---|---|---|---|---|---|---|---|---|---|
| Language code | A bare language subtag, such as `ja`, `de`, or `ka`, or one with a script or region, such as `zh-Hans` or `pt-BR`. `browserLocale()` compares only the part before the hyphen, so a player in Taiwan (`zh-TW`) starts in Simplified Chinese, the only Chinese that ships, and `i18n-catalogs.test.js` fails if two codes share that part. To ship a second variant (`zh-Hant`, or `pt-PT` beside `pt-BR`), first make `browserLocale()` compare script and region. | `fr` | `es` | `pt-BR`. A player in Portugal (`pt-PT`) starts in it, the only Portuguese that ships | `zh-Hans` | `de` | `id` | `ja` | `ru` |
| Its name in the picker | In the language itself | Français | Español | Português (Brasil) | 简体中文 | Deutsch | Bahasa Indonesia | 日本語 | Русский |
| Which variety | One, for vocabulary and grammar alike | France | Neutral Latin American: *ustedes*, never *vosotros*; no word confined to Spain | Standard Brazilian: gerunds (*está fazendo*), Brazilian spelling, and no word confined to one region | Contemporary standard written Mandarin, with the terms mainland players know; no internet slang, and no word confined to one region | Contemporary standard German of Germany, with the words German gamers use (*Quest*, *Upgrade*, *NPC*), and no word confined to Austria or Switzerland | Contemporary standard Indonesian of Indonesia, with none of the words or constructions that only Malaysian Malay uses (*wang*, *kerana*, *kualiti*), and no Jakarta slang such as *gue* and *lu*. Casual characters may say *nggak*, *udah*, and *kayak* | Contemporary standard Japanese, with the words Japanese science fiction and games use (ジャンプ, ワームホール, クエスト, 実績), and no internet slang. No dialect either: rough characters speak rough standard Japanese | Contemporary standard Russian, with the words Russian science fiction and games use (*червоточина*, *квест*, *улучшение*), no internet slang, and ё written wherever it belongs |
| How characters address the captain | See [Form of address](#form-of-address) | *tu* or *vous*, per character | *tú* or *usted*, the same split as French | *você* from everyone. The formal *o senhor* and *a senhora* would give the player a gender, so a formal character sounds formal by the wording: no contractions (*tá*, *pra*, *cê*) and no *te* beside *você*. The catalog doesn't use `register`. The captain says *você* too, except to Father Okonkwo, who is always *o senhor* | 你 or 您, the same split as French | *du* or *Sie*, the same split as French. Rusty, Wei Chen, Zara, and Lucky also shorten words (*hab*, *’nen*), and nobody who says *Sie* does | *kamu* or *Anda*, the same split as French. Formal characters say *saya* and casual ones *aku*, whatever the tier. The captain says *saya* to anyone whose `captainRegister` is `vous`, and keeps it at the family tier, and *aku* to the rest; a line shared by several characters has no first person. Nobody formal says *nggak* | The verb carries it: plain for `tu`, です・ます for `vous`, the same split as French, so a formal character’s line is written twice, once in each. Nearly every *you* is dropped. Each character has a first person (俺, あたし, 私) and endings of their own, whatever the tier. The captain’s plain lines use no word that shows a gender: 私 if anything, never 俺, 僕, or a final わ | *ты* or *вы*, the same split as French, and *вы* never has a capital. A bare verb or imperative shows it too, so the `select` often covers a whole sentence |
| How narration and the interface address the player | One form everywhere | *vous* | *tú* | *você*, in standard written Portuguese | 你 | *du*, lower case | *kamu*, in standard written Indonesian | です・ます in the interface, and plain だ・た in story text and in the descriptions of upgrades, quirks, and achievements, as Japanese games do. あなた only where the sentence needs it | *вы*, lower case. Its past tense and short adjectives are plural, so they show no gender |
| The player's gender | The game never states one, so by default no line may imply one. Players may choose masculine or feminine wording instead (next row), and only those options may show a gender. Adjectives, participles, titles, and object pronouns can all give one away. | Reworded to avoid agreement | Reworded; a polite object is *le*, never *lo* or *la*, by default | Reworded: *boas-vindas*, not *bem-vindo*. By default the player never says *obrigado* or *obrigada*, but *valeu* or *agradeço* | Drops the pronoun or repeats the name: never 他 or 她 for the player, and no 兄弟 or 哥们 | An adjective after *du bist* doesn't agree, so only nouns and articles need care: no *Händler*, *Freund*, *Partner*, or *Pilot* for the player, but *Leute*, *jemand*, or a plural | Little to avoid: *dia* is anyone, and no word agrees. Only terms of address and a few nouns show a gender, so by default no *Pak*, *Bu*, *Mas*, or *Mbak* | Little to avoid: no word agrees. By default no 彼 or 彼女 for the player, no 兄さん or 姉さん, and no gendered speech in the captain’s own lines | After *ты* and *я* the past tense and short adjectives agree (*вернулся*, *готова*), so by default they are reworded: the present or future tense, *мне удалось*, *надо*, *с возвращением*. No *друг*, *приятель*, or *парень* |
| Forms the player can choose | Every language offers neutral, masculine, and feminine. Where nothing agrees with the player, the forms go into nouns, pronouns, and terms of address. The two must be equals: the same warmth, respect, and age. In English: *sir* and *ma’am* or *madam*, *brother* and *sister*, *his* and *her* | Adjectives, participles, and terms of address (*mon grand*, *ma grande*) | The same, and the title, and the polite object *lo* or *la* | The same as French, and *obrigado* and *obrigada*. *O senhor* and *a senhora* are still never used for the player | Terms of address, chosen to fit the speaker: 先生 and 女士 from formal characters, 弟兄 and 姊妹 from Father Okonkwo, 大哥 and 大姐 from Yumi, 小伙子 and 姑娘 from Rusty, and 老弟 and 妹子 or 帅哥 and 美女 from the others. 他 and 她 only where the line speaks about the player. Still no 兄弟 or 哥们 | Nouns and terms of address: *Händler* and *Händlerin*, *Chef* and *Chefin*, *mein Herr* and *meine Dame* (only beside *Sie*), *Bruder* and *Schwester*. *Captain* still takes no article | Terms of address: *Pak* and *Bu* from formal characters, *Mas* and *Mbak* from casual ones, *putraku* and *putriku* or *saudaraku* and *saudariku* from Father Okonkwo and Captain Vasquez, and *pria* and *wanita* where the English has *man* and *woman*. *Pak* and *Bu* never stand beside *kamu*, except in Zara's joking *Pak Bos* and *Bu Bos*, so a line that can be familiar puts them in the formal option of its `register` | Terms of address, chosen to fit the speaker: ミスター and マダム from Cole, Whisper, and Yuki Tanaka, サー and マム from Dr. Kim and Kowalski, 兄弟 and 姉妹 from Father Okonkwo, 兄さん and 姉さん from Wei Chen, Vasquez, and Zara, 兄ちゃん and 姉ちゃん from Rusty, 旦那 and 姐さん from Lucky (and from Zara in one joking line), and お兄さん and お姉さん from Yumi | Agreeing verbs (*вернулся*, *вернулась*) and terms of address: *сэр* and *мэм* from formal characters, only beside *вы*, *сын мой* and *дочь моя* from Father Okonkwo (*дитя моё* by default), *сынок* and *дочка* from Vasquez, and *приятель* and *подруга* from the other casual ones. A feminine word ends in -а, -я, or -ась, which the test relies on, so no *мужчина* |
| The word for "Captain" | It names the player as well as Vasquez, so a word that has a gender won't do for either by default | « Capitaine », which has one form when used to address someone. With an article or a possessive it takes a gender (*son capitaine*, *sa capitaine*), so use one only inside a form option | *Comandante*, because *capitán* has a feminine. A player who chooses a form is *capitán* or *capitana*; Vasquez stays "comandante Vasquez" | *Comandante*, because *capitão* has a feminine | 船长, which has no gender | *Captain*, as German science fiction says, because *Kapitän* has a feminine. Never with an article: "Schön, Sie zu sehen, Captain". The plural *Captains* is safe | *Kapten*, which has no gender, with a capital when it addresses someone | 船長, which has no gender. A polite speaker adds さん to a name ({captainName}さん), but never to 船長 | *Капитан*, which is said to anyone, in lower case inside a sentence. Never *капитанша* |
| The characters' gender | Each NPC's pronouns are in `docs/npcs.md`. Captain Vasquez is they/them, so no line may give Vasquez a gender. A character with no pronouns there takes the gender of the portrait. | Repeats the name: "Vasquez se penche vers vous" | Repeats the name or drops the subject | Repeats the name or drops the subject, with no article: "Vasquez", never "o Vasquez" | Repeats the name or drops the subject | Repeats the name or drops the subject, with no article | *Dia*, which is any gender, so Vasquez needs no care | Repeats the name or drops the subject: never 彼 or 彼女 for Vasquez, who also uses no gendered ending | Whisper is *Уиспер*, which has no ending, so her verbs show she is a woman. Vasquez stays in the nominative, because a man's surname declines and a woman's doesn't, and takes verbs in the present tense |
| NPC names | Personal names and nicknames stay; titles are translated. A language in another script must choose between Latin and transliterated names. | "Father Okonkwo" → "Père Okonkwo" | "Padre Okonkwo" | "Padre Okonkwo". Nicknames stay in English, as in French and Spanish | Transliterated: "Father Okonkwo" → 奥孔克沃神父. The Tanakas take their kanji: 田中由纪. Nicknames and Whisper's alias are translated by meaning: 老锈, 好运, 低语者 | "Pater Okonkwo", "Stationsleiter Kowalski". Neither takes an article. Nicknames stay in English. The captain says *Herr Kowalski* | "Pastor Okonkwo", "Kepala Stasiun Kowalski", "Pak Cole". Nicknames stay in English. The captain calls Father Okonkwo *Pastor*, never *Anda* | Katakana: ウェイ・チェン, オコンクォ神父, バスケス船長. The Tanakas are 田中ユキ and 田中ユミ, and the drive is タナカ・ドライブ, a brand. Nicknames go in 「」: 「ラスティ」ロドリゲス | Cyrillic: Вэй Чэнь, отец Оконкво, капитан Васкес. Nicknames are transliterated: «Расти» Родригес, «Лаки» Лю, Уиспер. Names that decline do so in fixed text (Коула, Танаки) |
| Star names | Use the established name if there is one, else keep the English | "Barnard's Star" → "Étoile de Barnard" | "Estrella de Barnard" | "Estrela de Barnard". Sirius and Procyon keep the spelling Brazilian astronomy uses. Sol takes its everyday article: "a 20 anos-luz do Sol". As a place it is "a Estação Sol" or "o sistema Sol", never "no Sol" | 巴纳德星. Catalog names keep their number with no space: 沃尔夫359. Codes such as "GJ 1061" stay | "Barnards Stern", "Luytens Stern", *Prokyon*, *Krüger 60*. A star takes *bei* ("bei Barnards Stern"), *nach*, or "im System {system}", never *auf* or *in* | "Bintang Barnard", "Bintang Luyten", "Bintang Kapteyn", "Bintang van Maanen". Others keep the English, and Sol stays Sol | The established name: バーナード星, プロキオン, はくちょう座61番星. One named by a Greek letter keeps its Latin name in katakana, as science fiction writes it: アルファ・ケンタウリ, タウ・セチ, デルタ・パヴォニス. Sol is 太陽系. Catalog names keep their number with no space: ウォルフ359. Codes such as "GJ 1061" stay | The established name: Звезда Барнарда, Альфа Центавра, 61 Лебедя, Дельта Павлина. Sol is Солнце; people are *у Солнца*, never *на Солнце*. Names decline in fixed text (*к Сириусу*). Codes such as "GJ 1061", and the letters A, B, and C, stay Latin |
| Glossary | One word per game term, before the first panel | `tests/unit/i18n-french-glossary.test.js` | `tests/unit/i18n-spanish-glossary.test.js` | `tests/unit/i18n-brazilian-portuguese-glossary.test.js` | `tests/unit/i18n-simplified-chinese-glossary.test.js` | `tests/unit/i18n-german-glossary.test.js` | `tests/unit/i18n-indonesian-glossary.test.js` | `tests/unit/i18n-japanese-glossary.test.js` | `tests/unit/i18n-russian-glossary.test.js` |
| Typography | Quote marks, apostrophes, ellipses, spaces around punctuation | « », ’, no-break spaces | “ ” with the full stop after them, except around a placeholder that holds a whole sentence, which takes a dash or a colon instead; ¿ ¡, a no-break space before `%` | “ ” with the full stop inside when the quotes hold a whole sentence, and after them otherwise; a space on each side of —, and none before `%`; a no-break space before AL, as in every language that writes distances with a space | “ ” with ‘ ’ inside, full-width punctuation, …… and ——, and no space between Chinese and digits or Latin letters, except between a label and its value in the mobile HUD | „ “ with ‚ ‘ inside, ’, a spaced – for a dash, and a no-break space before `%`, `₡`, `Lj`, and an … that stands for whole words; upper-case headings turn `ß` into `SS`, which is accepted | “ ” with ‘ ’ inside, ’, no space around —, none before `%`, `₡` before the amount, and a no-break space before `tc` | 「」 with 『』 inside, and no 。 before a closing mark, or at the end of a line that another message puts in 「」 (passenger lines, tips, and Okonkwo’s gift lines); full-width punctuation, …… and ――; a full-width space after ！ or ？ when the text goes on; no space between Japanese and digits or Latin letters, except between a label and its value in the mobile HUD, and between the good and its count in the job list (穀物 3/5) | « » with „ “ inside, and the full stop after them; one-character …; a no-break space before —, %, and ₡; *св. г.* for light-years after a decimal and *св. лет* after a whole number, with no-break spaces. A line that another message shows whole (passenger lines, tips) follows a dash, and Okonkwo’s gift line follows a colon, with no quote marks, since it brings its own full stop |

These stay the same in every language: the title *Tramp Freighter Blues*, the ₡
sign, the default ship name, and Dev Admin's labels.

The default ship name (`src/game/constants/ship.js`) is Latin-script text stored
in the save. It appears in Latin letters inside Chinese and Japanese sentences, and will in
Georgian ones.

Generated passenger names are translated. A save holds the ids of the first and
last name (`src/game/constants/missions.js`), and each catalog's `missions.js`
spells them, as `passenger.firstName.<id>` and `passenger.lastName.<id>`. Two
messages join the parts:

- `passenger.fullName.eastAsian`, when both parts are in `EAST_ASIAN_NAMES`.
  Chinese puts the surname first with no dot: "Jun Tanaka" → 田中纯.
- `passenger.fullName`, for every other name. Chinese keeps the Western order
  with a dot: "Ava Amir" → 艾娃·阿米尔. That includes a mixed name, because a
  person with one Western name is written the Western way: "Ava Tanaka" →
  艾娃·田中, "Jun Petrov" → 纯·彼得罗夫.

Japanese writes every name in katakana, in the Western order with a dot (エイヴァ・アミール),
and an East Asian one surname first (チェン・ジュン). 田中 is the only surname in
kanji, so `passenger.fullName.eastAsian` chooses by `last` to leave out its dot:
田中ジュン. That compares translated text, which ADR 0019 forbids elsewhere. It is
safe here because both spellings are in the same catalog and
`passenger-names.test.js` fails if they differ. An id would need a placeholder in
every language's message.

Russian writes the names in Cyrillic, in the Western order with a space. The
surnames Петров and Волков take an ending after a woman's name (Елена Петрова),
so `passenger.fullName` chooses by both `last` and `first`. The same test covers
it, and fails when a new woman's name is missing from the message.

A language in Latin script spells the names as English does, and uses
`{first} {last}` for both messages. A surname an NPC also has is written the same
way in both places (Tanaka is 田中, Chen is 陈, Kim is 金). A name in an older
save that matches no id is shown as it was saved.

## 3. Steps

`ka` stands for the new code throughout. Work on a branch: once a language is in
`LOCALES`, every player sees it in the picker, and anyone whose browser prefers
it starts in it.

### Set up

1. **Create the folder** `src/i18n/locales/<code>/`, with one file for each file
   in `src/i18n/locales/fr/`, under the same names. Open each file with
   an `@fileoverview` in English (lint), and keep the type comment below it, so
   `tsc` catches a misspelled key:

   ```js
   /** @fileoverview Georgian messages for shared components. */

   /** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
   const KA = {
     'common.ok': 'OK',
   };
   export default KA;
   ```

   A code with a hyphen, such as `zh-Hans`, is `ZH_HANS` here.

2. **Register it in `src/i18n/index.js`**: add it to `LOCALES` (picker order,
   with its own name for itself). The picker, `<html lang>`, browser detection,
   and validation all read `LOCALES`.
3. **Add its download to `CATALOG_LOADERS`** in `src/i18n/catalog-loaders.js`:
   `ka: () => import('./locales/ka/index.js')`. `tsc` fails until it is there.
   The build needs no change: each language gets its own file, 240 to 400 kB
   (75 to 100 kB gzipped).

### Prepare the code and tests

4. **Fix what the language breaks**: go through
   [section 5](#5-code-that-depends-on-the-language) and the language's part of
   [section 7](#7-what-each-planned-language-needs).
5. **Extend the tests**: see [section 6](#6-tests). Do this before translating.
   Syntax, placeholders, and completeness are checked as soon as the language is
   in `LOCALES`; its typography, its glossary, and its grammar are not.

### Translate

6. **Translate from the English**, not from the French, which has already made
   its own choices. Read the French for how it solved a placeholder. A good
   order is `goods.js`, `stars.js`, `regions.js`, `npcs.js`, `upgrades.js`, and
   `ui.js`, because they fix the names everything else uses; then the panels;
   then dialogue, one character at a time.
7. **List what is left.** This prints missing keys, and keys whose text is still
   the English. In a language in Latin script, no test catches a message copied
   from English and left there. For one in another script, copy "leaves no
   English sentence untranslated" from
   `tests/unit/i18n-simplified-chinese-glossary.test.js`. It misses a message
   with only one English word, so read this list too.
   Some are right: French, Spanish, and Portuguese have about 240 each, and
   German and Indonesian about 270, mostly star names, personal names, and format-only messages. Chinese, Japanese, and
   Russian have fewer, mostly catalog codes and format-only messages.

   ```bash
   LANG_CODE=ka node --input-type=module -e "
   const load = async (l) =>
     (await import(process.cwd() + '/src/i18n/locales/' + l + '/index.js')).default;
   const [en, tr] = [await load('en'), await load(process.env.LANG_CODE)];
   for (const k in en)
     if (!(k in tr)) console.log('MISSING', k);
     else if (tr[k] === en[k]) console.log('SAME', k, en[k]);
   "
   ```

### Check

8. **Run `make all`.**
9. **Have it read by a language reviewer.** `/paad:agentic-review` sends one for
   every folder in `src/i18n/locales/` (`paad/config/agentic-review.md`), so the
   new language gets one without a change. Its first run reads the whole catalog.
   We have no native speakers to check it, so use your best judgment, and fix
   what players report in tickets.
10. **Play it**, with the `uat` skill, at desktop width and at 375 px:
    - the title screen, ship naming, the starmap and its labels, and the star
      finder;
    - a station with every panel open;
    - a trade, and a cargo run and a passenger job, each completed and failed;
    - a pirate, an inspection, a distress call, and a mechanical failure;
    - every NPC's dialogue, below the family tier and at it;
    - a narrative event, an achievement, and Cole's favor;
    - the Pavonis run, the epilogue, and the credits;
    - a language switch in the middle of each of these.

    Record English text, missing letters, and overflow. English text on screen is
    a gap in a test, so fix the test too. Fix overflow with flexible widths and
    wrapping, or a shorter label, never smaller fonts. Two labels have little
    room at 375 px: `hud.mobile.fuel` and `hud.shipStatus.lifeSupport`.
    `station-panels-phone-fit.test.js` holds the tested limits for others
    ([section 6](#6-tests)).
11. **Check the production build** (`npm run build && npm run preview`): the
    content security policy exists only there, and it blocks any font not served
    from the game's own origin.

### Finish

12. **Update the documents**: the feature list in `README.md`, the list of
    locale folders in `CLAUDE.md` and `.github/copilot-instructions.md`
    (`{de,en,es,fr,id,ja,pt-BR,ru,zh-Hans}`), and this guide. Move the
    language out of section 7 and record its decisions in section 2. Add the
    language to `matrix.region.language.about` in every catalog: that message
    names the languages the game speaks.

From then on, every new or changed English message needs that language too.

## 4. Writing the messages

### Syntax

- **Keep every placeholder, and add none.** A test compares the names with the
  English. If the language doesn't need a `{count, plural, …}`, it still has to
  use `{count}` somewhere. The exceptions are `register` and
  `captainRegister`, and `captainName`, `captainNamed`, and `captainForm`, all
  described below.
- **Translate the text in a `plural` or `select`, never the option names**:
  `{zone, select, safe {Sûr} other {…}}`. Every one needs an `other`.
- **Use the plural categories the language has**, whatever the English uses.
  Indonesian, Japanese, and Chinese have only `other`. A `=0` or `=1` option is an exact
  number, not a category. Russian needs all four of `one`, `few`, `many`, and
  `other`, in every plural, and the noun also takes the case the sentence asks
  for: "3 дня", but "в течение 3 дней".
- **Give a count a plural even where the English has none.** English "need 1"
  is right, but Spanish needs "hace falta 1" and "hacen falta 2". Check every
  message with a number in it.
- **`'` is an escape before `{`, `}`, `<`, or `>`**: `l'{name}` prints
  `l{name}`. Use `’`.
- **Let ICU format numbers**: `{amount, number}`, `{distance, number, ::.0}`.
  Never type a decimal or thousands separator.
- **Punctuation is part of the message**: colons, quote marks, percent signs,
  and slashes (`common.percent`, `common.credits`). Give each its form in the
  language.
- **Don't put a colon before a job title.** Most titles have one already
  ("Cargo Run: Ore to Sirius"), so use the language's dash: "Accepted —
  {title}". After a list with commas, put a semicolon before the clause: "…
  and {credits}; jobs failed — {jobs}".
- **Dates** come from `game.ship.date`, with `{year}`, `{month}`, and `{day}` as
  zero-padded strings.
- **`*action*` asterisks** in dialogue stay, in pairs: the dialogue panel draws
  what is between them as emphasis. No other screen does, so use them only in
  dialogue. Emphasis is slanted text. A language with slant turned off (Chinese,
  Japanese) also needs brackets inside the asterisks around an action in the
  middle of speech: `*（摇摇头）*`, with no space after it.
- **Some elements are placed by the code** (a bold part of a sentence) through a
  placeholder, by `src/i18n/with-elements.jsx`. Move the placeholder anywhere in
  the sentence.
- **Some messages start or end with a space or a blank line**, because another
  piece of text is joined to them.
  - Rusty's and Whisper's loan reminders (such as
    `dialogue.rodriguez_procyon.greeting.loanOwed`) start with `\n\n`, which
    makes them a paragraph of their own. Keep it in every language. If the whole
    message is a `select`, put it in every option.
  - The `dialogue.faction.*` remarks start with a space in English. It has no
    effect, because `joinSentences()` drops it and adds what the language needs.
  - `infoBroker.panel.wasCost` starts with a space. Keep it unless the message
    starts with a full-width bracket, whose left half is blank already.
  - Labels such as `station.menu.system`, and a sentence before a link
    (`title.loadError.copyKept`), end with a space. Keep it unless the text ends
    in full-width punctuation, whose right half is blank already.

### Grammar around inserted names

A placeholder's value never changes form. `{system}` is always the star's name
as the map gives it, so a sentence that needs an article, a case, or an ending
on it will be wrong for some names.

Put the name where it stays in its basic form, usually after a noun that takes
the grammar: French writes "le système {system}" rather than "à {system}". The
same goes for `{npc}`, `{good}`, `{station}`, and `{destination}`. A translated
title makes this true of people too: Spanish needs an article for "Padre
Okonkwo" but not for "Wei Chen".

A participle or adjective next to `{good}` has to agree with a noun of unknown
gender and number. Use a noun instead: "precio de compra: {price}", not
"comprado a {price}".

Case is the same trap. German writes "Nicht kritisch beschädigt: {system}" with a
colon where a sentence would need *die Hülle* or *das Triebwerk*, and "Rabatt von
{npc}", never a genitive -s. A duration changes with the preposition: "noch 3
Tage", but "in 3 Tagen". `{days}` sometimes arrives already translated, as "3
Tage", so put it after a colon: "Verbleibende Frist: {days}".

### Form of address

Each NPC has two fields in `src/game/data/npc-data.js`:

- `register`: how they address the captain;
- `captainRegister`: how the captain addresses them.

Both hold `'tu'` or `'vous'`, and `formsOfAddress()` makes both `'tu'` at the
family tier. A message picks its wording by them:

```
{register, select, tu {Tiens, te revoilà.} other {Vous revoilà.}}
```

The values are French words, but they only mean *familiar* and *formal*. A
language that draws the line in the same place can use the same options (`tu
{Hola, ¿cómo estás?} other {¿Cómo está?}`). If a character should be familiar in
one language and formal in another, or a language needs more than two levels, the
data must become per-language; do that before translating dialogue.

A language that marks address in every verb (Japanese) puts the `select` around
whole sentences, not words.

Don't take the French as the list of lines that need a `select`. A language that
marks address in more verb forms needs one in lines where French could do
without.

Only these lines get the parameters. Using them anywhere else throws when the
line is shown, which can crash the screen.
`tests/unit/i18n-catalogs.test.js` allows them only here:

| Lines | Gets |
|---|---|
| Everything in a conversation: `dialogue.*` and the tips in `npc.<id>.tip.*` | both |
| Cole's favor offer: `game.mission.cole.<id>.offer`, `game.mission.cole.destination`, and `game.mission.cole.mandatory` | `register` |
| Father Okonkwo's gift: `game.config.okonkwo.*` | `register` |

`mission.cole.<id>.description` is part of that offer too, but the job panels
also show it without the parameters, so it must not use them.

### The captain's name and form

`src/i18n/index.js` gives these three to every message, so no caller passes them:

| Parameter | Value |
|---|---|
| `captainName` | The name the player chose, or the title in `common.captain` if they chose none |
| `captainNamed` | `yes` or `no` |
| `captainForm` | `masculine`, `feminine`, or `neutral` |

Where the line already says "Captain", the name takes the title's place:

```
Good to see you again, {captainName}.
```

Where it uses another word, or none, choose by `captainNamed`:

```
Hey there, {captainNamed, select, yes {{captainName}} other {friend}}!
```

Where the wording depends on the form, the neutral wording is `other`. Don't
write a `neutral` option, and keep whole phrases together, not endings:

```
{captainForm, select, masculine {Je suis prêt.} feminine {Je suis prête.} other {Allons-y.}}
```

- **Use the name in the same lines as the English.** A test compares them.
  Elsewhere the title stays: officials, enforcers, and strangers keep the rank,
  and Cole always does. So do four warm lines:
  `dialogue.yumi_delta_pavonis.r3_meridian`, where it is teasing, and
  `dialogue.kowalski_alpha_centauri.greeting.trusted` and
  `dialogue.tanaka_barnards.greeting.line.friendly`, from two formal people, and
  `dialogue.tanaka_barnards.hint.rep`, where she doesn't know the captain well
  enough yet. The notices that a loan is due (`greeting.loanDueToday`) keep the
  title too, since they follow a greeting that may already use the name.
- **A name replaces the title and never joins it**, since a player may type
  "Captain Reyes". Use it once in a message at most.
- **A name is any text**, up to 12 characters, in any script, with spaces or
  not. Put it where nothing around it depends on its first letter, its last
  letter, or its gender: no elision (*d'*, *l'*), no contraction, no article, no
  case ending. "Le nom {captainName}" is safe. If the name ends in a full stop,
  the game drops a "." that follows it, but no other mark, such as 。.
- **`common.captain` starts a sentence or stands alone.** A language that writes
  the title in lower case needs the title in the message:
  `{captainNamed, select, yes {{captainName}} other {capitaine}}`.
- **The neutral wording is the default**, not a fallback, so it has to read as
  well as the other two. If a line is odd only because it avoids a gender, fix
  the neutral wording too.
- **A form says nothing about anyone else.** Captain Vasquez is they/them, so a
  line that speaks to or about Vasquez takes no form for them.
- **`inEnglish()` builds English that goes into a save**, and leaves out the name
  and form, or a claim would stop matching when the player changes either.

The interface for both is `components.captainName.*` and
`components.captainForm.*`. `components.captainName.tooLong` and `.invalid` also
appear under the ship's name, so they must say only "that name". The labels of
the options must not use a word the player-gender test rejects, because the
label is itself a default message. Give an example in the masculine and feminine
labels (*sir, he*), so the choice is clear in a language whose grammar has no
gender. The neutral label is only the word for "neutral".

**Every language offers every form, and each must change what is said.** A test
checks that everything an NPC may say first to a stranger differs for each form,
whether or not the captain has a name, so put that form outside the
`captainNamed` choice. A form changes the term of address, not the message: no praise,
advice, or fact that neutral lacks. It never costs the captain their rank: if the
neutral line says "captain", the others may not make them *a man* or *a woman*
only, which a test checks. In
English, a reply takes no form, because its English text is the key of a
reputation claim.

### Voice

Each NPC's voice is described in `speechStyle` in `src/game/data/npc-data.js`
(Wei Chen drops articles, for example). Find what does the same job in the new
language; don't copy the device. `docs/npcs.md` has their pronouns, looks, and
background.

### Not covered by the catalogs

- `index.html` has `lang="en"`, the title, and an English description. The game
  replaces the first two when it starts. The description stays in English.
- The reason a save failed validation goes to the console, in English. The title
  screen shows a translated message.
- The artwork has no readable text. Keep it that way.
- The code viewer (**Enter the Matrix**, in settings) translates its own text,
  region names, and region descriptions. What it quotes from the project stays
  in English and is marked `lang="en"`: file and test names, each file's
  overview, the source, and the titles of design decisions.

## 5. Code that depends on the language

Every file outside the catalogs whose result depends on the language. A test
fails if this table and the code disagree.

| File | What it does | Check for a new language |
|---|---|---|
| `src/i18n/index.js` | `LOCALES`, browser detection, `unitList()` | Register it. `unitList()` joins short items with `Intl.ListFormat` type `unit`, which puts only a space between them in Japanese and Russian, and nothing in Chinese, so all three use type `conjunction` (A、B、C, "A, B и C", and A、B和C). Add any other language with no comma there to `WITHOUT_UNIT_COMMAS`. `joinSentences()` puts a space between whole sentences, but nothing in Japanese and Chinese, except a full-width space after ！ or ？ in Japanese. Add any other language that has no space there to `WITHOUT_SPACES`. |
| `src/i18n/catalog-loaders.js` | `CATALOG_LOADERS`, the download of each language | Register it |
| `css/variables.css` | `--font-family-mono`, the font for almost all text | Does it have the letters? The Chinese fonts are listed after the Latin ones, so Latin letters don't change. Without them, Windows draws Chinese in a thin serif font. Japanese shares character codes with Chinese but draws some differently, so `:root:lang(ja)` names its own fonts. |
| `css/base.css` | With `:lang()`: turns off faked italics in Chinese and Japanese, sets how Japanese wraps, and leaves Chinese buttons out of the capitals | Does the script have italics, spaces between words, and capitals? See **Slanted text** and **Line breaks** below |
| `src/features/station/StationMenu.module.css` | Keeps the words of a Japanese station's title whole, in browsers that don't know `auto-phrase` too | Does the title wrap inside a word on a phone? If the language has no spaces, add it here and put `\u200b` in `station.menu.title` |
| `src/game/render-config.js` | `LABEL_CONFIG.fontFamily` and `fontFamilyJapanese`, the fonts of the star labels, which are drawn on a canvas and don't read the CSS variable | Same; keep them in step with it (`tests/unit/japanese-font.test.js`) |
| `src/game/engine/stars.js` | Chooses between those two fonts | Only a language that needs a font list of its own is named here |
| `src/game/utils/captain-name.js` | Counts the characters in a captain's or ship's name with `Intl.Segmenter`, and refuses invisible and control characters | Nothing for most: it counts what a reader sees as one character. If the script needs an invisible character inside a word, check that it is allowed, as ZWJ and ZWNJ are |
| `src/game/utils/string-utils.js` | `capitalizeFirst()` upper-cases a first letter | Wrong for Georgian; no effect in Japanese or Chinese |
| `src/features/hud/ActiveMissions.jsx` | Capitalizes the costs of abandoning a job, and joins them with `hud.activeMissions.abandon.nextTerm` and `lastTerm` | Same for the capital. The costs are whole clauses, so translate the two messages to join clauses, not nouns (Chinese ， and not 、) |
| `src/hooks/encounter-outcome-display.js` | Capitalizes a failed counter-proposal line | Same |
| `src/features/danger/NegotiationPanel.jsx` | Capitalizes the same line on the option card | Same |
| `src/game/data/dialogue/danger-facts.js` | Joins the safe systems into a list | Nothing: `Intl.ListFormat` does it |
| `src/features/navigation/CameraControls.jsx` | Sorts the star finder by name | Nothing: `localeCompare` does it |
| `src/game/data/npc-data.js` | Who says *tu* and who says *vous* | [Form of address](#form-of-address) |
| `src/game/state/game-state.d.ts` | The type of those two fields | Same |
| `src/game/game-dialogue.js` | Gives a conversation its form of address | Same |
| `src/game/data/narrative-events.js` | Gives Cole's offer its form of address | Same |
| `src/game/data/cole-missions.js` | Builds that offer | Same |
| `src/game/state/managers/npc-favors.js` | Gives Father Okonkwo's gift its form of address | Same |

These assume something about the language too, but have no pattern a test can
look for:

- **Typing.** Languages typed through an input method (Japanese and Chinese)
  press Enter to accept a word. `isComposing()` in `src/components/ime.js` tells
  that Enter from one meant for the game. A text field that acts on a key must
  ask it first, as `src/components/NameField.jsx` and the filter in
  `src/components/CustomSelect.jsx` do.
- **Searching.** `foldForSearch()` in `src/components/CustomSelect.jsx` ignores
  accents and the kind of apostrophe. It does not match `ss` to `ß`, or Latin
  letters to another script.
- **Spaces between translated pieces.** Join whole sentences with
  `joinSentences()`, never with `+=` or a space in a template string: Japanese
  and Chinese have none there, except that Japanese puts a full-width space
  after ！ or ？. A text that starts its own paragraph with `\n\n`, such as a
  loan reminder, is not joined this way: `joinSentences()` would drop the blank
  line. The literal lock doesn't flag a space. To find template
  strings, use ``grep -rnE '[`}] \$\{t\(' src``. JSX `{' '}`
  (`grep -rn "{' '}" src`) has the same fault after full-width punctuation, so a
  label ending in a colon, or a sentence before a link, carries its own space at
  the end of the message.
- **Slanted text.** Chinese and Japanese have no italics, and the browser fakes
  them by slanting the characters. `css/base.css` turns that off with `:lang()`. An
  action in dialogue then needs brackets (`*action*` in [Syntax](#syntax)).
- **Line breaks.** Chinese and Japanese break between any two characters, so a
  long value can squeeze its label to one character a line. Give the label
  `word-break: keep-all`, as `src/features/navigation/SystemPanel.module.css`
  does. For Japanese, `css/base.css` sets `word-break: auto-phrase`, which keeps
  phrases whole in Chrome and Edge (other browsers ignore it), `line-break:
  strict`, and `overflow-wrap: break-word`. They are on `:root:lang(ja)`, so a
  component's own rule overrides them. A flex item that must shrink below its
  longest phrase, such as an upgrade's name, needs `overflow-wrap: anywhere`
  itself. Never set that for the whole page: buttons that wrap to a new row at
  their `min-content` width would shrink instead, and break inside an amount.
  A placeholder joined to a word counts as one phrase, and a phrase wider than
  its box is cut anywhere: `{system}\u200bステーション` has a zero-width space
  (`\u200b`), so a phone breaks the title there and not inside ステーション.
  In Safari and Firefox that also needs `word-break: keep-all` on the element,
  because they ignore `auto-phrase`.
- **Ranges.** `common.creditRange` holds a whole range of credits, so each
  language chooses the words or the dash, and where `₡` goes. Don't join two
  amounts in code.
- **Signs before `₡`.** `t()` puts an invisible word joiner (`\u2060`) between a
  `-`, `−`, or `+` and the `₡` after it, so a line can't break there. Write
  the plain sign in the catalog, and expect the joiner in a test that compares
  the whole text.
- **Capitals and letter spacing.** Many headings and buttons use
  `text-transform: uppercase` and `letter-spacing`. Neither can be turned off
  per language in a message. CSS can: `:lang(ka) { … }`.
  `css/base.css` does this for Chinese buttons, because capitals would turn the
  Greek letter in a star's name into another (`孔雀座δ` into `孔雀座Δ`). A
  heading that shows a star's name would need the same.
- **Hyphenation.** `hyphens: auto` works only in languages the browser has a
  dictionary for. Where it doesn't, long words need another way to wrap.
- **Direction.** The layout is left to right. A right-to-left language needs
  `dir` set beside `lang` in `src/hooks/usePageForView.js`, logical CSS properties, and a check
  of the canvas labels.

## 6. Tests

### Change these

| Test | Change |
|---|---|
| `tests/unit/i18n-family-address.test.js` | If the language uses `register`, add its quote marks and its familiar and formal words to `ADDRESS` (for Japanese, verb endings, in `tests/japanese-address.js`). It checks familiar speech at the family tier, and formal speech below it from NPCs who are formal. |
| `tests/unit/i18n-core.test.js` | Uses `nl-NL` as a language the game doesn't have, in two tests. Adding Dutch breaks both; use another code. |
| `tests/unit/tanaka-supply-runs.test.js` | Add the language's words for units and days to `WORDS`. The test fails until it has them. |
| `tests/unit/passenger-job-wording.test.js` | Add the language's words for passengers and for a delivery of goods to `WRONG`. The test fails until it has them. |
| `tests/unit/system-panel-region.test.jsx` | Add the region line to `GOODS`. The test fails until it has it. |
| `tests/unit/region-legend.test.jsx` | Add the legend's last entry to `LAST_ENTRY`. The test fails until it has it. |
| `tests/unit/station-3d-crash-notice.test.jsx` | Add a word of the language's crash notice to `NOTICE`. The test fails until it has it. |
| `tests/unit/danger-display-utils.test.js` | Add how the language writes a range of credits to `RANGE`. The test fails until it has it. |
| `tests/unit/i18n-captain-messages.test.js` | Add the language's word for the title to `TITLE`, and either what a feminine word ends in to `FEMININE`, if words agree with the player, or its words for men and for women to `GENDERED`. Add its bare words for a man and a woman to `MAN_OR_WOMAN`; if it has another way to say "captained", which is not a title, add that to the exemption in the test that uses the list. If it spells Vasquez in another script, add that to the test that looks for the name. Each test fails until it has its entry. The rest needs no change: the name is in the same lines as the English, once each and never beside a title, every NPC's first words differ for each form, and each form has its own gender. A new NPC needs an entry in `FIRST_LINES`. |
| `tests/unit/i18n-captain.test.js` | Add the title a captain with no name gets, for each form, to `TITLES`. The test fails until it has it. The rest covers how the name and form reach a message, and what storing, changing, and clearing them does, and needs no change (French and Spanish stand in for any language). |
| `tests/unit/i18n-core.test.js`, `tests/unit/passenger-names.test.js` | Each has a test that leaves out only Chinese and Japanese, and Russian too for the names. If the language puts no space between sentences, or spells passenger names its own way, leave it out there too. |

### Write these for the language

The translations have a test for each kind of mistake they made.
Write the ones that apply, before translating:

| Tests to copy | For the new language |
|---|---|
| `tests/unit/i18n-french-typography.test.js`, `tests/unit/i18n-german-typography.test.js`, `tests/unit/i18n-spanish-typography.test.js`, `tests/unit/i18n-brazilian-portuguese-typography.test.js`, `tests/unit/i18n-indonesian-typography.test.js`, `tests/unit/i18n-simplified-chinese-typography.test.js`, `tests/unit/i18n-japanese-typography.test.js`, `tests/unit/i18n-russian-typography.test.js` | Its quote marks, apostrophes, and spacing. Every language needs one. |
| `tests/unit/i18n-french-glossary.test.js`, `tests/unit/i18n-german-glossary.test.js`, `tests/unit/i18n-spanish-glossary.test.js`, `tests/unit/i18n-brazilian-portuguese-glossary.test.js`, `tests/unit/i18n-indonesian-glossary.test.js`, `tests/unit/i18n-simplified-chinese-glossary.test.js`, `tests/unit/i18n-japanese-glossary.test.js`, `tests/unit/i18n-russian-glossary.test.js` | Rejected translations of game terms, and names used where they'd need an article, a case, or an ending. Every language needs one; add a row each time a review finds a second word for a term. For a language in another script, copy the Chinese check for untranslated English too. |
| `tests/unit/i18n-french-player-gender.test.js`, `tests/unit/i18n-german-player-gender.test.js`, `tests/unit/i18n-spanish-player-gender.test.js`, `tests/unit/i18n-brazilian-portuguese-player-gender.test.js`, `tests/unit/i18n-indonesian-player-gender.test.js`, `tests/unit/i18n-russian-player-gender.test.js` | No line gives the player a gender by default, and a chosen form has the right one. `tests/captain-forms.js` reads a message as each captain gets it. `tests/player-lines.js` picks the lines that speak to or about the player. They cover Vasquez too, and so do the Chinese and Japanese glossary tests. The Japanese one also checks that the captain's own lines show no gender. |

The many `*-french.test.*` files in `tests/unit/` prove each screen reads its
text from the catalog. That holds for any language, so don't copy them. Test
only what the new language changes in code.

### Already cover every language

| Test | What it covers |
|---|---|
| `tests/unit/i18n-catalogs.test.js` | Syntax, placeholders, completeness, the type comment, that every plural has the forms the language needs, that no two codes share a language, that the folders match `LOCALES`, that the captain's own lines never choose by `register`, and that no line in its `BESIDE_COLON` list has a colon of its own. The list is kept by hand: add a line that shows a job title, or that the game puts beside a colon |
| `tests/unit/i18n-loading.test.js` | When a language is downloaded, and what happens when a download fails or the player switches again (French and Spanish stand in for any language) |
| `tests/unit/i18n-star-names.test.js` | No English star name in prose where the map has a translated one |
| `tests/unit/dialogue-tree-structure.test.js` | No fixed dialogue reply is over 400 characters, because a longer one pushes the choices off the screen. Shorten the translation |
| `tests/unit/station-panels-phone-fit.test.js` | An abbreviated distance unit has a no-break space before it, not an ordinary one. Six Finance labels (`finance.panel.outstanding`, `withholding`, `interest`, `nextInterest`, `coleAttention`, and `nextCheckIn`) are 20 characters or fewer; no word of `danger.distress.fuelCostLabel` is over 16 characters, and none of `endgame.credits.filmedOnLocation` is over 17. The rest of the file checks CSS |
| `tests/unit/dynamic-rumor.test.js` | The dockworker's tip names the good, not its English id |
| `tests/unit/save-text-free.test.js` | A save is the same whatever the language |
| `tests/unit/i18n-literal-locks.test.js` | No English, joining punctuation, or fixed-language formatting outside the catalogs |
| `tests/unit/i18n-key-types.test.js` | `tsc` rejects a key English doesn't have |
| `tests/unit/i18n-with-params.test.js` | How a conversation shares its form of address |
| `tests/unit/i18n-decimals.test.jsx` | Decimals go through ICU (French stands in for any language), and the system panel writes a distance as the HUD does in every language: `nav.distance` must match `nav.distanceLy`, down to the kind of space |
| `tests/unit/i18n-language-guide.test.js` | This guide names the files it should |

Seven of these read `LOCALES`, so they check a new language with no change:
`save-text-free.test.js`, `dialogue-tree-structure.test.js`,
`dynamic-rumor.test.js`, and
`i18n-decimals.test.jsx` directly, and
`i18n-catalogs.test.js`, `i18n-star-names.test.js`, and
`station-panels-phone-fit.test.js` through `tests/translations.js`. There is one
exception. The plural check in
`i18n-catalogs.test.js` has two lists to extend. `NO_MANY` holds the languages
whose `many` is only for whole millions (Spanish, French, and Portuguese, with
Italian ready). Only `achievement.trading_3.description` and
`achievement.trading_4.description` show one, as in "1 000 000 de crédits", and
another test there checks that they have the form. `SAME_FOR_ONE` holds the messages
that leave out `one` because their wording doesn't change. A test that lists
languages by hand misses the next one:
loop over `Object.keys(LOCALES)`.

`tests/setup.js` loads every language, then puts every test in English to start
with. Call `setLocale()` in a test to change it; it switches at once. A test that
calls `vi.resetModules()` gets a fresh copy with only English loaded.

## 7. What each planned language needs

Plural categories and formats below are from Node 22. "Form of address" means
the decision in section 2.

| | Plurals | 12345.6 | Main work |
|---|---|---|---|
| Georgian | `one`, `other` | 12 345,6 | Font, no capitals, cases |

### Georgian (`ka`)

- Font: most monospace fonts lack Georgian, and the browser then picks another
  one per letter. Choose one and add it to both font settings. If the game ships
  the font file, serve it from the game's own origin: the content security
  policy blocks others.
- **No capital letters in ordinary text.** JavaScript and CSS both convert to
  Mtavruli, a separate all-capitals alphabet that many fonts lack.
  `capitalizeFirst()` would put one Mtavruli letter at the start of a word, which
  is always wrong. It must do nothing in Georgian. For `text-transform:
  uppercase`, either check the font has Mtavruli or turn it off with `:lang(ka)`.
- Cases are endings on the noun, so `{system}` and `{good}` can't simply take
  one. Use a noun that takes the ending ("the system {system}").
- No grammatical gender, so the player needs no special care.
- Form of address: შენ and თქვენ fit the French data.
- Decide whether NPC, passenger, and star names are transliterated.
- Browsers are unlikely to hyphenate it. Check long words at 375 px.

## 8. Keeping this guide current

`tests/unit/i18n-language-guide.test.js` fails when:

- a file in `src/` or `css/`, or `vite.config.js`, starts using language code
  (names a translated catalog, picks a form of address, formats or sorts by
  language, capitalizes, sets the main font, or does something for one language
  only) and has no row in section 5's table;
- a file in that table no longer uses any;
- a new `tests/unit/i18n-*` test isn't named here;
- this guide names a file that no longer exists.

When it fails, don't only add the file name. Say what a new language has to
check there.

The test can't tell whether the words are still true, and it can't recognise a
new kind of assumption. So `CLAUDE.md` also asks for this guide to be updated in
the same change as anything that alters how text or languages are handled. If
that change has a pattern worth looking for, add it to `LANGUAGE_CODE` in the
test.
