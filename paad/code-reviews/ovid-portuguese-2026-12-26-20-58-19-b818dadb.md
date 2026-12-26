# Agentic Code Review: ovid/portuguese

* **Date:** 2026-12-26 20:58:19
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/portuguese -> main
* **Commit:** b818dadb323ff051f5be69d055c296473232f140
* **Files changed:** 78 | **Lines changed:** +5063 / -78
* **Diff size category:** Large

## Executive Summary

The branch is in good shape: there are no critical issues, and no bugs in the game code or layout changes. The one important finding is a story event whose Portuguese text calls the passenger "ele" beside a portrait of a woman. The other 11 are suggestions: five wording fixes, and six gaps in tests that pass today. Confidence is high in the first two findings and medium in the rest.

This is the second review of the branch. It covers the whole branch again, including the fixes made after the review of `71bb204a`.

## Critical Issues

None found.

## Important Issues

### [I1] The wealthy passenger is "ele", but her portrait shows a woman
- **File:** `src/i18n/locales/pt-BR/narrative.js:164-165` (`narrative.passenger_wealthy_tip.0`, `.1`), and more weakly `:155` (`narrative.passenger_complaint_comfort.0`)
- **Bug:** The text is "Seu passageiro rico ficou impressionado com o serviço. Ele oferece uma gorjeta generosa." The event always shows `narrative/passenger_wealthy` (`src/game/data/narrative-events.js:913`), a silver-haired woman with pearls. `docs/extra-npcs.md:286` gives her pronouns as she/her. The English says "They offer". The masculine is fine for a passenger nobody sees, but this one is on screen.
  - At `:155` the portrait follows the passenger aboard, and two of the five types are women: refugee and wealthy. A generic masculine is easier to defend there, so confidence is medium for that line.
- **Impact:** Every time the tip event shows, the text contradicts the picture beside it.
- **Suggested fix:**
  - `.0`: `'Sua passageira rica ficou impressionada com o serviço.'`
  - `.1`: `'Ela oferece uma gorjeta generosa.'`
  - `:155`: `'Quem viaja com você reclama do aperto na cabine.'`, which fits every passenger type
- **Note:** The last review rejected a different claim about `:165`, that "Ele" genders a random passenger. It didn't consider the portrait.
- **Bug class:** Contract
- **Confidence:** High
- **Found by:** Contract & Integration B (`claude-opus-5-6`)

## Suggestions

All found by `claude-opus-5-6`. Catalog paths are under `src/i18n/locales/`. Entries marked † have code under "Exact fixes".

Wording:

- **[S1]** † `pt-BR/finance.js:34` (`finance.panel.earlyRepaymentFee`): "Quitação antecipada" means paying the whole debt off early, as "Dívida quitada!" does elsewhere, but any payment within the early window carries the fee (`src/game/state/managers/debt.js:268-286`). Each payment button does show its own fee. Fix: `'Pagamento antecipado: há uma taxa de processamento de {percent, number}%.'` Bug class: Contract. High. Contract & Integration B, Language (pt-BR).
- **[S2]** `pt-BR/dialogue-tanaka.js:210` (`dialogue.tanaka_barnards.research_supply.line.low2`): for "faster than I projected", "do que projetei" reads as "than I designed", the sense Tanaka uses in "Eu projetei esse propulsor". Fix: `mais rápido do que eu previa.”` in place of `mais rápido do que projetei.”` Bug class: Translation. Medium. Language (pt-BR).
- **[S3]** `pt-BR/danger.js:428` (`danger.pirate.medicineChanceLabel`): "Compaixão pelos medicamentos:" is compassion *for* the medicines. The label is the chance that pirates relent because medicine is aboard. Fix: `'Compaixão (medicamentos):'`, as in Spanish and French. Bug class: Translation. Medium. Language (pt-BR).
- **[S4]** † `pt-BR/dialogue-traders.js:268` (`dialogue.whisper_sirius.intel_details.friendly`): "Análises de mercado" is "informações de mercado" everywhere else; `4e447de1` unified the term and missed this line. Fix: begin it `Informações de mercado, manifestos de carga, tendências de preços.` Bug class: Translation. Medium. Language (pt-BR).
- **[S5]** `pt-BR/npcs.js:12` (`npc.chen_barnards.tip.1`): "Sol e Alfa Centauri cobram caro" uses bare "Sol" as a place. The guide (`docs/adding-a-language.md:69`) says "a Estação Sol" or "o sistema Sol". Fix: `Estação Sol e Alfa Centauri cobram caro.`, which keeps Chen's dropped article. Bug class: Spec Compliance. Medium. Spec Compliance B.

