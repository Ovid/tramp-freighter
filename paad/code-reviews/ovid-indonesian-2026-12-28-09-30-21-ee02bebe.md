# Agentic Code Review: ovid/indonesian

* **Date:** 2026-12-28 09:30:21
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/indonesian -> main
* **Commit:** ee02bebe714afa563d2acd87464b56dcff48d57c
* **Files changed:** 80 | **Lines changed:** +4857 / -65
* **Diff size category:** Large

## Executive Summary

This is the second review of the branch. It found nothing Critical or Important, and every reworded line from the first review holds up. Thirteen Suggestions remain: nine in the Indonesian text, three gaps in the tests, and one wrong statement in the language guide. The one players will meet most often is S1, a double colon in the notice for every failed cargo or passenger job. The wording findings are the judgment of a language model, not of a native speaker.

Paths without a folder are in `src/i18n/locales/id/`. Every finding was made and verified by `claude-opus-5-6`.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

**S1. Failed-job notices put a second colon after a title that already has one**
- station.js:21 `station.jobFailed.cargoLost`, :22 `.kidnapped`, :24 `.late`
- `StationMenu.jsx` passes in the job's title, which already has a colon, so the player reads "Angkutan Kargo: Gandum ke Sirius: kargonya hilang." English and the other five languages use a dash.
- Fix: `{title}. Kargonya hilang.` / `{title}. Penumpangmu diculik perompak.` / `{title}. Tenggatnya sudah lewat (tujuan: {destination}).`
- Conf 66 (Medium). Bug class: Contract. Contract & Integration (B).

**S2. The market event banner has two colons in a row**
- narrative.js:262 `event.mining_strike.description`, :264 `event.medical_emergency.description`
- `TradePanel.jsx` prints the event's name and a colon first: "Darurat Medis: Wabah: obat-obatan sangat dibutuhkan".
- Fix: `Pekerja mogok sehingga bijih logam dan tritium langka` / `Wabah membuat obat-obatan sangat dibutuhkan`
- Conf 66 (Medium). Bug class: Contract. Contract & Integration (B).

**S3. The pirate-crew row reads "Awak Perompak: Kuat: −N%"**
- game-encounters.js:9 `game.combat.modifier.crew`. The panels add a colon after the name (`danger.label`).
- Fix: `{tier, select, weak {Awak Perompak Lemah} moderate {Awak Perompak Sedang} strong {Awak Perompak Kuat} other {Awak Perompak Berbahaya}}`
- Conf 66 (Medium). Bug class: Contract. Contract & Integration (B).

**S4. Okonkwo's refused-gift line never says what the gift was**
- game-encounters.js:75 `game.config.okonkwo.noRoom.1`
- English says "the supplies stay here". The Indonesian has no subject, and "ia" refers to nothing. The notice shows this line alone, so the player isn't told that medicine was offered and lost.
- Fix: `Tidak ada tempat? Kalau begitu, biarlah obat-obatan ini tinggal di sini. Di sini pun semuanya tetap mendatangkan kebaikan.`
- Conf 78 (Medium). Bug class: Logic. Logic & Correctness (B).

**S5. Tanaka's "within two percent" became "off by only two percent"**
- dialogue-tanaka.js:88 `dialogue.tanaka_barnards.mission_1_complete`. English and the other five languages give an upper bound.
- Fix, that sentence only: `Osilasi harmoniknya meleset tidak sampai dua persen dari nilai prediksi.`
- Conf 66 (Medium). Bug class: Logic. Logic & Correctness (B).

**S6. Rusty's "Kebanyakan orang" reads as "most people"**
- dialogue-traders.js:91 `dialogue.rodriguez_procyon.region_talk`. English: "Too many people, not a farm in sight."
- Fix: `Terlalu banyak orang, sepetak kebun pun nggak ada.` (rest unchanged)
- Conf 80 (High). Bug class: Translation. Language (id).

**S7. Whisper compares a clean record with a person**
- dialogue-traders.js:225 `dialogue.whisper_sirius.greeting.clean`. The familiar option, "Catatan bersih sepertimu", means "a clean record like you".
- Fix: `Catatan{register, select, tu {mu} other { Anda}} yang bersih membuka pintu-pintu tertentu.`
- Conf 68 (Medium). Bug class: Translation. Language (id).

**S8. Vasquez's hint can mean "by way of the known routes"**
- dialogue-cole.js:270 `dialogue.vasquez_epsilon.pavonis_hints`. English: "beyond the known routes". "Melewati rute" normally means going along one.
- Fix: `Letaknya jauh di sana, di luar rute yang dikenal.` (rest unchanged)
- Conf 66 (Medium). Bug class: Translation. Language (id).

**S9. Wei Chen's "too many captains" became "most captains"**
- dialogue-traders.js:175 `dialogue.chen_barnards.good_karma_response`
- Fix: `Terlalu banyak kapten yang cuma mikirin diri sendiri.` (rest unchanged)
- Conf 61 (Medium). Bug class: Translation. Language (id).

**S10. The gender test lets "Kamu seorang perempuan…" through**
- tests/unit/i18n-indonesian-player-gender.test.js:22 `OTHERS`. It removes every "seorang perempuan" and "seorang laki-laki" before the check. No line in the game is wrong today.
- Fix: name the four people it is for: `/(?:Pak|Tuan|Tn\.) (?:Cole|Lisle)|seorang (?:perempuan ber(?:helm|baju)|laki-laki ber(?:nama|sandar))|putri perancangnya/giu`. Change the self-test's example to `'Pak Cole dan seorang perempuan berhelm proyek.'`, and add `'Kamu seorang perempuan tangguh.'`, which must give `['perempuan']`. Checked against the catalog: no false positives.
- Conf 77 (Medium). Bug class: Logic. Logic & Correctness (A).

