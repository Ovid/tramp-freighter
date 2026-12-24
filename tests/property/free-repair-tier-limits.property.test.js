import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import {
  REPUTATION_BOUNDS,
  NPC_BENEFITS_CONFIG,
} from '../../src/game/constants/npcs.js';
import { createRealGame, placeAtNPC } from '../test-utils.js';

describe('Free Repair Tier Limits Property Tests', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    });

    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Feature: npc-benefits, Property 14: Free Repair Tier Limits
   * Validates: Requirements 1.6, 1.7
   */
  it('should enforce tier-based free repair limits and once-per-visit restriction', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: REPUTATION_BOUNDS.MIN, max: REPUTATION_BOUNDS.MAX }),
        fc.integer({ min: 0, max: 100 }),
        fc.oneof(fc.constant(null), fc.integer({ min: 0, max: 100 })),
        (npcId, reputation, currentDay, lastFreeRepairDay) => {
          game.state.player.daysElapsed = currentDay;
          placeAtNPC(game, npcId);

          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;
          npcState.lastFreeRepairDay = lastFreeRepairDay;

          const result = game.canGetFreeRepair(npcId);

          const isTrusted =
            reputation >= REPUTATION_BOUNDS.TRUSTED_MIN &&
            reputation <= REPUTATION_BOUNDS.TRUSTED_MAX;
          const isFamily = reputation >= REPUTATION_BOUNDS.FAMILY_MIN;
          const isEligibleTier = isTrusted || isFamily;

          const isOnCooldown =
            lastFreeRepairDay !== null && lastFreeRepairDay === currentDay;

          if (!isEligibleTier) {
            expect(result.available).toBe(false);
            expect(result.reason).toContain('Requires Trusted');
          } else if (isOnCooldown) {
            expect(result.available).toBe(false);
            expect(result.reason).toContain('once per visit');
          } else {
            expect(result.available).toBe(true);
            expect(result.reason).toBeNull();

            if (isTrusted) {
              expect(result.maxHullPercent).toBe(
                NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.trusted
              );
            } else if (isFamily) {
              expect(result.maxHullPercent).toBe(
                NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.family
              );
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
