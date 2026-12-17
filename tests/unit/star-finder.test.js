import { describe, it, expect } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';

describe('Star finder sorting', () => {
  it('should sort stars alphabetically by name', () => {
    const sorted = [...STAR_DATA].sort((a, b) =>
      starName(a.id).localeCompare(starName(b.id))
    );
    for (let i = 1; i < sorted.length; i++) {
      expect(
        starName(sorted[i].id).localeCompare(starName(sorted[i - 1].id))
      ).toBeGreaterThanOrEqual(0);
    }
    expect(starName(sorted[0].id)).toBe('2MASS 0415-09');
  });
});
