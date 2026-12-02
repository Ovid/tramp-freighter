import { describe, it, expect } from 'vitest';
import { COMBAT_CONFIG, SHIP_CONFIG } from '@game/constants.js';

// These texts are hand-written, so they must follow the combat modifiers
// that actually change hull damage, or players misjudge fights
const pct = (fraction) => `${Math.round(fraction * 100)}%`;
const { reinforced_hull, leaky_seals } = COMBAT_CONFIG.MODIFIERS;

describe('hull modifier text states combat hull damage', () => {
  it('Reinforced Hull description gives its combat damage reduction', () => {
    expect(SHIP_CONFIG.UPGRADES.reinforced_hull.description).toContain(
      `${pct(reinforced_hull.damageReduction)} less combat hull damage`
    );
  });

  it('Leaky Seals effect label gives its combat damage increase', () => {
    expect(SHIP_CONFIG.QUIRKS.leaky_seals.effectLabel).toContain(
      `+${pct(leaky_seals.damageIncrease)} combat hull damage`
    );
  });
});
