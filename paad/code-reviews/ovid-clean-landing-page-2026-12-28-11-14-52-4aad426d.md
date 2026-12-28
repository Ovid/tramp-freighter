# Agentic Code Review: ovid/clean-landing-page

* **Date:** 2026-12-28 11:14:52
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/clean-landing-page -> main
* **Commit:** 4aad426d52ed2238d38dbe42932a8fd39d441bac
* **Files changed:** 85 | **Lines changed:** +557 / -793
* **Diff size category:** Large

## Executive Summary

The branch is in good shape: nothing Critical or Important was found, and there are ten Suggestions. The one to decide first is S1. A ship name typed in angle brackets, such as `<Bebop>`, is silently replaced by "Rocinante", although the branch means to refuse a name and never change it. Dropping the tag stripping fixes both S1 and S2.

Every finding was made and verified by `claude-opus-5-6`. The wording judgments are a language model's, not a native speaker's.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

**S1. A ship name made only of `<...>` is silently replaced by Rocinante**
- src/game/utils/ship-name.js:21 `readShipName`, called at src/features/title-screen/ShipNamingDialog.jsx:70
- Tags are stripped before the name is checked for being blank, so `<Bebop>` and `<3 Rosie >` count as blank. The game starts with a name the player didn't type and can't change, and no message says so. On main the dialog refused these names. Two property tests pin the new result on purpose, so this is partly a product decision.
- Fix: drop the tag stripping, so that the ship follows the captain's rule in full. React escapes the name, and no `innerHTML` is used in `src`. This also fixes S2. These must change with it: tests/unit/ship-manager.test.js:32, the tag cases in the default-name and sanitization property tests, and Requirement 48.4 and Property 57 in docs/specs/react-migration.
- Smaller fix: use the default only when `typed.trim() === ''`, and refuse the rest. It breaks the tag-only tests too, and needs a new message, because `components.captainName.invalid` speaks of hidden characters.
- Conf 70 (Medium). Bug class: Error Handling. Error Handling & Edge Cases (A and B).

**S2. A very long pasted ship name full of `<` freezes the tab**
- src/game/utils/ship-name.js:18 `readShipName`
- `/<[^>]*>/g` takes quadratic time on many `<` with no `>`. The field's `maxLength` used to bound the text. The branch removed it, and the stripping runs before the length check. In Node, 20,000 characters took 0.6 seconds and 50,000 took 3.5. Only the player's own tab is affected, and it is unlikely.
- Fix: S1's fix removes it. If the stripping stays, strip only up to the last `>`: `const end = typed.lastIndexOf('>') + 1;`, then `typed.slice(0, end).replace(/<[^>]*>/g, '') + typed.slice(end)`. Don't use `/<[^<>]*>/g`: it turns `<<b>x>` into `<x>`, which a property test can hit.
- Conf 72 (Medium). Bug class: Error Handling. Security (A), reclassified by the Verifier.

**S3. The language guide points to the wrong file for the input-method check**
- docs/adding-a-language.md:438
- It names `ShipNamingDialog.jsx` as an example of calling `isComposing()`. The branch moved that check to `src/components/NameField.jsx:70`. Someone who copies the dialog gets a field where Enter submits a half-typed Chinese or Japanese word.
- Fix: name `src/components/NameField.jsx` instead.
- Conf 92 (High). Bug class: Logic. Logic & Correctness (B), Contract & Integration (B).

**S4. The language guide says the name rule and its messages are only the captain's**
- docs/adding-a-language.md:418, :372
- `captain-name.js` now counts ship names too, and `components.captainName.tooLong` and `.invalid` appear under the ship's field. A new translation could say "Your captain's name is…" there. All seven catalogs are neutral today.
- Fix: at :418, write "a captain's or ship's name". At :372, add that `tooLong` and `invalid` also appear under the ship's name, so they must say only "that name". Renaming the keys isn't worth it.
- Conf 88 (High). Bug class: Logic. Logic & Correctness (B), Error Handling & Edge Cases (B), Spec Compliance (A and B).

**S5. The captain-name design still records decisions this branch reversed**
- docs/plans/2026-12-27-captain-name-design.md:120-121
- It says that a blank or tags-only ship name is refused, that "Serendipity" is a suggestion, and that the form of address is on the title screen. The document marks other superseded decisions with a "*Later*" note, so these read as current.
- Fix: add a "*Later (2026-12-28):*" note to each bullet, worded to match the decision on S1.
- Conf 80 (High). Bug class: Contract. Contract & Integration (A), Spec Compliance (A and B).

