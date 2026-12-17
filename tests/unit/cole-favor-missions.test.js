import { describe, it, expect } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants.js';
import { passengerLine } from '@game/mission-text.js';
import { coleFavorMission, createRealGame } from '../test-utils.js';

describe('Cole favor missions', () => {
  it("completes Mr. Lisle's job at the destination", () => {
    const game = createRealGame();
    const mission = coleFavorMission(game, 'cole_passenger');
    expect(game.acceptMission(mission).success).toBe(true);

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
});
