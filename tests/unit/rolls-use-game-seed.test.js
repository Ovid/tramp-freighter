import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { YUKI_TANAKA_DIALOGUE } from '../../src/game/data/dialogue/tanaka-dialogue.js';
import { buildDialogueContext } from '../../src/game/game-dialogue.js';
import { EconomicEventsSystem } from '../../src/game/game-events.js';
import { missionText } from '../../src/game/mission-text.js';
import { createTestGame, setQuestStage } from '../test-utils.js';

// The same station on the same day must not give every game the same result
const SEEDS = Array.from({ length: 20 }, (_, i) => `seed-${i}`);
const DISTANT_STAR = 99;
const WHISPER = 'whisper_sirius';
const TANAKA = 'tanaka_barnards';
const ALPHA_CENTAURI = 1;

function gameWithSeed(seed) {
  const game = createTestGame();
  game.state.meta.seed = seed;
  return game;
}

describe('seeded rolls differ between games', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('the exotic-matter scan', () => {
    const results = SEEDS.map((seed) => {
      const game = gameWithSeed(seed);
      setQuestStage(game, 'tanaka', 2);
      game.questManager.onDock(DISTANT_STAR);
      return game.getQuestState('tanaka').data.exoticMaterials === 1;
    });

    expect(new Set(results).size).toBe(2);
  });

  it("an NPC's tip", () => {
    const tips = SEEDS.map((seed) => {
      const game = gameWithSeed(seed);
      game.npcManager.ensureNPCState(WHISPER).rep = REPUTATION_BOUNDS.WARM_MIN;
      return game.takeTip(WHISPER);
    });

    expect(tips).not.toContain(null);
    expect(new Set(tips).size).toBeGreaterThan(1);
  });

  it('the mission board', () => {
    const boards = SEEDS.map((seed) =>
      JSON.stringify(
        gameWithSeed(seed)
          .refreshMissionBoard()
          .map((job) => missionText(job).title)
      )
    );

    expect(new Set(boards).size).toBeGreaterThan(1);
  });

  it('the economic events that start', () => {
    const events = SEEDS.map((seed) => {
      const game = gameWithSeed(seed);
      game.state.world.activeEvents = [];
      // Events are rare, so one day may start none in any game
      for (let day = 1; day <= 30; day++) game.eventsManager.rollEvents(day);
      return JSON.stringify(game.state.world.activeEvents);
    });

    expect(new Set(events).size).toBeGreaterThan(1);
  });

  it("an economic event's length", () => {
    const ends = SEEDS.map(
      (seed) =>
        EconomicEventsSystem.createEvent('festival', ALPHA_CENTAURI, 10, seed)
          .endDay
    );

    expect(new Set(ends).size).toBeGreaterThan(1);
  });

  it("the broker's intel prices", () => {
    const prices = SEEDS.map((seed) => {
      const game = gameWithSeed(seed);
      expect(game.purchaseIntelligence(ALPHA_CENTAURI).success).toBe(true);
      return JSON.stringify(
        game.state.world.priceKnowledge[ALPHA_CENTAURI].prices
      );
    });

    expect(new Set(prices).size).toBeGreaterThan(1);
  });

  it("the broker's rumour", () => {
    const rumours = SEEDS.map((seed) =>
      JSON.stringify(gameWithSeed(seed).infoBrokerManager.generateRumor())
    );

    expect(new Set(rumours).size).toBeGreaterThan(1);
  });

  it("Tanaka's thanks for a research supply", () => {
    const lines = SEEDS.map((seed) =>
      YUKI_TANAKA_DIALOGUE.research_supply.text(
        0,
        buildDialogueContext(gameWithSeed(seed), TANAKA)
      )
    );

    expect(new Set(lines).size).toBeGreaterThan(1);
  });
});
