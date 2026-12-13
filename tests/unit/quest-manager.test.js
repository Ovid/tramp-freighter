import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getNPCsAtSystem } from '../../src/game/game-npcs.js';
import { TANAKA_QUEST } from '../../src/game/data/quest-definitions.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { ENDGAME_CONFIG } from '../../src/game/constants.js';
import { createTestGame, setQuestStage } from '../test-utils.js';

describe('Stats initialization', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  it('initializes state.stats with zero counters', () => {
    expect(manager.state.stats).toBeDefined();
    expect(manager.state.stats.creditsEarned).toBe(0);
    expect(manager.state.stats.jumpsCompleted).toBe(0);
    expect(manager.state.stats.cargoHauled).toBe(0);
    expect(manager.state.stats.charitableActs).toBe(0);
  });

  it('initializes state.quests with registered quest defaults', () => {
    expect(manager.state.quests).toBeDefined();
    expect(manager.state.quests.tanaka).toBeDefined();
    expect(manager.state.quests.tanaka.stage).toBe(0);
  });
});

describe('Stats tracking', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  it('increments jumpsCompleted on location change', () => {
    manager.state.player.currentSystem = 0;
    manager.updateLocation(4);
    expect(manager.state.stats.jumpsCompleted).toBe(1);
  });

  it('increments cargoHauled and creditsEarned on sell', () => {
    manager.state.ship.cargo = [
      {
        good: 'grain',
        qty: 10,
        buyPrice: 50,
        buySystem: 0,
        buySystemName: 'Sol',
        buyDate: 0,
      },
    ];
    manager.state.world.currentSystemPrices = { grain: 100 };
    const result = manager.sellGood(0, 5);
    if (result.success) {
      expect(manager.state.stats.cargoHauled).toBe(5);
      expect(manager.state.stats.creditsEarned).toBe(500);
    }
  });
});

describe('Karma-based stats', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  it('increments charitableActs on positive karma change', () => {
    manager.modifyKarma(5, 'helped_civilian');
    expect(manager.state.stats.charitableActs).toBe(1);
  });

  it('does not increment charitableActs on negative karma', () => {
    manager.modifyKarma(-5, 'looted_civilian');
    expect(manager.state.stats.charitableActs).toBe(0);
  });
});

