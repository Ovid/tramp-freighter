# Ship Effects Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Every quirk and upgrade effect lives in its `effects` object, is read
through one function, is shown by one formatter, and is real.

**Architecture:** A new pure module, `src/game/utils/ship-effects.js`, holds
the `SHIP_EFFECTS` catalogue (a combine rule and a label per key),
`getShipEffectSources`, `getShipEffect`, `getLuckyNegateChance` and
`formatShipEffects`. Game code reads effects only through it.
`COMBAT_CONFIG.MODIFIERS`, `ADVANCED_SENSORS_PIRATE_REDUCTION`, `effectLabel`,
`formatUpgradeEffects` and `formatCombatHullEffect` are deleted.

**Tech Stack:** React 18, Vitest, fast-check, Testing Library.

**Design:** `docs/plans/2026-12-02-ship-effects-design.md`. Read it first.

---

## Ground rules for every task

- **TDD:** One failing test, then the minimal code, then green. Never more than
  one red test at a time.
- **Verify** with `make all` before every commit, not `npm run all`. Only
  `make` runs lint-css and the build. A single test runs with
  `npm test -- tests/unit/<file>`.
- **Commit** with plain `-m` strings and no `$(`, backticks or heredocs; a
  hook blocks them. End every message with
  `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- **Lint:** Numbers other than 0, 1, -1, 2 and 100 go in
  `src/game/constants.js` or `src/game/data/**`. No `../` imports in `src`.
- **Comments:** Explain why, never what, and never mention task numbers.
- **Floats:** Compare computed chances with `toBeCloseTo`.

### Deviations from the design, on purpose

1. `formatShipEffects` arrives in Task 2, not in step 4. Deleting
   `COMBAT_CONFIG.MODIFIERS` in Task 4 forces the CombatPanel modifier list
   and `formatCombatHullEffect` onto the catalogue labels that early. Step 4
   (Tasks 13–14) still does the panel switch the design describes.
2. The inspection panel computes its own hidden cargo discovery chance
   (`src/features/danger/inspectionUtils.js:84`). The design doesn't mention
   it, but without a change the panel would show a different number from the
   one the game rolls against. Task 9 fixes this.
3. `SHIP_EFFECTS` lives in `src/game/utils/ship-effects.js`, not in
   `constants.js`. Each entry carries a label function, and the fold and
   format functions belong beside the catalogue they read; `constants.js`
   holds plain data.

Three more came up during implementation. The design now records each one;
The code in Tasks 9 and 12 below shows the original plan.

4. The Lucky Ship roll is a second draw from the `'check_mechanical'`
   generator, not a `'lucky_mechanical'` seed (Task 12 Steps 1-2). Two seeds
   whose type strings have the same length give rolls a fixed offset apart,
   so luck could never pass on a day that failed.
5. `resolveMechanicalFailure` validates `'lucky'` before returning the free
   outcome (Task 12 Step 4). Validation re-runs the failure check and refuses
   unless the re-roll is lucky and of the same failure type.
6. The `dumpCargoFuel` label reads "+5%", not "+5" (Task 9 Step 2), to match
   the combat panel's "% fuel". See the backlog entry "Fuel costs read as
   percent but are units".

---

## Phase 1: Catalogue (design step 1)

### Task 1: `ship-effects.js` with `getShipEffect`

**Files:**
- Create: `src/game/utils/ship-effects.js`
- Modify: `src/game/utils/ship-capabilities.js` (move `getUpgradeDefinition` out)
- Modify: `src/game/state/managers/ship.js:4-7` (import)
- Modify: `src/features/upgrades/UpgradesPanel.jsx:4` (import)
- Modify: `src/features/dev-admin/DevAdminPanel.jsx:18` (import)
- Test: `tests/property/ship-effects.property.test.js`

**Step 1: Write the failing property test**

```js
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { SHIP_CONFIG } from '@game/constants.js';
import { getShipEffect, SHIP_EFFECTS } from '@game/utils/ship-effects.js';

// Feature: ship-effects, Property 1: getShipEffect folds every installed
// item's value with its key's combine rule

const QUIRK_IDS = Object.keys(SHIP_CONFIG.QUIRKS);
const UPGRADE_IDS = [
  ...Object.keys(SHIP_CONFIG.UPGRADES),
  ...Object.keys(SHIP_CONFIG.QUEST_UPGRADES),
];
const upgradeDef = (id) =>
  SHIP_CONFIG.UPGRADES[id] ?? SHIP_CONFIG.QUEST_UPGRADES[id];

function installedValues(key, quirks, upgrades) {
  return [
    ...quirks.map((id) => SHIP_CONFIG.QUIRKS[id].effects[key]),
    ...upgrades.map((id) => upgradeDef(id).effects[key]),
  ].filter((v) => v !== undefined);
}

describe('getShipEffect', () => {
  it('folds installed values by combine rule', () => {
    fc.assert(
      fc.property(
        fc.subarray(QUIRK_IDS),
        fc.subarray(UPGRADE_IDS),
        (quirks, upgrades) => {
          for (const [key, { combine }] of Object.entries(SHIP_EFFECTS)) {
            const values = installedValues(key, quirks, upgrades);
            const actual = getShipEffect(key, quirks, upgrades);
            if (combine === 'multiply') {
              expect(actual).toBeCloseTo(values.reduce((a, b) => a * b, 1));
            } else if (combine === 'add') {
              expect(actual).toBeCloseTo(values.reduce((a, b) => a + b, 0));
            } else {
              expect(actual).toBe(values.some(Boolean));
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('returns the identity for an empty ship', () => {
    const identity = { multiply: 1, add: 0, flag: false };
    for (const [key, { combine }] of Object.entries(SHIP_EFFECTS)) {
      expect(getShipEffect(key, [], [])).toBe(identity[combine]);
    }
  });

  it('throws on a key the catalogue does not list', () => {
    expect(() => getShipEffect('noSuchKey', [], [])).toThrow(
      'Unknown ship effect'
    );
  });
});
```

**Step 2: Run it and confirm it fails**

Run: `npm test -- tests/property/ship-effects.property.test.js`
Expected: FAIL, because `@game/utils/ship-effects.js` can't be resolved.

**Step 3: Write the module**

Only keys that have a reader today go in now. Task 8 onward adds the rest,
each with its own mechanic.

```js
import { SHIP_CONFIG } from '@game/constants.js';

const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
// A multiplier of 0.85 reads as "-15%"
const percentChange = (label) => (value) =>
  `${label}: ${signed(Math.round((value - 1) * 100))}%`;
// A chance added to a roll: 0.1 reads as "+10%"
const percentPoints = (label) => (value) =>
  `${label}: ${signed(Math.round(value * 100))}%`;
const amount = (label) => (value) => `${label}: ${signed(value)}`;

/**
 * Every effect key a quirk or upgrade may use, in display order. `combine`
 * says how values from several installed items fold into one, so that adding
 * a key here is all a new effect needs before game code reads it.
 */
