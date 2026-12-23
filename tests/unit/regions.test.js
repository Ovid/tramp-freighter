import { describe, it, expect } from 'vitest';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { REGION_IDS, REGION_MEMBERS } from '@game/data/region-data.js';
import { getRegion } from '@game/utils/regions.js';
import { createRealGame } from '../test-utils.js';

const primaries = STAR_DATA.filter((s) => s.primary === undefined);

// The inner regions grow outward from these stars (Sol, Alpha Centauri, Sirius,
// Epsilon Eridani).
const REGION_ANCHORS = {
  sol_sphere: 0,
  centauri_cluster: 1,
  sirius_compact: 7,
  eridani_federation: 13,
};

const SOL = 0;
const connectedToSol = new Set([SOL]);
// A Set visits what is added to it while it is walked
for (const id of connectedToSol) {
  for (const [a, b] of WORMHOLE_DATA) {
    if (a === id) connectedToSol.add(b);
    if (b === id) connectedToSol.add(a);
  }
}

// No lane reaches it, but the endgame does, and Yumi names its region
const DELTA_PAVONIS = 115;
const hasRegion = (id) => connectedToSol.has(id) || id === DELTA_PAVONIS;

describe('regions', () => {
  it('a primary star has one region if lanes connect it to Sol or it is Delta Pavonis, else none', () => {
    expect(connectedToSol.size).toBe(47);
    expect(connectedToSol.has(DELTA_PAVONIS)).toBe(false);
    for (const s of primaries) {
      const owners = REGION_IDS.filter((r) => REGION_MEMBERS[r].includes(s.id));
      expect(owners, `star ${s.id}`).toHaveLength(hasRegion(s.id) ? 1 : 0);
    }
  });

  it('lists only primary stars', () => {
    const primaryIds = new Set(primaries.map((s) => s.id));
    for (const r of REGION_IDS) {
      for (const id of REGION_MEMBERS[r]) expect(primaryIds.has(id)).toBe(true);
    }
  });

  it('among stars with a region, the Outer Reach is exactly the dangerous zone', () => {
    const game = createRealGame();
    for (const s of primaries.filter(({ id }) => hasRegion(id))) {
      expect(getRegion(s) === 'outer_reach', `star ${s.id}`).toBe(
        game.getDangerZone(s.id) === 'dangerous'
      );
    }
  });

  it("inner regions are connected to their anchor, except van Maanen's Star", () => {
    const unreached = [];
    for (const [region, anchor] of Object.entries(REGION_ANCHORS)) {
      const members = new Set(REGION_MEMBERS[region]);
      const seen = new Set([anchor]);
      const queue = [anchor];
      while (queue.length) {
        const cur = queue.pop();
        for (const [a, b] of WORMHOLE_DATA) {
          const next = a === cur ? b : b === cur ? a : undefined;
          if (next !== undefined && members.has(next) && !seen.has(next)) {
            seen.add(next);
            queue.push(next);
          }
        }
      }
      unreached.push(...[...members].filter((id) => !seen.has(id)));
    }
    expect(unreached).toEqual([49]);
  });

  it("companions take their primary's region", () => {
    const star = STAR_DATA.find((s) => s.id === 2);
    expect(star.primary).toBe(1);
    expect(getRegion(star)).toBe('centauri_cluster');
  });

  it('a star in no list has no region', () => {
    expect(
      getRegion({ id: 999, x: 0, y: 0, z: 0, type: 'G2', wh: 0, st: 0, r: 0 })
    ).toBeUndefined();
  });
});
