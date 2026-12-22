import { describe, expect, it } from 'vitest';

import { VISUAL_CONFIG } from '../../src/game/render-config.js';
import {
  laneTint,
  regionLegend,
  regionTint,
} from '../../src/game/engine/region-tint.js';

const TINTS = VISUAL_CONFIG.regionTints;

describe('region tints', () => {
  it('tints a star by its region', () => {
    expect(regionTint({ id: 0 })).toBe(TINTS.sol_sphere); // Sol
    expect(regionTint({ id: 1 })).toBe(TINTS.centauri_cluster); // Alpha Centauri
    expect(regionTint({ id: 7 })).toBe(TINTS.sirius_compact); // Sirius
    expect(regionTint({ id: 13 })).toBe(TINTS.eridani_federation); // Epsilon Eridani
  });

  it('leaves the Outer Reach and a star in no region untinted', () => {
    expect(regionTint({ id: 51 })).toBeUndefined(); // L 143-23
    expect(regionTint({ id: 99999 })).toBeUndefined();
  });

  it("gives a companion its primary's tint", () => {
    expect(regionTint({ id: 99999, primary: 1 })).toBe(TINTS.centauri_cluster);
  });

  it('tints a lane only when both ends share a tinted region', () => {
    expect(laneTint({ id: 0 }, { id: 4 })).toBe(TINTS.sol_sphere); // Sol to Barnard's Star
    expect(laneTint({ id: 0 }, { id: 1 })).toBeUndefined(); // Sol to Alpha Centauri
    expect(laneTint({ id: 0 }, { id: 51 })).toBeUndefined(); // into the Outer Reach
    expect(laneTint({ id: 51 }, { id: 55 })).toBeUndefined(); // inside the Outer Reach
    expect(laneTint({ id: 99999 }, { id: 99998 })).toBeUndefined(); // no region
  });

  it('lists every region for the legend, with the Outer Reach untinted', () => {
    expect(regionLegend()).toEqual([
      { region: 'sol_sphere', css: '#8fb8e8' },
      { region: 'centauri_cluster', css: '#b5d48f' },
      { region: 'sirius_compact', css: '#b99be0' },
      { region: 'eridani_federation', css: '#d0683c' },
      { region: 'outer_reach', css: null },
    ]);
  });

  it('uses four different tints, none of them a lane colour already in use', () => {
    const tints = Object.values(TINTS);
    expect(new Set(tints).size).toBe(4);
    for (const used of Object.values(VISUAL_CONFIG.connectionColors)) {
      expect(tints).not.toContain(used);
    }
  });
});
