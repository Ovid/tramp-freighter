# Agentic Code Review: ovid/normalize-languages

* **Date:** 2026-12-27 23:33:26
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/normalize-languages -> main
* **Commit:** 12e3db6ee5c1cb8a70d97263fefc237ffa9ad2c9
* **Files changed:** 51 | **Lines changed:** +902 / -342
* **Diff size category:** Large

## Executive Summary

The code is sound, and the fixes made since the review at 7cb3e1c0 hold up, with gaps in two of them. The most important finding is that Cole's favor offer can be the first thing he says to a captain, and it ignores the form of address in nearly every language, though the spec, the guide, and a test all say his messages are covered. The other findings are smaller: four greetings the same test leaves out, and four lines where choosing a form changes what is said. Confidence is high for the Important finding, which was reproduced with a real game.

## Critical Issues

None found.

## Important Issues

### [I1] Cole's favor offer can be his first words to a stranger, and it ignores the form
- **File:** `tests/unit/i18n-captain-messages.test.js:67-84` (`FIRST_LINES`). The text is `game.mission.cole.{cole_courier,cole_passenger,cole_intimidation}.offer` in `src/i18n/locales/*/game-npc.js` (en:25-30, de:24-29, es:26-31, fr:30-35, pt-BR:27-32, zh-Hans:25-30).
- **Bug class:** Logic
- **Bug:** Cole has three messages he can send before the captain meets him. Commit 799bb686 gave a form to two and missed this one.
  - Each loan from the Finance panel adds 8 heat, has no cooldown, and moves the checkpoint to day 7. A missed checkpoint adds 10. Five loans of 1,000 in a new game give heat 50 on day 7, the high tier, and a pending favor.
  - The offer then shows at the next dock where the job fits (chance 1.0, the highest dock priority). `time_debt_warning` needs day 30, and `cole_first_payment_hint` needs a payment.
  - 17 of the 18 lines read the same for every form. The exception is Spanish `cole_intimidation.offer` (*lo/la/le*).
- **Impact:** A player who chose a form and borrows heavily in the first week gets a first message from Cole that ignores the choice, in every language. The spec (line 11), docs/adding-a-language.md:372-375, notes/uat.md:167, and the test's comment all say otherwise. The `game-npc.js` lines are untouched, but the promise is this branch's, so the finding is in scope.
- **Suggested fix:** Add the three keys to `FIRST_LINES.cole_sol`, then add Cole's usual term of address to 17 lines, neutral unchanged:

  | | Insert | After: courier / passenger / intimidation |
  |---|---|---|
  | en | `, sir` / `, madam` | A small package / needs a ride / Nothing to carry |
  | de | `, mein Herr` / `, meine Dame`, only with *Sie* | Ein kleines Paket / braucht eine Mitfluggelegenheit / Nichts zu transportieren |
  | es | `, señor` / `, señora`, only with *usted* | Un paquete pequeño / necesita un viaje / (no change) |
  | fr | `, monsieur` / `, madame`, only with *vous* | Un petit colis / a besoin d’un transport / Accostez où je vous dis |
  | pt-BR | `, meu caro` / `, minha cara` | Um pacote pequeno / precisa de transporte / Nada para carregar |
  | zh-Hans | `，先生` / `，女士` | 一个小包裹 / 我有位朋友要搭船 / 什么都不用带 |

  The de, es, and fr passenger lines have no `register` choice yet and need one. `buildColeFavorOffer` already passes it. `game.mission.cole.mandatory` always follows an offer, so it needs no change.
- **Confidence:** High (86). Reproduced with a real `GameCoordinator`.
- **Found by:** Logic & Correctness (A, B), Error Handling & Edge Cases (A, B), Contract & Integration (B), Spec Compliance (A, B) (`claude-opus-5-6`)

## Suggestions

