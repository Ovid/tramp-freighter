import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TUTORIAL_STEPS } from '@game/constants/game.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const ALPHA_CENTAURI = 1;
// Not connected to Sol by wormhole
const UNCONNECTED = 2;

describe('the tutorial step', () => {
  /** @type {ReturnType<typeof createRealGame>} */
  let game;

  const step = () => game.getPreference('tutorialStep');
  const at = (id) => game.setPreference('tutorialStep', id);

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'tutorial' });
  });

  it('starts at finance when docked and at dock in orbit', () => {
    expect(game.startTutorial()).toEqual({ success: true });
    expect(step()).toBe('finance');

    game.undock();
    expect(game.startTutorial()).toEqual({ success: true });
    expect(step()).toBe('dock');
  });

  it('starts over when started again partway', () => {
    at('sell');
    game.startTutorial();
    expect(step()).toBe('finance');
  });

  it('does not start after the credits', () => {
    game.setNarrativeFlag('post_credits');
    expect(game.startTutorial()).toEqual({ success: false });
    expect(step()).toBeNull();
  });

  it('completes dock when the ship docks', () => {
    game.undock();
    at('dock');
    game.dock();
    expect(step()).toBe('finance');
  });

  it('does not complete dock when a save is loaded', () => {
    at('dock');
    const save = JSON.parse(JSON.stringify(game.state));
    game = createRealGame({ seed: 'other' });
    expect(game.restoreState(save).success).toBe(true);
    game.resumeGame();
    expect(step()).toBe('dock');
  });

  it('completes finance, and nothing else, when Finance opens', () => {
    for (const id of ['dock', 'buy', 'pick', 'jump', 'sell', 'wrap_up']) {
      at(id);
      game.reportFinanceOpened();
      expect(step()).toBe(id);
    }
    at('finance');
    game.reportFinanceOpened();
    expect(step()).toBe('buy');
  });

  it('completes buy with a good that is allowed here', () => {
    at('buy');
    expect(game.buyGood('medicine', 1).success).toBe(true);
    expect(step()).toBe('pick');
  });

  it('does not complete buy with a restricted good', () => {
    at('buy');
    expect(game.buyGood('electronics', 1).success).toBe(true);
    expect(step()).toBe('buy');
  });

  it('does not complete buy when the purchase is refused', () => {
    at('buy');
    expect(game.buyGood('medicine', 999).success).toBe(false);
    expect(step()).toBe('buy');
  });

  it('completes pick only for a system connected to this one', () => {
    at('pick');
    game.reportSystemViewed(SOL);
    expect(step()).toBe('pick');
    game.reportSystemViewed(UNCONNECTED);
    expect(step()).toBe('pick');
    game.reportSystemViewed(ALPHA_CENTAURI);
    expect(step()).toBe('jump');
  });

  it.each(['pick', 'jump'])('completes jump from %s on a jump', async (id) => {
    at(id);
    expect((await game.executeJump(ALPHA_CENTAURI)).success).toBe(true);
    expect(step()).toBe('sell');
  });

  it.each(['pick', 'jump'])(
    'stays at %s when a jump is refused',
    async (id) => {
      at(id);
      expect((await game.executeJump(UNCONNECTED)).success).toBe(false);
      expect(step()).toBe(id);
    }
  );

  describe('at another system', () => {
    beforeEach(async () => {
      at('jump');
      await game.executeJump(ALPHA_CENTAURI);
      expect(game.dock().success).toBe(true);
    });

    it('completes sell with part of the starting grain', () => {
      expect(game.sellGood(0, 1).success).toBe(true);
      expect(step()).toBe('wrap_up');
    });

    it('completes sell when the cargo is fenced', () => {
      game.state.player.factions.outlaws = 100;
      game.updateCargo([
        {
          good: 'electronics',
          qty: 2,
          buyPrice: 70,
          buySystem: SOL,
          buyDate: 0,
        },
      ]);
      expect(game.fenceGood(0, 1).success).toBe(true);
      expect(step()).toBe('wrap_up');
    });

    it('does not complete sell with goods bought here', () => {
      expect(game.buyGood('grain', 1).success).toBe(true);
      const bought = game
        .getShip()
        .cargo.findIndex((stack) => stack.buySystem === ALPHA_CENTAURI);
      expect(game.sellGood(bought, 1).success).toBe(true);
      expect(step()).toBe('sell');
    });

    it('does not complete sell when an outcome takes the cargo', () => {
      game.outcomeManager.apply({ costs: { cargoLoss: true } });
      expect(game.getShip().cargo).toEqual([]);
      expect(step()).toBe('sell');
    });
  });

  it('does not complete buy with salvage', () => {
    at('buy');
    game.outcomeManager.apply({
      rewards: { cargo: [{ good: 'medicine', qty: 2, buyPrice: 0 }] },
    });
    expect(game.getShip().cargo.some((s) => s.good === 'medicine')).toBe(true);
    expect(step()).toBe('buy');
  });

  it('goes to the next step on request, and ends after the last', () => {
    at('dock');
    const seen = [];
    while (step() !== null) {
      seen.push(step());
      game.advanceTutorial();
    }
    expect(seen).toEqual([...TUTORIAL_STEPS]);
  });

  it.each(TUTORIAL_STEPS)('ends when skipped at %s', (id) => {
    at(id);
    game.skipTutorial();
    expect(step()).toBeNull();
  });

  it('stays off through every action that completes a step', async () => {
    game.undock();
    game.dock();
    game.reportFinanceOpened();
    game.buyGood('medicine', 1);
    game.reportSystemViewed(ALPHA_CENTAURI);
    await game.executeJump(ALPHA_CENTAURI);
    game.dock();
    expect(game.sellGood(0, 1).success).toBe(true);
    game.advanceTutorial();
    expect(step()).toBeNull();
  });
});