export const SHIP_EFFECTS = {
  fuelConsumption: {
    combine: 'multiply',
    label: percentChange('Fuel consumption'),
  },
  hullDegradation: {
    combine: 'multiply',
    label: percentChange('Hull degradation'),
  },
  lifeSupportDrain: {
    combine: 'multiply',
    label: percentChange('Life support drain'),
  },
  npcRepGain: { combine: 'multiply', label: percentChange('Reputation gains') },
  fuelCapacity: { combine: 'add', label: amount('Fuel capacity') },
  cargoCapacity: { combine: 'add', label: amount('Cargo capacity') },
  hiddenCargoCapacity: { combine: 'add', label: amount('Hidden cargo capacity') },
  eventVisibility: {
    combine: 'flag',
    label: () => 'See economic events in connected systems',
  },
  evasiveChance: {
    combine: 'add',
    label: percentPoints('Evasive maneuvers chance'),
  },
  distressChance: {
    combine: 'add',
    label: percentPoints('Distress call chance'),
  },
  combatHullDamage: {
    combine: 'multiply',
    label: percentChange('Combat hull damage'),
  },
  luckyNegate: {
    combine: 'add',
    // Karma moves the real chance (getLuckyNegateChance), so the label
    // must not pass the base value off as the whole story
    label: (value) =>
      `${percentPoints('Chance to undo a failed combat roll')(value)}, shifted by karma`,
  },
  pirateEncounterChance: {
    combine: 'multiply',
    label: percentChange('Pirate encounter chance'),
  },
};

const IDENTITY = { multiply: 1, add: 0, flag: false };
const FOLD = {
  multiply: (a, b) => a * b,
  add: (a, b) => a + b,
  flag: (a, b) => a || Boolean(b),
};

/**
 * Shop or quest upgrade definition. Quest rewards live outside the shop list
 * but are still real installed upgrades.
 *
 * @param {string} upgradeId
 * @returns {Object|null}
 */
export function getUpgradeDefinition(upgradeId) {
  return (
    SHIP_CONFIG.UPGRADES[upgradeId] ||
    SHIP_CONFIG.QUEST_UPGRADES[upgradeId] ||
    null
  );
}

/**
 * One entry per installed item that has `key`, so a breakdown can name each
 * source. Unknown ids are skipped; callers that must fail loudly check first.
 *
 * @param {string} key - A SHIP_EFFECTS key
 * @param {string[]} [quirks]
 * @param {string[]} [upgrades]
 * @returns {Array<{id: string, kind: 'quirk'|'upgrade', name: string, value: *}>}
 */
export function getShipEffectSources(key, quirks, upgrades) {
  const items = [
    ...(quirks ?? []).map((id) => ({
      id,
      kind: 'quirk',
      def: SHIP_CONFIG.QUIRKS[id],
    })),
    ...(upgrades ?? []).map((id) => ({
      id,
      kind: 'upgrade',
      def: getUpgradeDefinition(id),
    })),
  ];
  return items
    .filter(({ def }) => def?.effects?.[key] !== undefined)
    .map(({ id, kind, def }) => ({
      id,
      kind,
      name: def.name,
      value: def.effects[key],
    }));
}

/**
 * The combined value of `key` across installed items, or the combine rule's
 * identity (1, 0 or false) when none has it.
 *
 * @param {string} key - A SHIP_EFFECTS key
 * @param {string[]} [quirks]
 * @param {string[]} [upgrades]
 * @returns {number|boolean}
 */
export function getShipEffect(key, quirks, upgrades) {
  const entry = SHIP_EFFECTS[key];
  if (!entry) throw new Error(`Unknown ship effect: ${key}`);
  return getShipEffectSources(key, quirks, upgrades)
    .map((s) => s.value)
    .reduce(FOLD[entry.combine], IDENTITY[entry.combine]);
}
```

Delete `getUpgradeDefinition` from `src/game/utils/ship-capabilities.js` and
import it there from `@game/utils/ship-effects.js`. Point the three importers
at the new module:

- `src/game/state/managers/ship.js`: keep `computeShipCapabilities` from
  ship-capabilities, and import `getUpgradeDefinition` from
  `@game/utils/ship-effects.js`.
- `src/features/upgrades/UpgradesPanel.jsx:4` and
  `src/features/dev-admin/DevAdminPanel.jsx:18`: import from
  `@game/utils/ship-effects.js`.

**Step 4: Run it and confirm it passes**

Run: `npm test -- tests/property/ship-effects.property.test.js`
Expected: PASS. Then run `make all`, which must be green.

**Step 5: Commit**

```bash
git add src/game/utils/ship-effects.js src/game/utils/ship-capabilities.js src/game/state/managers/ship.js src/features/upgrades/UpgradesPanel.jsx src/features/dev-admin/DevAdminPanel.jsx tests/property/ship-effects.property.test.js
git commit -m "feat(ship): ship effect catalogue and getShipEffect" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Move existing values into `effects`, plus guard tests 1 and 2

**Files:**
- Modify: `src/game/constants.js:213-356` (quirk and upgrade `effects`)
- Modify: `src/game/utils/ship-effects.js` (add `formatShipEffects`)
- Modify: `tests/unit/ship-manager.test.js:109` (stale comment)
- Test: `tests/unit/ship-effects-catalogue.test.js`

**Step 1: Write guard test 1 (failing)**

```js
import { describe, expect, it } from 'vitest';

import { SHIP_CONFIG } from '@game/constants.js';
import { formatShipEffects, SHIP_EFFECTS } from '@game/utils/ship-effects.js';

const ITEMS = [
  ...Object.entries(SHIP_CONFIG.QUIRKS),
  ...Object.entries(SHIP_CONFIG.UPGRADES),
  ...Object.entries(SHIP_CONFIG.QUEST_UPGRADES),
];

describe('ship effect catalogue', () => {
  it('lists every effect key a quirk or upgrade uses', () => {
    for (const [id, def] of ITEMS) {
      for (const key of Object.keys(def.effects)) {
        expect(SHIP_EFFECTS, `${id}.${key}`).toHaveProperty(key);
      }
    }
  });
});
```

**Step 2: Run it and confirm it fails**

Run: `npm test -- tests/unit/ship-effects-catalogue.test.js`
Expected: FAIL on `sticky_seal.loadingTime`.

**Step 3: Change the data**

In `SHIP_CONFIG.QUIRKS`:
- `sticky_seal.effects` becomes `{}`.
- `hot_thruster.effects` becomes `{ fuelConsumption: 1.05, evasiveChance: 0.1 }`.
- `sensitive_sensors.effects` becomes `{ distressChance: 0.05 }`.
- `lucky_ship.effects` becomes `{ luckyNegate: 0.05 }`. The karma bonus stays
  in `KARMA_CONFIG`.
- `leaky_seals.effects` becomes `{ hullDegradation: 1.5, combatHullDamage: 1.1 }`.
- `smooth_talker.effects.npcRepGain` stays. Drop its "(future use)" comment,
  because `npc.js` reads it.
- Leave `effectLabel` alone. Task 13 removes it.

In `SHIP_CONFIG.UPGRADES`:
- `reinforced_hull.effects` gains `combatHullDamage: 0.75`.
- `efficient_drive.effects` gains `evasiveChance: 0.1`. This is today's value;
  Task 11 flips it.
- `advanced_sensors.effects` becomes
  `{ eventVisibility: true, pirateEncounterChance: 0.8 }`.

Combat and danger still read `COMBAT_CONFIG.MODIFIERS` and
`ADVANCED_SENSORS_PIRATE_REDUCTION` until Tasks 3–5, so behavior doesn't
change.

In `tests/unit/ship-manager.test.js:109`, change the comment to
`// sticky_seal has no fuelConsumption effect`.

**Step 4: Run it and confirm it passes**

Run: `npm test -- tests/unit/ship-effects-catalogue.test.js`
Expected: PASS.

**Step 5: Add guard test 2 (failing)**

Add this to the same `describe`:

