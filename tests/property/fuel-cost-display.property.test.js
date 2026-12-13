import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { SHIP_CONFIG } from '../../src/game/constants.js';
import { createRealGame } from '../test-utils.js';

// Feature: ship-personality, Property 2: Quirk Effect Application
// Validates: Requirements 1.4, 6.1, 6.2, 6.3, 6.4, 6.5
// Feature: ship-personality, Property 4: Upgrade Effect Application
// Validates: Requirements 2.6, 7.9
describe('Fuel Cost Display Property Tests (#33/61/88)', () => {
  const quirkIds = Object.keys(SHIP_CONFIG.QUIRKS);
  const fuelQuirks = quirkIds.filter(
    (id) => SHIP_CONFIG.QUIRKS[id].effects.fuelConsumption !== undefined
  );

  it('validated fuel cost should match calculateFuelCostWithCondition for any quirk/upgrade combo', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...fuelQuirks, null),
        fc.boolean(),
        (quirkId, hasUpgrade) => {
          const gsm = createRealGame({ navigation: true });
          const navigationSystem = gsm.navigationSystem;
          const state = gsm.state;

          state.ship.quirks = quirkId ? [quirkId] : [];

          if (hasUpgrade) {
            state.ship.upgrades = ['efficient_drive'];
          }

          const currentSystem = state.player.currentSystem;
          const connected = navigationSystem.getConnectedSystems(currentSystem);
          if (connected.length === 0) return;
          const targetSystem = connected[0];

          const distance = navigationSystem.calculateDistanceBetween(
            STAR_DATA.find((s) => s.id === currentSystem),
            STAR_DATA.find((s) => s.id === targetSystem)
          );

          const capabilities = gsm.calculateShipCapabilities();

          const validation = navigationSystem.validateJump(
            currentSystem,
            targetSystem,
            100,
            state.ship.engine,
            gsm.applyQuirkModifiers.bind(gsm),
            state.ship.quirks,
            capabilities.fuelConsumption,
            {
              hull: state.ship.hull,
              engine: state.ship.engine,
              lifeSupport: state.ship.lifeSupport,
            }
          );

          const actualCost = navigationSystem.calculateFuelCostWithCondition(
            distance,
            state.ship.engine,
            gsm.applyQuirkModifiers.bind(gsm),
            state.ship.quirks,
            capabilities.fuelConsumption
          );

          expect(validation.fuelCost).toBeCloseTo(actualCost, 5);
        }
      ),
      { numRuns: 100 }
    );
  });
});
