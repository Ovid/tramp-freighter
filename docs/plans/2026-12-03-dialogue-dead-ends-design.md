# Dialogue Dead Ends — Design

## Problem

Twelve dialogue choices ask an NPC something, and the NPC never answers: the
choice jumps straight back to `greeting`. The player asks "Any routes to
avoid?" and gets "Good to see you" in reply.

Ten are phrased as questions:

| Tree | Node | Choice |
|---|---|---|
| Vasquez | `route_advice` | Any routes to avoid? |
| Vasquez | `fuel_costs` | How do you calculate profitable routes? |
| Vasquez | `retirement_story` | What mistakes should I avoid? |
| Liu | `risk_philosophy` | When do you know the moment is right? |
| Marcus Cole | `business_details` | How do I earn that trust? |
| Rusty | `maintenance_matters` | What should I watch for specifically? |
| Wei Chen | `backstory_2` | Any advice for me? |
| Wei Chen | `station_gossip` | "What kind of drive systems?" |
| Zara | `market_knowledge` | Where do you get your market intel? |
| Zara | `competition_talk` | How do you deal with price crashes? |

Two are not phrased as questions but invite an answer just the same:

| Tree | Node | Choice |
|---|---|---|
| Wei Chen | `honest_work` | Sounds like there's a story there. |
| Whisper | `outlaw_intel` | I need to know what threats are out there. |

Tanaka's "What's next?" (`mission_1_complete`) and "What comes next?"
(`mission_2_complete`) look like dead ends, but they are not. Her greeting
gives the hint for the next stage, so going back to it is the answer.

The "I need more time" choices on loan repayment are statements, not
questions, and stay as they are.

## Decision: answers, not mechanics

Each dead end gets a reply node. None gets a new game effect. Most of these
choices already pay a `repGain`, and `shouldAwardRepGain` pays it once per
choice text, so they do have an effect. What's missing is the answer.

The useful payoff is accurate information. Where the NPC gives advice, the
advice matches how the game actually works.

## Content

- Add one reply node per dead end. The dead-end choice keeps its exact text
  and `repGain` and changes only its `next`. Rewording would let players
  claim the `repGain` a second time, because claims are keyed on the text.
- Each reply node has a single choice back to `greeting`, written in the
  NPC's voice, with no `repGain`.
- Any number the player could act on comes from `constants.js` through a
  template string, so the dialogue stays correct when balance changes.
- Every line keeps the NPC's established voice.

| Choice | Answer grounded in |
|---|---|
| Vasquez: routes to avoid | Beyond `DANGER_CONFIG.ZONES.dangerous.distanceThreshold` LY is pirate country; Sirius and Epsilon Eridani are contested |
| Vasquez: profitable routes | Fuel per jump against the margin; repeated runs saturate the market |
| Vasquez: mistakes to avoid | Low fuel, skipped repairs, high-value cargo in dangerous space |
| Rusty: what to watch for | `SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS` (hull, engine, life support) |
| Zara: market intel | Visit systems yourself, or use the intelligence broker; data goes stale after `INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.STALE` days |
| Zara: price crashes | Markets recover by `ECONOMY_CONFIG.DAILY_RECOVERY_FACTOR` each day: wait, or sell elsewhere |
| Whisper: threats | Pirate odds rise with distance and cargo value, and low hull invites attack (`THREAT_LEVEL_CONFIG`) |
| Wei: story / advice | Her lost-ship backstory |
| Wei: drive systems | A vague tease; this choice comes before the player meets Tanaka |
| Liu: right moment | Character flavour about reading odds |
| Marcus: earning trust | Pay on time, keep your word |

Check each constant's path in `constants.js` before using it.

## Testing

Write the test first, in its own commit, and expect it to fail.

Add to `tests/unit/dialogue-tree-structure.test.js`: walk every tree in
`ALL_DIALOGUE_TREES`, and fail when a choice whose text ends in `?`
(optionally followed by a closing quote) has `next` set to `greeting` or
`null`. Skip choices whose text is a function. Allowlist Tanaka's
`mission_1_complete` and `mission_2_complete`, with a comment saying her
greeting answers them. The failure message names the tree, node and choice
text.

The test fails at first on the ten question-style dead ends. The two
statement-style dead ends are outside the rule and get fixed without a test.

`tests/property/dialogue-navigation.property.test.js` already follows each
`next` into its target node, so a mistyped node name fails there. No new
check for that.

## Implementation order

1. Failing test (its own commit).
2. One commit per NPC: Vasquez, Rusty, Zara, Whisper, Wei, Liu, Marcus. The
   test passes after the last one.

Run `make all` before each commit. Expect it to fail only on the new test
until the last NPC is done. Then spot-check a few conversations in the
running game.

## Out of scope

- New mechanics or rewards.
- Rewording existing choices.
- The loan "I need more time" choices.
