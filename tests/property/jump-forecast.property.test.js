import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { REPAIR_CONFIG, SHIP_CONFIG } from '@game/constants/ship.js';

import { createRealGame } from '../test-utils.js';

/**
 * Validates: docs/superpowers/specs/2026-12-28-ship-loss-design.md#before-a-jump
 */
// Hundredths, because fc.double picks by bit pattern, which is nearly always 0
const percent = (max) =>
  fc.integer({ min: 0, max: max * 100 }).map((n) => n / 100);
// Most of the range is far from the critical line and from zero
const condition = fc.oneof(percent(100), percent(25));

describe('the jump forecast', () => {
  it('shows the condition the jump then leaves', async () => {
    let compared = 0;
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          hull: condition,
          engine: condition,
          lifeSupport: condition,
        }),
        fc.subarray(Object.keys(SHIP_CONFIG.QUIRKS)),
        fc.subarray(Object.keys(SHIP_CONFIG.UPGRADES)),
        fc.nat(),
        async (ship, quirks, upgrades, pick) => {
          const game = createRealGame();
          Object.assign(game.state.ship, ship, { quirks, upgrades });
          const neighbours = game.getConnectedSystems(
            game.state.player.currentSystem
          );
          const target = neighbours[pick % neighbours.length];

          const { forecast } = game.previewJump(target);
          if (forecast.fatal) return;
          const result = await game.executeJump(target);

          expect(result.success).toBe(true);
          compared++;
          for (const system of REPAIR_CONFIG.SYSTEMS) {
            expect(forecast.systems[system].after).toBe(
              Math.round(game.state.ship[system])
            );
          }
        }
      ),
      { numRuns: 100 }
    );
    expect(compared).toBeGreaterThan(20);
  });
});
