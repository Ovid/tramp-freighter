import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame, placeAtNPC, setQuestStage } from '../test-utils.js';

const TANAKA = 'tanaka_barnards';

/** Picks the reply that leads to `next`, which must be on offer */
function reply(game, node, next) {
  const { choices } = game.startDialogue(TANAKA, node);
  const choice = choices.find((c) => c.next === next);
  return game.selectDialogueChoice(TANAKA, choice.index);
}

describe('upgrades Tanaka installs', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'q0' });
    placeAtNPC(game, TANAKA);
    game.setNpcRep(TANAKA, 95);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fits the Advanced Sensors when the exotic matter is handed over', () => {
    setQuestStage(game, 'tanaka', 2);
    game.updateQuestData('tanaka', '_rewardsClaimedStage', 1);
    game.updateQuestData('tanaka', 'exoticMaterials', 5);
    expect(game.getShip().upgrades).toEqual([]);

    const result = reply(game, 'greeting', 'mission_2_complete');

    expect(result.success).toBe(true);
    expect(game.getShip().upgrades).toEqual(['advanced_sensors']);
  });

  it('fits the Range Extender when the final preparations are accepted', () => {
    setQuestStage(game, 'tanaka', 4);
    game.updateQuestData('tanaka', '_rewardsClaimedStage', 4);
    game.state.player.debt = 0;
    game.state.player.credits = 150000;
    game.state.ship.hull = 100;
    game.state.ship.engine = 100;

    const result = reply(game, 'mission_5_offer', 'mission_5_accepted');

    expect(result.warning).toBeUndefined();
    expect(game.getQuestStage('tanaka')).toBe(5);
    expect(game.getShip().upgrades).toEqual(['range_extender']);
  });
});
