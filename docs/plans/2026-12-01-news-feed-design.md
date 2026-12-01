# News Feed Design

## Problem

`time_news_broadcast` (`src/game/data/narrative-events.js`) plays the same
snippet every time ("trade disputes continue..."). Its two choices, "Keep
listening." and "Switch it off.", both close the panel, so the choice means
nothing.

## Goals

- A pool of news snippets so broadcasts vary.
- Snippets are flavor that explains the universe. They give no game clues.
- "Keep listening." plays another snippet; "Switch it off." closes.

## Content Rules

- About 30 snippets, one or two sentences each, quoted in the anchor's voice.
- Topics: colony politics, culture, sport, science, habitat weather, human
  interest, Sol-side bureaucracy.
- Snippets may name real starmap systems for texture. Anything tied to a named
  system is never about prices, shortages, piracy, inspections or danger.
  Economic and security news stays vague ("the outer colonies").
- Never mention Tanaka, Delta Pavonis, wormhole origins, or named NPCs.

## Approach

A broadcast is a short chain of event objects generated in memory from a
seeded shuffle. We rejected the alternatives:

- **Static chain in data** (`news_1`...`news_N` linked by `next`): the order is
  fixed, so every broadcast repeats.
- **Panel picks snippets**: puts game logic in UI and needs randomness that
  lint bans there.

## Data and Generation

- `src/game/data/news-snippets.js` exports `NEWS_SNIPPETS`. Its header comment
  states the content rules.
- `buildNewsBroadcast(rng)` is a pure function. It takes
  `NEWS_BROADCAST_LENGTH` (3, in `constants.js`) distinct snippets from a
  seeded shuffle and returns the first event of the chain.
- Every step has the ID `time_news_broadcast`, so the existing fired and
  cooldown bookkeeping works unchanged; re-marking is idempotent.
- `time_news_broadcast` gets an event-level `buildContent(rng)`.
  `EncounterTrigger.check` already creates a `SeededRandom` seeded by event
  type, day and system. It resolves `buildContent` on the winning event before
  dispatch. Reloading a save gives the same broadcast.

## Chain Shape

1. "The newsfeed crackles to life." + snippet A: *Keep listening.* /
   *Switch it off.*
2. Snippet B: same two choices.
3. Snippet C, then "The signal dissolves into static.": *Switch it off.* only.

*Switch it off.* closes the panel at any step. No step has effects.

## Panel

`NarrativeEventPanel` resolves a chained step with
`choice.nextEvent ?? game.getEventById(choice.next)`. Nothing else in the UI
changes.

## Testing

TDD, one failing test at a time:

- `buildNewsBroadcast` returns three linked steps with three distinct
  snippets; the last step has only the off choice.
- The same seed gives the same broadcast; different seeds vary.
- Content guard: no snippet contains "Tanaka", "Pavonis", or any name in
  `ALL_NPCS`. The "no economics tied to a named system" rule is too fuzzy to
  test, so it stays an authoring rule.
- Panel: a choice with an inline `nextEvent` advances without calling
  `getEventById`.
- Trigger: a fired `time_news_broadcast` arrives with resolved content.

## Docs

Update the News Anchor "Canon" entry in `docs/extra-npcs.md` to describe a
rotating feed.

## Out of Scope

Weighted snippets, avoiding repeats across broadcasts, and snippets that react
to game state. Add them if a pool of 30 starts to feel stale.
