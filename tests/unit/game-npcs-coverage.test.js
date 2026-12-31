import { describe, it, expect } from 'vitest';
import { getNPCsAtSystem } from '../../src/game/game-npcs.js';

describe('game-npcs coverage', () => {
  describe('getNPCsAtSystem', () => {
    it('throws for non-number systemId', () => {
      expect(() => getNPCsAtSystem('sol')).toThrow('must be a number');
      expect(() => getNPCsAtSystem(null)).toThrow('must be a number');
      expect(() => getNPCsAtSystem(undefined)).toThrow('must be a number');
    });

    it('returns array for valid systemId', () => {
      const result = getNPCsAtSystem(0);
      expect(Array.isArray(result)).toBe(true);
    });

    it('returns empty array for system with no NPCs', () => {
      const result = getNPCsAtSystem(9999);
      expect(result).toEqual([]);
    });

    it('lists a hidden NPC only once their revealFlag is set', () => {
      const idsAtBarnards = (flags) =>
        getNPCsAtSystem(4, flags).map(({ id }) => id);

      expect(idsAtBarnards({})).not.toContain('tanaka_barnards');
      expect(idsAtBarnards({ tanaka_met: true })).toContain('tanaka_barnards');
    });
  });
});
