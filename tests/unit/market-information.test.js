import { describe, expect, it } from 'vitest';

import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { TradingSystem } from '@game/game-trading.js';
import { isWormholeConnected } from '@game/utils/wormhole-graph.js';

import { createRealGame } from '../test-utils.js';

const SOL = 0;
const NEIGHBOR = 1;

/** What a system charges today, worked out from the game's present state */
function pricesToday(game, systemId, overrides = {}) {
  const { activeEvents, marketConditions } = {
    ...game.state.world,
    ...overrides,
  };
  return TradingSystem.calculateSystemPrices(
    STAR_DATA.find((system) => system.id === systemId),
    game.state.player.daysElapsed,
    activeEvents,
    marketConditions
  );
}

const recorded = (game, systemId) => game.getPriceKnowledge()[systemId].prices;

describe('a rumor of a cheap price', () => {
  it('names the system where that good costs least', () => {
    const game = createRealGame({ seed: 'rumors' });
    game.state.player.credits = 1e6;
    const elsewhere = STAR_DATA.filter(
      ({ id }) =>
        id !== SOL && isWormholeConnected(id, STAR_DATA, WORMHOLE_DATA)
    );
    const goods = new Set();

    for (let day = 0; day < 40; day++) {
      game.state.player.daysElapsed = day;
      const { rumor } = game.purchaseRumor();
      expect(rumor.key).toBe('game.broker.rumor.price');
      goods.add(rumor.good);

      const prices = elsewhere.map(
        ({ id }) => pricesToday(game, id)[rumor.good]
      );
      expect(pricesToday(game, rumor.systemId)[rumor.good]).toBe(
        Math.min(...prices)
      );
    }

    expect([...goods].sort()).toEqual([...COMMODITY_TYPES].sort());
  });

  it.each([
    [
      'the shortages there',
      (game, systemId, good) => {
        game.state.world.marketConditions[systemId] = { [good]: -500 };
      },
    ],
    [
      'the events there',
      (game, systemId, good) => {
        game.state.world.activeEvents.push({
          id: 'shortage',
          type: 'shortage',
          systemId,
          startDay: 0,
          endDay: 99,
          modifiers: { [good]: 3 },
        });
      },
    ],
  ])('counts %s', (_, raise) => {
    let checked = 0;
    for (let day = 0; day < 20; day++) {
      const game = createRealGame({ seed: 'rumors' });
      game.state.player.credits = 1e6;
      game.state.player.daysElapsed = day;
      const before = game.infoBrokerManager.generateRumor();
      raise(game, before.systemId, before.good);
      for (let n = 0; n < 40; n++) {
        const { rumor } = game.purchaseRumor();
        if (rumor.good !== before.good) continue;
        expect(rumor.systemId).not.toBe(before.systemId);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});

describe('the prices the player remembers', () => {
  it("follow the player's own trades", () => {
    const game = createRealGame({ seed: 'trades' });
    game.recordVisitedPrices();
    expect(game.buyGood('ore', 20).success).toBe(true);

    game.updateTime(1);

    expect(recorded(game, SOL)).toEqual(pricesToday(game, SOL));
    expect(recorded(game, SOL).ore).toBeGreaterThan(
      pricesToday(game, SOL, { marketConditions: {} }).ore
    );
  });

  it('follow an economic event from the day it starts to the day it is over', () => {
    const game = createRealGame({ seed: 'events' });
    for (const { id } of STAR_DATA) {
      game.tradingManager.updatePriceKnowledge(id, pricesToday(game, id));
    }
    let started = 0;
    let ended = 0;

    for (let day = 1; day <= 60; day++) {
      const before = game.getActiveEvents().map((event) => event.id);
      game.updateTime(day);
      const now = game.getActiveEvents();
      started += now.filter((event) => !before.includes(event.id)).length;
      ended += before.filter((id) => !now.some((e) => e.id === id)).length;

      for (const { id } of STAR_DATA) {
        expect(recorded(game, id), `system ${id}, day ${day}`).toEqual(
          pricesToday(game, id)
        );
      }
    }

    expect(started).toBeGreaterThan(0);
    expect(ended).toBeGreaterThan(0);
  });
});

describe('arriving at a system', () => {
  it('announces the new location with its prices already in force', async () => {
    const game = createRealGame({ seed: 'arrival' });
    const atSol = game.getCurrentSystemPrices();
    let announced = null;
    game.subscribe(EVENT_NAMES.LOCATION_CHANGED, () => {
      announced = { ...game.getCurrentSystemPrices() };
    });

    expect((await game.executeJump(NEIGHBOR)).success).toBe(true);

    expect(announced).toEqual(pricesToday(game, NEIGHBOR));
    expect(announced).not.toEqual(atSol);
  });
});

describe('a sale', () => {
  it.each([
    ['at a loss', 1],
    ['at a profit', -1],
  ])('%s adds what was sold to the local supply', (_label, margin) => {
    const game = createRealGame({ seed: 'supply' });
    game.updateCargo([
      {
        good: 'ore',
        qty: 10,
        buyPrice: game.getCurrentSystemPrices().ore + margin,
        buySystem: NEIGHBOR,
        buyDate: 0,
      },
    ]);

    const sale = game.sellGood(0, 7);

    expect(Math.sign(sale.profitMargin)).toBe(-margin);
    expect(game.state.world.marketConditions[SOL]).toEqual({ ore: 7 });
  });
});

// Records what the game does now, which is not what dock() promises: see F2 in
// paad/test-roadmap/test-roadmap-findings.md
describe('the prices recorded for the station the ship is at', () => {
  it('differ from the prices charged after a delay on arrival', async () => {
    const game = createRealGame({ seed: 'q3' });
    game.undock();
    await game.executeJump(NEIGHBOR);
    expect(game.getOpenEncounter()?.encounter.type).toBe('distress_call');
    const arrived = game.state.player.daysElapsed;
    game.chooseEncounterOption('respond');
    expect(game.state.player.daysElapsed).toBeGreaterThan(arrived);

    expect(game.dock().success).toBe(true);

    expect(game.getCurrentSystemPrices().tritium).toBe(635);
    expect(recorded(game, NEIGHBOR).tritium).toBe(655);
  });

  it('differ from the prices charged after a trade and a second docking', () => {
    const game = createRealGame({ seed: 'q0' });
    game.dock();
    expect(recorded(game, SOL)).toEqual(game.getCurrentSystemPrices());
    expect(game.buyGood('grain', 20).success).toBe(true);
    game.undock();

    expect(game.dock().success).toBe(true);

    expect(game.getCurrentSystemPrices().grain).toBe(170);
    expect(recorded(game, SOL).grain).toBe(187);
  });

  it('differ from the prices charged after an emergency patch while docked', () => {
    const game = createRealGame({ seed: 'q0' });
    game.dock();
    expect(recorded(game, SOL)).toEqual(game.getCurrentSystemPrices());
    game.state.ship.hull = 15;
    game.state.player.credits = 0;

    expect(game.applyEmergencyPatch('hull').success).toBe(true);

    expect(game.getCurrentSystemPrices().grain).toBe(170);
    expect(recorded(game, SOL).grain).toBe(185);
  });
});
