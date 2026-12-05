# Pirate Threat Tiers Design

Fixes two backlog entries: "Pirates are almost always Moderate on the starting
ship" and "Combat intensity is always 'Moderate'".

## Problem

- `determineThreatLevel` (`src/game/utils/danger-utils.js`) puts a pirate crew
  in a tier only when cargo value passes ₡50,000 (Strong) or ₡100,000
  (Dangerous). Real buy prices run from ₡72 (grain) to ₡633 (tritium), so a
  full 50-unit hold tops out at about ₡31,650. The cargo tiers can't be
  reached.
- Mission cargo has `buyPrice: 0`, so it counts as ₡0 in both the threat tier
  and the encounter chance (`DangerManager.calculatePirateEncounterChance`).
- The tier only picks the pirate's portrait, label and colour. Combat odds read
  `strengthModifier` alone, which only a failed negotiation sets.
- `CombatPanel.jsx` hard-codes `const intensity = 'moderate'`.

The backlog's figure of "tritium at about ₡98" was wrong. Prices measured
across all systems on day 10:

| Good | Low | High |
|---|---|---|
| grain | 72 | 140 |
| ore | 101 | 224 |
| electronics | 237 | 491 |
| parts | 253 | 380 |
| medicine | 325 | 526 |
| tritium | 392 | 633 |

So the encounter-chance thresholds (₡15,000 / ₡20,000) can be reached. Only
the mission-cargo gap applies to them.

## 1. Cargo value and threat tier

A new `pirateCargoValue(cargo, activeMissions)` in `danger-utils.js` adds up
`qty × buyPrice` for each stack. For mission stacks it adds the matching active
mission's `rewards.credits`, counted once per mission even if the cargo is
split across stacks. A mission stack with no active mission counts ₡0.
`determineThreatLevel` and the encounter-chance code both use it.
`cargoValue` stays as it is, for net worth (`debt.js`) and the manifest total.

`determineThreatLevel` checks these in order:

| Check | Tier |
|---|---|
| value > ₡25,000 | dangerous |
| value > ₡15,000 | strong |
| hull < 30% | strong |
| outlaw rep > +50 | strong |
| outlaw rep < −50 | weak |
| value < ₡2,000 | weak |
| otherwise | moderate |

- "hull < 60% → moderate" is removed. It only ever returned the default and
  blocked the checks after it.
- `THREAT_LEVEL_CONFIG`: `CARGO_VALUE_DANGEROUS: 25000`,
  `CARGO_VALUE_STRONG: 15000`, new `CARGO_VALUE_WEAK: 2000`,
  `HULL_WARNING` removed. Strong matches
  `DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD`, so "pirates notice
  you" and "pirates send a stronger crew" start at the same value.
- Hostile outlaws (rep < −50) still get Weak. This is current behaviour and
  outside this change.

What players should see: an empty hold or a grain run draws Weak, mixed cargo
draws Moderate, a full hold of tritium or medicine draws Strong, and an
upgraded hold of expensive goods draws Dangerous. Weak may become the most
common tier early in the game; check this in UAT.

## 2. Combat odds, escalation and the combat screen

A new constant `THREAT_STRENGTH = { weak: -0.1, moderate: 0, strong: 0.1,
dangerous: 0.2 }`. `finishOdds` (`combat.js`) subtracts
`THREAT_STRENGTH[encounter.threatLevel ?? THREAT_ESCALATION_DEFAULT]` from
every combat option's chance. The odds list shows the tier as "Weak Crew"
(bonus), "Strong Crew" or "Dangerous Crew" (penalty). Moderate adds no line.
The "Escalated Threat" label goes away.

`escalateEncounter` only raises `threatLevel`. `strengthModifier` is removed
from the code, from the `PirateEncounter` type and from
`NEGOTIATION_CONFIG.COUNTER_PROPOSAL.FAILURE_STRENGTH_INCREASE`. Pending
encounters aren't saved, so nothing needs migrating.

| Tier | Before | After |
|---|---|---|
| Weak | 0 | +10 |
| Moderate | 0 | 0 |
| Strong | 0 | −10 |
| Dangerous | 0 | −20 |
| Escalated, moderate → strong | −10 | −10 |
| Escalated, dangerous → dangerous | −10 | −20 |

Negotiation odds don't change.

Combat screen: the "Combat Intensity" row becomes "Threat Level" and shows
`combat.threatLevel`. `getThreatLevelColor` moves from
`PirateEncounterPanel.jsx` to a shared module in `src/features/danger/`, and
both panels use it. `getCombatIntensityColor`, the light/heavy/intense
vocabulary and their CSS classes are deleted; the CSS classes are renamed to
match.

## 3. Wiring, tests and docs

- `EncounterOddsState` and the inline type on `determineThreatLevel` gain
  `missions: { active: Mission[] }`. Both callers already pass full state.
- `DangerManager.calculateCargoValue` uses `pirateCargoValue`.

Tests, written one failing test at a time:

- `pirateCargoValue`: trade cargo only; a mission stack at its reward; a
  mission split across two stacks counted once; a stack whose mission is no
  longer active counts ₡0.
- `determineThreatLevel`: one case per table row, including a full 50-unit
  tritium hold (about ₡20k) giving `strong`.
- Encounter chance: an empty hold carrying a ₡16k mission triggers the 1.2×
  multiplier.
- `finishOdds`: strength and label per tier; escalation from moderate to
  strong still costs 10 points.
- `CombatPanel`: renders "Threat Level: Strong" from `combat.threatLevel`.
- Rewrite the tests that pass `strengthModifier`: `combat-odds`,
  `combat-lucky-negation` (it used `strengthModifier: 1.0` to force 0% odds;
  force the outcome another way), `escalate-encounter` and
  `encounter-panels-follow-game-checks`.
- Keep `encounter-probability-modifiers.property.test.js` green; its
  generators may need a `missions` field.

Docs: remove both backlog entries. Update any docs that describe threat tiers.
Add a backlog entry for the item below.

## Out of scope

`NegotiationPanel` shows its own "Cargo value", estimated from `BASE_PRICES`
(`calculateCargoValue` in `NegotiationPanel.jsx`). That is a third valuation.
Making it match `pirateCargoValue` needs the active missions in React, so it
goes in the backlog.

## UAT

Run about 10 pirate encounters across four setups: an empty hold, a grain run,
a full tritium hold, and a mission. All four tiers should appear, and the
combat screen's tier should match the encounter screen's.
