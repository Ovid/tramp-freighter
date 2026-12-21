> **Current design:** `docs/superpowers/specs/2026-12-21-cultural-regions-design.md`. This note is the older draft.

# Tramp Freighter Blues - Spec 08.5: Cultural Regions

**Foundation:** Spec 07 (Endgame)
**Status:** Draft. Patched 2026-12-21 to match the code (star IDs, goods,
docking, inspection, events). Not ready for development: see **Open Issues**.
**Dependencies:** Specs 01-07 complete. Price and docking modifiers must wait
for the economy balance work (`docs/superpowers/specs/2026-12-21-economy-balance-design.md`),
which tunes the same numbers.
**Related:** 08.1 (Economic Balance), 08.2 (NPC Expansion), 08.3 (Station
Personality, not built), 08.4 (Event Expansion). The unpatched original
that stood in `08-polish.md` ("Cultural Region Implementation") was replaced
by a pointer here.

---

## Overview

Implement cultural regions that give different areas of the starmap distinct character, affecting prices, NPC attitudes, inspection frequency, and events.

Regions sit on top of the existing danger zones (`DANGER_CONFIG.ZONES` in
`src/game/constants/danger.js`): safe, contested, dangerous. Zones already
set docking fees, inspection and pirate odds and restricted goods. A region's
multipliers apply to the zone's values; they don't replace them.

## Goals

- Define 5 cultural regions with distinct personalities
- Region-specific price modifiers
- Region-specific docking fees and inspection frequency
- NPC attitude variations by region
- Region-flavored events
- Per-region reputation tracking

## Out of Scope

- Station type assignment (see 08.3)
- Base economic balance (see 08.1 and the economy balance design)
- New goods. The game has six: grain, ore, tritium, parts, medicine,
  electronics (`COMMODITY_TYPES` in `src/game/constants/economy.js`)

---

## Region Detection System

System IDs are primaries from `src/game/data/star-data.js`; names are from
`src/i18n/locales/en/stars.js`. Companion stars (those with `primary`) belong
to their primary's region. Region names and descriptions are catalog keys
(`region.<id>.name`, `region.<id>.character`), not text in the data.

```javascript
const CULTURAL_REGIONS = {
  sol_sphere: {
    // Sol, Barnard's Star, Wolf 359, Lalande 21185, Ross 128
    systems: [0, 4, 5, 6, 15],
    // character: 'Bureaucratic, regulated, safe'
    priceModifiers: {
      electronics: 1.1,
    },
    dockingFeeMultiplier: 1.5,
    inspectionFrequency: 1.5,
    attitude: 'polite_impersonal',
  },

  centauri_cluster: {
    // Alpha Centauri, Proxima Centauri (unreachable), Ross 154,
    // Epsilon Indi (unreachable)
    systems: [1, 3, 11, 28],
    // character: 'Pioneer spirit, independent, tight-knit'
    priceModifiers: {
      grain: 0.8,
      parts: 1.1,
    },
    dockingFeeMultiplier: 1.0,
    inspectionFrequency: 0.8,
    attitude: 'warm_to_proven',
  },

  sirius_compact: {
    // Sirius, Procyon, Luyten's Star, G51-15
    systems: [7, 19, 34, 27],
    // character: 'Wealthy, cosmopolitan, status-conscious'
    priceModifiers: {
      all: 1.15, // Everything more expensive
    },
    dockingFeeMultiplier: 2.0,
    inspectionFrequency: 1.2,
    attitude: 'transactional',
  },

  eridani_federation: {
    // Epsilon Eridani, Tau Ceti, L 726-8, Lacaille 9352
    systems: [13, 31, 9, 14],
    // character: 'Industrial, pragmatic, union-oriented'
    priceModifiers: {
      parts: 0.8,
      ore: 0.7,
    },
    dockingFeeMultiplier: 0.9,
    inspectionFrequency: 1.0,
    attitude: 'respect_hard_work',
  },

  outer_reach: {
    systems: [], // Every system beyond the dangerous-zone threshold (15 LY)
    // character: 'Frontier, lawless, opportunity-rich'
    priceModifiers: {},
    dockingFeeMultiplier: 0.7,
    inspectionFrequency: 0.3,
    attitude: 'mind_your_business',
  },
};

function getSystemRegion(systemId) {
  // A companion star counts as its primary
  const star = STAR_DATA.find((s) => s.id === systemId);
  const id = star.primary ?? systemId;

  for (const [regionId, region] of Object.entries(CULTURAL_REGIONS)) {
    if (region.systems.includes(id)) return regionId;
  }

  if (getDangerZone(id) === 'dangerous') return 'outer_reach';

  // See Open Issue 2: 30 systems within 15 LY land here
  return 'sol_sphere';
}
```