```js
  it('labels every value in use', () => {
    for (const [id, def] of ITEMS) {
      for (const [key, value] of Object.entries(def.effects)) {
        const text = SHIP_EFFECTS[key].label(value);
        expect(text, `${id}.${key}`).toMatch(/\S/);
        expect(text, `${id}.${key}`).not.toMatch(/NaN|undefined/);
      }
    }
  });

  it('formatShipEffects emits one line per key in catalogue order', () => {
    const lines = formatShipEffects({
      combatHullDamage: 0.75,
      fuelConsumption: 0.8,
    });
    expect(lines).toEqual([
      'Fuel consumption: -20%',
      'Combat hull damage: -25%',
    ]);
  });
```

Run it. Expected: FAIL, because `formatShipEffects` is not exported.

**Step 6: Add `formatShipEffects` to `ship-effects.js`**

```js
/**
 * One display line per effect, in catalogue order. `keys` narrows the list,
 * such as to the effects that matter in combat.
 *
 * @param {Object} effects - A quirk or upgrade `effects` object
 * @param {string[]} [keys] - Catalogue keys to include
 * @returns {string[]}
 */
export function formatShipEffects(effects, keys = Object.keys(SHIP_EFFECTS)) {
  return keys
    .filter((key) => effects?.[key] !== undefined)
    .map((key) => SHIP_EFFECTS[key].label(effects[key]));
}
```

Run: `npm test -- tests/unit/ship-effects-catalogue.test.js`
Expected: PASS. Then run `make all`, which must be green.

**Step 7: Commit**

```bash
git add src/game/constants.js src/game/utils/ship-effects.js tests/unit/ship-effects-catalogue.test.js tests/unit/ship-manager.test.js
git commit -m "refactor(ship): quirk and upgrade effects hold every value they apply" -m "Unread effect keys are deleted; Lucky Ship's value moves to luckyNegate." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase 2: Readers (design step 2)

### Task 3: Combat odds, hull damage and lucky helper read the catalogue

**Files:**
- Modify: `src/game/utils/ship-effects.js` (add `getLuckyNegateChance`)
- Modify: `src/game/state/managers/combat.js:1-3, 135-189, 366-409`
- Test: `tests/unit/ship-effects-catalogue.test.js`

**Step 1: Write the failing test**

Add this to `tests/unit/ship-effects-catalogue.test.js`, and add
`getLuckyNegateChance` and `KARMA_CONFIG` to its imports:

```js
describe('getLuckyNegateChance', () => {
  it('is zero without Lucky Ship, whatever the karma', () => {
    expect(getLuckyNegateChance([], [], KARMA_CONFIG.MAX)).toBe(0);
  });

  it('adds the karma bonus to Lucky Ship and clamps to [0, 1]', () => {
    const base = SHIP_CONFIG.QUIRKS.lucky_ship.effects.luckyNegate;
    expect(getLuckyNegateChance(['lucky_ship'], [], KARMA_CONFIG.MAX)).toBeCloseTo(
      base + KARMA_CONFIG.MAX * KARMA_CONFIG.LUCKY_SHIP_KARMA_SCALE
    );
    expect(getLuckyNegateChance(['lucky_ship'], [], KARMA_CONFIG.MIN)).toBe(0);
  });
});
```

**Step 2: Run it and confirm it fails**

Run: `npm test -- tests/unit/ship-effects-catalogue.test.js`
Expected: FAIL, because `getLuckyNegateChance` is not exported.

**Step 3: Implement it**

In `ship-effects.js`, import `KARMA_CONFIG` too and add:

```js
/**
 * Chance that Lucky Ship undoes a failure. Karma only scales a ship's luck;
 * it never grants luck to a ship without the quirk.
 *
 * @param {string[]} quirks
 * @param {string[]} upgrades
 * @param {number} karma
 * @returns {number} 0 to 1
 */
export function getLuckyNegateChance(quirks, upgrades, karma) {
  const base = getShipEffect('luckyNegate', quirks, upgrades);
  if (base === 0) return 0;
  const chance = base + karma * KARMA_CONFIG.LUCKY_SHIP_KARMA_SCALE;
  return Math.min(1, Math.max(0, chance));
}
```

Run the test. Expected: PASS.

**Step 4: Refactor `combat.js` and keep its tests green**

Import from `@game/utils/ship-effects.js`: `getLuckyNegateChance`,
`getShipEffect` and `getShipEffectSources`. Drop the `KARMA_CONFIG` import if
nothing else uses it.

Below `bonus` and `penalty`, add:

```js
// One breakdown line per item, named the way the odds panel always has
const sourceModifier = (s) =>
  (s.value >= 0 ? bonus : penalty)(
    `${s.name} ${s.kind === 'quirk' ? 'Quirk' : 'Upgrade'}`,
    s.value
  );
```

In `calculateEvasiveOdds`, replace the `hot_thruster` and `efficient_drive`
`if` blocks with:

```js
    const { quirks, upgrades } = gameState.ship;
    modifiers.push(
      ...getShipEffectSources('evasiveChance', quirks, upgrades).map(
        sourceModifier
      )
    );
```

In `calculateDistressCallOdds`, replace the `sensitive_sensors` block the
same way, with `'distressChance'`.

Make the body of `checkLuckyShipNegate(gameState, rng)`:

```js
    const { quirks, upgrades } = gameState.ship;
    return rng < getLuckyNegateChance(quirks, upgrades, gameState.player.karma);
```

Make the body of `applyHullDamageModifiers(baseDamage, gameState)`:

```js
    const { quirks, upgrades } = gameState.ship;
    const modified =
      baseDamage * getShipEffect('combatHullDamage', quirks, upgrades);
    return Math.max(1, Math.round(modified));
```

Rewrite the JSDoc of `checkLuckyShipNegate` and `applyHullDamageModifiers` to
say they read the ship effect catalogue.

Run: `npm test -- tests/unit/combat-manager-coverage.test.js tests/unit/combat-odds.test.js tests/unit/combat-lucky-negation.test.js tests/unit/combat-odds-display-safety-net.test.jsx tests/unit/combat-hull-damage-display.test.jsx`
Expected: PASS without changes. Those tests still read
`COMBAT_CONFIG.MODIFIERS`, which holds the same numbers.

Then run `make all`, which must be green.

**Step 5: Commit**

```bash
git add src/game/utils/ship-effects.js src/game/state/managers/combat.js tests/unit/ship-effects-catalogue.test.js
git commit -m "refactor(combat): odds, hull damage and lucky ship read ship effects" -m "Karma never grants a Lucky Ship rescue to a ship without the quirk." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Delete `COMBAT_CONFIG.MODIFIERS`

**Files:**
- Modify: `src/game/constants.js:1430-1438` (delete `MODIFIERS`)
- Modify: `src/features/danger/CombatPanel.jsx:4, 193-226, 480-505`
- Modify: `src/features/upgrades/upgradesUtils.js:10-27`
- Modify the tests listed in Step 2

**Step 1: Delete `MODIFIERS` from `COMBAT_CONFIG`**

Run `make all` to see what breaks. Expected: lint or tests fail in each file
below.

**Step 2: Point the tests at the effects data**

Replace each reference as follows:

| Old expression | New expression |
|---|---|
| `(1 - MODIFIERS.reinforced_hull.damageReduction)` (any prefix) | `SHIP_CONFIG.UPGRADES.reinforced_hull.effects.combatHullDamage` |
| `(1 + MODIFIERS.leaky_seals.damageIncrease)` (any prefix) | `SHIP_CONFIG.QUIRKS.leaky_seals.effects.combatHullDamage` |
| `MODIFIERS.hot_thruster.evasiveBonus` | `SHIP_CONFIG.QUIRKS.hot_thruster.effects.evasiveChance` |
| `MODIFIERS.efficient_drive.fleeBonus` | `SHIP_CONFIG.UPGRADES.efficient_drive.effects.evasiveChance` |
| `MODIFIERS.sensitive_sensors.distressBonus` | `SHIP_CONFIG.QUIRKS.sensitive_sensors.effects.distressChance` |
| `MODIFIERS.lucky_ship.negateChanceBase` | `SHIP_CONFIG.QUIRKS.lucky_ship.effects.luckyNegate` |

