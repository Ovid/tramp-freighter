import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { STAR_DATA } from '@game/data/star-data.js';
import { createRealGame } from '../test-utils.js';
import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { NavigationSystem } from '@game/game-navigation.js';

const SOL = 0;

function addPassenger(game, type, satisfaction = 50) {
  game.state.missions.active.push({
    id: `p_${type}`,
    type: 'passenger',
    requirements: { destination: 1, deadline: 999 },
    passenger: {
      type,
      satisfaction,
      satisfactionWeights: {
        ...PASSENGER_CONFIG.TYPES[type].satisfactionWeights,
      },
    },
  });
}

describe('Jump execution through the coordinator', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('game.executeJump moves the player to a connected system', async () => {
    const dest = game.navigationSystem.getConnectedSystems(SOL)[0];

    const result = await game.executeJump(dest);

    expect(result).toEqual({ success: true });
    expect(game.state.player.currentSystem).toBe(dest);
  });

  describe('passengers and life support', () => {
    const jumpWithLifeSupport = async (lifeSupport) => {
      vi.spyOn(NavigationSystem, 'applyJumpDegradation').mockReturnValue({
        hull: 100,
        engine: 100,
        lifeSupport,
      });
      await game.executeJump(game.navigationSystem.getConnectedSystems(SOL)[0]);
    };

    it('drops satisfaction when life support ends the jump below 50%', async () => {
      addPassenger(game, 'wealthy');
      await jumpWithLifeSupport(49);
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(43);
    });

    it('leaves satisfaction alone when life support ends the jump at 50%', async () => {
      addPassenger(game, 'wealthy');
      await jumpWithLifeSupport(50);
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(50);
    });
  });

  it('updateLocation rejects an unknown system without changing location or exploration', () => {
    const before = structuredClone(game.state);

    expect(() => game.updateLocation(99999)).toThrow('Invalid system ID');

    const after = game.state;
    expect(after.player.currentSystem).toBe(before.player.currentSystem);
    expect(after.world.visitedSystems).toEqual(before.world.visitedSystems);
    expect(after.world.priceKnowledge[99999]).toBeUndefined();
  });

  it('game.previewJump reports the fuel and days the jump then charges', async () => {
    const dest = game.navigationSystem.getConnectedSystems(SOL)[0];
    const fuel0 = game.state.ship.fuel;
    const day0 = game.state.player.daysElapsed;

    const preview = game.previewJump(dest);
    await game.executeJump(dest);

    expect(preview.valid).toBe(true);
    expect(preview.distance).toBeGreaterThan(0);
    expect(game.state.ship.fuel).toBeCloseTo(fuel0 - preview.fuelCost);
    expect(game.state.player.daysElapsed).toBe(day0 + preview.jumpTime);
  });

  describe('the forecast of condition on arrival', () => {
    /** @param {{hull: number, engine: number, lifeSupport: number}} condition */
    const preview = (condition) => {
      Object.assign(game.state.ship, condition, { quirks: [] });
      return game.previewJump(game.navigationSystem.getConnectedSystems(SOL)[0])
        .forecast;
    };

    it.each([
      ['wear that takes all of it', { hull: 6, engine: 100 }, 'hull'],
      ['half a point left, shown as 1%', { hull: 6.5, engine: 100 }, null],
      ['less than half left, shown as 0%', { hull: 6.4, engine: 100 }, 'hull'],
      ['two failing: the first is named', { hull: 6, engine: 3 }, 'hull'],
      ['the engine failing alone', { hull: 100, engine: 3 }, 'engine'],
    ])('says whether the jump is fatal: %s', (_label, condition, fatal) => {
      expect(preview({ ...condition, lifeSupport: 100 }).fatal).toBe(fatal);
    });

    it('marks a system at 20% or less, now or on arrival', () => {
      const { systems } = preview({ hull: 22, engine: 20, lifeSupport: 90 });
      expect(systems.hull).toEqual({ now: 22, after: 20, critical: true });
      expect(systems.engine).toEqual({ now: 20, after: 17, critical: true });
      expect(systems.lifeSupport.critical).toBe(false);
    });

    it('is there without the fuel to jump, and absent without a route', () => {
      game.state.ship.fuel = 0;
      expect(preview({ hull: 50, engine: 50, lifeSupport: 50 })).not.toBeNull();
      expect(game.previewJump(SOL).forecast).toBeNull();
    });
  });

  it('game.getRouteIndicator gives hops and summed jump days for a route', () => {
    const dest = game.navigationSystem.getConnectedSystems(SOL)[0];
    const nav = game.navigationSystem;
    const days = nav.calculateJumpTime(
      nav.calculateDistanceBetween(
        STAR_DATA.find((s) => s.id === SOL),
        STAR_DATA.find((s) => s.id === dest)
      )
    );

    expect(game.getRouteIndicator(SOL, dest)).toEqual({
      hops: 1,
      totalDays: days,
    });
    expect(game.getRouteIndicator(SOL, SOL)).toBeNull();
  });
});
