import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SAVE_KEY } from '@game/save-format.js';

import { createRealGame } from '../test-utils.js';

const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};
const INSPECTION = {
  type: 'inspection',
  encounter: { id: 'i', type: 'inspection', systemId: 0, severity: 'routine' },
};

/** A game in orbit with a ship in the given condition, and no quirks */
function gameWith({ hull = 100, engine = 100, lifeSupport = 100 }, seed = 's') {
  const game = createRealGame({ seed });
  game.state.ship.quirks = [];
  game.updateShipCondition(hull, engine, lifeSupport);
  game.undock();
  return game;
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('a jump', () => {
  it('that wears a system to 0% loses the ship where it arrived', async () => {
    for (let i = 0; i < 20; i++) {
      const game = gameWith({ hull: 6 }, `jump ${i}`);

      expect(await game.executeJump(1)).toMatchObject({
        success: true,
        shipLost: true,
      });

      expect(game.getShipLoss()).toMatchObject({
        system: 'hull',
        cause: 'jump',
        systemId: 1,
      });
      expect(game.getOpenEncounter()).toBeNull();
      expect(game.state.world.narrativeEvents.pending).toEqual([]);
    }
  });

  it('that leaves a system at a rounded 1% does not', async () => {
    const game = gameWith({ hull: 6.5 });

    expect(await game.executeJump(1)).toEqual({ success: true });

    expect(game.getShipLoss()).toBeNull();
  });

  it('loses a ship loaded at 0%, but the load does not', async () => {
    const saved = gameWith({ engine: 0 });
    saved.saveGame();
    const game = createRealGame();
    game.loadGame();
    game.resumeGame();
    expect(game.getShipLoss()).toBeNull();

    await game.executeJump(1);

    expect(game.getShipLoss()).toMatchObject({ system: 'engine' });
  });

  it('is the only thing that loses a ship set to 0%', () => {
    const game = gameWith({});
    game.updateShipCondition(0, 100, 100);
    expect(game.getShipLoss()).toBeNull();
  });
});

describe('an encounter choice', () => {
  /** The first seed whose roll for `choice` comes out as `success` */
  const seedFor = (condition, choice, phase, success) => {
    for (let i = 0; i < 500; i++) {
      const seed = `${choice} ${i}`;
      const { combatManager } = gameWith(condition, seed);
      const roll = combatManager.resolveCombatChoice(
        PIRATE.encounter,
        choice,
        phase
      );
      if (roll.success === success) return seed;
    }
    throw new Error(`No seed for ${choice}`);
  };

  it.each([
    ['a failed first flee', { hull: 20 }, 'flee', 'initial', false, 'flee'],
    ['failed evasion', { hull: 20 }, 'evasive', 'combat', false, 'flee'],
    ['an escape', { engine: 5 }, 'evasive', 'combat', true, 'flee'],
    ['a won fight', { hull: 10 }, 'return_fire', 'combat', true, 'fight'],
    ['a lost fight', { hull: 30 }, 'return_fire', 'combat', false, 'fight'],
    ['no patrol', { hull: 25 }, 'distress_call', 'combat', false, 'fight'],
  ])(
    '%s can lose the ship',
    (_name, condition, choice, phase, success, cause) => {
      const rolled = choice === 'flee' ? 'evasive' : choice;
      const game = gameWith(
        condition,
        seedFor(condition, rolled, phase, success)
      );
      game.startEncounter(PIRATE);
      if (phase === 'combat') game.chooseEncounterOption('fight');

      const result = game.chooseEncounterOption(choice);

      expect(result).toEqual({ kind: 'lost', loss: game.getShipLoss() });
      expect(result.loss).toMatchObject({
        system: condition.engine ? 'engine' : 'hull',
        cause: `${cause}_pirates`,
      });
      expect(game.getOpenEncounter()).toBeNull();
    }
  );

  it('to run from customs can lose the ship', () => {
    const game = gameWith({ hull: 5 });
    game.startEncounter(INSPECTION);

    const result = game.chooseEncounterOption('flee');

    expect(result.kind).toBe('lost');
    expect(result.loss).toMatchObject({
      system: 'hull',
      cause: 'flee_customs',
    });
  });

  it.each([
    [PIRATE, 'surrender'],
    [
      {
        type: 'mechanical_failure',
        encounter: { type: 'hull_breach', severity: 1 },
      },
      null,
    ],
    [
      {
        type: 'mechanical_failure',
        encounter: { type: 'engine_failure', severity: 1 },
      },
      'emergency_restart',
    ],
  ])('that is survivable never does', (encounter, choice) => {
    const game = gameWith({ hull: 1, engine: 1, lifeSupport: 1 });
    game.updateCredits(0);
    game.startEncounter(encounter);

    expect(game.chooseEncounterOption(choice).kind).toBe('resolved');
    expect(game.getShipLoss()).toBeNull();
  });
});

describe('what the jump animation is told', () => {
  it.each([
    ['loses', 6, true],
    ['survives', 100, false],
  ])('a jump the ship %s (hull %i)', async (_, hull, lost) => {
    const game = gameWith({ hull });
    const animator = vi.fn().mockResolvedValue(undefined);
    game.setJumpAnimator(animator);

    await game.executeJump(1);

    expect(animator).toHaveBeenCalledWith(0, 1, expect.any(Function), lost);
  });
});

describe('what a loss does to the save', () => {
  const lossInSave = () =>
    JSON.parse(localStorage.getItem(SAVE_KEY)).world.shipLoss;

  it('a rescue is saved before the jump animates', async () => {
    const game = gameWith({ hull: 6 });
    let duringAnimation;
    game.setJumpAnimator(async () => {
      duringAnimation = lossInSave();
    });

    await game.executeJump(1);

    expect(duringAnimation).toMatchObject({ cause: 'jump' });
  });

  it('a death deletes the save before the jump animates', async () => {
    const game = gameWith({ hull: 6 });
    game.chooseGameMode('hard');
    game.saveGame();
    let savedDuringAnimation;
    game.setJumpAnimator(async () => {
      savedDuringAnimation = game.hasSavedGame();
    });

    await game.executeJump(1);

    expect(savedDuringAnimation).toBe(false);
    expect(game.getShipLoss()).toMatchObject({ mode: 'hard', rescue: null });
  });

  it.each([
    ['normal', true],
    ['hard', false],
  ])('in %s mode after an encounter, a save remains: %s', (mode, remains) => {
    const game = gameWith({ hull: 5 });
    game.chooseGameMode(mode);
    game.saveGame();
    game.startEncounter(INSPECTION);

    const result = game.chooseEncounterOption('flee');

    expect(result.loss.mode).toBe(mode);
    expect(game.hasSavedGame()).toBe(remains);
    if (remains) expect(lossInSave()).toEqual(result.loss);
  });

  it('a jump that throws keeps the save and the ship', async () => {
    const game = gameWith({ hull: 6 });
    game.chooseGameMode('hard');
    game.saveGame();
    const before = structuredClone(game.state);
    vi.spyOn(game.debtManager, 'processTick').mockImplementation(() => {
      throw new Error('daily job failed');
    });

    await expect(game.executeJump(1)).rejects.toThrow('daily job failed');

    expect(game.state).toEqual(before);
    expect(game.hasSavedGame()).toBe(true);
  });
});

describe('while the loss is pending', () => {
  it('jumping and docking are refused until the player continues', async () => {
    const game = gameWith({ hull: 6 });
    await game.executeJump(1);

    expect(game.previewJump(0)).toMatchObject({
      valid: false,
      code: 'ship_lost',
      reasonKey: 'game.nav.shipLost',
    });
    expect(game.dock()).toMatchObject({
      success: false,
      reasonKey: 'game.nav.shipLost',
    });

    expect(game.acknowledgeShipLoss()).toEqual({ success: true });

    expect(game.getShipLoss()).toBeNull();
    const docked = game.dock();
    expect(docked.success).toBe(true);
    expect(docked.arrival.fee).toBeGreaterThan(0);
  });
});
