import { describe, expect, it } from 'vitest';

import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { TradingSystem } from '@game/game-trading.js';
import {
  getReachableSystems,
  routeCostFloor,
} from '@game/mission-generator.js';
import { isIllegalMissionGood } from '@game/utils/restricted-goods.js';

import { createRealGame } from '../test-utils.js';

const SOL = 0;
const CONTESTED = 9;
const DANGEROUS = 51;

/** The jobs a station lists on each day, from day 0 */
function boardsAt(systemId, days, standing = {}) {
  const game = createRealGame({ seed: 'offers' });
  game.state.player.currentSystem = systemId;
  Object.assign(game.state.player.factions, standing);
  return Array.from({ length: days }, (_, day) => {
    game.state.player.daysElapsed = day;
    return game.refreshMissionBoard();
  });
}

describe("a station's job board", () => {
  it.each([
    ['safe', SOL, 0.15],
    ['contested', CONTESTED, 0.5],
    ['dangerous', DANGEROUS, 0.75],
  ])(
    "at a %s station, offers illegal cargo at its zone's rate",
    (zone, systemId, chance) => {
      expect(createRealGame().getDangerZone(systemId)).toBe(zone);
      const runs = boardsAt(systemId, 200)
        .flat()
        .filter((job) => job.type === 'delivery');
      expect(runs.length).toBeGreaterThan(400);

      const illegal = runs.filter((job) =>
        isIllegalMissionGood(job.missionCargo.good)
      );

      expect(Math.abs(illegal.length / runs.length - chance)).toBeLessThan(
        0.05
      );
    }
  );

  it('lists only jobs that start here and end somewhere else', () => {
    const jobs = boardsAt(CONTESTED, 30).flat();

    expect(jobs.length).toBeGreaterThan(100);
    for (const job of jobs) {
      expect(job.giverSystem).toBe(CONTESTED);
      expect(job.requirements.destination).not.toBe(CONTESTED);
    }
  });

  it.each([
    ['traders at 30', { traders: 30, civilians: 0 }, ['delivery']],
    ['civilians at 30', { traders: 0, civilians: 30 }, ['passenger']],
    ['both at 30', { traders: 30, civilians: 30 }, ['delivery', 'passenger']],
    ['both at 29', { traders: 29, civilians: 29 }, []],
  ])('with %s, gives priority to %j', (_label, standing, types) => {
    const plain = boardsAt(SOL, 60, { traders: 0, civilians: 0 }).flat();
    const jobs = boardsAt(SOL, 60, standing).flat();

    const priority = jobs.filter((job) => job.priority);
    expect([...new Set(priority.map((job) => job.type))].sort()).toEqual(types);
    // Standing changes a job's pay and nothing else about it
    expect(jobs.map((job) => job.id)).toEqual(plain.map((job) => job.id));
    expect(jobs.map((job) => job.rewards.credits)).toEqual(
      plain.map(({ rewards }, i) =>
        jobs[i].priority ? Math.ceil(rewards.credits * 1.2) : rewards.credits
      )
    );
  });

  it("prices a passenger's fare from the prices of the day it is listed", () => {
    const game = createRealGame();
    const routes = getReachableSystems(SOL, WORMHOLE_DATA, 3, STAR_DATA);
    const bestMargin = (to, day) => {
      const [here, there] = [SOL, to].map((id) =>
        TradingSystem.calculateSystemPrices(
          STAR_DATA.find((star) => star.id === id),
          day,
          [],
          {}
        )
      );
      return Math.max(50, ...COMMODITY_TYPES.map((g) => there[g] - here[g]));
    };
    const fareOn = (job, day) => {
      const to = job.requirements.destination;
      const { travelDays } = routes.find((route) => route.systemId === to);
      const cost = routeCostFloor(
        SOL,
        to,
        travelDays,
        game.getDangerZone(to),
        STAR_DATA,
        WORMHOLE_DATA
      );
      const { cargoSpace } = PASSENGER_CONFIG.TYPES[job.passenger.type];
      // 70% of the route's cost, before Cole's 5%, and 1.25 of the margin
      return Math.ceil(
        (cost * 0.7) / (1 - 0.05) + bestMargin(to, day) * cargoSpace * 1.25
      );
    };
    const fares = boardsAt(SOL, 60).flatMap((board, day) =>
      board.filter((job) => job.passenger).map((job) => ({ job, day }))
    );
    expect(fares.length).toBeGreaterThan(50);

    for (const { job, day } of fares) {
      expect(job.rewards.credits).toBe(fareOn(job, day));
    }
    const sameAsDay0 = fares.filter(
      ({ job }) => job.rewards.credits === fareOn(job, 0)
    );
    expect(sameAsDay0.length).toBeLessThan(fares.length / 2);
  });
});

// The game's own methods allow this, though a player can't reach it: opening
// the board panel lists the new station's jobs first
describe("a job listed at the last station, before this one's board opens", () => {
  async function arriveWithSolsBoard() {
    const game = createRealGame({ seed: 'q0' });
    game.state.ship.cargo = [];
    const job = game
      .refreshMissionBoard()
      .find(({ requirements }) => requirements.destination === CONTESTED);
    game.undock();
    expect((await game.executeJump(CONTESTED)).success).toBe(true);
    expect(game.dock().success).toBe(true);
    expect(job.giverSystem).toBe(SOL);
    return { game, job };
  }

  it('is accepted, and pays on the spot at its destination', async () => {
    const { game, job } = await arriveWithSolsBoard();
    const { credits } = game.getPlayer();
    const day = game.getDaysElapsed();

    expect(game.acceptMission(job.id)).toEqual({ success: true });
    const { success, withheld } = game.completeMission(job.id);

    expect(success).toBe(true);
    expect(game.getDaysElapsed()).toBe(day);
    expect(game.getPlayer().credits).toBe(
      credits + job.rewards.credits - withheld
    );
  });

  it('is accepted even where the board is closed to the player', async () => {
    const { game, job } = await arriveWithSolsBoard();
    game.state.missions.boardBans[CONTESTED] = game.getDaysElapsed() + 20;
    expect(game.getBoardBanDaysRemaining()).toBe(20);

    expect(game.acceptMission(job.id)).toEqual({ success: true });
  });

  it('is refused once the board has opened', async () => {
    const { game, job } = await arriveWithSolsBoard();
    game.refreshMissionBoard();

    expect(game.acceptMission(job.id)).toMatchObject({
      success: false,
      reasonKey: 'game.mission.notOnBoard',
    });
    expect(game.getActiveMissions()).toEqual([]);
  });
});
