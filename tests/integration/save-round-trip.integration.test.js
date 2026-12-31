import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MISSION_CONFIG } from '@game/constants/missions.js';
import { SAVE_KEY } from '@game/save-format.js';
import { resolveOpenEvents } from '../balance/policy.js';
import {
  coleFavorMission,
  createRealGame,
  keptBySave,
  reloaded,
} from '../test-utils.js';

const SEED = 'round-trip';

/** Jumps to a system next door and deals with whatever meets the ship there */
async function travel(game, to) {
  game.refuel(Math.floor(game.getMaxRefuel()));
  expect(await game.executeJump(to)).toMatchObject({ success: true });
  resolveOpenEvents(game, () => {});
}

function dock(game) {
  expect(game.dock()).toMatchObject({ success: true });
  resolveOpenEvents(game, () => {});
}

/**
 * A hard-mode captain with a job done, one abandoned, a story at rest, and a
 * ship that has just arrived and not paid for it.
 */
async function wellUnderWay() {
  const game = createRealGame({ seed: SEED });
  game.chooseGameMode('hard');
  game.setCredits(20000);
  dock(game);

  const near = game.getConnectedSystems(game.getCurrentSystem().id);
  const isNear = (job) => near.includes(job.requirements.destination);
  let job;
  for (let day = 0; !job; day++) {
    if (day > 50) throw new Error('No job next door');
    job = game.refreshMissionBoard().find(isNear);
    if (!job) game.updateTime(game.getDaysElapsed() + 1);
  }
  expect(game.acceptMission(job.id)).toMatchObject({ success: true });
  await travel(game, job.requirements.destination);
  dock(game);
  expect(game.completeMission(job.id)).toMatchObject({ success: true });

  const [unwanted] = game.refreshMissionBoard();
  expect(game.acceptMission(unwanted.id)).toMatchObject({ success: true });
  game.abandonMission(unwanted.id);
  game.setFuel(9);
  game.updateTime(game.getDaysElapsed() + 1);
  expect(game.getCurrentNarrative().id).toBe('cond_low_fuel');
  resolveOpenEvents(game, () => {});

  await travel(game, game.getConnectedSystems(game.getCurrentSystem().id)[0]);
  return game;
}

beforeEach(() => {
  // The save a change schedules would otherwise land between two loads
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('a game saved and loaded in a fresh page', () => {
  it('comes back whole', async () => {
    const game = await wellUnderWay();
    const { meta, player, missions, world } = game.state;
    // Each of these once could be dropped from the save with no test failing
    expect(meta).toMatchObject({ seed: SEED, mode: 'hard' });
    expect(player.pendingArrival).toBe(true);
    expect(Object.keys(missions.boardBans)).toHaveLength(1);
    expect(missions.completionHistory).toHaveLength(1);
    expect(world.narrativeEvents.cooldowns).toHaveProperty('cond_low_fuel');

    expect(keptBySave(reloaded(game))).toEqual(keptBySave(game));
  });

  it('still owes the docking fee, and rolls the same prices and jobs', async () => {
    const game = await wellUnderWay();
    const twin = reloaded(game);
    const credits = twin.getPlayer().credits;

    const { arrival } = twin.dock();
    expect(arrival.fee).toBeGreaterThan(0);
    expect(twin.getPlayer().credits).toBe(credits - arrival.paid);

    expect(game.dock().arrival).toEqual(arrival);
    expect(twin.refreshMissionBoard()).toEqual(game.refreshMissionBoard());
    for (const each of [game, twin]) each.updateTime(60);
    expect(keptBySave(twin)).toEqual(keptBySave(game));
  });

  it('is still refused jobs where it abandoned one', async () => {
    const game = await wellUnderWay();
    const [banned] = Object.keys(game.state.missions.boardBans).map(Number);

    const left = reloaded(game).getBoardBanDaysRemaining(banned);

    expect(left).toBe(game.getBoardBanDaysRemaining(banned));
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThanOrEqual(MISSION_CONFIG.BOARD_BAN_DAYS);
  });
});

describe('loading a game that was won', () => {
  const lowOnFuel = () => {
    const game = createRealGame({ seed: SEED });
    game.setFuel(5);
    return game;
  };

  it('puts no story over the ending', () => {
    const game = lowOnFuel();
    game.markVictory();

    const loaded = reloaded(game);

    expect(loaded.getCurrentNarrative()).toBeNull();
    expect(loaded.state.world.narrativeEvents.pending).toEqual([]);
  });

  it('though the same story shows if it was not won', () => {
    expect(reloaded(lowOnFuel()).getCurrentNarrative()?.id).toBe(
      'cond_low_fuel'
    );
  });
});

describe('loading a second save in one page', () => {
  /** The stored text of a game where Cole is offering the job */
  function offering(templateId) {
    const game = createRealGame({ seed: SEED });
    const mission = coleFavorMission(game, templateId);
    game.debtManager.getFinance().pendingFavor = { mission, mandatory: false };
    game.undock();
    game.dock();
    while (game.getCurrentNarrative()?.id !== 'cole_favor_offer') {
      const story = game.getCurrentNarrative();
      game.resolveNarrativeChoice(story, story.content.choices[0]);
    }
    game.saveGame();
    return localStorage.getItem(SAVE_KEY);
  }

  const load = (page, save) => {
    localStorage.setItem(SAVE_KEY, save);
    expect(page.loadGame()).not.toBeNull();
    return page.getCurrentNarrative();
  };

  it("has Cole describe the second save's job, and hand over that one", () => {
    const first = offering('cole_courier');
    const second = offering('cole_intimidation');
    const page = createRealGame();
    const firstOffer = load(page, first);

    const offer = load(page, second);

    expect(offer).toEqual(load(createRealGame(), second));
    expect(offer).not.toEqual(firstOffer);
    page.resolveNarrativeChoice(offer, offer.content.choices[0]);
    expect(page.getActiveMissions().map((job) => job.templateId)).toEqual([
      'cole_intimidation',
    ]);
  });
});