**S6. Eighteen characters don't always fit the phone HUD's line, as the comment says they do**
- src/game/constants/ship.js:8 `SHIP_CONFIG.MAX_NAME_LENGTH`
- Measured in headless Chrome on macOS, with the bar's CSS copied into a static page. An 18-letter Latin name is always cut at 320 px. At 375 px with ₡5,000 it fits beside "Fuel 45" and "Hull 95%" but is cut beside "Engine 45%" and "Life Sup 45%". It always fits at 430 px. Eighteen Chinese characters or emoji are cut at every width from 320 to 430 px. The effect is cosmetic: the name ends in an ellipsis, and the opened HUD shows it whole.
- Fix: correct the comment, for example `// Latin letters mostly fit the phone HUD's one line; wider ones are cut there and shown whole in the opened HUD`. Keep the number and the counting rule.
- Conf 72 (Medium). Bug class: Logic. Logic & Correctness (A), Error Handling & Edge Cases (A), Spec Compliance (A); measurement, orchestrator.

**S7. The German hint says the field, not the ship, is called Rocinante**
- src/i18n/locales/de/ui.js:48 `title.shipNaming.hint`
- English: "Optional, up to {max, number} characters. Leave blank to call it {name}."
- In "Bleibt das Feld leer, heißt es {name}.", the only noun "es" can refer to is "das Feld". "Heißt es" can also mean "it says".
- Fix: `Freiwillig, höchstens {max, number} Zeichen. Bleibt das Feld leer, heißt dein Schiff {name}.`
- Conf 70 (Medium). Bug class: Translation. Contract & Integration (B), Spec Compliance (B), Language (de).

**S8. The French hint leaves out what is left blank**
- src/i18n/locales/fr/ui.js:49 `title.shipNaming.hint`
- English: the same as S7. "Si vous laissez vide" needs an object. The short form is normal only as an instruction, as in the captain's hint. "Il" has nothing to refer to in the hint either.
- Fix: `Facultatif, {max, number} caractères au maximum. Si vous laissez ce champ vide, votre vaisseau s’appellera {name}.`
- Conf 66 (Medium). Bug class: Translation. Language (fr).

**S9. No test shows that the ship's name survives a refused captain's name**
- tests/unit/captain-settings.test.jsx:36, asserted at :81
- The test types "Rocinante", which is now also what a blank becomes, so it would pass even if the refusal cleared the ship's name.
- Fix: use a name that isn't the default, such as `Persephone`, in both places.
- Conf 74 (Medium). Bug class: Logic. Logic & Correctness (B).

**S10. The branch deleted the only tests of an invisible ship name**
- tests/property/ship-naming-default-name.property.test.jsx:35
- Main checked that U+200B, U+2800, and U+3164 are refused. They still are, but only "too long" is now tested for a ship.
- Fix: add `it.each(['\u200B', '\u2800', '\u3164', 'A\u202EB'])` to tests/unit/ship-naming-dialog.test.jsx, checking that `onSubmit` isn't called and that the alert speaks of hidden or control characters.
- Conf 72 (Medium). Bug class: Logic. Logic & Correctness (B), Error Handling & Edge Cases (B).

## Review Metadata

- **Agents dispatched:** 18 reviewers and one Verifier. The diff is over 500 lines, so each lens ran twice: A read the source and docs, B read the catalogs, the tests, and the language guide.
  - Logic & Correctness: A `findings (1)`, B `findings (4)`
  - Error Handling & Edge Cases: A `findings (2)`, B `findings (3)`
  - Contract & Integration: A `findings (2)`, B `findings (2)`
  - Concurrency & State: A `findings (0)`, B `bailed: no-surface`
  - Security: A `findings (1)`, B `bailed: no-boundary`
  - Spec Compliance: A `findings (3)`, B `findings (3)`
  - Language (de): `findings (1)`. It read the entries this diff changed.
  - Language (es): `findings (0)`. It read the entries this diff changed.
  - Language (fr): `findings (1)`. It read the entries this diff changed.
  - Language (id): `findings (0)`. It read the entries this diff changed.
  - Language (pt-BR): `findings (1)`. It read the entries this diff changed.
  - Language (zh-Hans): `findings (0)`. It read the entries this diff changed.
- **Scope:** the 85 changed files. Adjacent, as callers and callees of the changed code: src/App.jsx; src/components/ CaptainNameSetting, CaptainFormSelect, Modal, message-text, ime, first-click; src/features/sound/SoundModal.jsx; src/hooks/useFocusTrap.js; src/game/state/ save-structure.js, event-state-map.js, managers/initialization.js; src/game/utils/refusal.js; src/game/constants/game.js; src/i18n/index.js; and the screens that show the ship's name (HUD, phone HUD, ship status, cargo manifest).
- **How inputs were passed:** agents read the diff, the touched-lines map, and the files from disk. The Verifier got the findings condensed, with duplicates marked, and read the code at each one itself.
- **Raw findings:** 24
- **Verified findings:** 10
- **Filtered out:** 14: 11 merged into another finding and 3 rejected. See `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** the three commit messages, docs/plans/2026-12-27-captain-name-design.md, docs/superpowers/specs/2026-12-27-form-of-address-every-language-design.md, docs/adding-a-language.md, and the branch name
- **Checks run:** agents ran the related tests, `npm run typecheck`, and knip. All passed. `make all` was not run.
- **Verifier warnings:** none