These are the files to change:
- `tests/unit/combat-manager-coverage.test.js:229,254,268,280-281`. At 280,
  `20 * (1 - r)` then `*= 1 + l` becomes `20 * <reinforced>` then
  `*= <leaky>`.
- `tests/unit/combat-hull-damage-display.test.jsx:11-16`. Drop `MODIFIERS`
  from the destructure and import `SHIP_CONFIG`.
- `tests/unit/combat-odds-display-safety-net.test.jsx:54,57`.
- `tests/unit/combat-odds.test.js:89`.
- `tests/unit/combat-hull-effect-display.test.jsx:11-12`. Replace
  `pct` and the destructure with:

  ```js
  import { SHIP_EFFECTS } from '@game/utils/ship-effects.js';
  const hullLine = (def) =>
    SHIP_EFFECTS.combatHullDamage.label(def.effects.combatHullDamage);
  ```

  The three expected strings then become
  `hullLine(SHIP_CONFIG.UPGRADES.reinforced_hull)` and
  `hullLine(SHIP_CONFIG.QUIRKS.leaky_seals)`. They render as "Combat hull
  damage: -25%" and "+10%", exactly as today. Rename the `describe` to say
  "from ship effects".

**Step 3: Point `formatCombatHullEffect` at the catalogue**

In `src/features/upgrades/upgradesUtils.js`, drop `COMBAT_CONFIG` from the
import and replace the function body. Task 13 deletes the function; this keeps
it working until then.

```js
import { SHIP_CONFIG } from '@game/constants.js';
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';

export function formatCombatHullEffect(id) {
  const def = SHIP_CONFIG.QUIRKS[id] ?? getUpgradeDefinition(id);
  return formatShipEffects(def?.effects, ['combatHullDamage'])[0] ?? null;
}
```

Keep the JSDoc and make it say "read from the ship effect catalogue".

**Step 4: Point the CombatPanel "Combat Modifiers" list at the catalogue**

In `src/features/danger/CombatPanel.jsx`, add these imports:

```js
import {
  formatShipEffects,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
```

Above the component, add:

```js
// Effects that change how a fight goes; the rest belong to Ship Status
const COMBAT_EFFECT_KEYS = [
  'evasiveChance',
  'distressChance',
  'combatHullDamage',
  'luckyNegate',
];
```

Inside the component, after `quirks` and `upgrades` are read, add:

```js
  const combatItems = [
    ...(upgrades ?? []).map((id) => ['upgrade', id, getUpgradeDefinition(id)]),
    ...(quirks ?? []).map((id) => ['quirk', id, SHIP_CONFIG.QUIRKS[id]]),
  ]
    .map(([kind, id, def]) => ({
      kind,
      id,
      name: def?.name ?? id,
      lines: formatShipEffects(def?.effects, COMBAT_EFFECT_KEYS),
    }))
    .filter((item) => item.lines.length > 0);
```

Replace the whole `{(upgrades?.length > 0 || quirks?.length > 0) && (...)}`
block (lines 193–226) with:

```jsx
          {combatItems.length > 0 && (
            <div className="combat-modifiers">
              <h4>Combat Modifiers</h4>
              <div className="modifiers-grid">
                {combatItems.map((item) => (
                  <div key={item.id} className={`modifier-item ${item.kind}`}>
                    <span className="modifier-name">{item.name}</span>
                    <span className="modifier-effects">
                      {item.lines.join(', ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
```

Delete `getModifierEffectsText`. If `formatModifierName` has no other users
in the file, drop it from the `string-utils` import too. Keep `COMBAT_CONFIG`
in the import, because the panel still reads `EVASIVE` and the other base
values.

**Step 5: Verify**

Run: `npm test -- tests/unit/combat-panel.test.jsx tests/unit/combat-hull-effect-display.test.jsx tests/unit/combat-manager-coverage.test.js`
Expected: PASS. Then run `make all`, which must be green, with `knip` clean.

**Step 6: Commit**

```bash
git add -A src/game/constants.js src/features/danger/CombatPanel.jsx src/features/upgrades/upgradesUtils.js tests/unit
git commit -m "refactor(combat): delete COMBAT_CONFIG.MODIFIERS; panels read ship effects" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Pirate chance reads `pirateEncounterChance`

**Files:**
- Modify: `src/game/state/managers/danger.js:148, 169-171`
- Modify: `src/game/constants.js:1329-1330` (delete `ADVANCED_SENSORS_PIRATE_REDUCTION`)
- Modify: `tests/property/encounter-probability-modifiers.property.test.js:160`

**Step 1:** In `danger.js`, drop `ADVANCED_SENSORS_PIRATE_REDUCTION` from the
destructure. Import `getShipEffect` from `@game/utils/ship-effects.js`.
Replace the `advanced_sensors` `if` with:

```js
    probability *= getShipEffect(
      'pirateEncounterChance',
      gameState.ship.quirks,
      gameState.ship.upgrades
    );
```

**Step 2:** Delete the constant and its comment from `DANGER_CONFIG`.

**Step 3:** In the property test, replace
`DANGER_CONFIG.ADVANCED_SENSORS_PIRATE_REDUCTION` with
`SHIP_CONFIG.UPGRADES.advanced_sensors.effects.pirateEncounterChance`, and add
`SHIP_CONFIG` to its import.

Run: `npm test -- tests/property/encounter-probability-modifiers.property.test.js`
Expected: PASS. Then run `make all`, which must be green.

**Step 4: Commit**

```bash
git add src/game/state/managers/danger.js src/game/constants.js tests/property/encounter-probability-modifiers.property.test.js
git commit -m "refactor(danger): pirate chance reads the advanced sensors ship effect" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Ship, capabilities, NPC and info broker read `getShipEffect`

**Files:**
- Modify: `src/game/state/managers/ship.js:77-97`
- Modify: `src/game/utils/ship-capabilities.js:28-55`
- Modify: `src/game/state/managers/npc.js:225-237`
- Modify: `src/game/state/managers/info-broker.js:167-169`

The behavior doesn't change. The existing tests are the safety net:
`tests/unit/ship-manager.test.js`, the save-load tests and the NPC reputation
tests.

**Step 1: `applyQuirkModifiers`.** Keep the loud failure on unknown ids,
because `getShipEffectSources` skips them:

```js
  applyQuirkModifiers(baseValue, attribute, quirks) {
    for (const quirkId of quirks) {
      // An unknown id here means corrupt state; fail loudly
      if (!SHIP_CONFIG.QUIRKS[quirkId]) {
        throw new Error(
          `Invalid quirk ID: ${quirkId} not found in SHIP_CONFIG.QUIRKS`
        );
      }
    }
    return baseValue * getShipEffect(attribute, quirks);
  }
```

**Step 2: `computeShipCapabilities`.** Upgrades only. Quirks apply their
fuel, hull and life support multipliers in `game-navigation.js`, so passing
them here would count them twice.

