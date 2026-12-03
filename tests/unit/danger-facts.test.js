import { describe, it, expect } from 'vitest';
import { SAFE_SYSTEM_NAMES } from '@game/data/dialogue/danger-facts.js';

describe('SAFE_SYSTEM_NAMES', () => {
  it('lists the safe-zone systems by name, as an English list', () => {
    // From DANGER_CONFIG.ZONES.safe.systems [0, 1, 4]; update this if that list changes
    expect(SAFE_SYSTEM_NAMES).toBe("Sol, Alpha Centauri, and Barnard's Star");
  });
});
