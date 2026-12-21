import { describe, it, expect } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { MISSION_CONFIG } from '@game/constants/missions.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { passengerLine } from '@game/mission-text.js';
import { getWormholeGraph } from '@game/utils/wormhole-graph.js';
import { coleFavorMission, createRealGame } from '../test-utils.js';

const DAYS_SAMPLED = 30;
// Some wormhole networks don't join Sol's, so the player never visits them
const VISITABLE = [
  SOL_SYSTEM_ID,
  ...getWormholeGraph(STAR_DATA, WORMHOLE_DATA)
    .getReachableSystems(SOL_SYSTEM_ID, Infinity)
    .map((r) => r.systemId),
];
const navigation = new NavigationSystem(STAR_DATA, WORMHOLE_DATA);

describe('Cole favor missions', () => {
  it("completes Mr. Lisle's job at the destination", () => {
    const game = createRealGame();
    const mission = coleFavorMission(game, 'cole_passenger');
    expect(game.missionManager.startOfferedJob(mission).success).toBe(true);

    game.state.player.currentSystem = mission.requirements.destination;
    const result = game.completeMission(mission.id);

    expect(result.success).toBe(true);
  });

  // Generated passengers have one line, and the Mission Board quotes it whole
  it('gives Mr. Lisle his own line, as generated passengers have', () => {
    const mission = coleFavorMission(createRealGame(), 'cole_passenger');
    expect(passengerLine(mission)).toBe("Mr. Cole said you'd be discreet.");
  });

  it('adds heat when a mandatory Cole job fails', () => {
    const game = createRealGame();
    const finance = game.debtManager.getFinance();
    const heat = finance.heat;
    game.state.missions.active.push({
      id: 'cole_intimidation_1',
      type: 'delivery',
      source: 'cole',
      mandatory: true,
      requirements: { destination: 1, deadline: 21 },
      deadlineDay: 0,
    });
    game.state.player.daysElapsed = 1;

    game.checkMissionDeadlines();

    expect(finance.heat).toBe(heat + COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY);
  });

  it('picks only destinations reachable with days to spare, from every system the player can visit', () => {
    const game = createRealGame({ seed: 'favor-reach' });
    const tooFar = [];
    const templatesSeen = new Set();
    for (const id of VISITABLE) {
      game.state.player.currentSystem = id;
      for (let day = 0; day < DAYS_SAMPLED; day++) {
        game.state.player.daysElapsed = day;
        const { templateId, requirements } =
          game.debtManager.generateFavorMission();
        templatesSeen.add(templateId);
        const { totalDays } = navigation.getRouteIndicator(
          id,
          requirements.destination
        );
        if (
          totalDays + MISSION_CONFIG.DEADLINE_BUFFER_DAYS >
          requirements.deadline
        ) {
          tooFar.push(`${id}->${requirements.destination}: ${totalDays}d`);
        }
      }
    }
    expect(templatesSeen.size).toBe(COLE_FAVOR_MISSIONS.length);
    expect(tooFar).toEqual([]);
  });

  // Cole picks at the checkpoint, and the player may jump on before docking
  it('re-picks at the dock when travel has put the destination out of reach', () => {
    const game = createRealGame({ seed: 'favor-repick' });
    const mission = coleFavorMission(game, 'cole_passenger');
    const { deadline } = mission.requirements;
    const daysFrom = (/** @type {number} */ from, /** @type {number} */ to) =>
      navigation.getRouteIndicator(from, to)?.totalDays ?? 0;
    const farAway = VISITABLE.find(
      (id) => daysFrom(id, mission.requirements.destination) > deadline
    );
    game.debtManager.getFinance().pendingFavor = { mission, mandatory: true };
    game.updateLocation(farAway);

    expect(game.dock().success).toBe(true);

    const pending = game.debtManager.getPendingFavor().mission;
    const { destination } = pending.requirements;
    expect(pending.destination).toEqual({ systemId: destination });
    expect(destination).not.toBe(farAway);
    expect(
      daysFrom(farAway, destination) + MISSION_CONFIG.DEADLINE_BUFFER_DAYS
    ).toBeLessThanOrEqual(deadline);
    expect(game.canOfferColeFavor()).toBe(true);
  });

  it('keeps the destination at the dock while it is still in reach', () => {
    const game = createRealGame({ seed: 'favor-keep' });
    const mission = coleFavorMission(game, 'cole_passenger');
    game.debtManager.getFinance().pendingFavor = { mission, mandatory: true };
    const { destination } = mission.requirements;

    expect(game.dock().success).toBe(true);

    expect(
      game.debtManager.getPendingFavor().mission.requirements.destination
    ).toBe(destination);
  });
});
