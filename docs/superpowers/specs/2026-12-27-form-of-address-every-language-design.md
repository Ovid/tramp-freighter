# A form of address in every language

## Why

The game asks how the player would like to be addressed (neutral, masculine, or feminine) in Spanish, French, and Portuguese only. English, German, and Chinese players see no choice, which reads as if the game cares less about them. The grammar was the reason, but it is not a good one: every language has *sir* and *ma'am*, *brother* and *sister*, *he* and *she*.

## What changes

- Every language offers all three forms. `CAPTAIN_FORMS` is one list, not a map by language, so a new language can't leave them out.
- English, German, and Chinese get masculine and feminine wording where characters, passengers, factions, and the epilogue speak to or about the captain.
- **The first thing every NPC says to a stranger** differs for each form, in every language, whether or not the captain has a name. That includes Tanaka's introduction, Cole's messages, and each greeting his heat and debt can lead to. A test holds this. Spanish, French, and Portuguese gain lines too, because some NPCs there ignored the choice.
- Neutral stays the default, and its wording does not change.

## Rules for the wording

- The two forms are equals: the same warmth, respect, and age. No *man* beside *girl*, and no *sir* beside *sweetheart*.
- A form changes how the captain is spoken to, never what they are offered, charged, or thought capable of.
- Officials keep the title "Captain" where they use it now. Forms go where a line has a neutral noun or pronoun, or no term of address.
- Player replies take no form in English, since the English reply is the key of a reputation claim.
- `inEnglish()` leaves the form out, now that English has one, or claims would change when the player changes it.

## Approaches

1. **Wording in the existing `captainForm` choices** (chosen). No new mechanism, and translators already know it.
2. Pronoun parameters (`{they}`, `{their}`) filled in by code. Shorter messages, but English-shaped: it doesn't carry over to German agreement or Chinese terms of address, and breaks on verbs ("they know", "she knows").
3. Turn the choice on and change only the title. Cheap, but nothing would change on screen in English, German, or Chinese, whose word for "Captain" has one form.

## Out of scope

- Custom pronouns or titles.
- One choice shared by all languages: it stays per language, as a player may want different things in each.
- Vasquez, who is they/them, whatever the player chose.
