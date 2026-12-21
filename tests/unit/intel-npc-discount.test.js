import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { InformationBroker } from '@game/game-information-broker.js';
import { createTestGame, placeAtNPC } from '../test-utils.js';
import { INTELLIGENCE_CONFIG } from '@game/constants/economy.js';
import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';

const WHISPER = 'whisper_sirius';
const FRIENDLY_REP = 30;

describe('Intelligence NPC discount', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applies discount to intelligence purchase cost', () => {
    const gameState = {
      player: { credits: 1000, daysElapsed: 50, currentSystem: 0 },
      world: {
        priceKnowledge: {},
        activeEvents: [],
        marketConditions: {},
      },
    };
    const discount = 0.15;

    const cost = InformationBroker.getIntelligenceCost(
      5,
      gameState.world.priceKnowledge,
      discount
    );

    const baseCost = INTELLIGENCE_CONFIG.PRICES.NEVER_VISITED;
    const discountedCost = Math.ceil(baseCost * (1 - discount));
    expect(cost).toBe(discountedCost);
  });

  // The pure function only quotes the cost; the manager does the debit, so
  // the discount has to be checked against the real balance.
  it("debits Whisper's discounted cost from the player balance", () => {
    const game = createTestGame();
    game.state.player.credits = 10000;
    const fullCost = game.getIntelligenceCost(1);
    placeAtNPC(game, WHISPER);
    game.npcManager.ensureNPCState(WHISPER).rep = FRIENDLY_REP;
    const discount = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly;
    const expectedDebit = Math.ceil(fullCost * (1 - discount));

    const result = game.purchaseIntelligence(1);

    expect(result.success).toBe(true);
    expect(10000 - game.state.player.credits).toBe(expectedDebit);
  });

  it('ignores a discount the caller passes', () => {
    const game = createTestGame();
    game.state.player.credits = 10000;
    const fullCost = game.getIntelligenceCost(1);

    // @ts-expect-error -- a stale caller still passing a discount
    const result = game.purchaseIntelligence(1, 0.5);

    expect(result.success).toBe(true);
    expect(10000 - game.state.player.credits).toBe(fullCost);
  });

  it('charges full price when no discount', () => {
    const gameState = {
      player: { credits: 1000, daysElapsed: 50, currentSystem: 0 },
      world: {
        priceKnowledge: {},
        activeEvents: [],
        marketConditions: {},
      },
    };

    const cost = InformationBroker.getIntelligenceCost(
      5,
      gameState.world.priceKnowledge
    );

    expect(cost).toBe(INTELLIGENCE_CONFIG.PRICES.NEVER_VISITED);
  });
});
