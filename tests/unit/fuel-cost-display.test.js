import { describe, it, expect, beforeEach } from 'vitest';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { SHIP_CONFIG } from '../../src/game/constants.js';
import { createRealGame } from '../test-utils.js';

describe('Fuel Cost Display (#33/61/88)', () => {
  let gsm;
  let navigationSystem;

  beforeEach(() => {
    gsm = createRealGame({ navigation: true });
    navigationSystem = gsm.navigationSystem;
  });

  describe('validateJump uses quirk-aware fuel calculation', () => {
    it('should apply fuel_sipper quirk (-15%) to validated fuel cost', () => {
      const state = gsm.state;
      state.ship.quirks = ['fuel_sipper'];

      const currentSystem = state.player.currentSystem;
      const connected = navigationSystem.getConnectedSystems(currentSystem);
      const targetSystem = connected[0];

      const distance = navigationSystem.calculateDistanceBetween(
        STAR_DATA.find((s) => s.id === currentSystem),
        STAR_DATA.find((s) => s.id === targetSystem)
      );
      const baseCost = navigationSystem.calculateFuelCost(distance);

      const validation = navigationSystem.validateJump(
        currentSystem,
        targetSystem,
        100,
        state.ship.engine,
        gsm.applyQuirkModifiers.bind(gsm),
        state.ship.quirks,
        gsm.calculateShipCapabilities().fuelConsumption,
        {
          hull: state.ship.hull,
          engine: state.ship.engine,
          lifeSupport: state.ship.lifeSupport,
        }
      );

      expect(validation.fuelCost).toBeLessThan(baseCost);
      expect(validation.fuelCost).toBe(
        Math.ceil(
          baseCost * SHIP_CONFIG.QUIRKS.fuel_sipper.effects.fuelConsumption
        )
      );
    });

    it('should apply hot_thruster quirk (+5%) to validated fuel cost', () => {
      const state = gsm.state;
      state.ship.quirks = ['hot_thruster'];

      const currentSystem = state.player.currentSystem;
      const connected = navigationSystem.getConnectedSystems(currentSystem);
      const targetSystem = connected[0];

      const distance = navigationSystem.calculateDistanceBetween(
        STAR_DATA.find((s) => s.id === currentSystem),
        STAR_DATA.find((s) => s.id === targetSystem)
      );
      const baseCost = navigationSystem.calculateFuelCost(distance);

      const validation = navigationSystem.validateJump(
        currentSystem,
        targetSystem,
        100,
        state.ship.engine,
        gsm.applyQuirkModifiers.bind(gsm),
        state.ship.quirks,
        gsm.calculateShipCapabilities().fuelConsumption,
        {
          hull: state.ship.hull,
          engine: state.ship.engine,
          lifeSupport: state.ship.lifeSupport,
        }
      );

      expect(validation.fuelCost).toBeGreaterThan(baseCost);
      expect(validation.fuelCost).toBe(
        Math.ceil(
          baseCost * SHIP_CONFIG.QUIRKS.hot_thruster.effects.fuelConsumption
        )
      );
    });
  });

  describe('whole-number jump cost', () => {
    it('rounds a fractional jump cost up (Sol to Sirius, raw 27.24)', () => {
      const validation = navigationSystem.validateJump(0, 7, 100);
      expect(validation.fuelCost).toBe(28);
    });
  });
});