```js
export function computeShipCapabilities(upgradeIds, onUnknown = () => {}) {
  for (const id of upgradeIds) {
    if (!getUpgradeDefinition(id)) onUnknown(id);
  }
  // Literal keys, so guard test 3 can find each reader
  return {
    fuelCapacity:
      SHIP_CONFIG.FUEL_CAPACITY +
      getShipEffect('fuelCapacity', [], upgradeIds),
    cargoCapacity:
      NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY +
      getShipEffect('cargoCapacity', [], upgradeIds),
    fuelConsumption: getShipEffect('fuelConsumption', [], upgradeIds),
    hullDegradation: getShipEffect('hullDegradation', [], upgradeIds),
    lifeSupportDrain: getShipEffect('lifeSupportDrain', [], upgradeIds),
    hiddenCargoCapacity: getShipEffect('hiddenCargoCapacity', [], upgradeIds),
  };
}
```

**Step 3: `npc.js`.** Import `getShipEffect`. Replace the `smooth_talker`
block with:

```js
    if (amount > 0) {
      modifiedAmount *= getShipEffect(
        'npcRepGain',
        this.capabilities.getShipQuirks()
      );
    }
```

If nothing else in the file uses `SHIP_CONFIG`, drop it from the import.

**Step 4: `info-broker.js`.**

```js
    const hasAdvancedSensors = getShipEffect(
      'eventVisibility',
      [],
      this.capabilities.getShipUpgrades()
    );
```

Run: `npm test -- tests/unit/ship-manager.test.js` and then `make all`. Both
must be green.

**Step 5: Commit**

```bash
git add src/game/state/managers/ship.js src/game/utils/ship-capabilities.js src/game/state/managers/npc.js src/game/state/managers/info-broker.js
git commit -m "refactor(ship): quirk, capability, reputation and sensor lookups read ship effects" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Guard test 3, every key has a reader

**Files:**
- Test: `tests/unit/ship-effects-catalogue.test.js`

**Step 1: Add the test**

```js
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function gameSource(dir = 'src/game') {
  return readdirSync(dir, { withFileTypes: true })
    .map((e) =>
      e.isDirectory()
        ? gameSource(join(dir, e.name))
        : /\.jsx?$/.test(e.name)
          ? readFileSync(join(dir, e.name), 'utf8')
          : ''
    )
    .join('\n');
}

  it('every catalogue key is read by game code', () => {
    const source = gameSource();
    for (const key of Object.keys(SHIP_EFFECTS)) {
      const read =
        source.includes(`getShipEffect('${key}'`) ||
        source.includes(`getShipEffectSources('${key}'`);
      expect(read, key).toBe(true);
    }
  });
```

**Step 2: Run it**

Run: `npm test -- tests/unit/ship-effects-catalogue.test.js`
Expected: PASS. If a key fails, a reader in Tasks 3–6 used a variable
instead of a literal key; fix that reader, not the test. To check that the
test can fail, rename one literal temporarily, watch the test go red, then
revert.

**Step 3: Commit**

```bash
git add tests/unit/ship-effects-catalogue.test.js
git commit -m "test(ship): every ship effect key has a reader in game code" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase 3: New mechanics (design step 3, one commit each)

### Task 8: Sensitive Sensors raises the salvage chance

**Files:**
- Modify: `src/game/constants.js` (`NARRATIVE_EVENT_CONFIG.JUMP_SALVAGE_BASE_CHANCE: 0.05`; `sensitive_sensors.effects.salvageChance: 1.5`)
- Modify: `src/game/utils/ship-effects.js` (catalogue key)
- Modify: `src/game/data/narrative-events.js:321`
- Modify: `src/game/state/managers/encounter-trigger.js:153-174`
- Test: `tests/unit/salvage-chance.test.js`

**Step 1: Write the failing test**

```js
import { describe, expect, it } from 'vitest';

import { NARRATIVE_EVENT_CONFIG, SHIP_CONFIG } from '@game/constants.js';

import { createRealGame } from '../test-utils.js';

describe('jump salvage chance', () => {
  const contextFor = (quirks) => {
    const game = createRealGame({ seed: 'salvage-chance' });
    game.state.ship.quirks = quirks;
    return game.encounterTriggerManager.buildJumpContext(0, game.state);
  };

  it('is the base chance on an ordinary ship', () => {
    expect(contextFor([]).chances.salvage_chance).toBeCloseTo(
      NARRATIVE_EVENT_CONFIG.JUMP_SALVAGE_BASE_CHANCE
    );
  });

  it('is raised by Sensitive Sensors', () => {
    expect(contextFor(['sensitive_sensors']).chances.salvage_chance).toBeCloseTo(
      NARRATIVE_EVENT_CONFIG.JUMP_SALVAGE_BASE_CHANCE *
        SHIP_CONFIG.QUIRKS.sensitive_sensors.effects.salvageChance
    );
  });
});
```

Run it. Expected: FAIL, because `JUMP_SALVAGE_BASE_CHANCE` is undefined.

**Step 2: Implement it**

- Add `JUMP_SALVAGE_BASE_CHANCE: 0.05` to `NARRATIVE_EVENT_CONFIG`, with the
  comment "Per-jump chance of the salvage narrative before ship effects".
- Add `salvageChance: 1.5` to `sensitive_sensors.effects`.
- Add the catalogue entry after `pirateEncounterChance`:
  `salvageChance: { combine: 'multiply', label: percentChange('Salvage find chance') }`.
- In `narrative-events.js`, change `jump_salvage` to `chance: 'salvage_chance'`.
- In `buildJumpContext`, add to `chances`:

  ```js
        salvage_chance:
          NARRATIVE_EVENT_CONFIG.JUMP_SALVAGE_BASE_CHANCE *
          getShipEffect('salvageChance', state.ship.quirks, state.ship.upgrades),
  ```

  Import `getShipEffect` and `NARRATIVE_EVENT_CONFIG`.

Run the test. Expected: PASS. Then run `make all`, which must be green.

**Step 3: Commit**

```bash
git add src/game/constants.js src/game/utils/ship-effects.js src/game/data/narrative-events.js src/game/state/managers/encounter-trigger.js tests/unit/salvage-chance.test.js
git commit -m "feat(ship): Sensitive Sensors raises the jump salvage chance" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Sticky Cargo Seal hides cargo better but costs fuel to dump

**Files:**
- Modify: `src/game/constants.js` (`sticky_seal.effects`)
- Modify: `src/game/utils/ship-effects.js` (two catalogue keys)
- Modify: `src/game/state/managers/inspection.js:125-126`
- Modify: `src/game/state/game-coordinator.js:379-392` (inspection capabilities)
- Modify: `src/game/state/capabilities.js:96-110` (typedef)
- Modify: `src/game/state/managers/combat.js` (`resolveDumpCargo`, `getCombatOdds`)
- Modify: `src/features/danger/CombatPanel.jsx:328-331`
- Modify: `src/features/danger/inspectionUtils.js` and `src/features/danger/InspectionPanel.jsx:47`
- Test: `tests/unit/sticky-seal.test.js`

**Step 1: Write the failing discovery test**

Copy `computeInspectionRng` and `findDayForRng` from
`tests/unit/inspection-manager.test.js:24-42`. Then:

```js
import { describe, expect, it } from 'vitest';

import { INSPECTION_CONFIG, SHIP_CONFIG } from '@game/constants.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';

import { createTestGame } from '../test-utils.js';

// computeInspectionRng and findDayForRng copied here

