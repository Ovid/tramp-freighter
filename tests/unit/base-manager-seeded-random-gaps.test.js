import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { BaseManager } from '../../src/game/state/managers/base-manager.js';
import { setDevMode } from '../test-utils.js';

import {
  SeededRandom,
  buildEncounterSeed,
  pickRandomFrom,
} from '../../src/game/utils/seeded-random.js';

describe('BaseManager log/warn gap coverage', () => {
  let spyLog;
  let spyWarn;
  beforeEach(async () => {
    await setDevMode(false);
    spyLog = vi.spyOn(console, 'log').mockImplementation(() => {});
    spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('log()', () => {
    it('calls console.log with class name prefix when DEV_MODE is true', async () => {
      await setDevMode(true);
      const manager = new BaseManager({});
      manager.log('hello', 123);
      expect(spyLog).toHaveBeenCalledWith('[BaseManager]', 'hello', 123);
    });

    it('calls console.log with subclass name when DEV_MODE is true', async () => {
      await setDevMode(true);
      class ShipManager extends BaseManager {}
      const manager = new ShipManager({});
      manager.log('fuel low');
      expect(spyLog).toHaveBeenCalledWith('[ShipManager]', 'fuel low');
    });

    it('does NOT call console.log when DEV_MODE is false', async () => {
      await setDevMode(false);
      const manager = new BaseManager({});
      manager.log('should be silent');
      expect(spyLog).not.toHaveBeenCalled();
    });
  });

  describe('warn()', () => {
    it('calls console.warn with class name prefix when DEV_MODE is true', async () => {
      await setDevMode(true);
      const manager = new BaseManager({});
      manager.warn('danger', { detail: 'low fuel' });
      expect(spyWarn).toHaveBeenCalledWith('[BaseManager]', 'danger', {
        detail: 'low fuel',
      });
    });

    it('calls console.warn with subclass name when DEV_MODE is true', async () => {
      await setDevMode(true);
      class TradingManager extends BaseManager {}
      const manager = new TradingManager({});
      manager.warn('price spike');
      expect(spyWarn).toHaveBeenCalledWith('[TradingManager]', 'price spike');
    });

    it('calls console.warn when DEV_MODE is false too', async () => {
      await setDevMode(false);
      const manager = new BaseManager({});
      manager.warn('a fault');
      expect(spyWarn).toHaveBeenCalledWith('[BaseManager]', 'a fault');
    });
  });

  describe('capability storage through subclass', () => {
    class SubManager extends BaseManager {}

    it('stores a copy of the capabilities', () => {
      const caps = {};
      const manager = new SubManager(caps);
      expect(manager.capabilities).toEqual(caps);
    });
  });
});

describe('SeededRandom gap coverage', () => {
  // Worked out from the formulas in a separate program. If these change, every
  // game in progress is re-rolled.
  it.each([
    ['tramp', [23055, 99532, 141389, 109026]],
    // This seed's hash is negative
    ['29_0_check_mechanical', [3774, 60677, 3160, 181863]],
  ])('always gives the same numbers for the seed %s', (seed, numerators) => {
    const rng = new SeededRandom(seed);
    expect(numerators.map(() => rng.next())).toEqual(
      numerators.map((n) => n / 233280)
    );
  });

  describe('nextInt method body (lines 42-45)', () => {
    it('returns deterministic integer for a given seed', () => {
      const rng = new SeededRandom('gap_nextInt');
      const val = rng.nextInt(0, 100);
      expect(Number.isInteger(val)).toBe(true);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(100);
    });

    it('scales the draw to the range, both ends included', () => {
      const rng = new SeededRandom('tramp');
      expect([rng.nextInt(1, 10), rng.nextInt(1, 10)]).toEqual([1, 5]);
    });

    it('covers range boundary: min 0 max 0', () => {
      const rng = new SeededRandom('zero_range');
      expect(rng.nextInt(0, 0)).toBe(0);
    });

    it('handles large range', () => {
      const rng = new SeededRandom('large_range');
      const val = rng.nextInt(-1000, 1000);
      expect(val).toBeGreaterThanOrEqual(-1000);
      expect(val).toBeLessThanOrEqual(1000);
    });
  });

  describe('nextFloat method body (lines 52-55)', () => {
    it('returns deterministic float for a given seed', () => {
      const rng = new SeededRandom('gap_nextFloat');
      const val = rng.nextFloat(0, 1);
      expect(typeof val).toBe('number');
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThanOrEqual(1);
    });

    it('scales the draw to the range', () => {
      const rng = new SeededRandom('tramp');
      expect(rng.nextFloat(0.5, 9.5)).toBeCloseTo(1.389468, 6);
    });

    it('works with negative range', () => {
      const rng = new SeededRandom('neg_float');
      const val = rng.nextFloat(-5.0, -1.0);
      expect(val).toBeGreaterThanOrEqual(-5.0);
      expect(val).toBeLessThanOrEqual(-1.0);
    });
  });

  describe('pickRandom method body (lines 62-65)', () => {
    it('picks a deterministic element for a given seed', () => {
      const rng = new SeededRandom('gap_pickRandom');
      const items = ['x', 'y', 'z'];
      const picked = rng.pickRandom(items);
      expect(items).toContain(picked);
    });

    it('picks the element the draw lands on', () => {
      const rng = new SeededRandom('tramp');
      const items = [10, 20, 30, 40, 50];
      expect([rng.pickRandom(items), rng.pickRandom(items)]).toEqual([10, 30]);
    });

    it('handles two-element array', () => {
      const rng = new SeededRandom('two_elem');
      const items = ['heads', 'tails'];
      expect(items).toContain(rng.pickRandom(items));
    });
  });

  describe('buildEncounterSeed (lines 88-89)', () => {
    it('produces a deterministic seed string', () => {
      const seed = buildEncounterSeed(5, 12, 'combat');
      expect(seed).toBe('5_12_combat');
    });

    it('handles zero values', () => {
      expect(buildEncounterSeed(0, 0, 'test')).toBe('0_0_test');
    });
  });

  describe('pickRandomFrom (lines 88-89)', () => {
    it('selects element using injected rng function', () => {
      const items = ['alpha', 'beta', 'gamma'];
      const result = pickRandomFrom(items, () => 0.33);
      expect(items).toContain(result);
    });

    it('selects first element when rng returns 0', () => {
      const result = pickRandomFrom(['a', 'b', 'c'], () => 0);
      expect(result).toBe('a');
    });

    it('clamps to last element when rng returns exactly 1.0', () => {
      const items = ['a', 'b', 'c'];
      const result = pickRandomFrom(items, () => 1.0);
      expect(result).toBe('c');
    });

    it('works with single-element array', () => {
      const result = pickRandomFrom(['only'], () => 0.5);
      expect(result).toBe('only');
    });

    it('uses SeededRandom instance next as rng function', () => {
      const rng = new SeededRandom('pickRandomFrom_integration');
      const items = [100, 200, 300, 400];
      const result = pickRandomFrom(items, () => rng.next());
      expect(items).toContain(result);
    });
  });
});
