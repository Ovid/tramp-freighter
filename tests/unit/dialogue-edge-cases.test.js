import { describe, it, expect } from 'vitest';
import { showDialogue, selectChoice } from '../../src/game/game-dialogue.js';
import { WEI_CHEN_DIALOGUE } from '../../src/game/data/dialogue/wei-chen.js';
import { createRealGame } from '../test-utils.js';

describe('Dialogue Engine Edge Cases', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  describe('Dialogue ending when choice has no next node', () => {
    it('should return null when selecting a choice with next: null', () => {
      const npcId = 'chen_barnards';

      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 0;

      const initialDialogue = showDialogue(npcId, 'greeting', game);

      const endingChoice = initialDialogue.choices.find(
        (choice) => choice.next === null
      );
      expect(endingChoice).toBeDefined();
      expect(endingChoice.text).toBe('Nothing right now. Take care.');

      const result = selectChoice(npcId, endingChoice.index, game);

      expect(result.display).toBeNull();
    });

    it('should return null for all NPCs when selecting ending choices', () => {
      const npcIds = ['chen_barnards', 'cole_sol', 'okonkwo_ross154'];

      for (const npcId of npcIds) {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = 0;

        const initialDialogue = showDialogue(npcId, 'greeting', game);

        const endingChoices = initialDialogue.choices.filter(
          (choice) => choice.next === null
        );
        expect(endingChoices.length).toBeGreaterThan(0);

        for (const choice of endingChoices) {
          showDialogue(npcId, 'greeting', game);

          const result = selectChoice(npcId, choice.index, game);
          expect(result.display).toBeNull();
        }
      }
    });
  });

  describe('Greeting node is displayed by default', () => {
    it('should show greeting node when no specific node is requested', () => {
      const npcId = 'chen_barnards';

      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 0;

      const dialogue = showDialogue(npcId, undefined, game);

      expect(dialogue.text).toBe(
        'Another trader. Docking fees paid? Good. What you need?'
      );
      expect(dialogue.choices.length).toBeGreaterThan(0);
    });

    it('should show greeting node when explicitly requesting greeting', () => {
      const npcId = 'chen_barnards';

      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 0;

      const dialogue = showDialogue(npcId, 'greeting', game);

      expect(dialogue.text).toBe(
        'Another trader. Docking fees paid? Good. What you need?'
      );
      expect(dialogue.choices.length).toBeGreaterThan(0);
    });

    it('should show greeting for all NPCs by default', () => {
      const npcIds = ['chen_barnards', 'cole_sol', 'okonkwo_ross154'];

      for (const npcId of npcIds) {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = 0;

        const dialogue = showDialogue(npcId, undefined, game);

        expect(typeof dialogue.text).toBe('string');
        expect(dialogue.text.length).toBeGreaterThan(0);
        expect(Array.isArray(dialogue.choices)).toBe(true);
        expect(dialogue.choices.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Uninitialized NPC uses initialRep for dialogue display', () => {
    it('should use Wei Chen initialRep (0) for uninitialized NPC', () => {
      const npcId = 'chen_barnards';

      // Wei Chen's initialRep is in the neutral range

      const dialogue = showDialogue(npcId, 'greeting', game);

      expect(dialogue.text).toBe(
        'Another trader. Docking fees paid? Good. What you need?'
      );
      expect(dialogue.reputationTier.id).toBe('neutral');
    });

    it('should use Marcus Cole initialRep (-20) for uninitialized NPC', () => {
      const npcId = 'cole_sol';

      // Marcus Cole's initialRep is in the cold range

      const dialogue = showDialogue(npcId, 'greeting', game);

      expect(dialogue.text).toBe(
        'Your debt remains outstanding. I trust you have good news for me.'
      );
      expect(dialogue.reputationTier.id).toBe('cold');
    });

    it('should use Father Okonkwo initialRep (10) for uninitialized NPC', () => {
      const npcId = 'okonkwo_ross154';

      // Father Okonkwo's initialRep is in the warm range

      const dialogue = showDialogue(npcId, 'greeting', game);

      expect(dialogue.reputationTier.id).toBe('warm');
      expect(dialogue.text).toMatch(/^Peace be with you, traveler\./);
    });

    it('Father Okonkwo welcomes back only a captain he has met', () => {
      game.npcManager.ensureNPCState('okonkwo_ross154').interactions = 1;
      const dialogue = showDialogue('okonkwo_ross154', 'greeting', game);
      expect(dialogue.text).toMatch(/^Welcome back, child\./);
    });

    it('should transition from initialRep to actual rep after first interaction', () => {
      const npcId = 'chen_barnards';

      const initialDialogue = showDialogue(npcId, 'greeting', game);
      expect(initialDialogue.reputationTier.id).toBe('neutral');

      const npcState = game.npcManager.ensureNPCState(npcId);
      expect(npcState.rep).toBe(0);

      npcState.rep = 50; // Friendly

      const updatedDialogue = showDialogue(npcId, 'greeting', game);
      expect(updatedDialogue.reputationTier.id).toBe('friendly');
      expect(updatedDialogue.text).toBe(
        'Hey there, friend! Good to see you again. Ship treating you well?'
      );
    });
  });

  describe('Error handling', () => {
    it('should throw error for unknown NPC ID in showDialogue', () => {
      expect(() => {
        showDialogue('unknown_npc', 'greeting', game);
      }).toThrow('Unknown NPC ID: unknown_npc');
    });

    it('should throw error for unknown NPC ID in selectChoice', () => {
      expect(() => {
        selectChoice('unknown_npc', 0, game);
      }).toThrow('Unknown NPC ID: unknown_npc');
    });

    it('should throw error for unknown dialogue node', () => {
      const npcId = 'chen_barnards';

      expect(() => {
        showDialogue(npcId, 'nonexistent_node', game);
      }).toThrow(
        'Unknown dialogue node: nonexistent_node for NPC: chen_barnards'
      );
    });

    it('should throw error for invalid choice index', () => {
      const npcId = 'chen_barnards';

      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 0;

      showDialogue(npcId, 'greeting', game);

      expect(() => {
        selectChoice(npcId, 999, game);
      }).toThrow(
        'Invalid choice index: 999 for node greeting in NPC chen_barnards'
      );

      expect(() => {
        selectChoice(npcId, -1, game);
      }).toThrow(
        'Invalid choice index: -1 for node greeting in NPC chen_barnards'
      );
    });
  });

  describe('Dialogue state consistency', () => {
    it('should maintain consistent NPC information across dialogue interactions', () => {
      const npcId = 'chen_barnards';

      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 25; // Warm tier

      const dialogue = showDialogue(npcId, 'greeting', game);

      expect(dialogue.npcId).toBe('chen_barnards');
      expect(dialogue.npcName).toBe('Wei Chen');
      expect(dialogue.npcRole).toBe('Dock Worker');
      expect(dialogue.npcStation).toBe('Bore Station 7');
      expect(dialogue.reputationTier.id).toBe('warm');

      const choice = dialogue.choices.find((c) => c.next === 'small_talk');
      expect(choice).toBeDefined();

      const nextDialogue = selectChoice(npcId, choice.index, game).display;

      expect(nextDialogue.npcId).toBe('chen_barnards');
      expect(nextDialogue.npcName).toBe('Wei Chen');
      expect(nextDialogue.npcRole).toBe('Dock Worker');
      expect(nextDialogue.npcStation).toBe('Bore Station 7');
    });

    it('shows the new tier in the reply to a choice that crosses into it', () => {
      const npcId = 'chen_barnards';
      game.setNpcRep(npcId, 9);
      expect(showDialogue(npcId, 'small_talk', game).reputationTier.id).toBe(
        'neutral'
      );
      const honest = WEI_CHEN_DIALOGUE.small_talk.choices.findIndex(
        ({ next }) => next === 'honest_work'
      );

      const { display } = selectChoice(npcId, honest, game);

      expect(game.getNPCState(npcId).rep).toBe(12);
      expect(display.reputationTier.id).toBe('warm');
    });
  });

  // Today's behavior, not the wanted one: the roadmap's findings log has it as
  // "A conversation stays open after the ship leaves the station"
  describe('Leaving the station in the middle of a conversation', () => {
    it('leaves the conversation open at the next station', async () => {
      const away = createRealGame({ seed: 'b' });
      away.startDialogue('cole_sol');
      await away.executeJump(1);
      away.dock();

      expect(away.getState().player.currentSystem).toBe(1);
      expect(away.getDialogueState().isActive).toBe(true);
      expect(away.getDialogueState().currentNpcId).toBe('cole_sol');
      expect(away.selectDialogueChoice('cole_sol', 1).success).toBe(true);
    });
  });
});
