import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { messageText } from '@components/message-text.js';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { setLocale, translatorFor } from '@i18n/index.js';

import { createTestGame } from '../test-utils.js';

// A panel redraws a refusal it keeps on screen from the key and params, so a
// param holding text would stay in the language the refusal was made in.

const NPC_ID = 'chen_barnards';
const BARNARDS = 4;
const SOL = 0;

describe('a refusal made before a language switch', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    game.state.player.currentSystem = BARNARDS;
    game.npcManager.ensureNPCState(NPC_ID).rep = REPUTATION_BOUNDS.NEUTRAL_MIN;
  });

  afterEach(() => {
    setLocale('en');
    vi.restoreAllMocks();
  });

  it.each([
    ['a tip', 'game.npc.requiresWarm', () => game.canGetTip(NPC_ID)],
    [
      'a loan',
      'game.npc.requiresTrusted',
      () => game.canRequestFavor(NPC_ID, 'loan'),
    ],
    [
      'storage',
      'game.npc.requiresFriendly',
      () => game.canRequestFavor(NPC_ID, 'storage'),
    ],
    [
      'a free repair',
      'game.ship.repair.requiresTrusted',
      () => game.canGetFreeRepair(NPC_ID),
    ],
    [
      'a favor from afar',
      'game.npc.notHere',
      () => {
        game.state.player.currentSystem = SOL;
        return game.canRequestFavor(NPC_ID, 'loan');
      },
    ],
    [
      'missing cargo',
      'game.mission.notEnoughCargo',
      () => game.removeCargoForMission('ore', 999),
    ],
    [
      'a jump with two damaged systems',
      'game.nav.criticalDamage',
      () => {
        game.updateShipCondition(10, 5, 100);
        return game.navigationSystem.validateJump(
          BARNARDS,
          SOL,
          100,
          5,
          null,
          [],
          1,
          game.getShipCondition()
        );
      },
    ],
  ])('redraws whole in the new language: %s', (_label, key, refuse) => {
    const inEnglish = refuse();
    setLocale('zh-Hans');
    const inChinese = refuse();

    expect(inEnglish.reasonKey).toBe(key);
    expect(inEnglish.reason).not.toBe(inChinese.reason);
    expect(messageText(translatorFor('zh-Hans'), inEnglish)).toBe(
      inChinese.reason
    );
  });
});