- **[S1]** Four of Cole's greetings are missing from `FIRST_LINES`, and each ignores the form in at least one language: `tests/unit/i18n-captain-messages.test.js:74-84`
- **[S2]** Portuguese Tanaka says "you are welcome here" only to captains who chose a form: `src/i18n/locales/pt-BR/dialogue-tanaka.js:200`
- **[S3]** Kowalski praises a different quality when a form is chosen: `src/i18n/locales/en/dialogue-station.js:226`; de:223; pt-BR:224; zh-Hans:204
- **[S4]** German Rusty makes a general remark about men or women: `src/i18n/locales/de/dialogue-traders.js:24`
- **[S5]** English Cole drops "my most reliable client" when a form is chosen: `src/i18n/locales/en/dialogue-cole.js:23`

### Details

#### [S1] Four of Cole's greetings are missing from `FIRST_LINES`
- **File:** `tests/unit/i18n-captain-messages.test.js:74-84`. The greetings are chosen in `src/game/data/dialogue/marcus-cole.js:31-66`.
- **Bug class:** Logic
- **Bug:** `getGreetingText` has 11 greetings and the test lists 7. His reputation rises with payments made in the Finance panel, so a captain he has never met can get the others:

  | Greeting | Ignores the form in | How a stranger reaches it |
  |---|---|---|
  | `heatLowNeutral` | fr | Repay 55,000 |
  | `heatLowWarm` | es | Clear the debt, then take one loan |
  | `heatMediumWarm` | all six | Clear the debt, then take three loans |
  | `heatLow` | es, fr, pt-BR | Hardly ever: reputation −50 or lower at low heat |

- **Impact:** The spec promises "each greeting his heat and debt can lead to". Unless the player pays and talks to him in the same docking, a message with forms comes first, which is why this is a Suggestion.
- **Suggested fix:** Add all four keys, which completes the set. Insert the same terms as in I1, formal register only in de, es, and fr:
  - `heatMediumWarm`: after "watching your numbers" and its equivalent in all six
  - `heatLowWarm`: es, after "mi cliente más fiable"
  - `heatLowNeutral`: fr, after "Vous êtes à l’heure"
  - `heatLow`: es after "aparecerse por aquí", fr after "vous montrer ici", pt-BR after "aparecer aqui"
- **Confidence:** High (88)
- **Found by:** Logic & Correctness (A, B), Error Handling & Edge Cases (B), Contract & Integration (A), Spec Compliance (A, B) (`claude-opus-5-6`)

#### [S2] Portuguese Tanaka welcomes only captains who chose a form
- **File:** `src/i18n/locales/pt-BR/dialogue-tanaka.js:200` (`dialogue.tanaka_barnards.hint.rep`)
- **Bug class:** Logic
- **Bug:** Neutral says "Continue vindo." The forms say "Continue me visitando. Você é bem-vindo/bem-vinda aqui." The guide (docs/adding-a-language.md:376-377) forbids "praise, advice, or fact that neutral lacks". The earlier review proposed this wording for its I4, so that fix was wrong.
- **Impact:** The reserved Tanaka is warmer to captains who chose a form, right after saying she doesn't know them well enough.
- **Suggested fix:** `Continue vindo{captainForm, select, masculine {, meu caro} feminine {, minha cara} other {}}. Chegaremos lá.`
- **Confidence:** Medium (74)
- **Found by:** Logic & Correctness (B), Contract & Integration (B), Spec Compliance (B), Language (pt-BR) (`claude-opus-5-6`)

#### [S3] Kowalski praises a different quality when a form is chosen
- **File:** `src/i18n/locales/en/dialogue-station.js:226`; `de/dialogue-station.js:223`; `pt-BR/dialogue-station.js:224`; `zh-Hans/dialogue-station.js:204` (`dialogue.kowalski_alpha_centauri.greeting.family`)
- **Bug class:** Spec Compliance
- **Bug:** Neutral praises professionalism. The forms praise keeping one's word ("a man/woman of your word"). Spanish and French keep "professional" in every form.
- **Impact:** The form changes the message, and Kowalski's running theme disappears.
- **Suggested fix:**
  - en: keep "a real professional" and end with `What do you need{captainForm, select, masculine {, sir} feminine {, ma'am} other {}}?`
  - de: keep "Du hast gezeigt, was Professionalität heißt" and use `Mit {captainForm, select, masculine {einem Händler wie dir} feminine {einer Händlerin wie dir} other {Leuten wie dir}} läuft diese Station besser.`
  - pt-BR: `Você provou que é um verdadeiro profissional` / `uma verdadeira profissional`
  - zh-Hans: keep 真正的行家 and end with `需要什么{captainForm, select, masculine {，先生} feminine {，女士} other {}}？`
