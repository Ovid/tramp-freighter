import { describe, it, expect } from 'vitest';
import { existsSync } from 'fs';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { EPILOGUE_CONFIG } from '../../src/game/data/epilogue-data.js';
import { NARRATIVE_EVENTS } from '../../src/game/data/narrative-events.js';
import { determineThreatLevel } from '../../src/game/utils/danger-utils.js';
import { COLE_FAVOR_MISSIONS } from '../../src/game/data/cole-missions.js';
import { EconomicEventsSystem } from '../../src/game/game-events.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { ACHIEVEMENT_CATEGORIES } from '../../src/game/data/achievements-data.js';
import {
  COMMODITY_TYPES,
  MISSION_CARGO_TYPES,
  PASSENGER_CONFIG,
  SHIP_CONFIG,
  THREAT_LEVEL_CONFIG,
} from '../../src/game/constants.js';

// transform-outcome.test.js pins which outcome gives each key
const OUTCOME_KEYS = [
  'pirate_escaped',
  'pirate_drove_off',
  'pirate_boarded',
  'pirate_hit',
  'pirate_dump_cargo',
  'pirate_patrol',
  'pirate_tribute',
  'pirate_passenger_taken',
  'inspection_fined',
  'inspection_bribe',
  'inspection_flee',
  'distress_rescued',
  'distress_ignored',
  'distress_looted',
];

const portraitExists = (category, key) =>
  existsSync(`public/portraits/${category}/${key}.webp`);

function makeGameState({ cargoValue = 0, hull = 100, outlawRep = 0 } = {}) {
  return {
    ship: { cargo: [{ qty: 1, buyPrice: cargoValue }], hull },
    player: { factions: { outlaws: outlawRep } },
  };
}

// One state per branch of determineThreatLevel, so every level the game can
// produce is checked against the shipped files.
const THREAT_STATES = [
  makeGameState({ cargoValue: THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS + 1 }),
  makeGameState({ cargoValue: THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG + 1 }),
  makeGameState(),
  makeGameState({ outlawRep: -THREAT_LEVEL_CONFIG.OUTLAW_REP_WEAK - 1 }),
];

describe('portrait assets', () => {
  it.each(ALL_NPCS.map((npc) => npc.id))('has a portrait for NPC %s', (id) => {
    expect(portraitExists('npc', id)).toBe(true);
  });

  it('has a portrait for every pirate threat level', () => {
    const levels = THREAT_STATES.map(determineThreatLevel);
    // Guards the fixtures: if two states collapse onto one level, a level
    // would go unchecked.
    expect(new Set(levels).size).toBe(4);
    for (const level of levels) {
      expect(portraitExists('pirate', level), level).toBe(true);
    }
  });

  it.each(['inspection', 'distress'])('has a portrait for %s', (key) => {
    expect(portraitExists('encounter', key)).toBe(true);
  });

  // NPC speakers get their art from npc-data; every other event names it.
  const npcNames = new Set(ALL_NPCS.map((npc) => npc.name));
  it.each(
    NARRATIVE_EVENTS.filter((e) => !npcNames.has(e.content.speaker)).map(
      (e) => [e.id, e.content.art]
    )
  )('has art for narrative event %s', (id, art) => {
    expect(art, id).toBeTruthy();
    expect(portraitExists(...art.split('/'))).toBe(true);
  });

  // passenger_complaint_comfort picks its art from the passenger's type.
  it.each(Object.keys(PASSENGER_CONFIG.TYPES))(
    'has a portrait for %s passengers',
    (type) => {
      expect(portraitExists('narrative', `passenger_${type}`)).toBe(true);
    }
  );

  // Every art key a variant can pick, so a rename can't drop an ending's image
  it.each(
    EPILOGUE_CONFIG.sections.flatMap((section) =>
      section.variants.filter((v) => v.art).map((v) => v.art)
    )
  )('has epilogue art %s', (art) => {
    expect(portraitExists(...art.split('/'))).toBe(true);
  });

  it.each([
    ['ship', 'tanaka_mk3'],
    ['keyart', 'title'],
    ['scene', 'pavonis_hum'],
    ['scene', 'pavonis_stretch'],
    ['scene', 'pavonis_silence'],
    ['scene', 'pavonis_arrival'],
    ['scene', 'delta_pavonis_colony'],
    ['scene', 'failure_hull_breach'],
    ['scene', 'failure_engine_failure'],
    ['scene', 'failure_life_support'],
    ['scene', 'warning_contested'],
    ['scene', 'warning_dangerous'],
    ['scene', 'station_safe'],
    ['scene', 'station_contested'],
    ['scene', 'station_dangerous'],
    ['scene', 'service_trade'],
    ['scene', 'service_refuel'],
    ['scene', 'service_repair'],
    ['scene', 'service_jobs'],
    ['scene', 'service_info_broker'],
    ['scene', 'service_upgrades'],
    ['icon', 'rumor'],
    ['icon', 'job_failed'],
    ['icon', 'achievements'],
    ['icon', 'settings'],
  ])('has art for %s/%s', (category, key) => {
    expect(portraitExists(category, key)).toBe(true);
  });

  it.each(Object.keys(SHIP_CONFIG.QUIRKS))('has an icon for quirk %s', (id) => {
    expect(portraitExists('icon', `quirk_${id}`)).toBe(true);
  });

  it.each([
    ...Object.keys(SHIP_CONFIG.UPGRADES),
    ...Object.keys(SHIP_CONFIG.QUEST_UPGRADES),
  ])('has an icon for upgrade %s', (id) => {
    expect(portraitExists('icon', `upgrade_${id}`)).toBe(true);
  });

  it.each(OUTCOME_KEYS)('has a result scene for %s', (key) => {
    expect(portraitExists('scene', `outcome_${key}`)).toBe(true);
  });

  it.each(COMMODITY_TYPES)('has an icon for commodity %s', (id) => {
    expect(portraitExists('icon', `commodity_${id}`)).toBe(true);
  });

  it.each([
    ...MISSION_CARGO_TYPES.legal,
    ...MISSION_CARGO_TYPES.illegal,
    ...COLE_FAVOR_MISSIONS.flatMap((t) =>
      t.missionCargo ? [t.missionCargo.good] : []
    ),
  ])('has an icon for job cargo %s', (id) => {
    expect(portraitExists('icon', `cargo_${id}`)).toBe(true);
  });

  it.each(Object.keys(EconomicEventsSystem.EVENT_TYPES))(
    'has a scene for economic event %s',
    (id) => {
      expect(portraitExists('scene', `event_${id}`)).toBe(true);
    }
  );

  it.each(COLE_FAVOR_MISSIONS.map((t) => t.id))('has a scene for %s', (id) => {
    expect(portraitExists('scene', id)).toBe(true);
  });

  it.each([...new Set(STAR_DATA.map((s) => s.type[0]))])(
    'has a viewport scene for spectral class %s',
    (cls) => {
      expect(portraitExists('star', cls)).toBe(true);
    }
  );

  it.each(ACHIEVEMENT_CATEGORIES)(
    'has a badge for achievements in %s',
    (cat) => {
      expect(portraitExists('badge', cat)).toBe(true);
    }
  );
});
