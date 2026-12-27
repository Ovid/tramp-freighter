# Agentic Code Review: ovid/normalize-languages

* **Date:** 2026-12-27 23:13:16
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/normalize-languages -> main
* **Commit:** 7cb3e1c0f9a241de8f6b7b221c72be4d6a3bb7b1
* **Files changed:** 41 | **Lines changed:** +446 / -284
* **Diff size category:** Large

## Executive Summary

The code is sound: no lens found a fault in how the choice is stored, shown, or kept out of saves and reputation claims, and neutral dialogue is unchanged in all six languages. The findings are about wording. The most important is that some masculine and feminine lines call the captain only "a man" or "a woman", against a rule this branch adds, and that Tanaka's real first words ignore the choice. Confidence is high for the Important findings.

## Critical Issues

None found.

## Important Issues

### [I1] Rusty's masculine and feminine wording turns "captain" into "a man" or "a woman"
- **File:line:** src/i18n/locales/en/dialogue-traders.js:27 and :57; src/i18n/locales/zh-Hans/dialogue-traders.js:47
- **Symbol:** `dialogue.rodriguez_procyon.greeting.friendly`, `dialogue.rodriguez_procyon.ship_care`
- **Bug class:** Logic
- **Bug:** Neutral says "a captain knows what they're doing", "A captain who respects their ship.", and 船长. The forms say "a man" / "a woman" and 男人 / 女人. docs/adding-a-language.md:376-378, added on this branch, forbids exactly this. Commit 7cb3e1c0 applied the rule only to the epilogue. The es and pt-BR `ship_care` lines keep the rank.
- **Impact:** Choosing a form costs the player their rank. No test catches it.
- **Fix:**
  - en:27: `when a captain knows what {captainForm, select, masculine {he's} feminine {she's} other {they're}} doing`
  - en:57: `A captain who respects {captainForm, select, masculine {his} feminine {her} other {their}} ship.`
  - zh-Hans:47: `这话我爱听{captainForm, select, masculine {，小伙子} feminine {，姑娘} other {}}！懂得尊重自己船的船长。…`
  - Optional: a test that no form option uses man/woman (男人/女人) where its `other` option has the title.
- **Confidence:** High (90)
- **Found by:** Logic-A, Logic-B, Error-B, Contract-B, Spec-A, Spec-B, Language (zh-Hans) (`claude-opus-5-6`)

