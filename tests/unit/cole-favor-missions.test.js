import { describe, it, expect } from 'vitest';
import { COLE_DEBT_CONFIG } from '@game/constants.js';
import { passengerLine } from '@game/mission-text.js';
import { createRealGame } from '../test-utils.js';

const MAX_TRIES = 200;

describe('Cole favor missions', () => {
  // The template is a seeded pick by day, so step the day until it lands
  function favorFrom(game, templateId) {
    for (let day = 0; day < MAX_TRIES; day++) {
      game.state.player.daysElapsed = day;
      const mission = game.debtManager.generateFavorMission();
      if (mission.id.startsWith(templateId)) return mission;
    }
    throw new Error(`No ${templateId} favor in ${MAX_TRIES} days`);
  }

  it("completes Mr. Lisle's job at the destination", () => {
    const game = createRealGame();
    const mission = favorFrom(game, 'cole_passenger');
    expect(game.acceptMission(mission).success).toBe(true);

    game.state.player.currentSystem = mission.requirements.destination;
    const result = game.completeMission(mission.id);

    expect(result.success).toBe(true);
  });

  // Generated passengers have one line, and the Mission Board quotes it whole
  it('gives Mr. Lisle his own line, as generated passengers have', () => {
    const mission = favorFrom(createRealGame(), 'cole_passenger');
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
