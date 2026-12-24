import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';
import { YUKI_TANAKA_DIALOGUE } from '../../src/game/data/dialogue/tanaka-dialogue.js';

describe('Architecture report fixes', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Flaw #7: research_supply dialogue determinism', () => {
    it('returns the same line for the same rep and daysElapsed', () => {
      const textFn = YUKI_TANAKA_DIALOGUE.research_supply.text;
      const rep = 0; // Below NEUTRAL_MID
      const context = { daysElapsed: 42 };

      const result1 = textFn(rep, context);
      const result2 = textFn(rep, context);

      expect(result1).toBe(result2);
    });

    it('can produce different lines for different daysElapsed', () => {
      const textFn = YUKI_TANAKA_DIALOGUE.research_supply.text;
      const rep = 0;

      const results = new Set();
      for (let day = 0; day < 50; day++) {
        results.add(textFn(rep, { daysElapsed: day }));
      }

      expect(results.size).toBeGreaterThan(1);
    });
  });

  describe('Flaw #6: getNPCState lazy-init calls markDirty', () => {
    it('calls markDirty when creating new NPC state', () => {
      const gsm = createTestGame();
      const spy = vi.spyOn(gsm, 'markDirty');

      gsm.npcManager.ensureNPCState('chen_barnards');

      expect(spy).toHaveBeenCalled();
    });

    it('does not call markDirty when NPC state already exists', () => {
      const gsm = createTestGame();

      gsm.npcManager.ensureNPCState('chen_barnards');

      const spy = vi.spyOn(gsm, 'markDirty');

      gsm.npcManager.ensureNPCState('chen_barnards');

      expect(spy).not.toHaveBeenCalled();
    });
  });
});
