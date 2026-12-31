import { beforeEach, describe, expect, it } from 'vitest';
import { createRealGame } from '../test-utils.js';

const PIRATE = { id: 'pirate_1', type: 'pirate', threatLevel: 'moderate' };

describe('pirate negotiation rolls', () => {
  let game;

  const haggleOn = (day) => {
    game.state.player.daysElapsed = day;
    return game.negotiationManager.resolveNegotiation(
      PIRATE,
      'counter_proposal'
    );
  };
  const days = (count) => Array.from({ length: count }, (_, day) => day);

  beforeEach(() => {
    game = createRealGame({ seed: 'haggle' });
    game.state.player.karma = 0;
  });

  it('go differently on another day in the same system', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 40, buyPrice: 10 }];

    const wins = days(40).filter((day) => haggleOn(day).success).length;

    // The chance is 0.6
    expect(wins).toBeGreaterThan(14);
    expect(wins).toBeLessThan(34);
  });

  it('go the same way again on the same day', () => {
    game.state.ship.cargo = [];

    for (const day of days(40)) {
      expect(haggleOn(day)).toEqual(haggleOn(day));
    }
  });

  // A won haggle's roll is under 0.6, so reusing it against the business
  // passenger's 0.6 would seize them every time
  it('draw again for what is taken from a player who wins but cannot pay', () => {
    game.state.ship.cargo = [];
    game.state.player.credits = 0;
    game.state.missions.active = [
      {
        id: 'business-1',
        type: 'passenger',
        passenger: { name: 'Ada', type: 'business', satisfaction: 50 },
        requirements: { cargoSpace: 1 },
      },
    ];

    const won = days(300)
      .map(haggleOn)
      .filter((outcome) => !outcome.escalate);
    const seized = won.filter(
      (outcome) => outcome.costs.kidnappedPassengerId === 'business-1'
    );

    expect(won.length).toBeGreaterThan(140);
    expect(seized.length / won.length).toBeGreaterThan(0.45);
    expect(seized.length / won.length).toBeLessThan(0.75);
  });

  const demandOn = (day, choice) => {
    game.state.player.daysElapsed = day;
    return game.negotiationManager.resolveNegotiation(PIRATE, choice);
  };

  it('ask a different price of a player who surrenders on another day', () => {
    game.state.ship.cargo = [];
    game.state.player.credits = 1e6;

    const demands = days(40).map(
      (day) => demandOn(day, 'accept_demand').costs.credits
    );

    expect(new Set(demands).size).toBeGreaterThan(20);
  });

  // A failed claim's roll is 0.4 or more, so reusing it would never ask less
  // than 1,900
  it('draw again for the price after a failed medicine claim', () => {
    game.state.ship.cargo = [{ good: 'medicine', qty: 1, buyPrice: 10 }];
    game.state.player.credits = 1e6;

    const demands = days(100)
      .map((day) => demandOn(day, 'medicine_claim'))
      .filter((outcome) => !outcome.success)
      .map((outcome) => outcome.costs.credits);

    expect(Math.min(...demands)).toBeLessThan(1700);
    expect(Math.max(...demands)).toBeGreaterThan(2300);
  });

  it.each([
    ['game', (i) => (game.state.meta.seed = `seed-${i}`)],
    ['system', (i) => (game.state.player.currentSystem = i)],
  ])('go differently in another %s on the same day', (_, vary) => {
    game.state.ship.cargo = [];
    game.state.player.credits = 1e6;
    const results = days(20).map((i) => {
      vary(i);
      return {
        won: haggleOn(5).success,
        demand: demandOn(5, 'accept_demand').costs.credits,
        damage: JSON.stringify(
          game.negotiationManager.resolveCannotPayPirates().costs
        ),
      };
    });

    expect(new Set(results.map(({ won }) => won)).size).toBe(2);
    expect(new Set(results.map(({ demand }) => demand)).size).toBeGreaterThan(
      10
    );
    expect(new Set(results.map(({ damage }) => damage)).size).toBeGreaterThan(
      10
    );
  });
});
