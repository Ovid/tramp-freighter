# Dialogue Dead Ends Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Ten dialogue questions (plus two statements that invite an answer)
currently jump straight back to the NPC's greeting. Give each one a real
answer, grounded in how the game actually works.

**Architecture:** Each dead-end choice keeps its text and `repGain` and gets a
new `next` pointing at a new reply node in the same tree. The reply node has
one player choice back to `greeting`. Numbers the player could act on come
from `src/game/constants.js` through template strings. Derived values go
through shared helpers, `toPercent`, `formatCredits` and `SAFE_SYSTEM_NAMES`,
so no two places compute them separately.

**Tech Stack:** Plain JS dialogue data (JSDoc-typed), Vitest.

**Design:** `docs/plans/2026-12-03-dialogue-dead-ends-design.md`. Read it
first.

---

## Before you start

- Read `CLAUDE.md`. Two rules bite here:
  - Commit messages are plain `-m` strings. Use several `-m` flags for
    several lines; a hook blocks heredocs and `$(`.
  - Run `make all` before each commit. `npm run all` skips steps.
- **Dialogue data shape.** Each tree is `Record<nodeId, { text, choices }>`.
  A choice is `{ text, next, repGain? , condition?, action? }`. A choice's
  `text` is what the **player** says; a node's `text` is what the **NPC**
  says.
- **Never change a dead-end choice's `text` or `repGain`.** Reputation is
  paid once per `${nodeId}:${choice.text}` (`src/game/game-dialogue.js:347`).
  Rewording the text would pay it again. Change only `next`.
- **No numeric literals in dialogue files.** Pull every number from
  `constants.js`. `no-magic-numbers` allows only `0, 1, -1, 2, 100`.
