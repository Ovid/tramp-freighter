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
- Each reply node has a single choice back to `greeting`: a short player line
  that acknowledges the answer, with no `repGain`. Choice text is what the
  player says; the NPC's voice belongs in the reply node's `text`.
- Any number the player could act on comes from `constants.js` through a
  template string, so the dialogue stays correct when balance changes. Whole
  numbers go in as they are. Derived values go through a shared helper, never
  a hand-written conversion, so no two places can drift apart:
  - Percentages from a fraction use a new `toPercent(fraction)` in
    `src/game/utils/string-utils.js`, which returns
    `Math.round(fraction * 100)`. For example, Zara's recovery rate is
    `toPercent(1 - ECONOMY_CONFIG.DAILY_RECOVERY_FACTOR)`, because the raw
    sum is `5.000000000000004`.
  - Credit amounts use `formatCredits`.
- Every line keeps the NPC's established voice.

| Choice | Answer grounded in |
|---|---|
| Vasquez: routes to avoid | Sol, Alpha Centauri and Barnard's Star are the safest (`DANGER_CONFIG.ZONES.safe.systems`), though pirates still turn up there; everything else within `DANGER_CONFIG.ZONES.dangerous.distanceThreshold` LY of Sol is contested, with pirates common enough to plan for, and beyond it is pirate country. Relative wording only: never "truly safe", never "rare" for contested space, whose odds the jump warning shows |
| Vasquez: profitable routes | Fuel per jump against the margin; repeated runs saturate the market |
| Vasquez: mistakes to avoid | Low fuel, skipped repairs, high-value cargo in dangerous space |
| Rusty: what to watch for | The thresholds below which jumps can go wrong (`FAILURE_CONFIG.HULL_BREACH`, `ENGINE_FAILURE` and `LIFE_SUPPORT`, each `.CONDITION_THRESHOLD`, applied in `mechanical-failure.js`). Not `SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS`: its life support value is 20, but emergencies start below 30 |
| Zara: market intel | Visit systems yourself, or use the intelligence broker; data goes stale after `INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.STALE` days |
| Zara: price crashes | The surplus shrinks by `ECONOMY_CONFIG.DAILY_RECOVERY_FACTOR` each day, but `getLocalModifier` clamps the price at `LOCAL_MODIFIER_MIN`, so a heavily flooded market sits at the floor before it climbs: wait, or sell elsewhere |
| Whisper: threats | What raises pirate odds (`DANGER_CONFIG`, applied in `DangerManager.calculatePirateEncounterChance`): the zone, as for Vasquez; cargo worth at least `CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD`, and more at `HIGH_VALUE_THRESHOLD` (the higher multiplier replaces the lower); an engine below `ENGINE_CONDITION_MODIFIER.POOR_CONDITION_THRESHOLD`; illegal job cargo; and, lowering them, outlaw standing and the Advanced Sensor Array (`pirateEncounterChance` 0.8, the only ship effect on pirate odds: no quirk has one). Not authority standing, whose effect on pirate odds is an open question in the backlog. Not hull, which doesn't affect the odds, and not `THREAT_LEVEL_CONFIG`, which only sets the encounter's label and portrait |
| Wei: story (`honest_work`) | A deflection: maybe when she knows you better. Her lost-ship backstory needs `REPUTATION_BOUNDS.FRIENDLY_MIN` and `honest_work` doesn't, so it must not tell it |
| Wei: advice (`backstory_2`) | Advice drawn from her mistake: check who you're dealing with, and don't stake everything on one run |
| Wei: drive systems | A vague tease; this choice comes before the player meets Tanaka |
| Liu: right moment | Character flavour about reading odds |
| Marcus: earning trust | Pay on time, keep your word |

Check each constant's path in `constants.js` before using it. Check what a
rule does in the code that applies it, not in the comment beside the
constant: some of those comments are wrong.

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

In the same file, add a check that every non-null `next` in every tree names
a node in that tree. Nothing else covers this:
`tests/property/dialogue-navigation.property.test.js` only follows choices
shown on `greeting`, and `validateDialogueTree` only checks that `next` is a
string or null. Every link today resolves, so this check passes from the
start. It guards the new links and is not a second failing test.

`toPercent` gets its own unit test, written first.

## Implementation order

1. `toPercent` and its test (its own commit).
2. The failing dead-end test, plus the `next` check (its own commit).
3. One commit per NPC: Vasquez, Rusty, Zara, Whisper, Wei, Liu, Marcus. The
   test passes after the last one.

Run `make -k all` before each commit in step 3: `-k` keeps `make` going past
the failing test, so `knip` and `dup` still run. Expect it to fail only on the
new test until the last NPC is done. Then spot-check a few conversations in
the running game.

## Out of scope

- New mechanics or rewards.
- Rewording existing choices.
- The loan "I need more time" choices.
- Moving the existing hand-written `Math.round(x * 100)` conversions onto
  `toPercent` (in the backlog).
