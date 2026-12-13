# Ship Effects: One Source of Truth for Quirks and Upgrades

Date: 2026-12-02. Source: `notes/effects.md` (UAT findings on `ovid/duplicates`).

## Goal

Every effect a player sees on a quirk or upgrade is real, and every real effect
is shown. Numbers live in one place per item, and the text is generated from
them.

Rule: an advertised effect is either implemented using an existing system or
removed. Effects that don't fit today's gameplay (loading time, theft, false
alarms) are replaced or dropped.

## Decisions

| Item | Change |
|---|---|
| Sticky Cargo Seal | Replaces loading time/theft with: hidden cargo found in inspections ×0.7, Dump Cargo fuel +5 (base 10). |
| Sensitive Sensors | Drops "false alarms". Salvage event chance ×1.5 (5% → 7.5% per jump). Keeps +5% distress call. Pure upside. |
| Lucky Ship | Negate roll (5% + karma) now also covers mechanical failures, besides failed combat rolls. |
| Extended Fuel Tank | Tradeoff becomes real: combat hull damage ×1.1. |
| Expanded Cargo Hold | Tradeoff becomes real: evasive maneuvers −10%. |
| Efficient Drive | Its +10% evasive bonus becomes −10%, which matches "not speed". (The old key `fleeBonus` was misnamed: it changed evasive odds.) |
| Advanced Sensors | Its 0.8× pirate encounter chance is now shown. |

These are balance changes: Extended Tank, Expanded Hold and Efficient Drive get
worse. Saves store only ids, so no migration is needed. Existing owners get the
new tradeoffs.

## Section 1: The effect catalogue

`SHIP_EFFECTS` (in `src/game/utils/ship-effects.js`, beside the functions
that fold and format it; each entry carries a label function, so it doesn't
fit `constants.js`, which holds plain data) lists every effect key a quirk or
upgrade may use. Each entry
gives a combine rule and a label formatter.

| Key | Combine | Values |
|---|---|---|
| `fuelConsumption` | multiply | Hot Thruster 1.05, Fuel Sipper 0.85, Efficient Drive 0.8 |
| `hullDegradation` | multiply | Leaky Seals 1.5, Reinforced Hull 0.5 |
| `lifeSupportDrain` | multiply | Cramped Quarters 0.9, Medical Bay 0.7 |
| `npcRepGain` | multiply | Smooth Talker 1.05 |
| `fuelCapacity` | add | Extended Tank +50 |
| `cargoCapacity` | add | Expanded Hold +25, Reinforced Hull −5, Medical Bay −5 |
| `hiddenCargoCapacity` | add | Smuggler's Panels +10 |
| `eventVisibility` | flag | Advanced Sensors |
| `evasiveChance` | add | Hot Thruster +0.10, Efficient Drive −0.10, Expanded Hold −0.10 |
| `distressChance` | add | Sensitive Sensors +0.05 |
| `combatHullDamage` | multiply | Reinforced Hull 0.75, Leaky Seals 1.1, Extended Tank 1.1 |
| `luckyNegate` | add | Lucky Ship 0.05 (karma bonus stays in `KARMA_CONFIG`) |
| `pirateEncounterChance` | multiply | Advanced Sensors 0.8 |
| `salvageChance` | multiply | Sensitive Sensors 1.5 |
| `hiddenCargoDiscovery` | multiply | Sticky Seal 0.7 |
| `dumpCargoFuel` | add | Sticky Seal +5 |

`getShipEffectSources(key, quirks, upgrades)` returns one `{ name, value }`
per installed item that has the key. `getShipEffect(key, quirks, upgrades)`
folds those values using the key's combine rule. It returns the identity (1, 0
or false) when no installed item has the key. The combat odds breakdown uses
`getShipEffectSources` directly, so it can name each source. The fold logic
lives only in `getShipEffect`.

A key the catalogue does not list throws. `getShipEffect` refuses a flag key
and `hasShipEffect` refuses any other key, so a caller cannot read a flag as a
number or a number as a flag.

`COMBAT_CONFIG.MODIFIERS` and `ADVANCED_SENSORS_PIRATE_REDUCTION` are deleted.
`effectLabel` is deleted. `description` becomes prose with no digits.

## Section 2: Game code

- **Combat (`combat.js`):** The per-id `if` chains become loops over
  `getShipEffectSources('evasiveChance')` and
  `getShipEffectSources('distressChance')`, one named breakdown entry per
  item. `applyHullDamageModifiers` becomes
  `× getShipEffect('combatHullDamage')`. `checkLuckyShipNegate` becomes a pure
  helper that combat and mechanical failure share. The chance is 0 when
  `getShipEffect('luckyNegate')` is 0: karma alone never grants a rescue.
  Otherwise it is `luckyNegate + karma × KARMA_CONFIG.LUCKY_SHIP_KARMA_SCALE`,
  clamped to [0, 1].
- **Dump Cargo:** The fuel cost is `FUEL_COST + getShipEffect('dumpCargoFuel')`.
  `CombatPanel.jsx` currently prints `COMBAT_CONFIG.DUMP_CARGO.FUEL_COST`
  directly, so it must show the modified cost, passed along with the odds data.
- **Inspection (`inspection.js`):** The hidden cargo discovery chance is
  multiplied by `getShipEffect('hiddenCargoDiscovery')`.
- **Pirate chance (`danger.js`):** The `advanced_sensors` id check becomes
  `× getShipEffect('pirateEncounterChance')`.
- **Salvage:** `jump_salvage` changes from `chance: 0.05` to
  `chance: 'salvage_chance'`. `buildJumpContext` computes base (moved to
  constants) × `salvageChance`. The event engine already resolves string
  chances.
