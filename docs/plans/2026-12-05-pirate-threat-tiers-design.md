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
| value ≥ ₡20,000 | dangerous |
| value ≥ ₡15,000 | strong |
| hull < 30% | strong, and the player is told why |
| value < ₡4,000 | weak |
| otherwise | moderate |

- "hull < 60% → moderate" is removed. It only ever returned the default and
  blocked the checks after it.
- The outlaw-reputation rules (rep > +50 → strong, rep < −50 → weak) are
  removed. Outlaw reputation keeps only its effect on encounter chance.
  The old rules contradicted the pre-jump warning ("Outlaw reputation may
  deter some pirates"), Whisper and the encounter-chance formula. Winning a
  return fire raises outlaw rep, so they made won fights earn harder fights.
  The Weak side was close to unreachable, since the only decrease is −2 for
  a failed illegal job. See `paad/adrs/0012-pirate-crew-strength-from-hold-and-hull.md`.
- `THREAT_LEVEL_CONFIG`: `CARGO_VALUE_STRONG` and `CARGO_VALUE_DANGEROUS`
  are `DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD` and
  `HIGH_VALUE_THRESHOLD` themselves, not copies, and both checks use `>=` as
  the encounter-chance code does. A hold that draws 1.2× the pirates always
  draws a Strong crew, and one that draws 1.5× a Dangerous one, and tuning
  one set of thresholds moves the other. New `CARGO_VALUE_WEAK: 4000`.
  `HULL_WARNING`, `OUTLAW_REP_STRONG` and `OUTLAW_REP_WEAK` are removed.

### Pirates smell blood

A ship below 30% hull meets a Strong crew whatever its hold is worth, unless
the hold already makes the crew Strong or Dangerous. Now that the tier moves
the odds, this costs a damaged ship with a cheap hold 20 points (Weak's +10
becomes Strong's −10). That is intended. It is bounded: hull doesn't raise
encounter chance, jumps are blocked at hull 20 or below until the player
repairs, and Surrender and Dump Cargo don't depend on the tier.

The player must be able to see the cause. When the hull rule is what makes
the crew Strong, the encounter carries `threatCause: 'hull'`, and the
encounter screen shows "They've seen your damaged hull." under the Threat
Level. The rule lives in one exported helper, `hullDrawsCrew(gameState)`
(hold under the Strong threshold and hull under `HULL_CRITICAL`). Both
`determineThreatLevel` and the encounter generator use it, so the tier and
the line can't disagree. Escalation copies the encounter, so the cause stays
with an escalated crew.

What players should see, on the starting 50-unit hold:

| Hold | Value | Tier |
|---|---|---|
| Starting cargo (20 grain bought at Sol) | about ₡2,800 | weak |
| Full hold of cheap grain (₡72) | ₡3,600 | weak |
| Full hold of grain at the top price (₡140) | ₡7,000 | moderate |
| Full hold of medicine at the cheapest (₡325) | ₡16,250 | strong |
| Full hold of tritium at the cheapest (₡392) | ₡19,600 | strong |
| 30 tritium at ₡500 | ₡15,000 | strong |
| 40 tritium at ₡500 | ₡20,000 | dangerous |
| Full hold of tritium at ₡500 | ₡25,000 | dangerous |
| 40 tritium at ₡400 plus a ₡5,000 job | ₡21,000 | dangerous |

All four tiers are reachable without the Expanded Hold. The player starts
with ₡5,000, so Strong and Dangerous come once they can afford a hold of
medicine or tritium. One job pays at most about ₡10,900 (illegal base
₡4,000 × 1.75 for 3 hops × 1.3 for a dangerous destination × 1.2 priority),
so a job adds to cargo value but can't reach Strong on its own. Weak may
become the most common tier early in the game; check this in UAT.

Tritium sells for ₡401 or more in 95% of markets, so a full 50-unit hold of
tritium is almost always Dangerous; the ₡392 Strong row is the rare cheap
case.

The thresholds are fixed amounts, sized for the 50-unit hold. With the
Expanded Hold (75 units) a full hold of anything but grain or ore is
Dangerous. This is intended: a bigger hold draws bigger pirates, the same
way it already draws more of them through the encounter-chance thresholds.
Strong stays reachable late in the game through a part-full hold or hull
below 30%.

Share of markets (all stars, days 0–59) giving each tier for a full hold:

| Full hold | Weak | Moderate | Strong | Dangerous |
|---|---|---|---|---|
| 50 grain | 15% | 85% | – | – |
| 50 ore | – | 100% | – | – |
| 50 electronics | – | 9% | 51% | 40% |
| 50 parts | – | 40% | 60% | – |
| 50 medicine | – | 1% | 31% | 67% |
| 50 tritium | – | – | 5% | 95% |
| 75 grain or ore | – | ~100% | – | – |
| 75 electronics | – | – | 3% | 97% |
| 75 parts | – | – | 11% | 89% |
| 75 medicine or tritium | – | – | – | 100% |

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

The counter-proposal's failure line in `NegotiationPanel.jsx` and
`PirateEncounterPanel.jsx` used `FAILURE_STRENGTH_INCREASE` to say "+10%".
It now comes from the tiers: the cost is `THREAT_STRENGTH[current] −
THREAT_STRENGTH[escalated]`, so the line reads, for example, "Failure: crew
escalates to Strong (−10% combat odds)". A Dangerous crew can't escalate, so
failing costs no odds there and the line says so: "Failure: combat, no change
in odds". One helper beside `getThreatLevelColor` builds the line for both
panels.

Combat screen: the "Combat Intensity" row becomes "Threat Level" and shows
`combat.threatLevel`. `getThreatLevelColor` moves from
`PirateEncounterPanel.jsx` to a shared module in `src/features/danger/`, and
both panels use it. `getCombatIntensityColor`, the light/heavy/intense
vocabulary and their CSS classes are deleted; the CSS classes are renamed to
match.

## 3. Wiring, tests and docs

- `EncounterOddsState` and the inline type on `determineThreatLevel` gain
  `missions: { active: Mission[] }`, required, so `tsc` catches any caller
  that builds a partial state. `encounter-trigger.js` already passes full
  state. `DangerWarningDialog.jsx` builds its own object: it subscribes to
  `EVENT_NAMES.MISSIONS_CHANGED` and passes `missions`, so the pre-jump
  warning shows the same pirate chance the jump rolls.
- `DangerManager.calculatePirateEncounterChance` calls `pirateCargoValue`
  directly. `DangerManager.calculateCargoValue` is deleted: it was a
  cargo-only wrapper whose one caller was that line.

Tests, written one failing test at a time:

- `pirateCargoValue`: trade cargo only; a mission stack at its reward; a
  mission split across two stacks counted once; a stack whose mission is no
  longer active counts ₡0.
- `determineThreatLevel`: one case per table row, plus a full 50-unit
  tritium hold at ₡392 (₡19,600) giving `strong` and at ₡500 (₡25,000)
  giving `dangerous`. A hold of exactly ₡15,000 is `strong` and exactly
  ₡20,000 is `dangerous`. Outlaw rep of ±100 doesn't change the tier.
- `hullDrawsCrew`: true for hull under 30% with a hold under the Strong
  threshold; false once the hold itself is Strong.
- Encounter generator: a pirate encounter at hull under 30% with a cheap
  hold carries `threatCause: 'hull'`; at full hull it carries none.
- Encounter screen: shows "They've seen your damaged hull." only when
  `threatCause` is `'hull'`.
- Encounter chance: ₡13,000 of trade cargo plus a ₡2,500 job triggers the
  1.2× multiplier, which trade cargo alone would not.
- `DangerWarningDialog`: with a job aboard, the pirate chance it shows
  matches `calculatePirateEncounterChance` on full state.
- `finishOdds`: strength and label per tier; escalation from moderate to
  strong still costs 10 points.
- `CombatPanel`: renders "Threat Level: Strong" from `combat.threatLevel`.
- Counter-proposal failure line: 10 points and the next tier's name for weak,
  moderate and strong; "no change in odds" for dangerous; both panels show
  the same line.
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
Making it match `pirateCargoValue` is small: React already gets the active
missions through `MISSIONS_CHANGED`. It's left out to keep this change to the
tier and the odds, so it goes in the backlog.

## UAT

Run about 10 pirate encounters across four setups: an empty hold or cheap
grain (Weak), mixed cargo (Moderate), a full hold of cheap medicine (Strong),
and a full hold of tritium at ₡500 or more, or tritium plus a job (Dangerous).
All four tiers should appear, and the combat screen's tier should match the
encounter screen's. With the Expanded Hold, a full hold of electronics,
parts, medicine or tritium should give Dangerous. Fail a counter-proposal
against a Dangerous crew: the failure line should say the odds don't change,
and the combat odds should match it. With a job aboard, the pre-jump warning's pirate chance
should match the 1.2× or 1.5× the cargo value implies. Meet pirates at hull
21–29% with a cheap hold: the crew is Strong and the encounter screen says
"They've seen your damaged hull." With outlaw rep above +50 and a moderate
hold, the crew is Moderate.
