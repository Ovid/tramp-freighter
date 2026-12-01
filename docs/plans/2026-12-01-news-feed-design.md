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
- Name only systems the player can reach from Sol. News of a place they can
  never visit is a tease.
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
  seeded shuffle and returns the first step's content. Each "Keep listening."
  choice carries the next step inline as `nextEvent`.
- The "...and finally" sign-off snippet always plays last when it is picked,
  because a broadcast that opens with "and finally" reads wrong. This was
  decided after the plan was written: a stable sort moves it to the end and
  keeps the other picks in shuffle order.
- Every step has the ID `time_news_broadcast`. Only the first carries the
  cooldown, so fired and cooldown bookkeeping works unchanged.
- `time_news_broadcast` uses the existing `generateContent(state)` hook, which
  `EncounterTriggerManager.emitNarrative` already calls. It seeds
  `SeededRandom` with `buildEncounterSeed(day, system, 'news')`, so a reloaded
  save hears the same broadcast. `encounter-trigger.js` does not change.
- The event keeps a small static `content` as a fallback, because the data
  tests require every event to have one.

## Chain Shape

1. "The newsfeed crackles to life." + snippet A: *Keep listening.* /
   *Switch it off.*
2. Snippet B: same two choices.
3. Snippet C, then "The signal dissolves into static.": *Switch it off.* only.

*Switch it off.* closes the panel at any step. No step has effects.

## Panel

`NarrativeEventPanel` resolves a chained step with
`choice.nextEvent ?? game.getEventById(choice.next)`.

Added after the plan: when any chain (authored or generated) moves to a new
step, the panel focuses the step's text (`tabIndex={-1}`). The choice buttons
are reused across steps, so without this a repeated Enter could pick a choice
the player never read, and screen readers would not announce the new text.
Because the focused text is not tabbable, `useFocusTrap` wraps Tab and
Shift+Tab by document position: it wraps when no control lies beyond the
focus in that direction, not only when focus is on the first or last control.

## Testing

TDD, one failing test at a time:

- `buildNewsBroadcast` returns three linked steps with three distinct
  snippets; the last step has only the off choice.
- The same seed gives the same broadcast; different seeds vary.
- The "and finally" sign-off is only ever the last snippet.
- Content guard: no snippet contains "Tanaka", "Pavonis" or "wormhole", or any
  single word of a name in `ALL_NPCS` (titles such as "Captain" excepted). The
  "no economics tied to a named system" rule is too fuzzy to test, so it stays
  an authoring rule.
- Every starmap system a snippet names has a wormhole path from Sol.
- Panel: a choice with an inline `nextEvent` advances without calling
  `getEventById`.
- Focus trap: Shift+Tab from untabbable text before the first control wraps
  to the last; Tab from untabbable text after the last control wraps to the
  first; Tab with a control still ahead is left to the browser.
- Event: `generateContent` returns a chained broadcast, is stable for the
  same day and system, and varies across days.

## Docs

Update the News Anchor "Canon" entry in `docs/extra-npcs.md` to describe a
rotating feed.

## Out of Scope

Weighted snippets, avoiding repeats across broadcasts, and snippets that react
to game state. Add them if a pool of 30 starts to feel stale.
