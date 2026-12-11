import { describe, it, expect } from 'vitest';
import { createTestGame } from '../test-utils.js';

// The manager getters hand back an unstored default for a record that does
// not exist yet. A write to it would be lost without a sound, so it throws.
describe('Unstored defaults refuse writes', () => {
  it('getNPCState for an unmet NPC refuses a write; ensureNPCState accepts it', () => {
    const game = createTestGame();
    const npcId = 'chen_barnards';
    expect(game.state.npcs[npcId]).toBeUndefined();

    expect(() => {
      game.npcManager.getNPCState(npcId).rep = 80;
    }).toThrow(TypeError);
    expect(() => {
      game.npcManager.getNPCState(npcId).flags.push('x');
    }).toThrow(TypeError);

    game.npcManager.ensureNPCState(npcId).rep = 80;
    expect(game.npcManager.getNPCState(npcId).rep).toBe(80);
  });

  it('getQuestState for an unstored quest refuses a write; ensureQuestState accepts it', () => {
    const game = createTestGame();
    const questId = Object.keys(game.questManager.questDefinitions)[0];
    delete game.state.quests[questId];

    expect(() => {
      game.questManager.getQuestState(questId).stage = 2;
    }).toThrow(TypeError);

    game.questManager.ensureQuestState(questId).stage = 2;
    expect(game.questManager.getQuestState(questId).stage).toBe(2);
  });
});
