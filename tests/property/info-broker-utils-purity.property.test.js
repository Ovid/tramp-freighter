import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { INTELLIGENCE_CONFIG } from '../../src/game/constants/economy.js';
import {
  getIntelligencePriority,
  formatVisitInfo,
  sortIntelligenceByPriority,
  getKnownSystemsSortedByStaleness,
} from '../../src/features/info-broker/infoBrokerUtils.js';

/**
 * Feature: react-migration, Property 36: Utility functions are pure
 * Validates: Requirements 15.1, 15.2, 15.3, 15.4, 15.5
 */
describe('Property: Info broker utility functions are pure', () => {
  it('getIntelligencePriority puts the listings that would tell the most first', () => {
    const { NEVER_VISITED, STALE, RECENT, CURRENT } =
      INTELLIGENCE_CONFIG.PRIORITY;
    const priority = (lastVisit, source = 'visited') =>
      getIntelligencePriority({ lastVisit, source });

    expect(priority(null)).toBe(NEVER_VISITED);
    expect(priority(0, 'orbit')).toBe(NEVER_VISITED);
    expect(priority(INTELLIGENCE_CONFIG.RECENT_THRESHOLD + 1)).toBe(STALE);
    expect(priority(INTELLIGENCE_CONFIG.RECENT_THRESHOLD)).toBe(RECENT);
    expect(priority(1)).toBe(RECENT);
    expect(priority(0)).toBe(CURRENT);
  });

  it('sortIntelligenceByPriority should not modify input array', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            systemId: fc.integer({ min: 0, max: 100 }),
            lastVisit: fc.oneof(
              fc.constant(null),
              fc.constant(0),
              fc.integer({ min: 1, max: 100 })
            ),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (options) => {
          const optionsCopy = JSON.parse(JSON.stringify(options));

          sortIntelligenceByPriority(options);

          expect(options).toEqual(optionsCopy);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('formatVisitInfo should return correct format', () => {
    expect(formatVisitInfo(null)).toBe('No price data');
    expect(formatVisitInfo(0)).toBe('Current prices');
    expect(formatVisitInfo(1)).toBe('Last visited 1 day ago');
    expect(formatVisitInfo(5)).toBe('Last visited 5 days ago');
    expect(formatVisitInfo(10)).toBe('Last visited 10 days ago');
  });

  it('sortIntelligenceByPriority should sort by priority correctly', () => {
    const options = [
      { systemId: 1, lastVisit: 0 }, // Current - priority 3
      { systemId: 2, lastVisit: null }, // Never visited - priority 0
      { systemId: 3, lastVisit: 5 }, // Recent - priority 2 (5 <= 30)
      { systemId: 4, lastVisit: 31 }, // Stale - priority 1 (31 > 30)
    ];

    const sorted = sortIntelligenceByPriority(options);

    expect(sorted[0].systemId).toBe(2);
    expect(sorted[1].systemId).toBe(4);
    expect(sorted[2].systemId).toBe(3);
    expect(sorted[3].systemId).toBe(1);
  });

  it('sorts a system only orbited with the never visited, as it has no prices', () => {
    const options = [
      { systemId: 1, lastVisit: 31, source: 'visited' },
      { systemId: 2, lastVisit: 5, source: 'orbit' },
    ];

    const sorted = sortIntelligenceByPriority(options);

    expect(sorted.map((option) => option.systemId)).toEqual([2, 1]);
  });

  it('getKnownSystemsSortedByStaleness should sort by staleness correctly', () => {
    const priceKnowledge = {
      0: { lastVisit: 10, prices: { grain: 50 } },
      1: { lastVisit: 0, prices: { grain: 50 } },
      2: { lastVisit: 5, prices: { grain: 50 } },
    };

    const starData = [
      { id: 0, name: 'System A' },
      { id: 1, name: 'System B' },
      { id: 2, name: 'System C' },
    ];

    const sorted = getKnownSystemsSortedByStaleness(priceKnowledge, starData);

    expect(sorted[0].system.id).toBe(1);
    expect(sorted[1].system.id).toBe(2);
    expect(sorted[2].system.id).toBe(0);
  });
});
