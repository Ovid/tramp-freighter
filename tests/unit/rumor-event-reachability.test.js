import { describe, it, expect } from 'vitest';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { starName } from '@game/utils/display-names.js';
import { isWormholeConnected } from '../../src/game/utils/wormhole-graph.js';
import {
  InformationBroker,
  rumorText,
} from '../../src/game/game-information-broker.js';
import { EconomicEventsSystem } from '../../src/game/game-events.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';

describe('isWormholeConnected', () => {
  it('is true only for systems with a route from Sol', () => {
    expect(isWormholeConnected(0, STAR_DATA, WORMHOLE_DATA)).toBe(true); // Sol
    expect(isWormholeConnected(8, STAR_DATA, WORMHOLE_DATA)).toBe(false); // Sirius B (companion)
    expect(isWormholeConnected(104, STAR_DATA, WORMHOLE_DATA)).toBe(false); // Ross 882 (no lanes)
    expect(isWormholeConnected(115, STAR_DATA, WORMHOLE_DATA)).toBe(false); // Delta Pavonis
    expect(isWormholeConnected(28, STAR_DATA, WORMHOLE_DATA)).toBe(false); // Epsilon Indi (lanes, but only to other cut-off stars)
  });

  it('agrees with the network status the system panel shows', () => {
    const connected = STAR_DATA.filter((s) =>
      isWormholeConnected(s.id, STAR_DATA, WORMHOLE_DATA)
    ).map((s) => s.id);
    expect(connected).toEqual(
      STAR_DATA.filter((s) => s.r === 1).map((s) => s.id)
    );
  });
});

describe('rumors only name wormhole-connected systems', () => {
  const unconnected = STAR_DATA.filter(
    (s) => !isWormholeConnected(s.id, STAR_DATA, WORMHOLE_DATA)
  );

  function rumorState(day, activeEvents = []) {
    return {
      player: { daysElapsed: day },
      world: {
        activeEvents,
        visitedSystems: [0],
        marketConditions: {},
        narrativeEvents: { flags: {} },
      },
    };
  }

  it('the best-price rumor never names an unconnected system', () => {
    for (let day = 0; day < 200; day++) {
      const rumor = rumorText(
        InformationBroker.generateRumor(
          rumorState(day),
          STAR_DATA,
          WORMHOLE_DATA
        )
      );
      for (const s of unconnected) {
        expect(rumor).not.toContain(` ${starName(s.id)} `);
      }
    }
  });

  it('the event hint skips events on unconnected systems', () => {
    const onCompanion = [
      { id: 'festival_8_0', type: 'festival', systemId: 8 }, // Sirius B
    ];
    for (let day = 0; day < 200; day++) {
      const rumor = rumorText(
        InformationBroker.generateRumor(
          rumorState(day, onCompanion),
          STAR_DATA,
          WORMHOLE_DATA
        )
      );
      expect(rumor).not.toContain('Sirius B');
    }
  });
});

describe('economic events only start on wormhole-connected systems', () => {
  function eventState(day, activeEvents = []) {
    return {
      player: { daysElapsed: day },
      world: { activeEvents },
    };
  }

  it('updateEvents never starts an event on an unconnected system', () => {
    const state = eventState(0);
    for (let day = 0; day < 365; day++) {
      state.player.daysElapsed = day;
      state.world.activeEvents = EconomicEventsSystem.updateEvents(
        state,
        STAR_DATA,
        WORMHOLE_DATA
      );
      for (const e of state.world.activeEvents) {
        expect(
          isWormholeConnected(e.systemId, STAR_DATA, WORMHOLE_DATA),
          e.id
        ).toBe(true);
      }
    }
  });

  it('an old-save event on a companion still expires normally', () => {
    const old = {
      id: 'festival_8_0',
      type: 'festival',
      systemId: 8,
      startDay: 0,
      endDay: 5,
      modifiers: {},
    };
    const after = EconomicEventsSystem.updateEvents(
      eventState(6, [old]),
      STAR_DATA,
      WORMHOLE_DATA
    );
    expect(after.find((e) => e.id === old.id)).toBeUndefined();
  });
});

describe('paid rumors never name the system the player is in', () => {
  function stateAt(currentSystem, day, activeEvents = []) {
    return {
      player: { daysElapsed: day, currentSystem },
      world: {
        activeEvents,
        visitedSystems: [0],
        marketConditions: {},
        narrativeEvents: { flags: { tanaka_met: true } },
      },
    };
  }

  it('the event hint skips an event where the player is docked', () => {
    const atSol = [{ id: 'festival_0_0', type: 'festival', systemId: 0 }];
    for (let day = 0; day < 200; day++) {
      const rumor = rumorText(
        InformationBroker.generateRumor(
          stateAt(0, day, atSol),
          STAR_DATA,
          WORMHOLE_DATA
        )
      );
      expect(rumor).not.toContain('Sol is experiencing');
    }
  });

  it('the best-price hint names somewhere other than where the player is', () => {
    const named = /prices are pretty good at (.+) right now/;
    let checked = 0;
    for (let day = 0; day < 200; day++) {
      const elsewhere = rumorText(
        InformationBroker.generateRumor(
          stateAt(0, day),
          STAR_DATA,
          WORMHOLE_DATA
        )
      ).match(named);
      if (!elsewhere) continue;
      const best = STAR_DATA.find((s) => starName(s.id) === elsewhere[1]);
      const rumor = rumorText(
        InformationBroker.generateRumor(
          stateAt(best.id, day),
          STAR_DATA,
          WORMHOLE_DATA
        )
      );
      expect(rumor).not.toContain(` ${starName(best.id)} right now`);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });
});
