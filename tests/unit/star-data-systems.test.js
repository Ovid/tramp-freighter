import { describe, it, expect } from 'vitest';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { ownStarName, starName } from '@game/utils/display-names.js';
import { hasMessage } from '@i18n/index.js';

const companions = STAR_DATA.filter((s) => s.primary !== undefined);
const byId = new Map(STAR_DATA.map((s) => [s.id, s]));

describe('star data: multi-star systems', () => {
  it('has 36 companions and 99 systems', () => {
    expect(companions).toHaveLength(36);
    expect(STAR_DATA.length - companions.length).toBe(99);
  });

  it('every primary is an existing star that is not itself a companion', () => {
    for (const c of companions) {
      const p = byId.get(c.primary);
      expect(p, starName(c.id)).toBeDefined();
      expect(p.primary, starName(c.id)).toBeUndefined();
    }
  });

  it('no companion has a wormhole', () => {
    const linked = new Set(WORMHOLE_DATA.flat());
    expect(companions.filter((c) => linked.has(c.id))).toEqual([]);
  });

  it('Proxima Centauri is its own system', () => {
    const proxima = byId.get(3);
    expect(starName(proxima.id)).toBe('Proxima Centauri');
    expect(proxima.primary).toBeUndefined();
  });

  it('a primary is named for its system and keeps its own star name', () => {
    expect(starName(7)).toBe('Sirius');
    expect(ownStarName(7)).toBe('Sirius A');

    const primaryIds = new Set(companions.map((c) => c.primary));
    for (const s of STAR_DATA) {
      const hasOwn = hasMessage(`star.${s.id}.own`);
      expect(hasOwn, starName(s.id)).toBe(primaryIds.has(s.id));
      if (hasOwn) expect(ownStarName(s.id)).toBe(`${starName(s.id)} A`);
    }
  });
});
