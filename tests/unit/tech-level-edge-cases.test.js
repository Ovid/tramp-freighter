'use strict';

import { describe, it, expect } from 'vitest';
import { TradingSystem } from '../../src/game/game-trading.js';
import { ECONOMY_CONFIG } from '../../src/game/constants/economy.js';
import { NAVIGATION_CONFIG } from '../../src/game/constants/navigation.js';

const LY_PER_UNIT = NAVIGATION_CONFIG.LY_PER_UNIT;

describe('Technology Level Edge Cases', () => {
  it('Property 2: Sol (distance 0) should have maximum technology level 10.0', () => {
    const sol = { id: 0, x: 0, y: 0, z: 0, name: 'Sol', type: 'G2' };
    const techLevel = TradingSystem.calculateTechLevel(sol);
    expect(techLevel).toBe(ECONOMY_CONFIG.MAX_TECH_LEVEL);
    expect(techLevel).toBe(10.0);
  });

  it('Property 3: Systems at 21+ light years should have minimum technology level 1.0', () => {
    const distance21LY = 21 / LY_PER_UNIT;
    const system21 = {
      id: 999,
      x: distance21LY,
      y: 0,
      z: 0,
      name: 'Frontier System',
      type: 'M5',
    };
    const techLevel21 = TradingSystem.calculateTechLevel(system21);
    expect(techLevel21).toBeCloseTo(ECONOMY_CONFIG.MIN_TECH_LEVEL, 5);
    expect(techLevel21).toBeCloseTo(1.0, 5);

    const distance30LY = 30 / LY_PER_UNIT;
    const system30 = {
      id: 1000,
      x: distance30LY,
      y: 0,
      z: 0,
      name: 'Far Frontier',
      type: 'M6',
    };
    const techLevel30 = TradingSystem.calculateTechLevel(system30);
    expect(techLevel30).toBeCloseTo(ECONOMY_CONFIG.MIN_TECH_LEVEL, 5);
    expect(techLevel30).toBeCloseTo(1.0, 5);
  });

  it('should clamp technology level to minimum for systems beyond 21 LY', () => {
    const extremeDistance = 1000000;
    const extremeSystem = {
      id: 9999,
      x: extremeDistance,
      y: 0,
      z: 0,
      name: 'Extreme Distance',
      type: 'M9',
    };
    const techLevel = TradingSystem.calculateTechLevel(extremeSystem);
    expect(techLevel).toBe(ECONOMY_CONFIG.MIN_TECH_LEVEL);
    expect(techLevel).toBe(1.0);
  });
});
