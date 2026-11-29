import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

describe('executeJump passes shipCondition to validateJump', () => {
  let game;
  let target;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ navigation: true });
    target = game.navigationSystem.getConnectedSystems(0)[0];
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should reject jump when ship hull is critically damaged', async () => {
    game.updateShipCondition(10, 50, 80);

    const result = await game.executeJump(target);
    expect(result.success).toBe(false);
    expect(result.reason).toContain('Hull');
  });

  it('should allow jump when all systems are healthy', async () => {
    game.updateShipCondition(80, 80, 80);

    const result = await game.executeJump(target);
    expect(result.success).toBe(true);
  });
});