- **Lucky Ship on failures:** When `checkMechanicalFailure` rolls a failure, a
  second draw from the same seeded generator (`'check_mechanical'`) checks
  for a negate. It is not a second seed: two seeds whose type strings have the
  same length give rolls a fixed offset apart, so a `'lucky_mechanical'` roll
  could never pass on a day that failed. The first draw still picks the
  failure, so luck never changes which failure was rolled. On success the result carries `luckyNegated: true` and
  the encounter still fires. The flag travels in three places:
  1. `generateEncounter` (`encounter-trigger.js`) copies `luckyNegated` onto
     the encounter, next to `type` and `severity`.
  2. `MechanicalFailurePanel` shows a no-damage "lucky ship" outcome with a
     single Continue button, which sends the choice `lucky`.
  3. `resolveMechanicalFailure` returns a no-cost outcome for `lucky` before
     it switches on the failure type. Otherwise `resolveEngineFailure` would
     throw on the unknown choice, and `resolveHullBreach` would apply damage.
     Validation first re-runs `checkMechanicalFailure` and refuses `lucky`
     unless the re-roll is marked `luckyNegated` and has the same failure
     type, so a caller can't claim a free pass the panel was never shown.
     Nothing the check reads changes while the failure panel is open.
- **`ship.js`, `ship-capabilities.js`, `npc.js`:** Their per-attribute and
  per-id lookups become `getShipEffect` calls. Behavior doesn't change.

## Section 3: Display

`formatShipEffects(effects)` replaces `formatUpgradeEffects` and
`formatCombatHullEffect`. It emits one line per key, in catalogue order, using
the key's formatter. Formatters return rounded integers (`Math.round` on
percentages). Absolute amounts display as amounts: "Fuel capacity: +50".
One exception: the Dump Cargo fuel cost displays as "+5%", because the combat
panel shows that cost with a percent sign and the two must read alike. Fuel
costs are units shown as percents throughout the game; `docs/backlog.md`
("Fuel costs read as percent but are units") tracks fixing that everywhere at
once.

- **Ship Status:** For quirks: name, description, effect lines, flavor. For
  upgrades: name, description, effect lines, tradeoff.
- **Upgrades panel:** The Effects list and the confirmation dialog use the
  shared formatter.
- **Dev Admin tooltip:** Description plus effect lines.
- **Combat odds breakdown:** Per-source lines using catalogue labels.

Tradeoff rule (a comment on `UPGRADES`): a tradeoff is "None", describes an
effect that appears in the generated list, or describes a real game rule
outside the catalogue. In the last case, the comment names where that rule
lives. Smuggler's Panels (the discovery penalty in `inspection.js`) and Range
Extender (single use, the Pavonis run) are the current cases.

Text drafts: Sticky Seal keeps its description and flavor. Sensitive Sensors'
description loses "Including false positives" and becomes "Sensor array picks
up everything. Wreckage, distress beacons, the lot." Lucky Ship's effect line
says karma shifts it ("...: +5%, shifted by karma"), because the label shows
only the base `luckyNegate` value. Efficient Drive
keeps "Optimized for efficiency, not speed." Advanced Sensors becomes
"Long-range array. You see trouble coming, and markets moving next door."
Upgrade descriptions lose their numbers.

## Section 4: Testing and order

Guard tests (`tests/unit/ship-effects-catalogue.test.js`):

1. Every key in any quirk or upgrade `effects` is in `SHIP_EFFECTS`.
2. Every catalogue formatter returns non-empty text for every value in use.
3. Every catalogue key is read by game code: scan `src/game/` for
   `getShipEffect('<key>'` or `getShipEffectSources('<key>'`.
4. No digits in quirk or upgrade `description`, `tradeoff` or `flavor`.

Behavior tests (TDD, one failing test at a time):

- `getShipEffect` property test (numRuns ≥ 100): multiply keys equal the
  product, add keys equal the sum, an empty ship gives the identity.
- One unit test per new mechanic: salvage chance, Sticky Seal discovery and
  dump fuel, evasive odds and breakdown entries for tank/hold/drive, tank hull
  damage, a seeded Lucky Ship mechanical negate (engine failure and hull
  breach both resolve with no cost), and a ship without Lucky Ship at maximum
  karma never negating.
- Existing combat, inspection, danger and ship tests keep their expected
  values through the refactor steps; tests that read a deleted constant read
  the same number from `effects` instead.

Order (each step leaves `make all` green):

1. Add the catalogue and `getShipEffect`, and move existing values into
   `effects`. Behavior unchanged. Guard tests 1 and 2. Only keys that
   already have a reader enter the catalogue now. The five keys with no
   reader (`loadingTime`, `theftRisk`, `salvageDetection`, `falseAlarms`,
   `negateEventChance`) are deleted, and Lucky Ship's value moves to
   `luckyNegate`. The hand-written `effectLabel` stays until step 4, so
   players see no change. Each new key arrives with
   its mechanic in step 3, so guard test 3 stays green.
2. Move the readers to `getShipEffect`. Delete `COMBAT_CONFIG.MODIFIERS` and
   `ADVANCED_SENSORS_PIRATE_REDUCTION`. Guard test 3.
3. Add the new mechanics, one commit each: salvage, Sticky Seal, upgrade
   tradeoffs, Efficient Drive flip, Lucky Ship on failures.
4. Switch the display to `formatShipEffects`, delete `effectLabel`, rewrite
   descriptions. Guard test 4.
5. Replace `notes/effects.md` with a pointer to this document.
