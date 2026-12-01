import { describe, it, expect } from 'vitest';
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
});
