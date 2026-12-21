import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { createTestGame, placeAtNPC } from '../test-utils.js';

// Reads leave the save alone, and NPC writes tell subscribers.
const NPC_ID = 'chen_barnards';

describe('reads do not write', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reading an NPC the player has not met creates no record', () => {
    const markDirty = vi.spyOn(game, 'markDirty');

    game.getNPCState(NPC_ID);
    game.canGetTip(NPC_ID);

    expect(game.state.npcs[NPC_ID]).toBeUndefined();
    expect(markDirty).not.toHaveBeenCalled();
  });

  it('reading a quest with no record creates none', () => {
    delete game.state.quests.tanaka;

    game.getQuestState('tanaka');

    expect(game.state.quests.tanaka).toBeUndefined();
  });

  it('taking a tip and repaying a loan announce the NPC change', () => {
    placeAtNPC(game, NPC_ID);
    const npc = game.npcManager.ensureNPCState(NPC_ID);
    npc.rep = REPUTATION_BOUNDS.TRUSTED_MIN;
    npc.loanAmount = 500;
    npc.loanDay = 0;
    const changes = vi.fn();
    game.subscribe(EVENT_NAMES.NPCS_CHANGED, changes);

    expect(game.takeTip(NPC_ID)).not.toBeNull();
    expect(changes).toHaveBeenCalledTimes(1);
    expect(game.repayLoan(NPC_ID).success).toBe(true);
    expect(changes).toHaveBeenCalledTimes(2);
  });
});
