import { describe, it, expect } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import * as fc from 'fast-check';
import {
  ALL_NPCS,
  WHISPER,
  CAPTAIN_VASQUEZ,
  DR_SARAH_KIM,
  RUSTY_RODRIGUEZ,
  ZARA_OSMAN,
  STATION_MASTER_KOWALSKI,
  LUCKY_LIU,
  validateNPCDefinition,
} from '../../src/game/data/npc-data.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { SOL_SYSTEM_ID } from '../../src/game/constants/game.js';

describe('Cross-NPC Data Validation', () => {
  const NEW_NPCS = [
    WHISPER,
    CAPTAIN_VASQUEZ,
    DR_SARAH_KIM,
    RUSTY_RODRIGUEZ,
    ZARA_OSMAN,
    STATION_MASTER_KOWALSKI,
    LUCKY_LIU,
  ];

  it('should have unique IDs across all new NPCs', () => {
    const ids = NEW_NPCS.map((npc) => npc.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('should have unique system/station combinations across all new NPCs', () => {
    const locations = NEW_NPCS.map((npc) => `${npc.system}-${npc.station}`);
    const uniqueLocations = new Set(locations);
    expect(uniqueLocations.size).toBe(locations.length);
  });

  it('should have consistent discount service types across NPCs', () => {
    const discountServices = NEW_NPCS.map((npc) => npc.discountService).filter(
      (service) => service !== null
    );

    const validServices = [
      'intel',
      'repair',
      'trade',
      'docking',
      'refuel',
      'medical',
      'debt',
    ];

    discountServices.forEach((service) => {
      expect(validServices).toContain(service);
    });
  });

  it('should validate NPC structure correctly with generated data', () => {
    const validNPCArb = fc.record({
      id: fc.string({ minLength: 1 }),
      name: fc.string({ minLength: 1 }),
      role: fc.string({ minLength: 1 }),
      system: fc.nat(),
      station: fc.string({ minLength: 1 }),
      personality: fc.record({
        trust: fc.float({ min: 0, max: 1 }),
        greed: fc.float({ min: 0, max: 1 }),
        loyalty: fc.float({ min: 0, max: 1 }),
        morality: fc.float({ min: 0, max: 1 }),
      }),
      speechStyle: fc.record({
        greeting: fc.string({ minLength: 1 }),
        vocabulary: fc.string({ minLength: 1 }),
        quirk: fc.string({ minLength: 1 }),
      }),
      initialRep: fc.integer({
        min: REPUTATION_BOUNDS.MIN,
        max: REPUTATION_BOUNDS.MAX,
      }),
      tips: fc.array(fc.string({ minLength: 1 })),
      discountService: fc.oneof(fc.constant(null), fc.string({ minLength: 1 })),
    });

    fc.assert(
      fc.property(validNPCArb, (npc) => {
        expect(() => validateNPCDefinition(npc)).not.toThrow();
      }),
      { numRuns: 100 }
    );
  });

  it('should reject invalid NPC objects with missing required fields', () => {
    const invalidNPCArb = fc.record({
      id: fc.option(fc.string({ minLength: 1 }), { nil: undefined }),
      name: fc.option(fc.string({ minLength: 1 }), { nil: undefined }),
      role: fc.string({ minLength: 1 }),
      system: fc.nat(),
    });

    fc.assert(
      fc.property(invalidNPCArb, (npc) => {
        if (!npc.id) {
          expect(() => validateNPCDefinition(npc)).toThrow(
            /Invalid NPC definition/
          );
        }
      }),
      { numRuns: 100 }
    );
  });
});

describe('NPC System Reachability', () => {
  const starById = new Map(STAR_DATA.map((s) => [s.id, s]));

  function computeReachableFromSol() {
    const adj = new Map();
    for (const [a, b] of WORMHOLE_DATA) {
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b);
      adj.get(b).push(a);
    }
    const visited = new Set();
    const queue = [SOL_SYSTEM_ID];
    visited.add(SOL_SYSTEM_ID);
    while (queue.length > 0) {
      const current = queue.shift();
      for (const neighbor of adj.get(current) || []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    return visited;
  }

  const reachableFromSol = computeReachableFromSol();

  it('should place all NPCs in systems marked reachable (r: 1)', () => {
    // Hidden NPCs are exempt: Yumi is at Delta Pavonis, which no lane reaches
    const problems = ALL_NPCS.filter((npc) => {
      if (npc.hidden) return false;
      const star = starById.get(npc.system);
      return !star || star.r !== 1;
    }).map((npc) => {
      const star = starById.get(npc.system);
      return star
        ? `"${npc.id}" is in unreachable system "${starName(star.id)}" (id ${star.id})`
        : `"${npc.id}" references unknown system ${npc.system}`;
    });
    expect(problems).toEqual([]);
  });

  it('should place all NPCs in systems reachable from Sol via wormhole traversal', () => {
    const problems = ALL_NPCS.filter((npc) => {
      if (npc.hidden) return false;
      const star = starById.get(npc.system);
      return !star || !reachableFromSol.has(npc.system);
    }).map((npc) => {
      const star = starById.get(npc.system);
      return star
        ? `"${npc.id}" is in system "${starName(star.id)}" (id ${star.id}) which is not reachable from Sol`
        : `"${npc.id}" references unknown system ${npc.system}`;
    });
    expect(problems).toEqual([]);
  });

  it('should have r flag consistent with wormhole graph reachability for all systems', () => {
    const mismatches = STAR_DATA.filter((star) => {
      return (star.r === 1) !== reachableFromSol.has(star.id);
    }).map((star) => {
      const graphReachable = reachableFromSol.has(star.id);
      return `"${starName(star.id)}" (id ${star.id}): r=${star.r} but graph says ${graphReachable ? 'reachable' : 'unreachable'}`;
    });
    expect(mismatches).toEqual([]);
  });

  it('should have NPC id star-name suffix matching their assigned system', () => {
    // Ids read "name_star", with the star sometimes cut short: "chen_barnards"
    function normalize(str) {
      return str.toLowerCase().replace(/[^a-z0-9]/g, '');
    }

    const mismatches = ALL_NPCS.filter((npc) => {
      const star = starById.get(npc.system);
      if (!star) return true;
      const idSuffix = normalize(npc.id.substring(npc.id.indexOf('_') + 1));
      const name = normalize(starName(star.id));
      return !name.startsWith(idSuffix) && !idSuffix.startsWith(name);
    }).map((npc) => {
      const star = starById.get(npc.system);
      const idSuffix = normalize(npc.id.substring(npc.id.indexOf('_') + 1));
      return star
        ? `"${npc.id}": suffix "${idSuffix}" does not match "${starName(star.id)}" (id ${star.id})`
        : `"${npc.id}" references unknown system ${npc.system}`;
    });
    expect(mismatches).toEqual([]);
  });
});
