When finished with the review, please clean up any unused worktrees and commit
the review report.

Don't find issues just to find issues. Make sure that everything is something
that needs to be addressed. If you're not sure, include it anyway and I'll
decide.

## Language reviewers

After the skill's six lenses have finished, dispatch one language reviewer for each
directory in `src/i18n/locales/` except `en`, which is the source text. List the
directory on every run: a new language gets a reviewer without a change here.
Send them together in one parallel batch of their own, with the same subagent
type and the same standing instructions as the other specialists. There is one per language
whatever the size of the diff; don't split it in two.

Tell each reviewer its language code and that language's name, and have it
read this section first, followed by docs/adding-a-language.md. Its output
begins with `[ref-loaded:language-<code>]` (e.g.  `[ref-loaded:language-fr]`)
on its own line.

**What it reads:** its catalogs beside the English ones, matched by key. If no
report in `paad/code-reviews/` lists `Language (<code>)` as having run, it reads
every catalog in full. Otherwise it reads the entries this diff changed in either
language, with enough of the surrounding dialogue to judge voice. If there are
none, it outputs `BAIL: language-<code> no-changed-text` after the token line and
stops.

**What it reports:**

- Wrong meaning: a mistranslation, a lost or added fact, or a translation left
  behind when the English changed.
- Wrong grammar: agreement, conjugation, or a sentence that breaks once a
  placeholder or plural form is filled in.
- Wrong register: a form of address or a character's voice that contradicts the
  i18n design doc in `docs/plans/`, the form-of-address data in
  `src/game/data/npc-data.js`, or the same character's other lines.
- Text a fluent reader would see as a word-for-word copy of the English.
- One game term translated in different ways.

It doesn't report a preference between two good translations, or anything the
tests in `tests/unit/` already check. Each finding gives the catalog key, the
English, the current translation, the proposed one, and what is wrong. It is
anchored to the line in the translated catalog.

**Verifier:** check for the token as for any other lens. Confirm a finding by
reading both languages' entries for the key, and reject it if the current
translation is also correct. These are bugs, not style nits. The bug class is
`Translation`, which comes after `Spec Compliance` in the canonical order, and
the symbol is the catalog key.

**Report:** list each one under "Agents dispatched" as `Language (<code>)`, with a
status like the other lenses.

## Discard log

Append to `paad/logs/agentic-review.md` every finding an agent raised that the
verifier rejected. Begin each run with a heading naming the branch, the commit
and the date. For each rejected finding give the lens, the file and line (or
catalog key), the claim, and why the verifier rejected it. Commit the log with
the review report.
