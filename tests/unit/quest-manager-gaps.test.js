import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame, setQuestStage } from '../test-utils.js';

describe('QuestManager coverage gaps', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('advanceQuest edge cases', () => {
    it('returns failure for unknown quest', () => {
      const result = gsm.questManager.advanceQuest('nonexistent_quest');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('not found');
    });

    it('returns failure for already completed quest', () => {
      const questIds = Object.keys(gsm.questManager.questDefinitions);
      if (questIds.length > 0) {
        const questId = questIds[0];
        const questState = gsm.questManager.getQuestState(questId);
        questState.completedDay = 10;
        const result = gsm.questManager.advanceQuest(questId);
        expect(result.success).toBe(false);
        expect(result.reason).toContain('complete');
      }
    });
  });

  describe('claimStageRewards edge cases', () => {
    it('returns failure for unknown quest', () => {
      const result = gsm.questManager.claimStageRewards('nonexistent');
      expect(result.success).toBe(false);
    });

    it('returns failure for invalid stage', () => {
      const questIds = Object.keys(gsm.questManager.questDefinitions);
      if (questIds.length > 0) {
        const questId = questIds[0];
        const questState = gsm.questManager.getQuestState(questId);
        questState.stage = 999;
        const result = gsm.questManager.claimStageRewards(questId);
        expect(result.success).toBe(false);
      }
    });
  });

  describe('claimStageRewards reward types', () => {
    // No real quest pays karma yet
    it('applies karma rewards', () => {
      gsm.questManager.registerQuest({
        id: 'kind_deed',
        npcId: 'tanaka_barnards',
        stages: [{ stage: 1, objectives: {}, rewards: { karma: 5 } }],
      });
      setQuestStage(gsm, 'kind_deed', 1);

      expect(gsm.questManager.claimStageRewards('kind_deed').success).toBe(
        true
      );
      expect(gsm.getKarma()).toBe(5);
    });
  });
});