describe('QuestManager', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  describe('registerQuest', () => {
    it('registers a quest definition', () => {
      const questDef = {
        id: 'test_quest',
        name: 'Test Quest',
        stages: [{ stage: 1, name: 'Step 1' }],
        victoryStage: 2,
      };
      manager.registerQuest(questDef);
      expect(manager.getQuestState('test_quest')).toBeDefined();
      expect(manager.getQuestState('test_quest').stage).toBe(0);
    });
  });

  describe('getQuestState', () => {
    it('returns null for unregistered quest', () => {
      const state = manager.getQuestState('nonexistent');
      expect(state).toBeNull();
    });

    it('initializes quest state on first access for registered quest', () => {
      manager.registerQuest({ id: 'q1', stages: [], victoryStage: 1 });
      const state = manager.getQuestState('q1');
      expect(state.stage).toBe(0);
      expect(state.data).toEqual({});
      expect(state.startedDay).toBeNull();
      expect(state.completedDay).toBeNull();
    });
  });

  describe('advanceStage', () => {
    it('advances quest stage without applying rewards', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [{ stage: 1, name: 'S1', rewards: { credits: 1000 } }],
        victoryStage: 2,
      });
      const startingCredits = manager.state.player.credits;
      manager.advanceQuest('q1');
      expect(manager.getQuestState('q1').stage).toBe(1);
      expect(manager.state.player.credits).toBe(startingCredits);
    });

    it('sets startedDay on first advance', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [{ stage: 1, name: 'S1', rewards: {} }],
        victoryStage: 2,
      });
      manager.state.player.daysElapsed = 42;
      manager.advanceQuest('q1');
      expect(manager.getQuestState('q1').startedDay).toBe(42);
    });

    it('does not apply rep rewards on advance', () => {
      manager.registerQuest({
        id: 'q1',
        npcId: 'chen_barnards',
        stages: [
          { stage: 1, name: 'S1', rewards: { rep: { chen_barnards: 15 } } },
        ],
        victoryStage: 2,
      });
      manager.getNPCState('chen_barnards');
      const startRep = manager.getNPCState('chen_barnards').rep;
      manager.advanceQuest('q1');
      expect(manager.getNPCState('chen_barnards').rep).toBe(startRep);
    });
  });

  describe('advanceQuest gate', () => {
    it('refuses a stage whose requirements are unmet and changes nothing', () => {
      const quest = manager.questManager.ensureQuestState('tanaka');
      manager.npcManager.ensureNPCState('tanaka_barnards').rep = 0;

      const result = manager.advanceQuest('tanaka');

      expect(result.success).toBe(false);
      expect(result.reason).toEqual(expect.any(String));
      expect(quest.stage).toBe(0);
      expect(quest.startedDay).toBeNull();
    });

    it('refuses while the current stage is unclaimed, even if the next stage could start', () => {
      // Stage 2 needs only rep. Advancing here would strand stage 1's
      // rewards: claimStageRewards only pays the current stage.
      const quest = manager.questManager.ensureQuestState('tanaka');
      quest.stage = 1;
      manager.npcManager.ensureNPCState('tanaka_barnards').rep = 100;
      expect(manager.canStartQuestStage('tanaka', 2)).toBe(true);

      expect(manager.advanceQuest('tanaka').success).toBe(false);
      expect(quest.stage).toBe(1);

      quest.data._rewardsClaimedStage = 1;
      expect(manager.advanceQuest('tanaka').success).toBe(true);
    });

    it('refuses past the last defined stage', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [{ stage: 1, name: 'S1', rewards: {} }],
        victoryStage: 2,
      });
      expect(manager.advanceQuest('q1').success).toBe(true);
      expect(manager.advanceQuest('q1').success).toBe(false);
      expect(manager.getQuestState('q1').stage).toBe(1);
      expect(manager.getQuestState('q1').completedDay).toBeNull();
    });
  });

  describe('claimStageRewards', () => {
    it('applies credit rewards when objectives are complete', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [
          {
            stage: 1,
            name: 'S1',
            objectives: { jumpsCompleted: 2 },
            rewards: { credits: 1000 },
          },
        ],
        victoryStage: 2,
      });
      manager.advanceQuest('q1');
      manager.updateQuestData('q1', 'jumpsCompleted', 2);
      const startCredits = manager.state.player.credits;
      const result = manager.claimStageRewards('q1');
      expect(result.success).toBe(true);
      expect(manager.state.player.credits).toBe(startCredits + 1000);
    });

    it('applies rep rewards when objectives are complete', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [
          {
            stage: 1,
            name: 'S1',
            objectives: {},
            rewards: { rep: { chen_barnards: 15 } },
          },
        ],
        victoryStage: 2,
      });
      manager.getNPCState('chen_barnards');
      const startRep = manager.getNPCState('chen_barnards').rep;
      manager.advanceQuest('q1');
      manager.claimStageRewards('q1');
      expect(manager.getNPCState('chen_barnards').rep).toBeGreaterThan(
        startRep
      );
    });

    it('applies rep rewards at full value bypassing trust modifier', () => {
      // Tanaka has trust: 0.2 — modifyRep would reduce +15 to +3.
      // Quest rewards should bypass this and grant the full amount.
      setQuestStage(manager, 'tanaka', 1);
      // Complete stage 1 objectives (3 jumps)
      manager.questManager.onJump();
      manager.questManager.onJump();
      manager.questManager.onJump();
      const startRep = manager.getNPCState('tanaka_barnards').rep;
      manager.claimStageRewards('tanaka');
      const rewardRep = 15; // STAGE_1_REWARD_REP
      expect(manager.getNPCState('tanaka_barnards').rep).toBe(
        startRep + rewardRep
      );
    });

    it('fails when objectives are not complete', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [
          {
            stage: 1,
            name: 'S1',
            objectives: { jumpsCompleted: 3 },
            rewards: { credits: 1000 },
          },
        ],
        victoryStage: 2,
      });
      manager.advanceQuest('q1');
      manager.updateQuestData('q1', 'jumpsCompleted', 1);
      const startCredits = manager.state.player.credits;
      const result = manager.claimStageRewards('q1');
      expect(result.success).toBe(false);
      expect(manager.state.player.credits).toBe(startCredits);
    });

    it('prevents double-claiming rewards', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [
          {
            stage: 1,
            name: 'S1',
            objectives: {},
            rewards: { credits: 1000 },
          },
        ],
        victoryStage: 2,
      });
      manager.advanceQuest('q1');
      const startCredits = manager.state.player.credits;
      manager.claimStageRewards('q1');
      const afterFirstClaim = manager.state.player.credits;
      expect(afterFirstClaim).toBe(startCredits + 1000);
      const result = manager.claimStageRewards('q1');
      expect(result.success).toBe(false);
      expect(manager.state.player.credits).toBe(afterFirstClaim);
    });

    it('fails for unregistered quest', () => {
      const result = manager.claimStageRewards('nonexistent');
      expect(result.success).toBe(false);
    });
  });

  describe('hasClaimedStageRewards', () => {
    it('returns false before claiming', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [
          { stage: 1, name: 'S1', objectives: {}, rewards: { credits: 500 } },
        ],
        victoryStage: 2,
      });
      manager.advanceQuest('q1');
      expect(manager.hasClaimedStageRewards('q1')).toBe(false);
    });

    it('returns true after claiming', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [
          { stage: 1, name: 'S1', objectives: {}, rewards: { credits: 500 } },
        ],
        victoryStage: 2,
      });
      manager.advanceQuest('q1');
      manager.claimStageRewards('q1');
      expect(manager.hasClaimedStageRewards('q1')).toBe(true);
    });

    it('resets to false after advancing to next stage', () => {
      manager.registerQuest({
        id: 'q1',
        stages: [
          { stage: 1, name: 'S1', objectives: {}, rewards: { credits: 500 } },
          { stage: 2, name: 'S2', objectives: {}, rewards: { credits: 800 } },
        ],
        victoryStage: 3,
      });
      manager.advanceQuest('q1');
      manager.claimStageRewards('q1');
      expect(manager.hasClaimedStageRewards('q1')).toBe(true);
      manager.advanceQuest('q1');
      expect(manager.hasClaimedStageRewards('q1')).toBe(false);
    });
  });

  describe('updateQuestData', () => {
    it('updates a counter in quest data', () => {
      manager.registerQuest({ id: 'q1', stages: [], victoryStage: 1 });
      manager.updateQuestData('q1', 'jumpsCompleted', 3);
      expect(manager.getQuestState('q1').data.jumpsCompleted).toBe(3);
    });
  });
});