Tests (no text on screen is wrong because of these):

- **[S6]** † `tests/unit/i18n-brazilian-portuguese-player-gender.test.js:79-81`: the guide says this test covers Vasquez, but it checks only an article before the name. "Vasquez parece cansado", and "Obrigado" or "Estou aposentado" said by Vasquez, all pass. Bug class: Spec Compliance. Medium. Spec Compliance B.
- **[S7]** † the same file, `:17-33`: the test flags ordinary neutral sentences, such as "Você está na estação." and "Está tudo certo." The way out, `ALLOWED`, turns off the whole check for that message. Bug class: Logic. Medium. Logic & Correctness B.
- **[S8]** † the same file, `:35-38`: "Você está ficando cansado" and "Você está sendo procurado" pass, because the gerund is captured and discarded and the next word is never read. Bug class: Logic. Medium. Logic & Correctness B, Error Handling B.
- **[S9]** `tests/unit/outcome-taken-costs.test.js:74-85`: "reports from a worn ship what the preview promised, and takes it all" would pass even if the ship lost the *rounded* amount. With hull 18.5, deducting 19 gives -0.5, which the ship clamps to 0. Fix: change `18.5` to `18.4`, and both `toBe(19)` to `toBe(18)`; a rounded deduction would then leave 0.4. Bug class: Logic. Medium. Logic & Correctness A.
- **[S10]** † `tests/unit/station-panels-phone-fit.test.js:272-273`: "a distance never breaks before its unit" checks only for an ordinary space before an abbreviated unit. It can never fail for Chinese, which has no space there, or for "20 anos-luz". The guide promises only the abbreviated case, so the fix is the name, not the text. Bug class: Logic. Medium. Logic & Correctness A, Error Handling A, Spec Compliance A.
- **[S11]** † `tests/unit/i18n-core.test.js:135`, `tests/unit/passenger-names.test.js:31-32`, and `tests/unit/region-legend.test.jsx:36`: this branch added `pt-BR` to these lists by hand. None fails when a language is missing, and the guide's "Change these" table doesn't name them for that, so German would be skipped without notice. Bug class: Spec Compliance. Medium. Spec Compliance A.

### Exact fixes

None of these has been made in the repository. The verifier ran S6, S7, and S8 together in a scratch copy of the test: the current catalog gives no hits, the neutral sentences pass, and the gendered ones are caught. It also ran the S1 and S4 patterns, and each matches only the message it is for. The wording fixes, S9, S10, and S11 were checked by reading, so run the three Portuguese tests after editing.

**S1 and S4**, rows for `REJECTED` in `tests/unit/i18n-brazilian-portuguese-glossary.test.js`. The first is new, and the second replaces the "inteligência de mercado" row:

```js
[/quitaç(?:ão|ões) antecipad/iu, 'pagamento antecipado (early repayment: the fee is on any payment)'],
[/(?:inteligência|análises?) de mercado/iu, 'informações de mercado (market intelligence)'],
```

**S6**, in the player-gender test:

```js
// After BY_PLAYER. Vasquez's own lines, held to the same rule as the player's
const VASQUEZ_KEY = /^(?:dialogue|npc)\.vasquez_epsilon\./;
const ABOUT_VASQUEZ = after(`Vasquez (?:${STATE})`);

// New third parameter
function playerGenderProblems(message, isPlayerLine, isVasquezLine = false) {

// Before ...(text.match(VASQUEZ) ?? [])
...(isVasquezLine && !isPlayerLine
  ? [...agreeing(BY_PLAYER, text), ...(text.match(THANKS) ?? [])]
  : []),
...agreeing(ABOUT_VASQUEZ, text),

// New test
it('catches Vasquez giving Vasquez a gender', () => {
  expect(
    playerGenderProblems('Estou aposentado há anos.', false, true)
  ).toEqual(['Estou aposentado']);
});
```

- Pass `VASQUEZ_KEY.test(key)` as the third argument in "holds in every message" and "allows only lines that still need it".
- Add the "catches" row `['Vasquez parece cansado.', 'Vasquez parece cansado']`.
- Change the comment at `:79` to `// An article would give Vasquez a gender`.
- "Ele se inclina" stays uncaught: in these lines a pronoun is usually Tanaka's.