describe('Sticky Cargo Seal', () => {
  it('lowers the chance inspectors find hidden cargo', () => {
    const game = createTestGame();
    const system = 0;
    const security = INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core;
    const base = INSPECTION_CONFIG.HIDDEN_CARGO_DISCOVERY_CHANCE * security;
    const sealed =
      base * SHIP_CONFIG.QUIRKS.sticky_seal.effects.hiddenCargoDiscovery;
    // A roll an ordinary ship loses but a sealed ship wins
    const day = findDayForRng(system, (r) => r >= sealed && r < base);

    game.state.player.currentSystem = system;
    game.state.player.daysElapsed = day;
    game.state.ship.hiddenCargo = [{ good: 'electronics', qty: 1, buyPrice: 10 }];
    game.state.ship.quirks = ['sticky_seal'];

    const outcome = game.resolveInspection('cooperate', game.getState());
    expect(outcome.costs.hiddenCargoConfiscated).toBeUndefined();
  });
});
```

Before running it, check two things in `tests/unit/inspection-manager.test.js`:
which day field and which entry point drive `resolveInspection`, and whether
system 0 uses the `core` multiplier. Use what that file does.

Run it. Expected: FAIL. Either `hiddenCargoDiscovery` is undefined, which
gives NaN and no match, or the cargo is found.

**Step 2: Implement discovery**

- `sticky_seal.effects` becomes `{ hiddenCargoDiscovery: 0.7, dumpCargoFuel: 5 }`.
- Add these catalogue entries after `salvageChance`:
  `hiddenCargoDiscovery: { combine: 'multiply', label: percentChange('Hidden cargo discovery chance') }`
  and `dumpCargoFuel: { combine: 'add', label: amount('Dump Cargo fuel cost') }`.
- Add `getShipQuirks: () => this.state.ship.quirks` and
  `getShipUpgrades: () => this.state.ship.upgrades` to the
  `InspectionManager` capabilities in `game-coordinator.js`, and to the
  `InspectionCapabilities` typedef.
- In `inspection.js`:

  ```js
      const discoveryChance =
        INSPECTION_CONFIG.HIDDEN_CARGO_DISCOVERY_CHANCE *
        securityMultiplier *
        getShipEffect(
          'hiddenCargoDiscovery',
          this.capabilities.getShipQuirks(),
          this.capabilities.getShipUpgrades()
        );
  ```

- Give `calculateInspectionAnalysis` in `inspectionUtils.js` a sixth
  parameter, `discoveryMultiplier = 1`, documented as "the ship's
  hiddenCargoDiscovery effect". Multiply it into
  `hiddenCargoDiscoveryChance`. In `InspectionPanel.jsx`, read `quirks` and
  `upgrades` with `useGameEvent(EVENT_NAMES.QUIRKS_CHANGED)` and
  `useGameEvent(EVENT_NAMES.UPGRADES_CHANGED)`, and pass
  `getShipEffect('hiddenCargoDiscovery', quirks, upgrades)`. If the call sits
  in a `useMemo`, add both to its deps.

Run it. Expected: PASS.

**Step 3: Write the failing dump-fuel test**

Add this to the same file:

```js
  it('makes Dump Cargo cost more fuel, and the odds show it', () => {
    const game = createTestGame();
    game.state.ship.quirks = ['sticky_seal'];
    const expected =
      COMBAT_CONFIG.DUMP_CARGO.FUEL_COST +
      SHIP_CONFIG.QUIRKS.sticky_seal.effects.dumpCargoFuel;

    expect(game.combatManager.resolveDumpCargo().costs.fuel).toBe(expected);
    expect(game.getCombatOdds({}).dumpCargo.fuelCost).toBe(expected);
  });
```

Add `COMBAT_CONFIG` to the import. Run it. Expected: FAIL.

**Step 4: Implement dump fuel**

In `combat.js`:

```js
  /** Fuel Dump Cargo burns, after ship effects. */
  getDumpCargoFuelCost() {
    return (
      COMBAT_CONFIG.DUMP_CARGO.FUEL_COST +
      getShipEffect(
        'dumpCargoFuel',
        this.capabilities.getShipQuirks(),
        this.capabilities.getShipUpgrades()
      )
    );
  }
```

In `resolveDumpCargo`, use `fuel: this.getDumpCargoFuelCost()` and update its
JSDoc to match. In `getCombatOdds`, add
`dumpCargo: { fuelCost: this.getDumpCargoFuelCost() }` and add it to the
`@returns` type. In `CombatPanel.jsx:330`, replace
`{COMBAT_CONFIG.DUMP_CARGO.FUEL_COST}` with
`{combatAnalysis.dumpCargo.fuelCost}`.

A test that builds a `CombatManager` without `getShipQuirks` and
`getShipUpgrades`, and calls `resolveDumpCargo`, now throws. Add both
capabilities to that test's mock.

Run: `npm test -- tests/unit/sticky-seal.test.js`, then `make all`. Both
must be green.

**Step 5: Commit**

```bash
git add -A src tests/unit/sticky-seal.test.js
git commit -m "feat(ship): Sticky Cargo Seal hides cargo from inspectors and slows Dump Cargo" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Extended Tank and Expanded Hold tradeoffs become real

**Files:**
- Modify: `src/game/constants.js` (`extended_tank.effects`, `expanded_hold.effects`)
- Test: `tests/unit/upgrade-tradeoffs.test.js`

**Step 1: Write the failing test**

```js
import { describe, expect, it } from 'vitest';

import { COMBAT_CONFIG, SHIP_CONFIG } from '@game/constants.js';

import { createRealGame } from '../test-utils.js';

function ship(upgrades) {
  const game = createRealGame({ seed: 'tradeoffs' });
  game.state.ship.quirks = [];
  game.state.ship.upgrades = upgrades;
  game.state.ship.engine = 100;
  game.state.player.karma = 0;
  return game;
}

describe('upgrade tradeoffs', () => {
  it('Extended Fuel Tank takes more combat hull damage', () => {
    const { failure } = ship(['extended_tank']).getCombatHullDamage().evasive;
    expect(failure).toBe(
      Math.round(
        COMBAT_CONFIG.EVASIVE.FAILURE_HULL_DAMAGE *
          SHIP_CONFIG.UPGRADES.extended_tank.effects.combatHullDamage
      )
    );
  });

  it('Expanded Cargo Hold lowers evasive odds, with a named penalty', () => {
    const odds = ship(['expanded_hold']).getCombatOdds({}).evasive;
    expect(odds.finalChance).toBeCloseTo(
      COMBAT_CONFIG.EVASIVE.BASE_CHANCE +
        SHIP_CONFIG.UPGRADES.expanded_hold.effects.evasiveChance
    );
    expect(odds.modifiers).toContainEqual(
      expect.objectContaining({
        name: 'Expanded Cargo Hold Upgrade',
        type: 'penalty',
      })
    );
  });
});
```

Run it. Expected: FAIL.

**Step 2: Implement it**

`extended_tank.effects` gains `combatHullDamage: 1.1`. `expanded_hold.effects`
gains `evasiveChance: -0.1`.

Run it, then `make all`. Both must be green.

**Step 3: Commit**

```bash
git add src/game/constants.js tests/unit/upgrade-tradeoffs.test.js
git commit -m "feat(upgrades): Extended Tank and Expanded Hold carry their stated tradeoffs" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Efficient Drive costs evasion

**Files:**
- Modify: `src/game/constants.js` (`efficient_drive.effects.evasiveChance`)
- Test: `tests/unit/upgrade-tradeoffs.test.js`

**Step 1: Write the failing test**

```js
  it('Efficient Drive lowers evasive odds: efficiency, not speed', () => {
    const odds = ship(['efficient_drive']).getCombatOdds({}).evasive;
    expect(odds.finalChance).toBeLessThan(COMBAT_CONFIG.EVASIVE.BASE_CHANCE);
    expect(odds.modifiers).toContainEqual(
      expect.objectContaining({
        name: 'Efficient Drive System Upgrade',
        type: 'penalty',
      })
    );
  });