describe('NPC visibility', () => {
  it('excludes hidden NPCs from getNPCsAtSystem', () => {
    const npcs = getNPCsAtSystem(4);
    const tanakaVisible = npcs.some((n) => n.id === 'tanaka_barnards');
    expect(tanakaVisible).toBe(false);
  });

  it('reveals hidden NPC when revealFlag is set in narrative flags', () => {
    const npcs = getNPCsAtSystem(4, { tanaka_met: true });
    const tanakaVisible = npcs.some((n) => n.id === 'tanaka_barnards');
    expect(tanakaVisible).toBe(true);
  });

  it('keeps hidden NPC hidden when revealFlag is not set', () => {
    const npcs = getNPCsAtSystem(4, {});
    const tanakaVisible = npcs.some((n) => n.id === 'tanaka_barnards');
    expect(tanakaVisible).toBe(false);
  });
});

describe('Quest event hooks', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
    manager.registerQuest({
      id: 'test_quest',
      stages: [
        {
          stage: 1,
          name: 'Jump Test',
          objectives: { jumpsCompleted: 3 },
          rewards: { credits: 100 },
        },
      ],
      victoryStage: 2,
    });
  });

  it('increments jump counter when quest is at tracking stage', () => {
    manager.advanceQuest('test_quest');
    expect(manager.getQuestState('test_quest').stage).toBe(1);

    manager.questManager.onJump();
    manager.questManager.onJump();
    expect(manager.getQuestState('test_quest').data.jumpsCompleted).toBe(2);
  });

  it('does not increment jump counter when quest not at tracking stage', () => {
    manager.questManager.onJump();
    expect(
      manager.getQuestState('test_quest').data.jumpsCompleted
    ).toBeUndefined();
  });
});

describe('Quest auto-registration', () => {
  it('registers Tanaka quest on initNewGame', () => {
    const manager = createTestGame();
    const questState = manager.getQuestState('tanaka');
    expect(questState).not.toBeNull();
    expect(questState.stage).toBe(0);
    expect(questState.data).toEqual({});
  });
});

