# Quirk and Upgrade Effects: What We Show vs What the Game Does

Found during UAT on `ovid/duplicates` (2026-12-02). The goal is to make every
number a player sees about a quirk or upgrade come from the same data the game
applies, so the text can't drift and can't promise effects that don't exist.

## Where effect data and effect text live

- **Definitions:** `SHIP_CONFIG.QUIRKS`, `SHIP_CONFIG.UPGRADES`,
  `SHIP_CONFIG.QUEST_UPGRADES` in `src/game/constants.js`. Each has
  hand-written `description`, an `effects` object, and either `effectLabel`
  (quirks) or `tradeoff` (upgrades).
- **Combat modifiers:** `COMBAT_CONFIG.MODIFIERS` in `src/game/constants.js`.
  These are separate numbers, keyed by quirk/upgrade id, read by
  `src/game/state/managers/combat.js`.
- **Other hard-coded modifiers:** `ADVANCED_SENSORS_PIRATE_REDUCTION` (0.8x
  pirate chance) in the danger config; hidden-cargo penalties in
  `INSPECTION_CONFIG`.
- **Text generated from data today:**
  - `formatUpgradeEffects(effects, upgradeId)` in
    `src/features/upgrades/upgradesUtils.js` builds the Upgrades panel's
    "Effects" list from `effects`.
  - `formatCombatHullEffect(id)` (same file, commit `cb6e7076`) builds
    "Combat hull damage: ±N%" from `COMBAT_CONFIG.MODIFIERS`. Shown in the
    Upgrades panel Effects list and in Ship Status.
- **Text still hand-written:** every quirk `effectLabel`, every upgrade
  `description`, every `tradeoff`.
- **Displayed in:** `ShipStatusPanel.jsx` (quirk description, effectLabel,
  flavor; upgrade description, tradeoff), `UpgradesPanel.jsx` (description,
  Effects list, tradeoff, confirmation dialog), `DevAdminPanel.jsx`
  (description as a tooltip).

## Issue 1: effects shown to players that the game never applies

These `effects` keys are marked "(future use)" and nothing outside
`constants.js` reads them, yet the `effectLabel` advertises them.

| Quirk | Label says | Unused keys | What actually happens |
|---|---|---|---|
| Sticky Cargo Seal (`sticky_seal`) | +10% loading time, -5% theft risk | `loadingTime`, `theftRisk` | Nothing. The quirk has no mechanical effect. |
| Sensitive Sensors (`sensitive_sensors`) | +15% salvage detection, +10% false alarms | `salvageDetection`, `falseAlarms` | Only +5% distress call chance in combat (`COMBAT_CONFIG.MODIFIERS.sensitive_sensors.distressBonus`), which isn't shown. |
| Lucky Ship (`lucky_ship`) | +5% chance to negate bad events | `negateEventChance` | Only in combat: 5% + karma bonus to undo a failed outcome (`COMBAT_CONFIG.MODIFIERS.lucky_ship.negateChanceBase`, `checkLuckyShipNegate`). Not "bad events" in general. |

Upgrade tradeoffs with no mechanics behind them (no code references the
upgrade id or any penalty):

| Upgrade | Tradeoff says | What actually happens |
|---|---|---|
| Extended Fuel Tank | "Larger tank is more vulnerable to weapons fire." | Nothing. No combat penalty. |
| Expanded Cargo Hold | "Heavier ship is less maneuverable." | Nothing. No evasion/flee penalty. |
| Efficient Drive System | "Optimized for efficiency, not speed." | No speed penalty; it actually *adds* +10% flee chance in combat (`fleeBonus`). |

Verified as real: Smuggler's Panels' tradeoff (hidden cargo discovery gives a
fine, confiscation, and an authority rep penalty in `inspection.js`); Smooth
Talker's +5% rep gain (`npc.js`); fuel, hull, life-support multipliers
(`game-navigation.js`, `ship-capabilities.js`); capacity effects.

Decision needed: delete the unused effects, implement them, or keep them
in the data but hide them until implemented. The same choice applies to the
three tradeoffs.

## Issue 2: real combat bonuses that players can't see

`COMBAT_CONFIG.MODIFIERS` effects that appear nowhere on the quirk or upgrade
(only in the in-combat odds breakdown):

| Id | Kind | Effect |
|---|---|---|
| `hot_thruster` | quirk | +10% evasive maneuvers chance (`evasiveBonus`) |
| `efficient_drive` | upgrade | +10% flee chance (`fleeBonus`) |
| `sensitive_sensors` | quirk | +5% distress call chance (`distressBonus`) |
| `lucky_ship` | quirk | 5% (+karma) to negate a failed combat outcome (`negateChanceBase`) |

`reinforced_hull` and `leaky_seals` are already covered by
`formatCombatHullEffect`.

Also unadvertised: Advanced Sensor Array reduces pirate encounter chance
to 0.8x (`ADVANCED_SENSORS_PIRATE_REDUCTION`, `danger.js`). Its description
only mentions seeing economic events.

## Issue 3: hand-written numbers that duplicate `effects`

These are correct today but kept in two places:

- **Quirk `effectLabel`s** restate their `effects`: e.g. Leaky Seals "+50% hull
  degradation" is `hullDegradation: 1.5`; Hot Thruster "+5% fuel consumption"
  is `fuelConsumption: 1.05`; Fuel Sipper, Cramped Quarters and Smooth Talker
  likewise. Upgrades already generate this list via `formatUpgradeEffects`;
  quirks don't.
- **Upgrade `description`s** restate numbers that the generated Effects list
  directly below also shows: "Increases fuel capacity by 50%", "Reduces hull
  degradation by 50%", "Reduces fuel consumption by 20%", "Increases cargo
  capacity by 50%", "Hidden cargo compartment (10 units)".
- `extended_tank` (`fuelCapacity: 50`) and `expanded_hold`
  (`cargoCapacity: 25`) store absolute amounts but their descriptions say
  "50%". That's only true while base fuel is 100 and base cargo is 50.
  `formatUpgradeEffects` prints "Fuel capacity: 50%" for the tank, mixing
  units with "Cargo capacity: 25 units".

## Ideas for future-proofing

- One formatter for quirks and upgrades: generate the effect lines for both
  from `effects` plus `COMBAT_CONFIG.MODIFIERS` (and any other per-id
  modifiers, such as the advanced-sensors pirate reduction), then drop
  `effectLabel` and keep `description` as prose without numbers.
- Consider moving per-id combat modifiers into each quirk/upgrade's own
  `effects` so one object describes everything an item does.
- Guard tests:
  - every `effects` key on a quirk/upgrade is read by game code (so no
    effect can be advertised without being implemented). A list of known
    keys with a formatter each would make this checkable;
  - every key has a formatter (so a new effect can't ship silently
    unlabelled);
  - descriptions/effect labels contain no digits, if numbers move fully
    into generated text.
