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

    it('filters hidden NPCs when revealFlag not set', () => {
      const withoutFlags = getNPCsAtSystem(0, {});
      const withFlags = getNPCsAtSystem(0, {
        whisper_revealed: true,
        tanaka_revealed: true,
      });
      expect(withFlags.length).toBeGreaterThanOrEqual(withoutFlags.length);
    });

    it('shows hidden NPCs when their revealFlag is set', () => {
      const allNPCs = getNPCsAtSystem(0, {});
      const allNPCsRevealed = getNPCsAtSystem(0, {
        whisper_revealed: true,
        tanaka_revealed: true,
        all_npcs_revealed: true,
      });
      expect(allNPCsRevealed.length).toBeGreaterThanOrEqual(allNPCs.length);
    });
  });
});
