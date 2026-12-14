import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

describe('Refuel NPC discount', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    gsm = createTestGame();
    // Reduce fuel so there's room to refuel
    gsm.updateFuel(50);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // No NPC gives a refuel discount yet, so the lookup is stubbed
  it('applies the best refuel discount at the station by itself', () => {
    const fuelPrice = gsm.getFuelPrice(gsm.getState().player.currentSystem);
    const initialCredits = gsm.getState().player.credits;
    const amount = 10;
    const discount = 0.15;
    vi.spyOn(gsm, 'getBestServiceDiscount').mockReturnValue({
      discount,
      npcName: 'Test NPC',
    });

    const result = gsm.refuel(amount);
    expect(result.success).toBe(true);

    const expectedCost = Math.ceil(amount * fuelPrice * (1 - discount));
    const actualCreditsSpent = initialCredits - gsm.getState().player.credits;
    expect(actualCreditsSpent).toBe(expectedCost);
  });

  it('charges full price when no discount provided', () => {
    const fuelPrice = gsm.getFuelPrice(gsm.getState().player.currentSystem);
    const initialCredits = gsm.getState().player.credits;
    const amount = 10;

    const result = gsm.refuel(amount);
    expect(result.success).toBe(true);

    const expectedCost = Math.ceil(amount * fuelPrice);
    const actualCreditsSpent = initialCredits - gsm.getState().player.credits;
    expect(actualCreditsSpent).toBe(expectedCost);
  });

  it('ignores a discount the caller passes', () => {
    const fuelPrice = gsm.getFuelPrice(gsm.getState().player.currentSystem);
    const initialCredits = gsm.getState().player.credits;
    const amount = 10;

    // @ts-expect-error -- a stale caller still passing a discount
    const result = gsm.refuel(amount, 0.5);
    expect(result.success).toBe(true);

    const expectedCost = Math.ceil(amount * fuelPrice);
    const actualCreditsSpent = initialCredits - gsm.getState().player.credits;
    expect(actualCreditsSpent).toBe(expectedCost);
  });

  // The check prices from the same lookup as the refuel, so no caller can
  // hand it a price the action won't charge
  it('prices the refuel check with the station discount by itself', () => {
    const fuelPrice = gsm.getFuelPrice(gsm.getState().player.currentSystem);
    const discount = 0.15;
    vi.spyOn(gsm, 'getBestServiceDiscount').mockReturnValue({
      discount,
      npcName: 'Test NPC',
    });

    const check = gsm.validateRefuel(10);

    expect(check.valid).toBe(true);
    expect(check.cost).toBe(Math.ceil(10 * fuelPrice * (1 - discount)));
    expect(check.fullCost).toBe(Math.ceil(10 * fuelPrice));
  });
});