```

Run it. Expected: FAIL.

**Step 2:** Set `efficient_drive.effects.evasiveChance` to `-0.1`.

Run it, then `make all`. `combat-odds-display-safety-net` reads the value
from effects, so it follows the change.

**Step 3: Commit**

```bash
git add src/game/constants.js tests/unit/upgrade-tradeoffs.test.js
git commit -m "feat(upgrades): Efficient Drive trades evasion for fuel economy" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Lucky Ship can undo a mechanical failure

**Files:**
- Modify: `src/game/state/managers/mechanical-failure.js:24-60, 94-120`
- Modify: `src/game/state/game-coordinator.js:403-414` (capabilities)
- Modify: `src/game/state/capabilities.js:127-138` (typedef)
- Modify: `src/game/state/managers/encounter-trigger.js:220-229`
- Modify: `src/features/danger/MechanicalFailurePanel.jsx`
- Modify: `src/game/constants.js` (`FAILURE_CONFIG.LUCKY_DESCRIPTION`)
- Modify: `src/game/utils/ship-effects.js` (`luckyNegate` label)
- Modify: `tests/unit/mechanical-failure.test.js:20-30` (mock capabilities)
- Test: `tests/unit/lucky-mechanical.test.js`, `tests/unit/mechanical-failure-panel.test.jsx`

**Step 1: Write the failing seeded test**

```js
import { describe, expect, it, vi } from 'vitest';

import { FAILURE_CONFIG, SHIP_CONFIG } from '@game/constants.js';
import { MechanicalFailureManager } from '@game/state/managers/mechanical-failure.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';

const roll = (day, type) =>
  new SeededRandom(buildEncounterSeed(day, 0, type)).next();

// A day whose failure check breaches a weak hull and whose luck roll passes
function luckyBreachDay() {
  const luck = SHIP_CONFIG.QUIRKS.lucky_ship.effects.luckyNegate;
  for (let d = 0; d < 20000; d++) {
    if (
      roll(d, 'check_mechanical') < FAILURE_CONFIG.HULL_BREACH.CHANCE &&
      roll(d, 'lucky_mechanical') < luck
    ) {
      return d;
    }
  }
  throw new Error('No lucky breach day in range');
}

function manager(day, quirks) {
  return new MechanicalFailureManager({
    getDaysElapsed: () => day,
    getCurrentSystem: () => 0,
    getShipCondition: () => ({ hull: 10, engine: 100, lifeSupport: 100 }),
    getCredits: () => 0,
    getShipQuirks: () => quirks,
    getShipUpgrades: () => [],
    getKarma: () => 0,
    emit: vi.fn(),
    markDirty: vi.fn(),
  });
}

describe('Lucky Ship and mechanical failures', () => {
  const day = luckyBreachDay();

  it('marks a failure it undoes', () => {
    expect(manager(day, ['lucky_ship']).checkMechanicalFailure()).toEqual({
      type: 'hull_breach',
      severity: 10,
      luckyNegated: true,
    });
  });

  it('leaves the failure alone without Lucky Ship', () => {
    expect(manager(day, []).checkMechanicalFailure()).toEqual({
      type: 'hull_breach',
      severity: 10,
    });
  });
});
```

Run it. Expected: FAIL, because there is no `luckyNegated`.

**Step 2: Implement the check**

Add `getShipQuirks`, `getShipUpgrades` and `getKarma` to the
`MechanicalFailureManager` capabilities in `game-coordinator.js` (from
`this.state.ship.quirks`, `this.state.ship.upgrades` and
`this.state.player.karma`) and to the `MechanicalFailureCapabilities`
typedef. Add the same three to the mock in
`tests/unit/mechanical-failure.test.js`, returning `[]`, `[]` and `0`.

In `mechanical-failure.js`, rename the current body of
`checkMechanicalFailure` to `_rollFailure()` without changing it, and add:

```js
  checkMechanicalFailure() {
    const failure = this._rollFailure();
    if (!failure) return null;

    // Its own seed, so luck never shifts which failure was rolled
    const luck = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        this.capabilities.getCurrentSystem(),
        'lucky_mechanical'
      )
    ).next();
    const chance = getLuckyNegateChance(
      this.capabilities.getShipQuirks(),
      this.capabilities.getShipUpgrades(),
      this.capabilities.getKarma()
    );
    return luck < chance ? { ...failure, luckyNegated: true } : failure;
  }
```

Run it. Expected: PASS.

**Step 3: Write the failing resolve test**

```js
  it.each(['hull_breach', 'engine_failure', 'life_support'])(
    'resolves a lucky %s with no cost',
    (type) => {
      const result = manager(day, ['lucky_ship']).resolveMechanicalFailure(
        type,
        'lucky'
      );
      expect(result).toEqual({
        success: true,
        costs: {},
        rewards: {},
        description: FAILURE_CONFIG.LUCKY_DESCRIPTION,
      });
    }
  );
```

Run it. Expected: FAIL. The engine failure case throws on the unknown
choice.

**Step 4: Implement it**

Add this to `FAILURE_CONFIG`:
`LUCKY_DESCRIPTION: 'Lucky ship. The fault clears itself before it does any damage.'`

At the top of `resolveMechanicalFailure`, before validation:

```js
    // checkMechanicalFailure already rolled the rescue; the panel only
    // offers 'lucky' for a failure it marked
    if (choice === 'lucky') {
      return {
        success: true,
        costs: {},
        rewards: {},
        description: FAILURE_CONFIG.LUCKY_DESCRIPTION,
      };
    }
```

Add `'lucky'` to the `@param choice` doc. Run it. Expected: PASS.

**Step 5: Carry the flag onto the encounter**

Add this test to `lucky-mechanical.test.js`:

```js
import { createRealGame } from '../test-utils.js';

  it('generateEncounter carries luckyNegated to the panel', () => {
    const game = createRealGame({ seed: 'lucky' });
    const data = game.encounterTriggerManager.generateEncounter(
      { encounter: { generator: 'mechanical_failure' } },
      {
        system: 0,
        mechanicalResult: { type: 'hull_breach', severity: 10, luckyNegated: true },
      }
    );
    expect(data.encounter.luckyNegated).toBe(true);
  });
```

Run it. Expected: FAIL. Then in `encounter-trigger.js:225-228`, add
`luckyNegated: Boolean(failure.luckyNegated),` to the encounter object. Run it
again. Expected: PASS.

**Step 6: Panel**

Add this to `tests/unit/mechanical-failure-panel.test.jsx`:

```js
  it('shows a lucky failure with a single Continue that sends lucky', () => {
    const onChoice = vi.fn();
    render(
      <MechanicalFailurePanel
        failure={{ ...makeFailure('engine_failure', 20), luckyNegated: true }}
        onChoice={onChoice}
        onClose={() => {}}
      />
    );
    expect(screen.queryByText(/Repair Options/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onChoice).toHaveBeenCalledWith('lucky');
  });
```

Run it. Expected: FAIL. Then, in `MechanicalFailurePanel.jsx`:

- Wrap the whole `<div className="failure-section repair-options">…</div>` in
  `{!failure.luckyNegated && ( … )}`. Directly before it, add:

  ```jsx
        {failure.luckyNegated && (
          <div className="failure-section lucky-outcome">
            <h3>Lucky Ship</h3>
            <p>{FAILURE_CONFIG.LUCKY_DESCRIPTION}</p>
          </div>
        )}
  ```

- Inside `<div className="failure-actions">`, wrap the existing children in
  `{failure.luckyNegated ? ( <button className="failure-btn primary" onClick={() => onChoice('lucky')}>Continue</button> ) : ( <>…existing…</> )}`.
- Import `FAILURE_CONFIG` if the file doesn't already.

Run it. Expected: PASS.

