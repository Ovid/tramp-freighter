import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame, placeAtNPC } from '../test-utils.js';
import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { REPAIR_CONFIG } from '@game/constants/ship.js';

const RODRIGUEZ = 'rodriguez_procyon';
const FRIENDLY_REP = 30;

describe('Repair NPC discount', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    gsm = createTestGame();
    // Damage hull to allow repair
    const state = gsm.getState();
    gsm.updateShipCondition(50, state.ship.engine, state.ship.lifeSupport);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("applies the repair NPC's discount at their station without being told", () => {
    placeAtNPC(gsm, RODRIGUEZ);
    gsm.npcManager.ensureNPCState(RODRIGUEZ).rep = FRIENDLY_REP;
    const initialCredits = gsm.getState().player.credits;
    const amount = 20;
    const discount = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly;

    const result = gsm.repairShipSystem('hull', amount);
    expect(result.success).toBe(true);

    const fullCost = amount * REPAIR_CONFIG.COST_PER_PERCENT;
    const expectedCost = Math.ceil(fullCost * (1 - discount));
    const actualCreditsSpent = initialCredits - gsm.getState().player.credits;
    expect(actualCreditsSpent).toBe(expectedCost);
  });

  it('charges full price with no discounting NPC present, whatever the caller passes', () => {
    const initialCredits = gsm.getState().player.credits;
    const amount = 20;

    // @ts-expect-error -- a stale caller still passing a discount
    const result = gsm.repairShipSystem('hull', amount, 0.5);
    expect(result.success).toBe(true);

    const expectedCost = amount * REPAIR_CONFIG.COST_PER_PERCENT;
    const actualCreditsSpent = initialCredits - gsm.getState().player.credits;
    expect(actualCreditsSpent).toBe(expectedCost);
  });
});
