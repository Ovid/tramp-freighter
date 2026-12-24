import { describe, it, expect } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';

// Gaia distances from the 10-parsec census (Reylé et al. 2021, 2023 update).
// LP 944-20, L 674-15, and Wolf 1481 are deliberately left at the older
// catalogue's distances; the Science section of the briefing explains why.
const GAIA_DISTANCES_LY = {
  'L 143-23': 15.76,
  'L 722-22': 19.58,
  'L 722-22 B': 19.58,
  'G99-49': 16.99,
  'Luhman 16': 6.5,
};

describe('star data: distances from Sol', () => {
  it.each(Object.entries(GAIA_DISTANCES_LY))(
    '%s sits at its Gaia distance of %s ly',
    (name, ly) => {
      const star = STAR_DATA.find((s) => starName(s.id) === name);
      expect(calculateDistanceFromSol(star)).toBeCloseTo(ly, 1);
    }
  );
});
