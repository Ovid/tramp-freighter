# ADR 0019: Logic never keys on translated text

Date: 2026-12-15
Status: Accepted

## Context

The i18n work (`docs/plans/2026-12-15-i18n-design.md`) makes every string
the player sees depend on the active language. Some code used displayed text
as an identity. A dialogue choice's rep gain is claimed once, under the key
`${nodeId}:${choice.text}` (`game-dialogue.js`), saved in
`npcs[id].repGainsClaimed`. Once translated, the key changes with the
language: switching language would pay every claimed gain again, and every
claim in an existing save, keyed on English text, would stop matching.

## Decision

Anything compared, stored or used as a key is an id or a catalog key, never
text from `t()`. Where an existing save already keys on English text, the
key is built from the English message (`inEnglish(() => t(key))`), which
gives the same string as before and needs no migration. `inEnglish()` also
leaves out the captain's name and form, so changing either changes no key. Dialogue rep-gain
claims do this.

## Alternatives rejected

- **Key claims on the message key**: cleaner, since rewording the English
  would no longer pay a gain again, but the save migration would have to map
  each old English-text claim to its key by matching catalog text.
- **Keep keying on displayed text**: a language switch pays every gain again.

## Consequences

- Rewording an English choice still pays its gain once more, as before.
- Code that compares or stores `t()` output is a review flag; the
  identical-saves lock catches it only where its session reaches.
