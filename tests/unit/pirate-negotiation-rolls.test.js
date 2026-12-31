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
});
