import { describe, it, expect, beforeEach } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { getNPCsAtSystem } from '../../src/game/game-npcs.js';
import { ENDGAME_CONFIG } from '../../src/game/constants/narrative.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';

describe('NPCs present, through the facade', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  it("getNPCsHere lists the NPCs at the player's current station", () => {
    game.updateLocation(0);
    expect(game.getNPCsHere().map((n) => n.id)).toEqual(
      getNPCsAtSystem(0, game.getNarrativeFlags()).map((n) => n.id)
    );
    expect(game.getNPCsHere().length).toBeGreaterThan(0);
  });

  it('getNPCsHere follows the narrative flags that reveal hidden NPCs', () => {
    const delta = ENDGAME_CONFIG.DELTA_PAVONIS_ID;
    game.updateLocation(delta);
    const before = game.getNPCsHere().map((n) => n.id);

    game.setNarrativeFlag('post_credits');

    expect(game.getNPCsHere().map((n) => n.id)).toEqual(
      getNPCsAtSystem(delta, { post_credits: true }).map((n) => n.id)
    );
    expect(game.getNPCsHere().length).toBeGreaterThan(before.length);
  });

  it('getPostCreditsNPCs lists the colony NPCs wherever the player is', () => {
    game.updateLocation(0);
    expect(game.getPostCreditsNPCs().map((n) => n.id)).toEqual(
      getNPCsAtSystem(ENDGAME_CONFIG.DELTA_PAVONIS_ID, {
        post_credits: true,
      }).map((n) => n.id)
    );
  });

  it('getPostCreditsNPCs also shows colony NPCs revealed by other flags', () => {
    const extra = {
      ...ALL_NPCS.find((n) => n.revealFlag === 'post_credits'),
      id: 'test_colony_npc',
      revealFlag: 'test_colony_flag',
    };
    ALL_NPCS.push(extra);
    try {
      game.setNarrativeFlag('test_colony_flag');
      expect(game.getPostCreditsNPCs().map((n) => n.id)).toContain(
        'test_colony_npc'
      );
    } finally {
      ALL_NPCS.splice(ALL_NPCS.indexOf(extra), 1);
    }
  });
});