**Step 7: Update the label**

In `ship-effects.js`, change the `luckyNegate` label's text to
`'Chance to undo a failed combat roll or mechanical failure'`, keeping the
`, shifted by karma` suffix. Lucky Ship then reads "Chance to undo a failed
combat roll or mechanical failure: +5%, shifted by karma".

Run `make all`. It must be green.

**Step 8: Commit**

```bash
git add -A src tests/unit/lucky-mechanical.test.js tests/unit/mechanical-failure.test.js tests/unit/mechanical-failure-panel.test.jsx
git commit -m "feat(ship): Lucky Ship can undo a mechanical failure" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase 4: Display (design step 4)

### Task 13: Every panel uses `formatShipEffects`

**Files:**
- Modify: `src/features/ship-status/ShipStatusPanel.jsx:7-12, 79-83, 111`
- Modify: `src/features/upgrades/UpgradesPanel.jsx:14, 81, 156`
- Modify: `src/features/dev-admin/DevAdminPanel.jsx:734, 771`
- Modify: `src/features/upgrades/upgradesUtils.js` (delete `formatCombatHullEffect`, `formatUpgradeEffects`)
- Modify: `src/game/constants.js` (delete every quirk `effectLabel`)
- Delete: `tests/unit/quirk-effects-display.test.js`
- Modify: `tests/property/upgrades-utils-purity.property.test.js`
- Test: `tests/unit/ship-effects-display.test.jsx`

**Step 1: Write the failing test**

```jsx
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { SHIP_CONFIG } from '@game/constants.js';
import { formatShipEffects } from '@game/utils/ship-effects.js';

import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('quirk and upgrade effects come from the catalogue', () => {
  afterEach(cleanup);

  it('Ship Status lists every effect line of each quirk and upgrade', () => {
    const game = createRealGame();
    game.state.ship.quirks = ['hot_thruster'];
    game.state.ship.upgrades = ['expanded_hold'];
    render(<ShipStatusPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    for (const line of [
      ...formatShipEffects(SHIP_CONFIG.QUIRKS.hot_thruster.effects),
      ...formatShipEffects(SHIP_CONFIG.UPGRADES.expanded_hold.effects),
    ]) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
  });

  it('Upgrades panel shows Extended Tank capacity as an amount', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    const card = screen
      .getByText(SHIP_CONFIG.UPGRADES.extended_tank.name)
      .closest('.upgrade-card');
    expect(within(card).getByText('Fuel capacity: +50')).toBeInTheDocument();
  });
});
```

Run it. Expected: FAIL. Ship Status shows no "Evasive maneuvers chance", and
the Upgrades panel shows "Fuel capacity: 50%".

**Step 2: Implement it**

- **ShipStatusPanel.** Drop the `formatCombatHullEffect` import and
  `renderCombatHullEffect`. Import `formatShipEffects` from
  `@game/utils/ship-effects.js` and add:

  ```jsx
  const renderEffects = (effects) =>
    formatShipEffects(effects).map((line) => (
      <div className="quirk-effect" key={line}>
        {line}
      </div>
    ));
  ```

  In `renderQuirk`, replace the `effectLabel` block and
  `renderCombatHullEffect(quirkId)` with `{renderEffects(quirk.effects)}`. In
  `renderUpgrade`, replace `renderCombatHullEffect(upgradeId)` with
  `{renderEffects(upgrade.effects)}`.
- **UpgradesPanel.** Replace both `formatUpgradeEffects(x.effects, id)` calls
  with `formatShipEffects(x.effects)` and fix the imports.
- **DevAdminPanel.** For both tooltips, quirks at 734 and upgrades at 771:
  `title={[def?.description, ...formatShipEffects(def?.effects)].filter(Boolean).join('\n')}`,
  where `def` is `quirk` or `upgrade`.
- **upgradesUtils.js.** Delete `formatCombatHullEffect` and
  `formatUpgradeEffects`, plus any imports they leave unused.
- **constants.js.** Delete every quirk's `effectLabel`.
- Delete `tests/unit/quirk-effects-display.test.js`. Its job now belongs to
  the new test and to guard test 2.
- In `tests/property/upgrades-utils-purity.property.test.js`, switch to
  `formatShipEffects` from `@game/utils/ship-effects.js` and keep the purity
  and string-array properties.

Run the new test and `tests/unit/combat-hull-effect-display.test.jsx`.
Expected: PASS. Then run `make all`, which must be green, with `knip` clean.

**Step 3: Commit**

```bash
git add -A src tests
git commit -m "feat(ui): every quirk and upgrade effect line comes from the ship effect catalogue" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 14: Descriptions without numbers, the tradeoff rule and guard test 4

**Files:**
- Modify: `src/game/constants.js` (`UPGRADES` descriptions and comment)
- Test: `tests/unit/ship-effects-catalogue.test.js`

**Step 1: Write guard test 4 (failing)**

```js
  it('keeps numbers out of hand-written text', () => {
    for (const [id, def] of ITEMS) {
      for (const field of ['description', 'tradeoff', 'flavor']) {
        if (def[field] !== undefined) {
          expect(def[field], `${id}.${field}`).not.toMatch(/\d/);
        }
      }
    }
  });
```

Run it. Expected: FAIL on `extended_tank.description`.

**Step 2: Rewrite the descriptions**

| Upgrade | New `description` |
|---|---|
| `extended_tank` | `Auxiliary tank for longer hauls between refuels.` |
| `reinforced_hull` | `Extra plating against wear and weapons fire.` |
| `efficient_drive` | `Tuned drive core that burns less fuel per jump.` |
| `expanded_hold` | `More room in the hold for cargo.` |
| `smuggler_panels` | `Hidden compartment that inspectors may miss.` |
| `advanced_sensors` | `Long-range array. You see trouble coming, and markets moving next door.` |

Change `sensitive_sensors.description` to
`Sensor array picks up everything. Wreckage, distress beacons, the lot.` The
design made the quirk pure upside, so "Including false positives" promises a
drawback that no longer exists.

Leave `medical_bay`, `range_extender`, every other quirk text and every
`tradeoff` unchanged. Also delete the stale `// +50% of base 100` and
`// +50% of base 50` comments on the tank and hold values.

Above `UPGRADES: {`, add:

```js
  // A tradeoff is 'None', describes an effect in the generated effect list,
  // or describes a real rule outside the ship effect catalogue: Smuggler's
  // Panels' discovery penalty lives in inspection.js, and the Range
  // Extender's single use is the Pavonis run.
```

Run it. Expected: PASS. Then run `make all`, which must be green.

**Step 3: Commit**

```bash
git add src/game/constants.js tests/unit/ship-effects-catalogue.test.js
git commit -m "docs(upgrades): descriptions carry no numbers; the generated list does" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase 5: Close out (design step 5)

### Task 15: Point `notes/effects.md` at the design

**Step 1:** Replace the contents of `notes/effects.md` with:

```markdown
# Quirk and Upgrade Effects

Resolved. See `docs/plans/2026-12-02-ship-effects-design.md`. Effect values
live in each quirk or upgrade's `effects`, keys are listed in `SHIP_EFFECTS`
(`src/game/utils/ship-effects.js`), and
`tests/unit/ship-effects-catalogue.test.js` guards both.
```

**Step 2: Commit**

```bash
git add notes/effects.md
git commit -m "docs(notes): effects notes point at the ship effects design" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

**Step 3:** Run `make all` once more. Then do a short UAT in the running game:
- Ship Status for a ship with Hot Thruster and Expanded Hold.
- The Upgrades panel.
- A pirate fight with Efficient Drive: the breakdown shows a penalty line.