describe('Exotic material collection', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
    setQuestStage(manager, 'tanaka', 2);
  });

  it('does not collect from Sol (too close)', () => {
    manager.questManager.onDock(0);
    expect(
      manager.getQuestState('tanaka').data.exoticMaterials
    ).toBeUndefined();
  });

  it('does not collect from nearby system (under 15 LY)', () => {
    // Barnard's Star is ~5.95 LY from Sol, under the 15 LY threshold
    manager.questManager.onDock(4, () => 0);
    expect(
      manager.getQuestState('tanaka').data.exoticMaterials
    ).toBeUndefined();
  });

  it('collects from distant system when roll succeeds', () => {
    // Distant Star (id 99) is ~16.5 LY from Sol, over the 15 LY threshold
    manager.questManager.onDock(99, () => 0);
    expect(manager.getQuestState('tanaka').data.exoticMaterials).toBe(1);
  });

  it('does not collect twice from the same system', () => {
    manager.questManager.onDock(99, () => 0);
    manager.questManager.onDock(99, () => 0);
    expect(manager.getQuestState('tanaka').data.exoticMaterials).toBe(1);
  });

  it('marks a station as scanned when the roll fails, so redocking cannot re-roll', () => {
    manager.questManager.onDock(99, () => 0.99);
    manager.questManager.onDock(99, () => 0);
    expect(
      manager.getQuestState('tanaka').data.exoticMaterials
    ).toBeUndefined();
  });

  it('raises the scan chance after each miss so bad luck cannot block the quest', () => {
    manager.questManager.onDock(99, () => 0.99); // miss at 60%
    expect(manager.getQuestState('tanaka').data.exoticMisses).toBe(1);

    // After two misses the chance reaches 100%, so even the worst roll succeeds
    manager.updateQuestData('tanaka', 'exoticMisses', 2);
    manager.updateQuestData('tanaka', 'exoticFailedStations', []);
    manager.questManager.onDock(99, () => 0.99);

    const data = manager.getQuestState('tanaka').data;
    expect(data.exoticMaterials).toBe(1);
    expect(data.exoticMisses).toBe(0);
  });

  it('rolls with a seeded RNG instead of Math.random', () => {
    const mathRandom = vi.spyOn(Math, 'random');
    manager.questManager.onDock(99);
    expect(mathRandom).not.toHaveBeenCalled();
    mathRandom.mockRestore();
  });

  it('does not collect past the required amount', () => {
    manager.updateQuestData(
      'tanaka',
      'exoticMaterials',
      ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED
    );
    manager.questManager.onDock(99, () => 0);
    expect(manager.getQuestState('tanaka').data.exoticMaterials).toBe(
      ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED
    );
  });

  it('does not collect when quest is not at stage 2', () => {
    setQuestStage(manager, 'tanaka', 3);
    manager.questManager.onDock(99, () => 0);
    expect(
      manager.getQuestState('tanaka').data.exoticMaterials
    ).toBeUndefined();
  });
});

describe('Exotic matter scanner feedback', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
    setQuestStage(manager, 'tanaka', 2);
  });

  it('emits EXOTIC_MATTER_COLLECTED when exotic matter is found', () => {
    const collected = vi.fn();
    manager.subscribe(EVENT_NAMES.EXOTIC_MATTER_COLLECTED, collected);

    manager.questManager.onDock(99, () => 0);

    expect(collected).toHaveBeenCalledWith(
      expect.objectContaining({
        count: 1,
        total: ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED,
      })
    );
  });

  it('emits EXOTIC_MATTER_ALREADY_SAMPLED for previously sampled stations', () => {
    const alreadySampled = vi.fn();
    manager.subscribe(
      EVENT_NAMES.EXOTIC_MATTER_ALREADY_SAMPLED,
      alreadySampled
    );

    manager.questManager.onDock(99, () => 0);
    manager.questManager.onDock(99, () => 0);

    expect(alreadySampled).toHaveBeenCalledTimes(1);
  });

  it('emits EXOTIC_MATTER_NOT_FOUND when the scan misses', () => {
    const notFound = vi.fn();
    manager.subscribe(EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND, notFound);

    manager.questManager.onDock(99, () => 0.99);

    expect(notFound).toHaveBeenCalledTimes(1);
  });

  it('does not emit scanner events when not at stage 2', () => {
    const collected = vi.fn();
    const alreadySampled = vi.fn();
    manager.subscribe(EVENT_NAMES.EXOTIC_MATTER_COLLECTED, collected);
    manager.subscribe(
      EVENT_NAMES.EXOTIC_MATTER_ALREADY_SAMPLED,
      alreadySampled
    );

    setQuestStage(manager, 'tanaka', 3);

    manager.questManager.onDock(99, () => 0);

    expect(collected).not.toHaveBeenCalled();
    expect(alreadySampled).not.toHaveBeenCalled();
  });
});

