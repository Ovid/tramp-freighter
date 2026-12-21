import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { getNPCData } from '@game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

// npcRepGain follows the effect catalogue's rule: an installed upgrade that
// carries it scales reputation gains as a quirk does.

const NPC = 'chen_barnards';
const UPGRADE = 'extended_tank';

describe('npcRepGain from an upgrade', () => {
  let game;
  const effects = SHIP_CONFIG.UPGRADES[UPGRADE].effects;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'rep-gain' });
    game.state.ship.quirks = [];
    effects.npcRepGain = 2;
  });

  afterEach(() => {
    delete effects.npcRepGain;
  });

  it('scales a reputation gain', () => {
    game.state.ship.upgrades = [UPGRADE];
    const trust = getNPCData(NPC).personality.trust;

    expect(game.npcManager.scaledRepAmount(NPC, 10)).toBeCloseTo(
      10 * trust * 2
    );
  });
});