**S7:** add `'abaixo', 'acima', 'ao', 'aos', 'da', 'das', 'do', 'dos', 'melhor', 'na', 'no', 'numa', 'perto', 'pessoa', 'tudo'` to `NOT_AGREEING`. Add `'Você está na estação. Está tudo certo. Você é uma pessoa confiável.'` and `'Quando estiver no sistema Sol, atraque.'` to "accepts wording with no gender".

**S8:** in `ADVERBS`, add `ficando|sendo` after `realmente`. Change the comment at `:35` to say that `ADVERBS` skips those two, because the word after them agrees. Add the "catches" row `['Você está ficando cansado.', 'Você está ficando cansado']`.

**S10:**

```js
// A spelled-out unit may wrap like any other words. Chinese has no space
// here, and its lines may break between any two characters.
it.each(Object.entries({ en: EN, ...TRANSLATIONS }))(
  '%s: no ordinary space comes before an abbreviated distance unit',
```

**S11:**

- `i18n-core.test.js`: import `LOCALES`, and loop over `Object.keys(LOCALES).filter((l) => l !== 'zh-Hans')`.
- `passenger-names.test.js`: use the same loop, and name the test "reads the same in every language but Chinese". A language that differs then fails until someone excepts it.
- `region-legend.test.jsx`: its expected text can't come from a loop, so add this row to the guide's "Change these" table: `` | `tests/unit/region-legend.test.jsx` | Add a row with the legend's last entry. Nothing fails without it. | ``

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
- **[OOSS1]** `es/narrative.js:162` and `fr/narrative.js:184` (`narrative.passenger_wealthy_tip.0`) — backlog id: `0a77aeac` — the milder form of I1: "tu pasajero adinerado" and "votre riche passager" are masculine beside the same portrait, though neither uses a pronoun. Fix: `'Tu servicio impresiona a tu pasajera adinerada.'` and `'Votre service impressionne votre riche passagère.'` Bug class: Contract. Medium. Noted by the Verifier while checking I1, and confirmed by the orchestrator (`claude-opus-5-6`). Backlog status: new. Also in `docs/backlog.md`; remove both entries when it is fixed.

## Review Metadata

- **Agents dispatched:**
  - Logic & Correctness: findings (A: 2, B: 2)
  - Error Handling & Edge Cases: findings (A: 1, B: 1)
  - Contract & Integration: findings (A: 0, B: 2)
  - Concurrency & State: A: findings (0); B: bailed: no-surface
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (A: 2, B: 3)
  - Language (pt-BR): findings (5). The whole catalog is new on this branch, so it read every message.
  - Language (es): findings (0). It read the entries this diff changed.
  - Language (fr): findings (0). It read the entries this diff changed.
  - Language (zh-Hans): findings (0). It read the entries this diff changed.
- **Partitioning:** Large diff, so each lens ran twice. A: everything but the Portuguese catalogs and their three tests. B: those catalogs and tests. Reviewers read the diff from files instead of having it in their prompts, and were told not to read earlier reports or the discard log.
- **Scope:** the changed files, except those under `paad/`, plus these adjacent files, which call the changed code or are called by it: `game-coordinator.js`, `danger.js` (manager), `taken-costs.js`, `encounter-outcome-display.js`, `useEncounterOrchestration.js`, `InspectionPanel.jsx`, `MechanicalFailurePanel.jsx`, `PirateEncounterPanel.jsx`, `CombatPanel.jsx`, `OutcomePanel.jsx`, the CSS modules that use `--panel-width-*`, `SystemPanel.jsx`, `StationMenu.jsx`, `LocationDisplay.jsx`, `CargoManifestPanel.jsx`, `InfoBrokerPanel.jsx`, `RefuelPanel.jsx`, `RegionLegend.jsx`, `LanguageSelect.jsx`, `tests/translations.js`, `tests/player-lines.js`, `tests/message-texts.js`, `tests/setup.js`, and the Spanish, French, and Chinese tests the new ones follow.
- **Tests run:** one reviewer ran the full `npm test` (919 files, 10,114 tests) and `npm run typecheck`; both passed. `make all` was not run, and no layout was checked in a browser.
- **Raw findings:** 18 (before verification)
- **Verified findings:** 12 (after verification)
- **Filtered out:** 6 (2 rejected and 4 merged as duplicates; see `paad/logs/agentic-review.md`)
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1), noted during verification and so not among the 18
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** `CLAUDE.md`, `DEVELOPMENT.md`, `docs/adding-a-language.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** commit messages, branch name, `docs/adding-a-language.md`, `docs/plans/2026-12-15-i18n-design.md`
- **Verifier warnings:** none
