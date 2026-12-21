import { describe, it, expect, beforeEach } from 'vitest';
import { ENDGAME_CONFIG } from '../../src/game/constants/narrative.js';
import { createRealGame } from '../test-utils.js';

describe('markVictory', () => {
  let gsm;

  beforeEach(() => {
    gsm = createRealGame();
  });

  it('moves the player to Delta Pavonis', () => {
    gsm.markVictory();
    expect(gsm.getState().player.currentSystem).toBe(
      ENDGAME_CONFIG.DELTA_PAVONIS_ID
    );
  });
});