---

## Region-Specific Features

### Price Modifiers

Prices come from tech level, a 30-day drift and market saturation
(`ECONOMY_CONFIG`). The region modifier is one more factor on that result. A
good's own entry replaces `all`; they don't multiply.

```javascript
const regionMod = regionData.priceModifiers[good] ?? regionData.priceModifiers.all ?? 1;
// price = existing price × regionMod, rounded where the existing price is
```

### Docking Fees

The zone sets the base fee (`DOCKING_CONFIG.FEES`: safe 250, contested 150,
dangerous 50); the region multiplies it, and the existing NPC discount still
applies. Credits round up (`ceilCredits`). Example: Sol is safe, so
250 × 1.5 = 375.

```javascript
function getDockingFee(systemId, discount) {
  const zone = getDangerZone(systemId);
  const region = CULTURAL_REGIONS[getSystemRegion(systemId)];
  return ceilCredits(DOCKING_CONFIG.FEES[zone] * region.dockingFeeMultiplier * (1 - discount));
}
```

### Inspection Frequency

The zone sets the base chance (`DANGER_CONFIG.ZONES[zone].inspectionChance`);
the region multiplies it, alongside the existing core-system ×2, restricted
cargo and authority-standing modifiers. Example: Sol is
0.1 × 2 (core) × 1.5 (region) = 0.3 before cargo and standing.

### NPC Attitudes

Each NPC lives in one system (`system` in `src/game/data/npc-data.js`), so a
region's attitude is fixed per NPC. NPC greetings already vary by reputation
tier and karma (e.g. `src/game/data/dialogue/captain-vasquez.js`). The sketch
below would replace those tiers; see Open Issue 5.

```javascript
function getNPCGreeting(npc, region) {
  const attitude = CULTURAL_REGIONS[region].attitude;

  switch (attitude) {
    case 'polite_impersonal':
      return npc.dialogue.greeting_formal;
    case 'warm_to_proven':
      return npc.rep > 20
        ? npc.dialogue.greeting_warm
        : npc.dialogue.greeting_cold;
    case 'transactional':
      return npc.dialogue.greeting_business;
    case 'respect_hard_work':
      // No trade count exists; Stats has jumpsCompleted and cargoHauled
      return state.stats.cargoHauled > HARD_WORK_THRESHOLD
        ? npc.dialogue.greeting_respect
        : npc.dialogue.greeting_neutral;
    case 'mind_your_business':
      return npc.dialogue.greeting_terse;
  }
}
```

