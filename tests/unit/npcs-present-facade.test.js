import { describe, it, expect, beforeEach } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { getNPCsAtSystem } from '../../src/game/game-npcs.js';
import { ENDGAME_CONFIG } from '../../src/game/constants.js';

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
});
