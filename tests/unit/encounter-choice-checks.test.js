import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';
import {
  DISTRESS_CONFIG,
  FAILURE_CONFIG,
  INSPECTION_CONFIG,
} from '../../src/game/constants/danger.js';

// The panels turn these choices off when the player can't pay, so a refusal
// here only fires if a panel's gate is wrong. The game then refuses instead
// of letting the player pay less than the cost.
describe('encounter choices the player cannot pay for', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refuses a bribe without enough credits, and changes nothing', () => {
    game.state.player.credits = INSPECTION_CONFIG.BRIBE.COST - 1;
    const before = JSON.stringify(game.state);

    expect(game.inspectionManager.resolveInspection('bribe')).toEqual({
      refused: true,
      reason: 'Not enough credits for the bribe',
      reasonKey: 'game.inspection.bribeUnaffordable',
      reasonParams: {},
    });
    expect(JSON.stringify(game.state)).toBe(before);
  });

  it('refuses a call for help without enough credits, and changes nothing', () => {
    game.state.player.credits =
      FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST - 1;
    const before = JSON.stringify(game.state);

    expect(
      game.mechanicalFailureManager.resolveMechanicalFailure(
        'engine_failure',
        'call_for_help'
      )
    ).toEqual({
      refused: true,
      reason: 'Not enough credits to call for help',
      reasonKey: 'game.ship.failure.callForHelpCredits',
      reasonParams: {},
    });
    expect(JSON.stringify(game.state)).toBe(before);
  });

  it('refuses to respond to a distress call without enough fuel', () => {
    game.state.ship.fuel = DISTRESS_CONFIG.RESPOND.FUEL_COST - 1;
    const before = JSON.stringify(game.state);

    expect(
      game.distressManager.resolveDistressCallEncounter({}, 'respond')
    ).toEqual({
      refused: true,
      reason: 'Not enough fuel to respond',
      reasonKey: 'game.distress.noFuel',
      reasonParams: {},
    });
    expect(JSON.stringify(game.state)).toBe(before);
  });

  it('refuses to respond to a distress call without enough life support', () => {
    game.state.ship.lifeSupport = DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST - 1;

    expect(
      game.distressManager.resolveDistressCallEncounter({}, 'respond')
    ).toEqual({
      refused: true,
      reason: 'Not enough life support to respond',
      reasonKey: 'game.distress.noLifeSupport',
      reasonParams: {},
    });
  });
});
