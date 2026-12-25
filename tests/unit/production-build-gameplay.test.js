import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

// The game's own actions must not route through a method that a production
// build refuses; dev-build-only-methods.test.js covers the refusals.
describe('the game plays in a production build', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    vi.stubEnv('DEV', false);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('an outcome charges cargo, hidden cargo, condition, credits, and days', () => {
    game.requireState().ship.cargo = [
      { good: 'grain', qty: 10, buyPrice: 5, buySystem: 0, buyDate: 0 },
    ];
    game.requireState().ship.hiddenCargo = [
      { good: 'grain', qty: 2, buyPrice: 5, buySystem: 0, buyDate: 0 },
    ];
    const { hull } = game.getShip();
    const day = game.getDaysElapsed();
    const { credits } = game.getPlayer();

    game.applyEncounterOutcome({
      costs: {
        cargoLoss: true,
        hiddenCargoConfiscated: true,
        hull: 10,
        fuel: 5,
        credits: 20,
        days: 1,
      },
      rewards: { karma: 1, factionRep: { traders: 1 } },
    });

    expect(game.getShip().cargo).toEqual([]);
    expect(game.getHiddenCargo()).toEqual([]);
    expect(game.getShip().hull).toBe(hull - 10);
    expect(game.getPlayer().credits).toBe(credits - 20);
    expect(game.getDaysElapsed()).toBe(day + 1);
  });

  it('a jump moves the ship and passes the days', async () => {
    const target = 1;
    const day = game.getDaysElapsed();

    const result = await game.executeJump(target);

    expect(result.success).toBe(true);
    expect(game.getPlayer().currentSystem).toBe(target);
    expect(game.getDaysElapsed()).toBeGreaterThan(day);
  });

  it('a first payment to Cole sets its narrative flag', () => {
    const result = game.makeDebtPayment(100);

    expect(result.success).toBe(true);
    expect(game.getNarrativeFlags().cole_first_payment_hint).toBe(true);
  });

  it('dialogue records its place and quest data', () => {
    const { dialogueApi } = game.dialogueManager.capabilities;

    dialogueApi.setDialogueState('tanaka_barnards', 'greeting');
    dialogueApi.updateQuestData('tanaka', 'messageDelivered', 1);

    expect(game.getDialogueState().currentNodeId).toBe('greeting');
    expect(game.getQuestState('tanaka').data.messageDelivered).toBe(1);
  });
});
