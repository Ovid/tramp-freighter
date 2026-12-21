import { describe, it, expect, vi } from 'vitest';
import { YUKI_TANAKA_DIALOGUE } from '../../src/game/data/dialogue/tanaka-dialogue.js';
import { showDialogue, selectChoice } from '../../src/game/game-dialogue.js';
import { ENDGAME_CONFIG } from '../../src/game/constants/narrative.js';
import { createTestGame } from '../test-utils.js';
import { t as translate } from '@i18n/index.js';

// A node or choice's English text, whether inline or a catalog key
const textOf = (x) => (x.textKey ? translate(x.textKey) : x.text);

describe('Tanaka pays a stage reward when the payout text appears', () => {
  const objectives = {
    1: { jumpsCompleted: ENDGAME_CONFIG.STAGE_1_JUMPS },
    2: { exoticMaterials: ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED },
    3: {},
    4: { messageDelivered: 1 },
  };

  it.each([1, 2, 3, 4])(
    'stage %i: the choice into the completion node claims the reward',
    (stage) => {
      vi.spyOn(console, 'log').mockImplementation(() => {});
      const game = createTestGame();
      const quest = game.questManager.getQuestState('tanaka');
      quest.stage = stage;
      quest.data._rewardsClaimedStage = stage - 1;
      Object.assign(quest.data, objectives[stage]);

      const greeting = showDialogue('tanaka_barnards', 'greeting', game);
      const choice = greeting.choices.find(
        (c) =>
          YUKI_TANAKA_DIALOGUE.greeting.choices[c.index].next ===
          `mission_${stage}_complete`
      );
      const result = selectChoice('tanaka_barnards', choice.index, game);

      expect(result.display.text).toBe(
        textOf(YUKI_TANAKA_DIALOGUE[`mission_${stage}_complete`])
      );
      expect(game.hasClaimedStageRewards('tanaka')).toBe(true);
      vi.restoreAllMocks();
    }
  );

  it('stage 5: accepting the final preparations installs the Range Extender', () => {
    const accept = YUKI_TANAKA_DIALOGUE.mission_5_offer.choices.find(
      (c) => c.next === 'mission_5_accepted'
    );
    const context = {
      advanceQuest: vi.fn(() => ({ success: true })),
      claimStageRewards: vi.fn(() => ({ success: true })),
    };
    accept.action(context);
    expect(context.claimStageRewards).toHaveBeenCalledWith('tanaka');
  });
});

describe('Quest dialogue reward timing', () => {
  describe('Design Note 1: mission_3_complete routes to greeting', () => {
    it('all mission_3_complete choices route to greeting, not mission_4_offer', () => {
      const node = YUKI_TANAKA_DIALOGUE.mission_3_complete;
      for (const choice of node.choices) {
        expect(choice.next).toBe('greeting');
      }
    });
  });

  describe('Tanaka backstory consistency with spec', () => {
    it('dialogue references sister leaving ten years ago, not fifteen', () => {
      const whyPavonis = YUKI_TANAKA_DIALOGUE.why_pavonis;
      expect(textOf(whyPavonis)).toContain('ten years ago');
      expect(textOf(whyPavonis)).not.toContain('fifteen years ago');
    });

    it('sister dialogue references ten years, not fifteen', () => {
      const sister = YUKI_TANAKA_DIALOGUE.sister;
      expect(textOf(sister)).toContain('ten years');
      expect(textOf(sister)).not.toContain('fifteen years');
    });
  });

  describe('Design Note 2: completion choices hide after rewards claimed', () => {
    const completionChoiceTexts = [
      '"Glad the data worked out. She handled well out there."',
      '"Took some searching, but it was worth the trip."',
      '"Your work is impressive, Tanaka. The ship feels different."',
    ];

    it('completion greeting choices have condition checking hasClaimedStageRewards', () => {
      const greetingChoices = YUKI_TANAKA_DIALOGUE.greeting.choices;
      for (const text of completionChoiceTexts) {
        const choice = greetingChoices.find((c) => textOf(c) === text);
        expect(choice, `choice "${text}" should exist`).toBeDefined();
        expect(
          choice.condition,
          `choice "${text}" should have a condition`
        ).toBeTypeOf('function');

        // Condition should return false when hasClaimedStageRewards returns true
        const mockGSM = {
          getQuestStage: () => {
            if (text.includes('data worked out')) return 1;
            if (text.includes('some searching')) return 2;
            if (text.includes('impressive')) return 3;
            return 0;
          },
          checkQuestObjectives: () => true,
          hasClaimedStageRewards: () => true,
        };
        expect(
          choice.condition(50, mockGSM),
          `choice "${text}" should be hidden after rewards claimed`
        ).toBe(false);
      }
    });

    it('mission_4_complete greeting choice exists', () => {
      const greetingChoices = YUKI_TANAKA_DIALOGUE.greeting.choices;
      const choice = greetingChoices.find((c) =>
        textOf(c).includes('Vasquez understood')
      );
      expect(choice).toBeDefined();
      expect(choice.next).toBe('mission_4_complete');
    });
  });
});

describe('Tanaka offers follow canAdvanceQuest', () => {
  // The other gates say yes, so only canAdvanceQuest can hide an offer
  const context = (stage, canAdvance) => ({
    getQuestStage: () => stage,
    canAdvanceQuest: () => canAdvance,
    hasClaimedStageRewards: () => true,
    canStartQuestStage: () => true,
    checkQuestObjectives: () => false,
  });
  const offers = [0, 1, 2, 3, 4].map((stage) => [
    stage,
    `mission_${stage + 1}_offer`,
  ]);

  it.each(offers)(
    'stage %i offers %s only when the quest can advance',
    (stage, next) => {
      const choice = YUKI_TANAKA_DIALOGUE.greeting.choices.find(
        (c) => c.next === next
      );
      expect(choice.condition(0, context(stage, true))).toBeTruthy();
      expect(choice.condition(0, context(stage, false))).toBeFalsy();
    }
  );

  it('the final-stage accept follows canAdvanceQuest', () => {
    const accept = YUKI_TANAKA_DIALOGUE.mission_5_offer.choices.find(
      (c) => c.next === 'mission_5_accepted'
    );
    expect(accept.condition(0, context(4, false))).toBeFalsy();
  });
});