describe('Tanaka quest end-to-end', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  /** Meets every stage's requirements, so only objectives and claims gate */
  function meetAllRequirements() {
    manager.npcManager.ensureNPCState('tanaka_barnards').rep = 100;
    Object.assign(manager.state.ship, { hull: 100, engine: 100 });
    manager.state.player.credits = ENDGAME_CONFIG.VICTORY_CREDITS;
    manager.state.player.debt = 0;
  }

  it('progresses through all 5 stages and stops at the last', () => {
    meetAllRequirements();

    // Stage 0 → 1
    expect(manager.advanceQuest('tanaka').success).toBe(true);
    expect(manager.getQuestStage('tanaka')).toBe(1);

    // Stage 1 can't be left until its objectives are met and claimed
    expect(manager.advanceQuest('tanaka').success).toBe(false);
    manager.questManager.onJump();
    manager.questManager.onJump();
    manager.questManager.onJump();
    expect(manager.claimStageRewards('tanaka').success).toBe(true);

    // Stage 1 → 2
    expect(manager.advanceQuest('tanaka').success).toBe(true);
    expect(manager.getQuestStage('tanaka')).toBe(2);

    manager.updateQuestData('tanaka', 'exoticMaterials', 5);
    expect(manager.claimStageRewards('tanaka').success).toBe(true);

    // Stage 2 → 3; stage 3 has no objectives
    expect(manager.advanceQuest('tanaka').success).toBe(true);
    expect(manager.getQuestStage('tanaka')).toBe(3);
    expect(manager.claimStageRewards('tanaka').success).toBe(true);

    // Stage 3 → 4
    expect(manager.advanceQuest('tanaka').success).toBe(true);
    expect(manager.getQuestStage('tanaka')).toBe(4);
    manager.updateQuestData('tanaka', 'messageDelivered', 1);
    expect(manager.claimStageRewards('tanaka').success).toBe(true);

    // Stage 4 → 5
    expect(manager.advanceQuest('tanaka').success).toBe(true);
    expect(manager.getQuestStage('tanaka')).toBe(5);
    expect(manager.claimStageRewards('tanaka').success).toBe(true);

    // Winning is the Pavonis Run (meta.victory), not a sixth stage
    expect(manager.advanceQuest('tanaka').success).toBe(false);
    expect(manager.getQuestStage('tanaka')).toBe(5);
    expect(manager.getQuestState('tanaka').completedDay).toBeNull();
  });

  it('does not apply credit rewards on advance (rewards require claim)', () => {
    meetAllRequirements();
    const startCredits = manager.state.player.credits;
    expect(manager.advanceQuest('tanaka').success).toBe(true);
    expect(manager.state.player.credits).toBe(startCredits);
  });

  it('applies credit rewards via claimStageRewards after objectives met', () => {
    setQuestStage(manager, 'tanaka', 1);
    manager.questManager.onJump();
    manager.questManager.onJump();
    manager.questManager.onJump();
    const startCredits = manager.state.player.credits;
    const result = manager.claimStageRewards('tanaka');
    expect(result.success).toBe(true);
    expect(manager.state.player.credits).toBe(startCredits + 10000);
  });
});

describe('Tanaka quest definition', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
    manager.registerQuest(TANAKA_QUEST);
  });

  it('has 5 stages', () => {
    expect(TANAKA_QUEST.stages).toHaveLength(5);
  });

  it('starts at stage 0', () => {
    expect(manager.getQuestStage('tanaka')).toBe(0);
  });

  it('victory stage is 6', () => {
    expect(TANAKA_QUEST.victoryStage).toBe(6);
  });

  it('all stages have requirements', () => {
    for (const stage of TANAKA_QUEST.stages) {
      expect(stage.requirements).toBeDefined();
    }
  });
});
