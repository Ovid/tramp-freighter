import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { ALL_DIALOGUE_TREES } from '@game/data/dialogue-trees.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { NavigationSystem } from '@game/game-navigation.js';

import { createTestGame, createRealGame, placeAtNPC } from '../test-utils.js';

// Every failure result names its human-readable message `reason`, from the
// layer that creates it to the one that shows it, so no caller has to guess.
const SOL = 0;
const NPC_ID = 'rodriguez_procyon';
const STORE = 0;

describe('Failure results carry their message in reason', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('navigation', () => {
    const nav = new NavigationSystem(STAR_DATA, WORMHOLE_DATA);
    const connected = nav.getConnectedSystems(SOL)[0];
    const unconnected = STAR_DATA.find(
      (s) => s.id !== SOL && !nav.areSystemsConnected(SOL, s.id)
    ).id;

    it('validateJump puts the message in reason and the kind in code', () => {
      const result = nav.validateJump(SOL, connected, 0);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/Insufficient fuel/);
      expect(result.code).toBe('insufficient_fuel');
      expect(result).not.toHaveProperty('error');
    });

    it('a valid jump has no reason and no code', () => {
      const result = nav.validateJump(SOL, connected, 100);
      expect(result).toMatchObject({ valid: true, reason: null, code: null });
    });

    it('executeJump reports a refused jump as reason', async () => {
      const navGame = createRealGame();
      const result = await navGame.executeJump(unconnected);
      expect(result.success).toBe(false);
      expect(result.reason).toMatch(/No wormhole connection/);
      expect(result).not.toHaveProperty('error');
    });
  });

  describe('dialogue and NPC services', () => {
    let originalTree;

    beforeEach(() => {
      originalTree = ALL_DIALOGUE_TREES[NPC_ID];
      ALL_DIALOGUE_TREES[NPC_ID] = {
        greeting: {
          textKey: 'common.ok',
          choices: [{ textKey: 'common.cancel', next: null }],
        },
        storage: {
          textKey: 'common.ok',
          choices: [
            { textKey: 'common.ok', next: 'greeting', picker: 'store' },
          ],
        },
      };
      const npcState = game.npcManager.ensureNPCState(NPC_ID);
      npcState.rep = REPUTATION_BOUNDS.FRIENDLY_MIN;
      placeAtNPC(game, NPC_ID);
      npcState.lastFavorDay = null;
      npcState.storedCargo = [];
    });

    afterEach(() => {
      ALL_DIALOGUE_TREES[NPC_ID] = originalTree;
    });

    it('a failed picker choice reports reason through the facade', async () => {
      await game.startDialogue(NPC_ID, 'storage');
      const result = await game.selectDialogueChoice(NPC_ID, STORE, {
        selections: [],
      });
      expect(result).toEqual({
        success: false,
        reason: 'Nothing selected',
        reasonKey: 'game.npc.nothingSelected',
        reasonParams: {},
      });
    });

    it('storeCargo and retrieveCargo report reason', () => {
      expect(game.storeCargo(NPC_ID, [])).toMatchObject({
        success: false,
        reason: 'Nothing selected',
      });
      expect(game.retrieveCargo(NPC_ID, [])).toMatchObject({
        success: false,
        reason: 'Nothing selected',
      });
    });

    it('repayLoan without a loan reports reason', () => {
      const result = game.repayLoan(NPC_ID);
      expect(result).toMatchObject({
        success: false,
        reason: 'No outstanding loan',
      });
      expect(result).not.toHaveProperty('message');
    });

    it('a refused free repair reports reason', () => {
      const result = game.applyFreeRepair(NPC_ID, -1);
      expect(result.success).toBe(false);
      expect(typeof result.reason).toBe('string');
      expect(result).not.toHaveProperty('message');
    });
  });
});
