import { describe, it, expect } from 'vitest';
import {
  NPC_INITIAL_REPUTATION,
  REPUTATION_TIERS,
} from '../../src/game/constants/npcs.js';

describe('NPC_INITIAL_REPUTATION', () => {
  it.each(Object.entries(NPC_INITIAL_REPUTATION))(
    '%s names the tier its value falls in',
    (name, rep) => {
      const tier = Object.values(REPUTATION_TIERS).find(
        (t) => rep >= t.min && rep <= t.max
      );
      expect(tier.id.toUpperCase()).toBe(name);
    }
  );
});
