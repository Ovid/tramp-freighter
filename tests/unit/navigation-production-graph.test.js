import { describe, it, expect } from 'vitest';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

const SOL = 0;
const ALPHA_CENTAURI_A = 1;
const BARNARDS_STAR = 4;
const SIRIUS_A = 7;
const EPSILON_ERIDANI = 13;

// The game's own star map, unmocked: these answers must not change however
// NavigationSystem looks up its wormholes.
describe('NavigationSystem on the game star map', () => {
  const nav = new NavigationSystem(STAR_DATA, WORMHOLE_DATA);

  it('lists the systems one wormhole from Sol', () => {
    const expected = WORMHOLE_DATA.filter(([a, b]) => a === SOL || b === SOL)
      .map(([a, b]) => (a === SOL ? b : a))
      .sort((x, y) => x - y);

    expect([...nav.getConnectedSystems(SOL)].sort((x, y) => x - y)).toEqual(
      expected
    );
    expect(expected).toEqual(
      expect.arrayContaining([ALPHA_CENTAURI_A, BARNARDS_STAR, SIRIUS_A])
    );
  });

  it('knows Sol links to Alpha Centauri A both ways, but not to Epsilon Eridani', () => {
    expect(nav.areSystemsConnected(SOL, ALPHA_CENTAURI_A)).toBe(true);
    expect(nav.areSystemsConnected(ALPHA_CENTAURI_A, SOL)).toBe(true);
    expect(nav.areSystemsConnected(SOL, EPSILON_ERIDANI)).toBe(false);
  });

  it('routes Sol to Alpha Centauri A in one hop of 3 days', () => {
    expect(nav.getRouteIndicator(SOL, ALPHA_CENTAURI_A)).toEqual({
      hops: 1,
      totalDays: 3,
    });
  });

  it('routes Sol to Epsilon Eridani in two hops of 10 days', () => {
    expect(nav.getRouteIndicator(SOL, EPSILON_ERIDANI)).toEqual({
      hops: 2,
      totalDays: 10,
    });
  });

  it('gives no route from a system to itself', () => {
    expect(nav.getRouteIndicator(SOL, SOL)).toBeNull();
  });
});
