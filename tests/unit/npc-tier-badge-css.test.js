import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { REPUTATION_TIERS } from '@game/constants.js';

// The station People list classes each badge `tier-<name>`. Hostile,
// Friendly and Family had no rule, so they rendered as bare text beside the
// pill-shaped Neutral and Warm badges.
const css = readFileSync(
  resolve('src/features/station/StationPeople.module.css'),
  'utf-8'
);

describe('every reputation tier has a People-list badge style', () => {
  it.each(Object.values(REPUTATION_TIERS).map((t) => t.name.toLowerCase()))(
    'tier-%s',
    (tier) => {
      const rule = css.match(
        new RegExp(`\\.npc-tier\\.tier-${tier}\\s*\\{([^}]*)\\}`)
      );
      expect(rule).not.toBeNull();
      expect(rule[1]).toMatch(/background-color:/);
    }
  );
});