**S11. The Pak/Bu and Mas/Mbak rule is tested in one direction, and not in tips**
- tests/unit/i18n-indonesian-player-gender.test.js:98; tests/unit/i18n-indonesian-glossary.test.js:57 `CASUAL`. Nothing stops a formal character from saying Mas or Mbak, and 16 tips from casual characters are skipped. No line in the game is wrong today.
- Fix: add `mas|mbak` to `CASUAL`, and also accept keys that start with `` `npc.${npc.id}.tip.` ``. No false positives.
- Conf 68 (Medium). Bug class: Logic. Logic & Correctness (A).

**S12. The form-of-address tests miss a pronoun with an ending, and the prefix kau-**
- tests/unit/i18n-family-address.test.js:47 and :51 `ADDRESS`; tests/unit/i18n-indonesian-player-gender.test.js:45 `FAMILIAR`. "Andalah", "kamulah", "kapalmulah", and "kaulihat" all pass. No line in the game is wrong today.
- Fix, tried against the catalog with no false positives:
  - formal: `/(?<!\p{L})Anda(?:nya|lah|kah|pun)?(?!\p{L})/u`
  - familiar, in both files: `/(?<!\p{L})(?:(?:kamu|kau|(?!(?:ilmu|tamu|jamu|semu|(?:ber|ke)?temu)(?:nya|lah|kah|pun)?(?!\p{L}))\p{L}+mu)(?:nya|lah|kah|pun)?(?!\p{L})|kau(?!(?:m|s)(?:nya|lah|kah|pun)?(?!\p{L}))\p{L}+)/iu`
- Conf 72 (Medium). Bug class: Error Handling. Error Handling & Edge Cases (A).

**S13. The guide says only Malaysian Malay uses *percuma***
- docs/adding-a-language.md:68, Indonesian column. It is an ordinary Indonesian word: the KBBI dictionary (https://kbbi.web.id/percuma) gives both "in vain" and "free of charge".
- Fix: use *kualiti* as the example instead: `(*wang*, *kerana*, *kualiti*)`. The glossary test can keep its ban.
- Conf 64 (Medium). Bug class: Spec Compliance. Spec Compliance (A).

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report. Remove its entry from
> `docs/backlog.md` too.

### Out-of-Scope Critical

None found.

### Out-of-Scope Important

None found.

### Out-of-Scope Suggestions

- **[OOSS1]** docs/adding-a-language.md:485 and :508: the guide says the captain tests need nothing more for a new language, but `MAN_OR_WOMAN` in `i18n-captain-messages.test.js` and the title list in `i18n-captain.test.js` are kept by hand, and nothing fails without an entry. The next language would get a green test that checks nothing. Fix: name both lists in the guide's "Change these" table, or key `MAN_OR_WOMAN` by language and compare its keys with `LOCALES`. Conf 84 (High). Bug class: Contract. Contract & Integration (A), Spec Compliance (A). Backlog id: `5a19c588`, new.
- **[OOSS2]** src/i18n/locales/es/narrative.js:266 `event.mining_strike.description`: the Spanish banner has the same double colon as S2, "Huelga minera: Huelga de trabajadores: escasean…". Fix: `Los trabajadores están en huelga y escasean el mineral y el tritio`. Conf 65 (Medium). Bug class: Contract. Verifier. Backlog id: `b68ee906`, new.

## Review Metadata

- **Agents dispatched:** two of each lens, A for the code, tests, docs, and other catalogs, B for the Indonesian catalog.
  - Logic & Correctness: A `findings (2)`, B `findings (2)`
  - Error Handling & Edge Cases: A `findings (1)`, B `findings (0)`
  - Contract & Integration: A `findings (2)`, B `findings (1)`
  - Concurrency & State: A and B `bailed: no-surface`
  - Security: A and B `bailed: no-boundary`
  - Spec Compliance: A `findings (2)`, B `findings (0)`
  - Language (id): `findings (4)`, every catalog read in full, because the whole language is new in this diff
  - Language (de), Language (es), Language (fr), Language (pt-BR), Language (zh-Hans): `findings (0)`, four changed entries each
- **Scope:** the 80 changed files, plus adjacent: `src/i18n/with-elements.jsx`, `src/i18n/keyed-text.js`, `src/hooks/useLocale.js`, `src/components/LanguageSelect.jsx`, and the station, trade, danger, HUD, and endgame components (they show the messages); `src/game/data/npc-data.js`, `src/game/game-dialogue.js`, and `src/game/data/dialogue/` (forms of address, joined lines); the other six catalogs (source and siblings); the shared test helpers, and the other languages' tests (siblings of the new ones).
- **Raw findings:** 14 (before verification)
- **Verified findings:** 15 (three merged into one, one split into three, and one added by the verifier)
- **Filtered out:** no whole finding. Two parts of one finding were rejected; see `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 2 (Critical: 0, Important: 0, Suggestion: 2)
- **Out-of-scope additions:** 0
- **Backlog:** 2 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`). Also added to `docs/backlog.md`.
- **Steering files consulted:** `CLAUDE.md`, `paad/config/paad.md`, `paad/config/agentic-review.md`
- **Intent sources consulted:** `docs/adding-a-language.md`, the i18n design doc, `docs/npcs.md`, the commit messages, and the branch name
- **Verifier warnings:** none