NPCs by region today: Sol Sphere: Cole (Sol), Chen and Tanaka (Barnard's),
Liu (Wolf 359). Centauri Cluster: Kowalski (Alpha Centauri), Okonkwo
(Ross 154). Sirius Compact: Whisper (Sirius), Rodriguez (Procyon), Osman
(Luyten's Star). Eridani Federation: Vasquez (Epsilon Eridani), Kim
(Tau Ceti). Outer Reach: Yumi (Delta Pavonis).

---

## Region-Specific Events

Region events use the existing EventEngine schema in
`src/game/data/narrative-events.js`: text from the catalog through
`keyedContent`/`keyedChoice`, and a new condition type (`in_region`) in
`CONDITION_TYPES` (`src/game/constants/narrative.js`).

```javascript
// Sol Sphere: Bureaucratic delays
{
  id: 'sol_sphere_paperwork',
  type: 'dock',
  category: 'narrative',
  trigger: { system: null, condition: { type: 'in_region', value: 'sol_sphere' }, chance: 0.15 },
  art: 'encounter/inspection', // existing portrait
  // choices: fill out the forms (costs time) | bribe the clerk (₡100)
}

// Outer Reach: Lawless opportunities
{
  id: 'outer_reach_deal',
  type: 'dock',
  category: 'narrative',
  trigger: { system: null, condition: { type: 'in_region', value: 'outer_reach' }, chance: 0.1 },
  // A shady figure offers a 'no questions asked' cargo run.
  // choices: accept (illegal cargo run from the mission generator) | decline
}
```

---

## Regional Reputation

Track reputation per region, bounded like faction standing
(`FACTION_CONFIG.MIN`/`MAX`, −100 to 100; use `standingChange` in
`src/game/utils/standing.js`).

```javascript
state.regionalReputation = {
  sol_sphere: 0,
  centauri_cluster: 0,
  sirius_compact: 0,
  eridani_federation: 0,
  outer_reach: 0,
};
```

Regional reputation affects:

- NPC initial attitudes
- Docking priority
- Mission availability
- Epilogue text (`src/game/data/epilogue-data.js` conditions)

---

## New Art and NPCs

- **New NPCs: none required.** No named character is introduced. The
  paperwork clerk and the shady figure are unnamed.
- **New dialogue for existing NPCs:** the attitude greetings
  (`greeting_formal`, `greeting_warm`, etc.) are new text for the 12 NPCs, in
  `en` and `fr`, if Open Issue 5 keeps them.
- **New images, likely:**
  - `outer_reach_deal`: no existing portrait fits a shady figure.
  - The rest of the "2 events per region" (8 more): each narrative event
    carries a speaker or `art`. Some may reuse `narrative/dockworker_*`,
    `narrative/news_anchor` or `encounter/inspection`; most won't.
  - `sol_sphere_paperwork` can reuse `encounter/inspection` or
    `scene/outcome_inspection_bribe`.
- **No image needed** to show regions in the UI if that is done with map
  color or a text label (the format is still undecided).

---

## Implementation Notes

- Region data in a new `src/game/data/region-data.js`; multipliers are game
  rules and live in `src/game/constants/` (lint bans magic numbers).
- Region names and descriptions in the catalogs (`en` and `fr`).
- `getSystemRegion()` used by TradingManager, the danger managers and
  dialogue, through capabilities like `getDangerZone`.
- Regional reputation stored in game state; needs a save migration.
- If 08.3 is built, region and station-type modifiers compose
  multiplicatively.

## Success Criteria

- [ ] 5 cultural regions defined and assigned
- [ ] Price modifiers applied per region
- [ ] Docking fees vary by region
- [ ] Inspection frequency varies by region
- [ ] NPC attitudes reflect regional character
- [ ] At least 2 region-specific events per region
- [ ] Regional reputation tracked and affects gameplay
- [ ] Region info visible to player somewhere in UI

---

## Open Issues (pushback 2026-12-21)

Found while checking this spec against the code. Patching fixed the facts;
these are design decisions still to make.

1. **Outer Reach is the dangerous zone.** Both are "beyond 15 LY": 56 of 99
   systems. Its docking and inspection multipliers stack on the zone values
   that already make the frontier cheap and lawless (dangerous docking
   50 × 0.7 = 35; inspection 0.05 × 0.3 = 1.5%). Decide whether the Outer
   Reach adds anything beyond flavor.
2. **30 systems within 15 LY have no region** and fall to Sol Sphere, so
   most of the inner map gets Sol's 1.5× docking and inspection. The four
   named regions cover 17 systems, 2 of them unreachable. Assign every
   reachable system, or by nearest anchor, or add a neutral default.
3. **Centauri Cluster has two reachable systems** (Alpha Centauri,
   Ross 154). Proxima and Epsilon Indi are unreachable.
4. **Goods that don't exist were dropped:** luxury, art, water, restricted,
   equipment, salvage, exotic. Sol Sphere is left with one modifier, the
   Outer Reach with none. "Restricted" is a zone status, not a good; its
   regional pricing could go through the fence (`BLACK_MARKET_CONFIG`).
   Decide each region's price personality with the six goods.
5. **Region attitudes vs existing greetings.** The `getNPCGreeting` switch
   returns one greeting, replacing the reputation-tier and karma greetings
   every NPC already has. Since each NPC is in one system, the attitude is
   per NPC and could be folded into each NPC's existing tiers.
6. **Regional reputation duplicates faction standing** (authorities,
   traders, outlaws, civilians), which already affects inspections, pirates
   and the fence. Nothing in this spec says what raises or lowers regional
   reputation, so as written it never moves. The economy balance design
   makes faction reputation the next project; decide this there.
7. **Price and docking modifiers change what the balance bots tune.** Build
   them after that work, and rerun `make balance` with them in, or the bands
   no longer describe the game.
8. **08.3 Station Personality overlaps.** Its `frontier` type and
   price/docking modifiers describe the same "what is this place like"
   layer. Decide the relationship before building either.
9. **"Region info visible somewhere in UI"** is unspecified: starmap color,
   system panel label, or both.
