import { describe, it, expect } from 'vitest';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { EconomicEventsSystem } from '../../src/game/game-events.js';
import { TradingSystem } from '../../src/game/game-trading.js';
import { determineInspectionSeverity } from '@game/utils/inspection-rules.js';
import {
  daysUntilDeadline,
  partitionExpiredMissions,
} from '../../src/game/utils/mission-deadlines.js';
import { COMMODITY_TYPES } from '../../src/game/constants/economy.js';
import { INSPECTION_SEVERITY_CONFIG } from '../../src/game/constants/danger.js';

describe('TradingSystem.calculateSystemPrices', () => {
  const mockSystem = { id: 1, x: 0, y: 0, z: 0 };

  it('returns a price for every commodity type', () => {
    const prices = TradingSystem.calculateSystemPrices(mockSystem, 10, [], {});
    for (const type of COMMODITY_TYPES) {
      expect(prices).toHaveProperty(type);
    }
  });

  it('returns integer prices', () => {
    const prices = TradingSystem.calculateSystemPrices(mockSystem, 10, [], {});
    for (const price of Object.values(prices)) {
      expect(Number.isInteger(price)).toBe(true);
    }
  });

  it('returns positive prices', () => {
    const prices = TradingSystem.calculateSystemPrices(mockSystem, 10, [], {});
    for (const price of Object.values(prices)) {
      expect(price).toBeGreaterThan(0);
    }
  });

  it('prices vary by day (temporal modifier)', () => {
    const pricesDay1 = TradingSystem.calculateSystemPrices(
      mockSystem,
      1,
      [],
      {}
    );
    const pricesDay15 = TradingSystem.calculateSystemPrices(
      mockSystem,
      15,
      [],
      {}
    );
    const anyDifferent = COMMODITY_TYPES.some(
      (type) => pricesDay1[type] !== pricesDay15[type]
    );
    expect(anyDifferent).toBe(true);
  });
});

describe('partitionExpiredMissions', () => {
  it('returns empty expired when no missions have deadlines', () => {
    const missions = [{ id: 'm1' }, { id: 'm2' }];
    const result = partitionExpiredMissions(missions, 100);
    expect(result.expired).toEqual([]);
    expect(result.remaining).toEqual(missions);
  });

  it('partitions missions by deadline', () => {
    const missions = [
      { id: 'm1', deadlineDay: 50 },
      { id: 'm2', deadlineDay: 150 },
      { id: 'm3' }, // no deadline
    ];
    const result = partitionExpiredMissions(missions, 100);
    expect(result.expired).toEqual([{ id: 'm1', deadlineDay: 50 }]);
    expect(result.remaining).toHaveLength(2);
    expect(result.remaining.map((m) => m.id)).toEqual(['m2', 'm3']);
  });

  it('does not expire missions on their exact deadline day', () => {
    const missions = [{ id: 'm1', deadlineDay: 100 }];
    const result = partitionExpiredMissions(missions, 100);
    expect(result.expired).toEqual([]);
    expect(result.remaining).toEqual(missions);
  });

  it('expires missions past their deadline day', () => {
    const missions = [{ id: 'm1', deadlineDay: 100 }];
    const result = partitionExpiredMissions(missions, 101);
    expect(result.expired).toEqual([{ id: 'm1', deadlineDay: 100 }]);
  });

  it('returns empty arrays for empty input', () => {
    const result = partitionExpiredMissions([], 100);
    expect(result.expired).toEqual([]);
    expect(result.remaining).toEqual([]);
  });
});

describe('daysUntilDeadline', () => {
  it('names the mission when it has no deadline day', () => {
    expect(() => daysUntilDeadline({ id: 'm1' }, 10)).toThrow(
      'Mission m1 has no deadline day'
    );
  });
});

describe('EconomicEventsSystem.updateEvents', () => {
  it('returns array of active events', () => {
    const mockState = {
      player: { daysElapsed: 50 },
      world: { activeEvents: [], marketConditions: {} },
    };
    const mockStarData = [{ id: 1, x: 0, y: 0, z: 0 }];
    const result = EconomicEventsSystem.updateEvents(
      mockState,
      mockStarData,
      WORMHOLE_DATA
    );
    expect(Array.isArray(result)).toBe(true);
  });
});

describe('determineInspectionSeverity', () => {
  const makeState = (overrides = {}) => ({
    ship: {
      cargo: [],
      hiddenCargo: null,
      ...overrides.ship,
    },
    player: {
      factions: { authorities: 0, ...overrides.factions },
    },
  });

  it('returns "thorough" when restricted and hidden cargo both present', () => {
    const state = makeState({
      ship: {
        cargo: [{ good: 'medicine', qty: 1 }],
        hiddenCargo: [{ good: 'grain', qty: 1 }],
      },
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('thorough');
  });

  it('returns "thorough" when authority reputation below threshold', () => {
    const state = makeState({
      factions: {
        authorities: INSPECTION_SEVERITY_CONFIG.AUTHORITY_REP_THOROUGH - 1,
      },
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('thorough');
  });

  it('defaults to "routine" with neutral state', () => {
    const state = makeState();
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('routine');
  });

  it('returns "routine" when hidden cargo sits beside legal cargo only', () => {
    const state = makeState({
      ship: {
        cargo: [{ good: 'grain', qty: 5 }],
        hiddenCargo: [{ good: 'grain', qty: 1 }],
      },
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('routine');
  });

  it('returns "routine" when cargo present but no hidden cargo', () => {
    const state = makeState({
      ship: { cargo: [{ good: 'medicine', qty: 1 }] },
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('routine');
  });
});
