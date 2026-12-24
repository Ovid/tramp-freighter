import { describe, it, expect } from 'vitest';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';
import { NavigationSystem } from '../../src/game/game-navigation.js';

/**
 * The job board shows a route's hops and days, but never its waypoints'
 * names.
 */

import { formatRouteIndicator } from '../../src/features/missions/missionRouteUtils.js';

const navigationSystem = new NavigationSystem(
  TEST_STAR_DATA,
  TEST_WORMHOLE_DATA
);

describe('Mission Route Indicator', () => {
  describe('NavigationSystem.getRouteIndicator', () => {
    it('returns hops and travel days for a direct 1-hop route', () => {
      const result = navigationSystem.getRouteIndicator(0, 1);

      expect(result).toEqual({ hops: 1, totalDays: 3 });
    });

    it('returns hops and summed travel days for a 2-hop route', () => {
      // 3 days to Alpha Centauri A (1), then 7 to Epsilon Eridani (13)
      const result = navigationSystem.getRouteIndicator(0, 13);

      expect(result).toEqual({ hops: 2, totalDays: 10 });
    });

    it('returns hops and summed travel days for a route via Barnards Star', () => {
      // 3 days to Barnard's Star (4), then 6 to Wolf 359 (5)
      const result = navigationSystem.getRouteIndicator(0, 5);

      expect(result).toEqual({ hops: 2, totalDays: 9 });
    });

    it('returns null when no route exists', () => {
      const result = navigationSystem.getRouteIndicator(0, 999);

      expect(result).toBeNull();
    });

    it('returns null for same-system route', () => {
      const result = navigationSystem.getRouteIndicator(0, 0);

      expect(result).toBeNull();
    });

    it('routes in either direction', () => {
      expect(navigationSystem.getRouteIndicator(7, 0)).toEqual(
        navigationSystem.getRouteIndicator(0, 7)
      );
      expect(navigationSystem.getRouteIndicator(7, 0)?.hops).toBe(1);
    });
  });

  describe('formatRouteIndicator', () => {
    it('formats a 1-hop route as direct jump', () => {
      const text = formatRouteIndicator({ hops: 1, totalDays: 3 });
      expect(text).toBe('1 hop \u2014 direct jump');
    });

    it('formats a 2-hop route with approximate travel time', () => {
      const text = formatRouteIndicator({ hops: 2, totalDays: 10 });
      expect(text).toBe('2 hops \u2014 ~10 days travel');
    });

    it('formats a 3-hop route with approximate travel time', () => {
      const text = formatRouteIndicator({ hops: 3, totalDays: 18 });
      expect(text).toBe('3 hops \u2014 ~18 days travel');
    });

    it('returns empty string for null input', () => {
      const text = formatRouteIndicator(null);
      expect(text).toBe('');
    });
  });
});
