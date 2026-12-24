import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';
import { createRealGame, acceptJob } from '../test-utils.js';

// Pins behaviour that structural changes to finance defaults, the save
// check's encounter list, hold writes, manager warnings, and the jump's
// time-check hold must keep.

const LOADED_DAY = 50;
const LATER_DAYS = 10;
const BUY_QTY = 5;
const SELL_QTY = 2;
const JOB_QTY = 1;
const FAILURE_SEVERITY = 30;
const OVER_THE_TOP_REP = 500;

const NEIGHBOUR = WORMHOLE_DATA.find(
  ([a, b]) => a === SOL_SYSTEM_ID || b === SOL_SYSTEM_ID
).find((id) => id !== SOL_SYSTEM_ID);

/** A save as it sits on disk: plain JSON, no live references */
const saved = (game) => JSON.parse(JSON.stringify(game.state));

function reloaded(raw) {
  const game = createRealGame();
  const result = game.restoreState(raw);
  return { game, result };
}

describe('save and play safety net', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('a save with no finance record', () => {
    function oldSaveLoadedOnDay(day) {
      const newGameFinance = saved(createRealGame()).player.finance;
      const raw = saved(createRealGame());
      raw.player.daysElapsed = day;
      delete raw.player.finance;
      const { game, result } = reloaded(raw);
      expect(result.success).toBe(true);
      return { game, newGameFinance };
    }

    it('gets the new-game record, with its first checkpoint counted from the day loaded', () => {
      const { game, newGameFinance } = oldSaveLoadedOnDay(LOADED_DAY);

      expect(game.debtManager.getFinance()).toEqual({
        ...newGameFinance,
        lastInterestDay: LOADED_DAY,
        nextCheckpoint: LOADED_DAY + newGameFinance.nextCheckpoint,
      });
    });

    it('keeps that checkpoint as time passes', () => {
      const { game, newGameFinance } = oldSaveLoadedOnDay(LOADED_DAY);
      game.getDebtInfo();

      game.updateTime(LOADED_DAY + LATER_DAYS);

      expect(game.debtManager.getFinance().nextCheckpoint).toBe(
        LOADED_DAY + newGameFinance.nextCheckpoint
      );
    });
  });

  describe('an open encounter survives a reload', () => {
    it.each([
      ['pirate', undefined],
      ['inspection', undefined],
      [
        'mechanical_failure',
        {
          mechanicalResult: {
            type: 'engine_failure',
            severity: FAILURE_SEVERITY,
          },
        },
      ],
      ['distress_call', undefined],
    ])('%s', (generator, rolls) => {
      const game = createRealGame();
      const data = game.buildEncounter(generator, rolls);
      expect(data?.type).toBe(generator);
      game.startEncounter(data);
      const open = saved(game).world.openEncounter;

      const { game: after, result } = reloaded(saved(game));

      expect(result.success).toBe(true);
      expect(after.getState().world.openEncounter).toEqual(open);
    });
  });

  describe('the hold each play path writes reloads', () => {
    it('after buying, selling part, and taking a cargo job', () => {
      const game = createRealGame();
      game.state.player.credits = 100000;
      expect(game.buyGood('grain', BUY_QTY).success).toBe(true);
      expect(game.sellGood(0, SELL_QTY).success).toBe(true);
      expect(
        acceptJob(game, {
          id: 'safety_net_job',
          type: 'delivery',
          title: 'Safety net job',
          giverSystem: SOL_SYSTEM_ID,
          requirements: { destination: NEIGHBOUR, deadline: 10 },
          missionCargo: { good: 'sealed_package', quantity: JOB_QTY },
          rewards: { credits: 100 },
        }).success
      ).toBe(true);
      const hold = saved(game).ship.cargo;

      const { game: after, result } = reloaded(saved(game));

      expect(result.success).toBe(true);
      // The loader fills buyDate/buySystem in on job cargo
      expect(after.getState().ship.cargo).toMatchObject(hold);
    });
  });

  describe('warnings outside dev mode', () => {
    it('a reputation change past the cap prints nothing', () => {
      const warn = vi.spyOn(console, 'warn');
      const game = createRealGame();

      game.modifyRep('chen_barnards', OVER_THE_TOP_REP, 'safety net');

      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe('the time check after a jump', () => {
    it('runs again on the next passage of time', async () => {
      const game = createRealGame();
      game.state.ship.fuel = 100;
      game.eventEngineManager.clearEvents();
      expect((await game.executeJump(NEIGHBOUR)).success).toBe(true);
      game.eventEngineManager.registerEvent({
        id: 'safety_net_time',
        type: 'time',
        category: 'narrative',
        trigger: { system: null, condition: null, chance: 1.0 },
        once: false,
        cooldown: 0,
        priority: 1,
        content: { text: ['Time passes'] },
      });
      const fired = [];
      game.subscribe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, (event) =>
        fired.push(event?.id)
      );

      game.updateTime(game.getDaysElapsed() + 1);

      expect(fired).toEqual(['safety_net_time']);
    });
  });
});
