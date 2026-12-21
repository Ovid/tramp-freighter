import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { npcTips } from '../../src/game/utils/npc-text.js';
import { createTestGame } from '../test-utils.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';

// What the NPC and quest reads return to their callers, whatever they do to
// state on the way.
const NPC_ID = 'chen_barnards';
const NPC = ALL_NPCS.find((npc) => npc.id === NPC_ID);

describe('NPC and quest reads', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('describes an NPC the player has not met with initial values', () => {
    expect(game.getNPCState(NPC_ID)).toMatchObject({
      rep: NPC.initialRep,
      flags: [],
      interactions: 0,
      lastTipDay: null,
      lastFavorDay: null,
      loanAmount: null,
      loanDay: null,
      storedCargo: [],
      lastFreeRepairDay: null,
    });
  });

  it('refuses a tip below Warm', () => {
    game.npcManager.ensureNPCState(NPC_ID).rep = REPUTATION_BOUNDS.WARM_MIN - 1;
    expect(game.canGetTip(NPC_ID).available).toBe(false);
    expect(game.takeTip(NPC_ID)).toBeNull();
  });

  it('gives one tip from the pool, then none until the cooldown passes', () => {
    game.npcManager.ensureNPCState(NPC_ID).rep = REPUTATION_BOUNDS.WARM_MIN;
    expect(game.canGetTip(NPC_ID).available).toBe(true);

    const tip = game.takeTip(NPC_ID);

    expect(npcTips(NPC.id)[tip]).toBeDefined();
    expect(game.canGetTip(NPC_ID).available).toBe(false);
    expect(game.takeTip(NPC_ID)).toBeNull();
  });

  it('reports a registered quest that has not started as stage 0', () => {
    delete game.state.quests.tanaka;
    expect(game.getQuestState('tanaka')).toEqual({
      stage: 0,
      data: {},
      startedDay: null,
      completedDay: null,
    });
  });

  it('reports an unknown quest as null', () => {
    expect(game.getQuestState('no_such_quest')).toBeNull();
  });
});