### [I2] Tanaka's real first words ignore the form in all six languages, and the test checks a later line
- **File:line:** tests/unit/i18n-captain-messages.test.js:81. The text is `narrative.tanaka_intro.1` in src/i18n/locales/*/narrative.js. The same wrong statement is at notes/uat.md:167.
- **Symbol:** `FIRST_LINES`
- **Bug class:** Spec Compliance
- **Bug:**
  - The spec says the first thing every NPC says to a stranger differs by form, in every language.
  - Tanaka first speaks in the `tanaka_intro` event (src/game/data/narrative-events.js:1044-1090; `chance: 1.0`, critical priority, quest stage 0).
  - Only that event's choices set `tanaka_met`, which is also her `revealFlag` (npc-data.js:309). `hint.rep` therefore always comes after it.
  - No locale has a `captainForm` in the event.
- **Impact:** The spec's headline promise is false for the main-quest NPC. The test and the UAT note record it as true.
- **Fix:**
  - Add a form to `narrative.tanaka_intro.1` in all six catalogs:
    - en: `…if I'm not mistaken{captainForm, select, masculine {, sir} feminine {, madam} other {}}.`
    - de: `, mein Herr` / `, meine Dame`
    - fr: `, monsieur` / `, madame`
    - es: `, señor` / `, señora`
    - zh-Hans: `，先生` / `，女士`
    - pt-BR: `, meu caro` / `, minha cara` (the guide forbids *o senhor* and *a senhora* for the player)
  - Let `FIRST_LINES` hold full keys. Point Tanaka at `narrative.tanaka_intro.1`, and ideally keep `hint.rep` as well.
  - Correct the test comment and notes/uat.md:167.
- **Confidence:** High (86)
- **Found by:** Spec-A (`claude-opus-5-6`)

### [I3] The Chinese epilogue says "they remember you — he kept his word"
- **File:line:** src/i18n/locales/zh-Hans/story.js:69
- **Symbol:** `epilogue.reputation.remembered`
- **Bug class:** Logic
- **Bug:** Neutral uses a noun phrase in apposition (那个信守诺言…的商人). The forms start a new clause with 他 or 她. An unnamed captain reads 记得你——他信守诺言…你没有被遗忘 (you, he, you), so 他 seems to be somebody else. The forms also drop 商人 ("trader").
- **Impact:** Ending text is garbled for every unnamed captain who chose a form.
- **Fix:** masculine `{那位经商守信、在关键时刻伸出援手的先生。}`, feminine `{那位经商守信、在关键时刻伸出援手的女士。}`, `other` unchanged.
  - This keeps the trade and passes the current `GENDERED` lists.
  - The zh-Hans reviewer's 男商人/女商人 would fail that test unless both words were added to `GENDERED`.
- **Confidence:** High (90)
- **Found by:** Logic-B, Error-B, Spec-B, Language (zh-Hans) (`claude-opus-5-6`)

### [I4] Portuguese Tanaka drops the "keep visiting" instruction when a form is chosen
- **File:line:** src/i18n/locales/pt-BR/dialogue-tanaka.js:200
- **Symbol:** `dialogue.tanaka_barnards.hint.rep`
- **Bug class:** Logic
- **Bug:** Neutral says "Continue vindo." The forms say "Você é sempre bem-vindo/bem-vinda aqui." instead. en, de, fr, and zh-Hans keep the instruction and only add a term of address.
- **Impact:** This hint tells the player how to earn her trust, and players with a form lose that part. "Chegaremos lá" has nothing to follow from. "Always welcome" also clashes with "ainda não conheço você o bastante".
- **Fix:** `{captainForm, select, masculine {Continue me visitando. Você é bem-vindo aqui.} feminine {Continue me visitando. Você é bem-vinda aqui.} other {Continue vindo.}} Chegaremos lá.`
- **Confidence:** High (85)
- **Found by:** Logic-B, Error-B, Spec-B (part of its finding 5), Language (pt-BR) (`claude-opus-5-6`)

### [I5] The Chinese epilogue can be read as "in front of a freighter captain"
- **File:line:** src/i18n/locales/zh-Hans/story.js:79
- **Symbol:** `epilogue.reflection.neutral`
- **Bug class:** Translation
- **Bug:** The forms say 一个当着货船船长、做了该做之事的男人/女人. 当着 before a person normally means "in the presence of". English means "a man who captained a freighter".
- **Impact:** The last lines of the ending misread for players who chose a form.
- **Fix:** Replace 当着 with 身为 in both options: `一个身为货船船长、做了该做之事的男人` / `…的女人`.
- **Confidence:** High (82)
- **Found by:** Language (zh-Hans) (`claude-opus-5-6`)

## Suggestions

- **[S1]** First greetings replace "captain" with a casual term where English keeps the title: src/i18n/locales/de/dialogue-cole.js:194; src/i18n/locales/zh-Hans/dialogue-cole.js:185; src/i18n/locales/zh-Hans/dialogue-station.js:280; src/i18n/locales/zh-Hans/dialogue-traders.js:65
- **[S2]** German Whisper mixes "du" with "mein Herr" / "meine Dame" at the family tier: src/i18n/locales/de/dialogue-traders.js:217
- **[S3]** Whisper says "he" or "she" while talking to the captain: src/i18n/locales/en/dialogue-traders.js:317; src/i18n/locales/zh-Hans/dialogue-traders.js:262
- **[S4]** German Yumi pairs "Alter" with "Mädel": src/i18n/locales/de/dialogue-tanaka.js:257
- **[S5]** Wei Chen's "mister" and "miss" aren't equals: src/i18n/locales/en/dialogue-traders.js:105
- **[S6]** Chinese Lucky Liu calls feminine captains "elder sister": src/i18n/locales/zh-Hans/dialogue-station.js:276, 280, 290
- **[S7]** Chinese Zara replaces "ace" with "handsome" / "beautiful": src/i18n/locales/zh-Hans/dialogue-station.js:124 and :122
- **[S8]** The added German sentence breaks what "Die" refers to: src/i18n/locales/de/dialogue-tanaka.js:104
- **[S9]** Tanaka praises the captain only if they chose a form (en, de): src/i18n/locales/en/dialogue-tanaka.js:98; src/i18n/locales/de/dialogue-tanaka.js:104
- **[S10]** German "Endlich (mal) eine Frau…" turns praise into a remark about women: src/i18n/locales/de/dialogue-traders.js:56; src/i18n/locales/de/dialogue-tanaka.js:281
- **[S11]** Cole's first line can ignore the form if the player meets him late: tests/unit/i18n-captain-messages.test.js:72. The lines are chosen in src/game/data/dialogue/marcus-cole.js:31-66.
- **[S12]** Two older design docs still say only some languages offer the choice: docs/plans/2026-12-27-captain-name-design.md:121 and its "Forms per locale" table; docs/plans/2026-12-15-i18n-design.md:207-209
- **[S13]** The guide's list of Chinese terms omits two pairs the catalog uses: docs/adding-a-language.md:72 (zh-Hans cell)
- **[S14]** French Rusty calls the captain a merchant instead of a captain: src/i18n/locales/fr/dialogue-traders.js:32
- **[S15]** Spanish Yumi talks like a priest: src/i18n/locales/es/dialogue-tanaka.js:261

### Details

#### [S1] First greetings replace "captain" with a casual term where English keeps the title
- **File:line:** src/i18n/locales/de/dialogue-cole.js:194; src/i18n/locales/zh-Hans/dialogue-cole.js:185; src/i18n/locales/zh-Hans/dialogue-station.js:280; src/i18n/locales/zh-Hans/dialogue-traders.js:65
- **Symbol:** `dialogue.vasquez_epsilon.greeting.firstMeeting` (de, zh-Hans), `dialogue.liu_wolf359.greeting.neutral` (zh-Hans), `dialogue.rodriguez_procyon.ask_tip` (zh-Hans)
- **Bug class:** Logic
- **Bug:** English keeps "captain" in every form of the Vasquez and Liu lines. German swaps it for Kollege/Kollegin. Chinese swaps 船长 for 老弟/妹子 and 老兄/大姐. In `ask_tip`, English swaps "captain" for the equally respectful sir/ma'am, but Chinese swaps 船长 for 小伙子/姑娘 ("lad"/"girl").
- **Impact:** A player who chose a form is greeted by a stranger without their rank, and in Chinese with a junior term. The rule's second half names only "a man" and "a woman", so this breaks its first clause ("never costs the captain their rank"), not its literal example. That is why it is a Suggestion.
- **Fix:** Keep the title and add the term elsewhere in the line.
  - de:194: `Willkommen, Captain. Ich bin Vasquez. … Was kann ich für dich tun{captainForm, select, masculine {, Kollege} feminine {, Kollegin} other {}}?`
  - zh-Hans dialogue-cole:185: `欢迎，船长。我是巴斯克斯——以前也在这些星系跑货运。{captainForm, select, masculine {老弟，} feminine {妹子，} other {}}我能帮你什么？`
  - zh-Hans dialogue-station:280: `桌上又来了个玩家。问题是——{captainForm, select, masculine {老弟，} feminine {妹子，} other {}}你是来玩的，还是只在边上看热闹？你玩什么，船长？`
  - zh-Hans dialogue-traders:65: plain 船长 in the unnamed option, then `有句话{captainForm, select, masculine {，小伙子} feminine {，姑娘} other {}}，说不定以后…`. The reviewer's 船长，小伙子 puts two terms of address in a row.
  - All first lines still differ by form.
- **Confidence:** High (80)
- **Found by:** Logic-A, Logic-B, Spec-A, Spec-B, Language (de), Language (zh-Hans) (`claude-opus-5-6`)

#### [S2] German Whisper mixes "du" with "mein Herr" / "meine Dame" at the family tier
- **File:line:** src/i18n/locales/de/dialogue-traders.js:217
- **Symbol:** `dialogue.whisper_sirius.greeting.trusted`
- **Bug class:** Error Handling
- **Bug:** whisper.js:45 uses this greeting for every reputation from `TRUSTED_MIN` up. `formsOfAddress()` switches to `tu` at `FAMILY_MIN`. An unnamed captain with a form then reads "Ich habe dich erwartet, mein Herr."
- **Impact:** "Mein Herr" belongs with *Sie*, so it sounds mocking beside *du*.
- **Fix:** `…erwartet{captainNamed, select, yes {, {captainName}} other {{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}}}. Wir müssen reden.`
- **Confidence:** High (88)
- **Found by:** Error-B, Spec-B, Language (de) (`claude-opus-5-6`)

#### [S3] Whisper says "he" or "she" while talking to the captain
- **File:line:** src/i18n/locales/en/dialogue-traders.js:317; src/i18n/locales/zh-Hans/dialogue-traders.js:262
- **Symbol:** `dialogue.whisper_sirius.mixed_reputation_comment`
- **Bug class:** Logic
- **Bug:** The forms say "Some say he is a friend, others that he is an enemy." between "Your… complex reputation" and "that makes you very interesting." "He" has no antecedent. Chinese does the same with 他 and 她. The other four languages stay in the second person.
- **Impact:** The line seems to be about a third party, only for players who chose a form.
- **Fix:** Mark it as quoted speech.
  - en: `masculine {"He's a friend," some say. "He's an enemy," say others.} feminine {"She's a friend," some say. "She's an enemy," say others.}`
  - zh-Hans: `masculine {有人说：“他是朋友。”也有人说：“他是敌人。”}`, and the same with 她
- **Confidence:** Medium (76)
- **Found by:** Logic-B, Error-B, Language (zh-Hans) (`claude-opus-5-6`)

#### [S4] German Yumi pairs "Alter" with "Mädel"
- **File:line:** src/i18n/locales/de/dialogue-tanaka.js:257
- **Symbol:** `dialogue.yumi_delta_pavonis.greeting.line.round0`
- **Bug class:** Logic
- **Bug:** "Alter" is ageless slang between peers. "Mädel" means "girl" and talks down. The spec requires equal warmth, respect, and age.
- **Impact:** Her first line treats the two forms unequally.
- **Fix:** Change "Alter, du" to `Junge, du`, so it pairs with `Mädel, du` as the same kind of exclamation at the same age. In `GENDERED.de.masculine` (test line 57), replace `Alter` with `Junge`. If the user prefers no word that implies youth, "Großer, du" / "Große, du" matches the French *Mon grand / Ma grande*.
- **Confidence:** Medium (72)
- **Found by:** Logic-B, Spec-A, Spec-B, Language (de) (`claude-opus-5-6`)

#### [S5] Wei Chen's "mister" and "miss" aren't equals
- **File:line:** src/i18n/locales/en/dialogue-traders.js:105
- **Symbol:** `dialogue.chen_barnards.greeting.neutral`
- **Bug class:** Spec Compliance
- **Bug:** "Miss" marks a young or unmarried woman. "Mister" marks neither.
- **Impact:** This is Chen's first line to a stranger, so the inequality is easy to notice.
- **Fix:** `What you need{captainForm, select, masculine {, sir} feminine {, ma'am} other {}}?` The word lists already include both. `mister` and `miss` can then leave `GENDERED.en`.
- **Confidence:** Medium (72)
- **Found by:** Spec-A, Spec-B (`claude-opus-5-6`)

#### [S6] Chinese Lucky Liu calls feminine captains "elder sister"
- **File:line:** src/i18n/locales/zh-Hans/dialogue-station.js:276, 280, 290
- **Symbol:** `dialogue.liu_wolf359.greeting.friendly`, `dialogue.liu_wolf359.greeting.neutral`, `dialogue.liu_wolf359.repay_loan`
- **Bug class:** Translation
- **Bug:** 老兄 is an ageless "buddy", but 大姐 addresses an older woman. He also calls the captain 年轻人 ("young person") in `right_moment`.
- **Impact:** The forms aren't equal in age, and the feminine one contradicts his own voice.
- **Fix:** Use 老弟 / 妹子 in all three lines. For 280, use the S1 wording, which also keeps 船长. Update the zh-Hans cell at docs/adding-a-language.md:72 (see S13).
- **Confidence:** High (80)
- **Found by:** Language (zh-Hans) (`claude-opus-5-6`)

#### [S7] Chinese Zara replaces "ace" with "handsome" / "beautiful"
- **File:line:** src/i18n/locales/zh-Hans/dialogue-station.js:124 and :122
- **Symbol:** `dialogue.osman_luyten.greeting.trusted`, `dialogue.osman_luyten.greeting.family`
- **Bug class:** Translation
- **Bug:** At 124, neutral praises skill (高手) right after 你是真上手了. The forms swap that for 帅哥/美女, while English keeps status with "boss man/boss lady". At 122, English says "brother/sister", but Chinese uses a vendor's address for strangers just before 自家人 ("family").
- **Impact:** Players who chose a form lose praise for skill and get a remark on looks. At the family tier the greeting is cooler than neutral's 搭档.
- **Fix:** The reviewer's 哥们儿/姐们儿 won't do. The guide bans 哥们, and tests/unit/i18n-simplified-chinese-glossary.test.js:39 fails on it. Use these instead:
  - 124: `哎哟{captainForm, select, masculine {，帅哥} feminine {，美女} other {}}！瞧瞧谁回来了。…今天打算怎么干，高手？`
  - 122: 老弟 / 妹子 in the unnamed options, with 搭档 unchanged
- **Confidence:** Medium (72)
- **Found by:** Language (zh-Hans) (`claude-opus-5-6`)

#### [S8] The added German sentence breaks what "Die" refers to
- **File:line:** src/i18n/locales/de/dialogue-tanaka.js:104
- **Symbol:** `dialogue.tanaka_barnards.mission_2_complete`
- **Bug class:** Translation
- **Bug:** In neutral, "Die haben Sie sich verdient" follows "die verbesserten Sensoren". The forms put "Sie sind eine Frau, die Wort hält." in between, so "Die" can read as the woman. After "ein Mann" it refers to nothing nearby.
- **Impact:** The sentence reads wrong for both forms.
- **Fix:** The S9 fix removes the cause. If the added sentence stays, end each form option with `Das ` and give `other` `Die `, followed by the shared `{register, select, tu {hast du dir} other {haben Sie sich}} verdient.`
- **Confidence:** Medium (76)
- **Found by:** Language (de) (`claude-opus-5-6`)

#### [S9] Tanaka praises the captain only if they chose a form (en, de)
- **File:line:** src/i18n/locales/en/dialogue-tanaka.js:98; src/i18n/locales/de/dialogue-tanaka.js:104
- **Symbol:** `dialogue.tanaka_barnards.mission_2_complete`
- **Bug class:** Spec Compliance
- **Bug:** The forms add "You are a man/woman of your word." and neutral has nothing in its place. The spec says a form changes how the captain is spoken to, never what they are thought capable of. Compare Kowalski's family greeting, where neutral gets equal praise ("a real professional").
- **Impact:** Players on the default form miss a compliment.
- **Fix:** Neutral can't change, so use a term of address, as zh-Hans does.
  - en: `You have earned this{captainForm, select, masculine {, sir} feminine {, madam} other {}}.`
  - de: `Die {register, select, tu {hast du dir verdient} other {haben Sie sich verdient{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}.` The `register` guard avoids repeating S2.
- **Confidence:** Medium (66)
- **Found by:** Spec-B (part of its finding 5) (`claude-opus-5-6`)

#### [S10] German "Endlich (mal) eine Frau…" turns praise into a remark about women
- **File:line:** src/i18n/locales/de/dialogue-traders.js:56; src/i18n/locales/de/dialogue-tanaka.js:281
- **Symbol:** `dialogue.rodriguez_procyon.ship_care`, `dialogue.faction.karma.veryBad.chaotic`
- **Bug class:** Translation
- **Bug:** "Endlich mal jemand" is harmless. "Endlich mal eine Frau mit Respekt vorm eigenen Schiff" and "Endlich eine Frau, die weiß, …" imply that women usually lack it. The masculine says the same of men. The English has no "finally".
- **Impact:** A compliment reads as a slight, only for players who chose a form.
- **Fix:**
  - 56: `{captainForm, select, masculine {Ein Mann mit Respekt vorm eigenen Schiff.} feminine {Eine Frau mit Respekt vorm eigenen Schiff.} other {Endlich mal jemand mit Respekt vorm eigenen Schiff.}}`
  - 281: `' {captainForm, select, masculine {Das ist ein Mann, der weiß} feminine {Das ist eine Frau, die weiß} other {Endlich jemand, der weiß}}, wie der Sektor wirklich läuft.'`
- **Confidence:** Medium (70)
- **Found by:** Language (de) (`claude-opus-5-6`)

#### [S11] Cole's first line can ignore the form if the player meets him late
- **File:line:** tests/unit/i18n-captain-messages.test.js:72. The lines are chosen in src/game/data/dialogue/marcus-cole.js:31-66.
- **Symbol:** `FIRST_LINES`
- **Bug class:** Spec Compliance
- **Bug:** The greeting depends on heat and debt, and both change without meeting him. Heat starts at 0, a missed checkpoint adds 10, a loan adds at least 8, and the low tier ends at 20. `heatMedium`, `heatMediumNeutral`, `heatHighNeutral`, `heatCritical`, and `debtCleared` have no `captainForm` in any catalog. `heatHigh` has one in only one of the six (French, per Spec-A).
- **Impact:** The spec's "first thing every NPC says to a stranger" fails for a player who borrows or skips payments first.
- **Fix:** Add a term of address to those greetings and to `heatMediumWarm`. For example, en `heatMedium`: `I notice everything{captainForm, select, masculine {, sir} feminine {, madam} other {}}.` In de, es, and fr, put the term only in the formal `register` option, because heat can rise at the family tier too. Let `FIRST_LINES` hold a list of possible first lines per NPC. Otherwise, narrow the spec to "in a new game".
- **Confidence:** Medium (72), traced by reading and not played
- **Found by:** Spec-A (`claude-opus-5-6`)

#### [S12] Two older design docs still say only some languages offer the choice
- **File:line:** docs/plans/2026-12-27-captain-name-design.md:121 and its "Forms per locale" table; docs/plans/2026-12-15-i18n-design.md:207-209
- **Symbol:** `<file-scope>`
- **Bug class:** Spec Compliance
- **Scope:** The lines are untouched, but this branch made them false, so I promoted the finding to in-scope.
- **Bug:** They say the control "appears only for a language that declares forms" and list en, de, and zh-Hans as "neutral only". The new spec doesn't say it replaces them.
- **Impact:** Two designs with the same date contradict each other.
- **Fix:** Add a one-line "*Later (2026-12-27):*" note to each, the convention the i18n design already uses, linking to docs/superpowers/specs/2026-12-27-form-of-address-every-language-design.md.
- **Confidence:** Medium (75)
- **Found by:** Spec-A (`claude-opus-5-6`)

#### [S13] The guide's list of Chinese terms omits two pairs the catalog uses
- **File:line:** docs/adding-a-language.md:72 (zh-Hans cell)
- **Symbol:** `<file-scope>`
- **Bug class:** Contract
- **Bug:** The cell lists five pairs. The catalog also uses 小伙子/姑娘 (Rusty) and 大哥/大姐 (Yumi), and `GENDERED` accepts both.
- **Impact:** A later translator would take those lines for mistakes.
- **Fix:** Add 小伙子 and 姑娘 for Rusty, and 大哥 and 大姐 for Yumi. If S6 is applied, remove "老兄 and 大姐" from the list.
- **Confidence:** Medium (60)
- **Found by:** Contract-B (`claude-opus-5-6`)

#### [S14] French Rusty calls the captain a merchant instead of a captain
- **File:line:** src/i18n/locales/fr/dialogue-traders.js:32
- **Symbol:** `dialogue.rodriguez_procyon.greeting.neutral`
- **Bug class:** Translation
- **Bug:** English says "another captain" in every form. French neutral says "encore un équipage" to avoid gender, but the forms say "encore un marchand / une marchande". The guide allows an article with « capitaine » inside a form option. es and pt-BR keep the rank here.
- **Impact:** The rank is lost in the forms, where French can show it.
- **Fix:** `masculine {encore un capitaine} feminine {encore une capitaine}`, `other` unchanged.
- **Confidence:** Medium (75)
- **Found by:** Language (fr) (`claude-opus-5-6`)

#### [S15] Spanish Yumi talks like a priest
- **File:line:** src/i18n/locales/es/dialogue-tanaka.js:261
- **Symbol:** `dialogue.yumi_delta_pavonis.greeting.line.round0`
- **Bug class:** Translation
- **Bug:** English "Dude" / "Girl" is slang between peers. "Hijo mío / Hija mía" is how a parent or priest speaks, and Father Okonkwo uses it at es/dialogue-cole.js:169.
- **Impact:** A sarcastic character opens in another character's voice, only for players who chose a form.
- **Fix:** `masculine {Amigo, ¿sigues} feminine {Amiga, ¿sigues} other {¿Sigues}`
- **Confidence:** Medium (62). Some Latin American speakers do use "hijo mío" for mild exasperation.
- **Found by:** Language (es) (`claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 1, B: 6)
  - Error Handling & Edge Cases: findings (A: 0, B: 5)
  - Contract & Integration: findings (A: 0, B: 2)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: findings (A: 0); B `bailed: security no-boundary`
  - Spec Compliance: findings (A: 6, B: 6)
  - Language (de): findings (6). It read the entries this diff changed.
  - Language (es): findings (1). It read the entries this diff changed.
  - Language (fr): findings (2). It read the entries this diff changed.
  - Language (pt-BR): findings (2). It read the entries this diff changed.
  - Language (zh-Hans): findings (9). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: `src/i18n/index.js`, `src/components`, tests, docs, and `notes/uat.md`. B: the locale catalogs. Reviewers read the diff and files from disk instead of having them in their prompts.
- **Scope:** the changed files. Adjacent files, listed because they call or test the changed functions: `src/game/game-dialogue.js`, `src/game/utils/npc-text.js`, `src/game/state/save-structure.js`, `src/game/state/save-migrations.js`, and the tests `tanaka-french`, `i18n-with-params`, `captain-name-state`, `refusal-params-follow-language`, and `i18n-language-guide`.
- **Raw findings:** 46 (before verification)
- **Verified findings:** 20 (5 important, 15 suggestions)
- **Filtered out:** 26: 7 rejected, and the other 39 merged into 20 (see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** the user's request, `docs/superpowers/specs/2026-12-27-form-of-address-every-language-design.md`, commit messages, branch name
- **Verifier warnings:** none