- **Confidence:** High (82)
- **Found by:** Spec Compliance (B) (`claude-opus-5-6`)

#### [S4] German Rusty makes a general remark about men or women
- **File:** `src/i18n/locales/de/dialogue-traders.js:24` (`dialogue.rodriguez_procyon.greeting.friendly`)
- **Bug class:** Spec Compliance
- **Bug:** "Ich merk immer gleich, wenn eine Frau weiß, was sie tut" is about women in general, as if one who knows her job were worth noticing. English no longer says it, and 5257e646 fixed the same thing in `ship_care`.
- **Impact:** A compliment reads as a slight, only for players who chose a form.
- **Suggested fix:** `Na, da bist du ja{captainForm, select, masculine {, Chef} feminine {, Chefin} other {}}! … Ich merk immer gleich, wenn jemand weiß, was er tut.`
- **Confidence:** Medium (72)
- **Found by:** Spec Compliance (B), Language (de) (`claude-opus-5-6`)

#### [S5] English Cole drops "my most reliable client"
- **File:** `src/i18n/locales/en/dialogue-cole.js:23` (`dialogue.cole_sol.greeting.heatLowWarm`)
- **Bug class:** Logic
- **Bug:** Neutral says "my most reliable client". The forms say "the gentleman/lady who always pays", a different compliment. German, French, Portuguese, and Chinese keep the client in their forms.
- **Impact:** Small, but the English source is the outlier.
- **Suggested fix:** `Ah, my most reliable client{captainForm, select, masculine {, sir} feminine {, madam} other {}}.`
- **Confidence:** Medium (65)
- **Found by:** Logic & Correctness (B), Spec Compliance (B) (`claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 2, B: 3)
  - Error Handling & Edge Cases: findings (A: 1, B: 2)
  - Contract & Integration: findings (A: 1, B: 2)
  - Concurrency & State: findings (A: 0, B: 0)
  - Security: findings (A: 0); B `bailed: security no-boundary`
  - Spec Compliance: findings (A: 2, B: 6)
  - Language (de): findings (1). It read the entries this diff changed.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
  - Language (pt-BR): findings (1). It read the entries this diff changed.
  - Language (zh-Hans): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: `src/i18n/index.js`, `src/components`, tests, docs, and `notes/uat.md`. B: the locale catalogs. Reviewers read the diff and files from disk instead of having them in their prompts, and the verifier got the findings grouped by topic, not verbatim.
- **Scope:** the changed files. Adjacent files, listed because they call or test what changed: `src/game/game-dialogue.js`, `src/game/data/npc-data.js`, `src/game/data/narrative-events.js`, `src/game/data/cole-missions.js`, `src/game/data/dialogue/`, `src/game/state/managers/debt.js`, `src/game/state/managers/npc-favors.js`, `src/game/utils/npc-text.js`, `src/components/LanguageSelect.jsx`, `src/hooks/useLocale.js`, `src/i18n/locales/*/game-npc.js`, and `tests/unit/i18n-*.test.js`.
- **Raw findings:** 21 (before verification)
- **Verified findings:** 6 (1 important, 5 suggestions)
- **Filtered out:** 15: none rejected outright, all merged into the 6 (parts rejected are in `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/superpowers/specs/2026-12-27-form-of-address-every-language-design.md`, commit messages, branch name
- **Verifier warnings:** none
