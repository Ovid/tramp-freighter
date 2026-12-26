import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RepairManager } from '../../src/game/state/managers/repair.js';

describe('RepairManager Repair All and standard-repair affordability', () => {
  let state;
  let capabilities;
  let manager;

  beforeEach(() => {
    state = {
      credits: 1000,
      hull: 99,
      engine: 99,
      lifeSupport: 99,
      discount: 0,
    };
    capabilities = {
      getShipCondition: () => ({
        hull: state.hull,
        engine: state.engine,
        lifeSupport: state.lifeSupport,
      }),
      getCredits: () => state.credits,
      getBestServiceDiscount: () => ({
        discount: state.discount,
        npcName: null,
      }),
      updateCredits: vi.fn((c) => {
        state.credits = c;
      }),
      updateShipCondition: vi.fn((h, e, l) => {
        Object.assign(state, { hull: h, engine: e, lifeSupport: l });
      }),
      markDirty: vi.fn(),
    };
    manager = new RepairManager(capabilities);
  });

  it('prices Repair All with one round-up over the discounted total', () => {
    expect(manager.getRepairAllCost()).toBe(150);
    state.discount = 0.15;
    expect(manager.getRepairAllCost()).toBe(128);
  });

  it('charges the Repair All price once and restores every system', () => {
    state.discount = 0.15;
    const result = manager.repairAll();

    expect(result).toEqual({ success: true, reason: null });
    expect(state.credits).toBe(872);
    expect(capabilities.updateCredits).toHaveBeenCalledTimes(1);
    expect(state).toMatchObject({ hull: 100, engine: 100, lifeSupport: 100 });
    expect(capabilities.markDirty).toHaveBeenCalled();
  });

  it('refuses Repair All without charging when credits fall short', () => {
    state.credits = 127;
    state.discount = 0.15;

    const result = manager.repairAll();

    expect(result.success).toBe(false);
    expect(result.reason).toBe('Insufficient credits for full repair');
    expect(capabilities.updateCredits).not.toHaveBeenCalled();
    expect(capabilities.updateShipCondition).not.toHaveBeenCalled();
  });

  it('refuses Repair All when every system is already at maximum', () => {
    Object.assign(state, { hull: 100, engine: 100, lifeSupport: 100 });

    const result = manager.repairAll();

    expect(result.success).toBe(false);
    expect(result.reason).toBe('All systems already at maximum condition');
    expect(manager.getRepairAllCost()).toBe(0);
  });

  describe('repair prices round up to whole credits', () => {
    it('rounds a fractional amount up', () => {
      expect(manager.getRepairCost('hull', 2.07, 0)).toBe(104);
      expect(manager.getRepairCost('hull', 1.01, 0)).toBe(51);
    });

    it('leaves a whole-number cost unchanged', () => {
      expect(manager.getRepairCost('hull', 10, 0)).toBe(500);
    });

    it('rounds a discounted price up, not to nearest', () => {
      // 1.3 * 50 = 65; 65 * 0.88 = 57.2
      state.discount = 0.12;
      expect(manager.getRepairCost('hull', 1.3, 0)).toBe(58);
    });

    it('rounds a discounted Repair All total up, not to nearest', () => {
      // 1.4% missing * 50 = 70; 70 * 0.85 = 59.5. XXX: that rounds to 60 to
      // nearest too, so this can't tell the two apart
      Object.assign(state, { hull: 99.3, engine: 99.3, lifeSupport: 100 });
      state.discount = 0.15;
      expect(manager.getRepairAllCost()).toBe(60);
    });
  });

  it('rounds a fraction of a credit up in both prices, never to nearest', () => {
    // 0.3% missing * 50 = 15; 15 * 0.88 = 13.2
    state.discount = 0.12;
    Object.assign(state, { hull: 99.7, engine: 100, lifeSupport: 100 });
    expect(manager.getRepairAllCost()).toBe(14);
    expect(manager.getRepairCost('hull', 0.3, 99.7)).toBe(14);
  });

  it('prices one damaged system the same as its Full repair', () => {
    const dearer = [];
    for (const discount of [0, 0.05, 0.1, 0.15, 0.2]) {
      for (let tenths = 0; tenths < 1000; tenths++) {
        const lifeSupport = tenths / 10;
        Object.assign(state, { discount, hull: 100, engine: 100, lifeSupport });
        const full = manager.getRepairCost(
          'lifeSupport',
          100 - lifeSupport,
          lifeSupport
        );
        const all = manager.getRepairAllCost();
        if (all !== full) dearer.push({ discount, lifeSupport, full, all });
      }
    }
    expect(dearer).toEqual([]);
  });

  it('charges exactly what Repair All quoted', () => {
    Object.assign(state, { hull: 81.3, engine: 64.9, lifeSupport: 97.3 });
    state.credits = 10000;
    const quote = manager.getRepairAllCost();

    expect(manager.repairAll().success).toBe(true);

    expect(state.credits).toBe(10000 - quote);
  });

  it('treats a standard repair as unaffordable when no offered repair amount fits the budget', () => {
    // One point is affordable, but not the smallest repair the panel sells
    state.hull = 20;
    state.credits = 300;
    expect(manager.canAffordStandardRepair('hull')).toBe(false);
  });

  it('reports whether a standard repair to the patch target is affordable', () => {
    // +10 doesn't leave the red, so the cheapest way out is +25 (1,250 credits)
    state.hull = 10;
    state.credits = 1250;
    expect(manager.canAffordStandardRepair('hull')).toBe(true);

    state.credits = 1249;
    expect(manager.canAffordStandardRepair('hull')).toBe(false);

    // The discount the buttons apply lowers the bar too
    state.credits = 1000;
    state.discount = 0.2;
    expect(manager.canAffordStandardRepair('hull')).toBe(true);

    state.hull = 50;
    state.credits = 0;
    expect(manager.canAffordStandardRepair('hull')).toBe(true);
  });
});