- **Check rules in the code, not in comments.** Some comments in
  `constants.js` are wrong (see `docs/backlog.md`, "Wrong comments on the
  pirate danger constants"). Every fact in the answers below was checked
  against the function that applies it. Keep it that way.
- One deviation from the design: it orders the work as `toPercent`, then the
  failing test, then the NPCs. This plan adds `SAFE_SYSTEM_NAMES` (Task 2)
  between `toPercent` and the failing test. Vasquez and Whisper both name the
  safe systems, and a shared constant stops the two answers drifting apart.

---

### Task 1: `toPercent` helper

**Files:**
- Modify: `src/game/utils/string-utils.js` (add after `formatCredits`, about
  line 111)
- Create: `tests/unit/to-percent.test.js`

**Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { toPercent } from '@game/utils/string-utils.js';

describe('toPercent', () => {
  it('rounds away floating-point noise', () => {
    // 1 - 0.95 is 0.050000000000000044, so a raw * 100 shows 5.000000000000004
    expect(toPercent(1 - 0.95)).toBe(5);
  });

  it('rounds to the nearest whole percent', () => {
    expect(toPercent(0.125)).toBe(13);
    expect(toPercent(0.124)).toBe(12);
  });
});
```

**Step 2: Run the test to verify it fails**

Run: `npm test -- tests/unit/to-percent.test.js`
Expected: FAIL, `toPercent` is not exported / not a function.

**Step 3: Write the minimal implementation**

In `src/game/utils/string-utils.js`, after `formatCredits`:

```js
/**
 * A fraction as the whole-number percentage the player sees. Rounded here,
 * at the calculation layer, so `1 - 0.95` shows as 5 rather than
 * 5.000000000000004.
 *
 * @param {number} fraction - 0.05 for 5%
 * @returns {number}
 */
export function toPercent(fraction) {
  return Math.round(fraction * 100);
}
```

**Step 4: Run the test to verify it passes**

Run: `npm test -- tests/unit/to-percent.test.js`
Expected: PASS.

**Step 5: Gate and commit**

`toPercent` has no caller in `src/` yet. If `make all` fails on `knip`
(unused export), fold this task into Task 2's commit instead of committing
it alone.

```bash
make all
git add src/game/utils/string-utils.js tests/unit/to-percent.test.js
git commit -m "feat(utils): add toPercent for rounded display percentages" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: `SAFE_SYSTEM_NAMES`

**Files:**
- Create: `src/game/data/dialogue/danger-facts.js`
- Create: `tests/unit/danger-facts.test.js`

**Step 1: Write the failing test**

```js
import { describe, it, expect } from 'vitest';
import { SAFE_SYSTEM_NAMES } from '@game/data/dialogue/danger-facts.js';

describe('SAFE_SYSTEM_NAMES', () => {
  it('lists the safe-zone systems by name, as an English list', () => {
    // From DANGER_CONFIG.ZONES.safe.systems [0, 1, 4]; update this if that list changes
    expect(SAFE_SYSTEM_NAMES).toBe("Sol, Alpha Centauri, and Barnard's Star");
  });
});
```

**Step 2: Run the test to verify it fails**

Run: `npm test -- tests/unit/danger-facts.test.js`
Expected: FAIL, the module cannot be resolved.

**Step 3: Write the minimal implementation**

`src/game/data/dialogue/danger-facts.js`:

```js
/**
 * @fileoverview Facts about danger that more than one NPC tells the player,
 * derived from config so every NPC stays correct when the config changes.
 *
 * @module dialogue/danger-facts
 */

import { DANGER_CONFIG } from '@game/constants.js';
import { STAR_DATA } from '@game/data/star-data.js';

/**
 * The safe-zone systems as an English list. Every other system within
 * DANGER_CONFIG.ZONES.dangerous.distanceThreshold LY of Sol is contested.
 */
export const SAFE_SYSTEM_NAMES = new Intl.ListFormat('en', {
  type: 'conjunction',
}).format(
  DANGER_CONFIG.ZONES.safe.systems.map((id) => {
    const star = STAR_DATA.find((s) => s.id === id);
    if (!star) {
      throw new Error(`Safe-zone system ${id} is not in STAR_DATA`);
    }
    return star.name;
  })
);
```

**Step 4: Run the test to verify it passes**

Run: `npm test -- tests/unit/danger-facts.test.js`
Expected: PASS.

**Step 5: Gate and commit**

`SAFE_SYSTEM_NAMES` has no caller in `src/` until Task 4. If `make all`
fails on `knip`, carry the commit forward the same way as Task 1.

```bash
make all
git add src/game/data/dialogue/danger-facts.js tests/unit/danger-facts.test.js
git commit -m "feat(dialogue): name the safe systems from config for NPC advice" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: The failing dead-end test, plus the link check

**Files:**
- Modify: `tests/unit/dialogue-tree-structure.test.js` (add a new
  `describe` block at the end of the file, and import `ALL_DIALOGUE_TREES` if
  it isn't already; it is, at the top)

**Step 1: Write the tests**

Append to the end of the file:

```js
describe('Dialogue dead ends', () => {
  // Tanaka's greeting gives the hint for the next mission stage, so going
  // back to it is the answer to these two questions
  const ANSWERED_BY_GREETING = new Set([
    'tanaka_barnards:mission_1_complete',
    'tanaka_barnards:mission_2_complete',
  ]);
  // A question, optionally closed by a straight or curly quote
  const QUESTION = /\?["”]?$/;

  it('answers every question a choice asks', () => {
    const deadEnds = [];
    for (const [npcId, tree] of Object.entries(ALL_DIALOGUE_TREES)) {
      for (const [nodeId, node] of Object.entries(tree)) {
        if (ANSWERED_BY_GREETING.has(`${npcId}:${nodeId}`)) continue;
        for (const choice of node.choices) {
          if (typeof choice.text !== 'string') continue;
          if (!QUESTION.test(choice.text)) continue;
          if (choice.next === 'greeting' || choice.next === null) {
            deadEnds.push(`${npcId} ${nodeId}: ${choice.text}`);
          }
        }
      }
    }
    expect(deadEnds).toEqual([]);
  });

  // The navigation property test only follows choices shown on greeting,
  // and validateDialogueTree only checks that next is a string or null
  it('links every choice to a node in its own tree', () => {
    const broken = [];
    for (const [npcId, tree] of Object.entries(ALL_DIALOGUE_TREES)) {
      for (const [nodeId, node] of Object.entries(tree)) {
        for (const choice of node.choices) {
          if (choice.next !== null && !Object.hasOwn(tree, choice.next)) {
            broken.push(`${npcId} ${nodeId} -> ${choice.next}`);
          }
        }
      }
    }
    expect(broken).toEqual([]);
  });
});
```

**Step 2: Run the tests**

Run: `npm test -- tests/unit/dialogue-tree-structure.test.js -t "Dialogue dead ends"`

Expected:
- `answers every question a choice asks` FAILS, listing exactly these 10:
  `chen_barnards backstory_2`, `chen_barnards station_gossip`,
  `cole_sol business_details`, `vasquez_epsilon route_advice`,
  `vasquez_epsilon fuel_costs`, `vasquez_epsilon retirement_story`,
  `rodriguez_procyon maintenance_matters`, `osman_luyten market_knowledge`,
  `osman_luyten competition_talk`, `liu_wolf359 risk_philosophy`.
- `links every choice to a node in its own tree` PASSES. It guards the links
  added from here on.

If the list differs, stop and find out why before going on.

**Step 3: Commit (red on purpose)**

```bash
make -k all
git add tests/unit/dialogue-tree-structure.test.js
git commit -m "test(dialogue): fail on questions that NPCs never answer" -m "Ten choices ask a question and return straight to greeting. Also check that every next names a node in its own tree, which nothing else covers." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

`make -k all` should fail only on `answers every question a choice asks`.
`-k` keeps going past it, so `knip` and `dup` still run.

---

## Tasks 4 to 10: one commit per NPC

Every NPC task follows the same steps:

1. Make the import and node changes shown.
2. Run `npm test -- tests/unit/dialogue-tree-structure.test.js -t "Dialogue dead ends"`.
   That NPC's entries should be gone from the failure list, and the link
   check should still pass.
3. Run `make -k all`. Until Task 10, the only expected failure is
   `answers every question a choice asks`.
4. Commit with the message given.

Leave every other node alone. Paste the node text exactly as written: each
fact in it was checked against the code.

### Task 4: Captain Vasquez

**File:** `src/game/data/dialogue/captain-vasquez.js`

**Imports.** Extend the `@game/constants.js` import with `DANGER_CONFIG`
(keep alphabetical order) and add the safe-systems import after the
`./faction-karma-conditions.js` import:

```js
import {
  DANGER_CONFIG,
  ENDGAME_CONFIG,
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
  TANAKA_SUPPLY_CONFIG,
} from '@game/constants.js';
```

```js
import { SAFE_SYSTEM_NAMES } from './danger-facts.js';
```

**Choice changes** (`next` only):
- `route_advice`, "Any routes to avoid?": `next: 'routes_to_avoid'`
- `fuel_costs`, "How do you calculate profitable routes?":
  `next: 'profitable_routes'`
- `retirement_story`, "What mistakes should I avoid?":
  `next: 'mistakes_to_avoid'`

Keep the zone wording relative, with no odds. Safe systems still have a
pirate chance (`DANGER_CONFIG.ZONES.safe.pirateChance`), and jumps into them
skip the danger warning (`SystemPanel.jsx`, `handleJump`), so never call them
"truly safe". Contested systems have pirates on about one jump in five, and
the warning dialog shows that number before every contested jump, so never
say pirates there are rare.

**New nodes** (add after `retirement_story`):

```js
  routes_to_avoid: {
    text: `Avoid? Depends how brave you're feeling! ${SAFE_SYSTEM_NAMES} are about as safe as it gets - pirates rarely bother them. Everywhere else within ${DANGER_CONFIG.ZONES.dangerous.distanceThreshold} light-years of Sol is contested, and pirates there are common enough that you plan for them. Past ${DANGER_CONFIG.ZONES.dangerous.distanceThreshold} light-years, that's pirate country. Good money out there, but go in with a full tank and a hold you can afford to lose.`,
    choices: [
      {
        text: "I'll keep close to home for now.",
        next: 'greeting',
      },
    ],
  },

  profitable_routes: {
    text: "Simple math, really. Take what you'll make on the cargo, then subtract what the jumps cost you in fuel. Long hauls look juicy until you price the fuel. And don't run the same load into the same market over and over - every time you sell there, the price sags, and it takes a while to bounce back. Spread your trade around.",
    choices: [
      {
        text: "I'll run the numbers before I jump.",
        next: 'greeting',
      },
    ],
  },

  mistakes_to_avoid: {
    text: `Three, mostly. Running your tanks low - I've seen good captains stranded with a full hold and no way home. Putting off repairs to save a few credits - a tired ship breaks down at the worst moment. And hauling a fortune past ${DANGER_CONFIG.ZONES.dangerous.distanceThreshold} light-years from Sol. Pirates can smell a rich hold. Learn from my scars, not your own.`,
    choices: [
      {
        text: "Fuel, repairs, and don't flaunt it. Got it.",
        next: 'greeting',
      },
    ],
  },
```

**Commit:**

```bash
git add src/game/data/dialogue/captain-vasquez.js
git commit -m "feat(dialogue): Vasquez answers the route and mistake questions" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 5: Rusty Rodriguez

**File:** `src/game/data/dialogue/rusty-rodriguez.js`

Rusty's numbers are the thresholds where jumps can actually go wrong
(`_rollFailure`, `src/game/state/managers/mechanical-failure.js:62-92`), not
`SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS`. The warning for life support is
20, but emergencies already start below 30.

**Imports:**

```js
import {
  FAILURE_CONFIG,
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants.js';
```

**Choice change:** `maintenance_matters`, "What should I watch for
specifically?": `next: 'what_to_watch'`

**New node** (after `maintenance_matters`):

```js
  what_to_watch: {
    text: `Three numbers. Learn 'em by heart. Hull under ${FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD}% and she can spring a breach mid-jump - you'll lose cargo to vacuum. Engine under ${FAILURE_CONFIG.ENGINE_FAILURE.CONDITION_THRESHOLD}% and she can quit on you between systems. Life support under ${FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD}% and she'll start choking on you. Keep her above all three and she'll never let you down.`,
    choices: [
      {
        text: "I'll keep an eye on her gauges.",
        next: 'greeting',
      },
    ],
  },
```

**Commit:**

```bash
git add src/game/data/dialogue/rusty-rodriguez.js
git commit -m "feat(dialogue): Rusty names the condition levels where jumps go wrong" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 6: Zara Osman

**File:** `src/game/data/dialogue/zara-osman.js`

**Imports:**

```js
import {
  ECONOMY_CONFIG,
  INTELLIGENCE_CONFIG,
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { toPercent } from '@game/utils/string-utils.js';
```

**Choice changes:**
- `market_knowledge`, "Where do you get your market intel?":
  `next: 'market_intel'`
- `competition_talk`, "How do you deal with price crashes?":
  `next: 'price_crashes'`

**New nodes** (after `competition_talk`):

```js
  market_intel: {
    text: `Two ways, friend. Fly there and read the price board yourself - nothing beats your own eyes. Or buy it from an information broker when you can't be everywhere at once. Either way, check the date. Prices more than ${INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.STALE} days old aren't intel, they're history.`,
    choices: [
      {
        text: "I'll keep my data fresh.",
        next: 'greeting',
      },
    ],
  },

  price_crashes: {
    text: `Easy - I don't sell into one! Dump too much cargo in one market and the price tanks. But markets heal: about ${toPercent(1 - ECONOMY_CONFIG.DAILY_RECOVERY_FACTOR)}% of the damage fades every day. So sit on your cargo and let it recover, or haul it somewhere that's still hungry. Panic selling is for amateurs.`,
    choices: [
      {
        text: 'Wait it out or sell elsewhere. Smart.',
        next: 'greeting',
      },
    ],
  },
```

**Commit:**

```bash
git add src/game/data/dialogue/zara-osman.js
git commit -m "feat(dialogue): Zara explains her intel sources and market recovery" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 7: Whisper

**File:** `src/game/data/dialogue/whisper.js`

Whisper's "I need to know what threats are out there." is a statement, so the
dead-end test doesn't cover it. Check it by hand.

These are the facts, from `DangerManager.calculatePirateEncounterChance`
(`src/game/state/managers/danger.js:133-188`):
- **Zone:** the base odds come from the zone.
- **Cargo:** a hold worth **at least** `LOW_VALUE_THRESHOLD` raises the odds,
  and one worth at least `HIGH_VALUE_THRESHOLD` raises them more. The higher
  multiplier replaces the lower one; they don't stack.
- **Engine:** one below `POOR_CONDITION_THRESHOLD` raises the odds.
- **Illegal cargo:** illegal job cargo raises the odds.
- **Hull:** it does **not** change the odds. Don't add a line about it.
- **Outlaw standing:** a positive outlaw reputation lowers the odds. Say so.
- **Authority standing:** the code raises the odds for players the
  authorities trust, but the comment on `AUTHORITY_PIRATE_INCREASE_SCALE`
  says the reverse was intended. Which one is right is an open question in
  `docs/backlog.md` ("Authority standing raises pirate odds"). Say nothing
  about it, so the answer stays true whichever way that is decided.
- **Zones:** the same relative wording as Vasquez. No "truly safe", and no
  suggestion that contested lanes are quiet.

**Imports:**

```js
import {
  DANGER_CONFIG,
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants.js';
```

and, after the `./faction-karma-conditions.js` import:

```js
import { SAFE_SYSTEM_NAMES } from './danger-facts.js';
```

(`formatCredits` is already imported.)

**Choice change:** `outlaw_intel`, "I need to know what threats are out
there.": `next: 'threats_out_there'`

**New node** (after `outlaw_intel`):

```js
  threats_out_there: {
    text: `Then listen carefully. Pirates choose their prey; they do not stumble on it. ${SAFE_SYSTEM_NAMES} are the safest lanes, though not even they are certain. Within ${DANGER_CONFIG.ZONES.dangerous.distanceThreshold} light-years of Sol, the lanes are contested, and pirates hunt them often. Beyond that, they belong to the pirates. They read manifests, too: a hold worth ${formatCredits(DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD)} draws their eye, and one worth ${formatCredits(DANGER_CONFIG.CARGO_VALUE_MODIFIERS.HIGH_VALUE_THRESHOLD)} holds it. An engine below ${DANGER_CONFIG.ENGINE_CONDITION_MODIFIER.POOR_CONDITION_THRESHOLD}% tells them you cannot run. And illegal cargo... they always seem to know. Of course, those who run with outlaws find the lanes friendlier.`,
    choices: [
      {
        text: 'Then I know what to watch for.',
        next: 'greeting',
      },
    ],
  },
```

**Commit:**

```bash
git add src/game/data/dialogue/whisper.js
git commit -m "feat(dialogue): Whisper explains what draws pirates" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 8: Wei Chen

**File:** `src/game/data/dialogue/wei-chen.js` (no import changes)

Three changes. `honest_work` has no reputation gate, but the lost-ship
backstory needs `REPUTATION_BOUNDS.FRIENDLY_MIN` (`wei-chen.js:83`). So the
reply to "Sounds like there's a story there." must **not** tell it.

**Choice changes:**
- `honest_work`, "Sounds like there's a story there.":
  `next: 'honest_work_story'`
- `backstory_2`, "Any advice for me?": `next: 'wei_advice'`
- `station_gossip`, `'"What kind of drive systems?"'`:
  `next: 'drive_systems'`

**New nodes** (each after the node that links to it):

```js
  honest_work_story: {
    text: 'Wei Chen gives you a long look. "Maybe there is. Ask me again when I know you better."',
    choices: [
      {
        text: "Fair enough. I'll hold you to that.",
        next: 'greeting',
      },
    ],
  },
```

```js
  wei_advice: {
    text: "Two things. Know who you're dealing with before you shake on it - ask around, check their record. And never stake everything on one run. Keep enough back that a bad deal stings instead of sinks you. Wish someone had told me.",
    choices: [
      {
        text: "I'll remember that.",
        next: 'greeting',
      },
    ],
  },
```

```js
  drive_systems: {
    text: '"Couldn\'t tell you." Wei Chen shrugs. "Heard her muttering about range once. Getting a ship further than it has any business going. Ask her yourself, if she\'ll talk to you."',
    choices: [
      {
        text: '"Maybe I will."',
        next: 'greeting',
      },
    ],
  },
```

The `drive_systems` choice follows the quoted style of the `station_gossip`
choices it sits next to.

**Commit:**

```bash
git add src/game/data/dialogue/wei-chen.js
git commit -m "feat(dialogue): Wei answers without giving away her gated backstory" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 9: Lucky Liu

**File:** `src/game/data/dialogue/lucky-liu.js` (no import changes)

**Choice change:** `risk_philosophy`, "When do you know the moment is
right?": `next: 'right_moment'`

**New node** (after `risk_philosophy`):

```js
  right_moment: {
    text: "Ha! Nobody rings a bell, kid. You read it. Count what you know, guess what they know, and watch who's sweating. When the odds are good and nobody else has noticed yet - that's your moment. If everybody's already talking about it, you're late to the table.",
    choices: [
      {
        text: 'Be early, or stay out.',
        next: 'greeting',
      },
    ],
  },
```

**Commit:**

```bash
git add src/game/data/dialogue/lucky-liu.js
git commit -m "feat(dialogue): Lucky Liu says how to read the moment" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 10: Marcus Cole

**File:** `src/game/data/dialogue/marcus-cole.js` (no import changes)

These facts come from `src/game/state/managers/debt.js`:
- **Repayments:** they earn his reputation (`:326-331`).
- **Clearing the debt:** it earns a bonus (`:344`).
- **Missed checkpoints:** they cost reputation (`:416`).
- **Declined or failed favours:** they cost reputation (`:483`, `:509`).

**Choice change:** `business_details`, "How do I earn that trust?":
`next: 'earning_trust'`

**New node** (after `business_details`):

```js
  earning_trust: {
    text: 'Simply. Meet every checkpoint. Pay down what you owe - I notice every credit, and I notice more when the balance reaches zero. Miss a checkpoint, or refuse a favour when I ask one, and I notice that too. Trust is a ledger, Captain. Keep yours in the black.',
    choices: [
      {
        text: 'Understood. Pay on time, keep my word.',
        next: 'greeting',
      },
    ],
  },
```

**Steps:** this is the last NPC, so the dead-end test should now **pass**.
Run `make all` (without `-k`); every step must pass.

**Commit:**

```bash
git add src/game/data/dialogue/marcus-cole.js
git commit -m "feat(dialogue): Marcus Cole says how to earn his trust" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Spot-check in the running game

**Step 1:** Run `npm run dev` and open the game. For each conversation below,
start from the NPC's greeting, take the path, and confirm the reply shows,
every number reads cleanly (no long decimals, credits as `₡15,000`), and the
back choice returns to the greeting:

- **Zara** (Luyten's Star): competition talk → "How do you deal with price
  crashes?". It should say "about 5%".
- **Whisper** (Sirius): "Any intel on outlaw activities?" shows only at
  Whisper reputation `FRIENDLY_MIN` or higher, with the authorities' trust
  (`isTrustedByAuthorities`, `whisper.js:164-175`). Set both with the dev
  admin panel. Check the credit amounts and the safe-system list.
- **Rusty** (Procyon): ship talk → maintenance matters → "What should I watch
  for specifically?". The numbers should be 50, 30 and 30.
- **Wei Chen** (Barnard's Star) at reputation 0: small talk → honest work →
  "Sounds like there's a story there.". It must deflect, not tell the
  backstory.

**Step 2:** Choose one answered question twice. Reputation should rise only
the first time, which confirms the choice text was not changed.

There's nothing to commit unless the check finds a problem.
