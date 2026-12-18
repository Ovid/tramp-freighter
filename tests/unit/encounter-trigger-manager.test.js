import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { THREAT_LEVEL_CONFIG } from '../../src/game/constants.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { SeededRandom } from '@game/utils/seeded-random.js';
import { createRealGame } from '../test-utils.js';

/**
 * The encounter trigger rules live in the game layer, so they run with no
 * React tree mounted and see the ship as it is after a jump completes.
 *
 * Feature: event-engine, danger encounters
 */

const SOL = 0;
const NEIGHBOUR = WORMHOLE_DATA.find(([a, b]) => a === SOL || b === SOL).find(
  (id) => id !== SOL
);

function newGame() {
  const game = createRealGame({ navigation: true });
  game.state.ship.fuel = 100;
  return game;
}

function onlyEvents(game, events) {
  game.eventEngineManager.clearEvents();
  game.eventEngineManager.registerEvents(events);
}

function emissionsOf(spy, name) {
  return spy.mock.calls.filter(([e]) => e === name).map(([, data]) => data);
}

function event(id, type, overrides = {}) {
  return {
    id,
    type,
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 1.0 },
    once: false,
    cooldown: 0,
    priority: 1,
    content: { text: [id] },
    ...overrides,
  };
}

async function jump(game, target) {
  const result = await game.executeJump(target);
  expect(result.success).toBe(true);
}

describe('EncounterTriggerManager', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a distress event with no rolled distress call is a bug, not an empty panel', () => {
    const game = newGame();
    expect(() =>
      game.encounterTriggerManager.generateEncounter(
        { id: 'danger_distress', encounter: { generator: 'distress_call' } },
        { system: SOL, distressResult: null }
      )
    ).toThrow('Distress call event with no distress call');
  });

  it('a distress encounter built on demand is the call a jump would roll', () => {
    const game = newGame();
    const day = game.state.player.daysElapsed;
    expect(game.buildEncounter('distress_call')).toEqual({
      type: 'distress_call',
      encounter: {
        id: `distress_${day}_${SOL}`,
        type: 'civilian_distress',
        options: ['respond', 'ignore', 'loot'],
      },
    });
  });

  it.each([
    [THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1, 'hull'],
    [100, undefined],
  ])('a pirate encounter at hull %i carries threatCause %s', (hull, cause) => {
    const game = newGame();
    game.state.ship.cargo = [];
    game.state.ship.hull = hull;
    const { encounter } = game.encounterTriggerManager.generateEncounter(
      { id: 'danger_pirate', encounter: { generator: 'pirate' } },
      { system: SOL }
    );
    expect(encounter.threatCause).toBe(cause);
  });

  it('a debt-free event that is not narrative is a bug, not an empty panel', () => {
    const game = newGame();
    onlyEvents(game, [
      event('cond_debt_free', 'condition', {
        category: 'danger',
        content: undefined,
        encounter: { generator: 'pirate' },
      }),
    ]);
    expect(() => game.encounterTriggerManager.showDebtFree()).toThrow(
      'cond_debt_free is not a narrative event'
    );
  });

  it('generated lines without keys replace the authored keyed lines', () => {
    const game = newGame();
    const step = game.eventEngineManager.buildStep(
      event('keyed', 'dock', {
        content: {
          text: ['Authored.'],
          textKeys: ['narrative.cole_favor_offer.0'],
          choices: [],
        },
        generateContent: () => ({ text: ['Generated.'] }),
      })
    );
    expect(step.content.text).toEqual(['Generated.']);
    expect(step.content.textKeys).toBeUndefined();
  });

  it('a jump triggers an encounter with no UI mounted', async () => {
    const game = newGame();
    onlyEvents(game, [
      event('test_pirate', 'jump', {
        category: 'danger',
        encounter: { generator: 'pirate' },
      }),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    const encounters = emissionsOf(emitSpy, EVENT_NAMES.ENCOUNTER_TRIGGERED);
    expect(encounters).toHaveLength(1);
    expect(encounters[0].encounter.systemId).toBe(NEIGHBOUR);
  });

  it('a jump checks time events for the destination, not the origin', async () => {
    const game = newGame();
    onlyEvents(game, [
      event('time_at_origin', 'time', {
        trigger: { system: SOL, condition: null, chance: 1.0 },
      }),
      event('time_at_destination', 'time', {
        trigger: { system: NEIGHBOUR, condition: null, chance: 1.0 },
      }),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    const ids = emissionsOf(emitSpy, EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED).map(
      (n) => n?.id
    );
    expect(ids).toEqual(['time_at_destination']);
  });

  // Only one narrative reaches the screen, and time events are recorded
  // only when resolved, so the time narrative waits for a later check.
  it('when a jump fires both a time and a jump narrative, only the jump narrative is emitted', async () => {
    const game = newGame();
    onlyEvents(game, [event('a_time', 'time'), event('a_jump', 'jump')]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    const ids = emissionsOf(emitSpy, EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED).map(
      (n) => n?.id
    );
    expect(ids).toEqual(['a_jump']);
  });

  it('a jump with no time or jump event falls back to one condition event', async () => {
    const game = newGame();
    onlyEvents(game, [event('a_condition', 'condition')]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    const ids = emissionsOf(emitSpy, EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED).map(
      (n) => n?.id
    );
    expect(ids).toEqual(['a_condition']);
  });

  it('a dev teleport runs no encounter or narrative checks', () => {
    const game = newGame();
    onlyEvents(game, [
      event('test_pirate', 'jump', {
        category: 'danger',
        encounter: { generator: 'pirate' },
      }),
      event('a_condition', 'condition'),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    game.devTeleport(NEIGHBOUR);

    expect(game.state.player.currentSystem).toBe(NEIGHBOUR);
    expect(emissionsOf(emitSpy, EVENT_NAMES.ENCOUNTER_TRIGGERED)).toHaveLength(
      0
    );
    expect(
      emissionsOf(emitSpy, EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED)
    ).toHaveLength(0);
  });

  // Only the last narrative of a jump reaches the screen, so a condition
  // warning emitted after a time narrative would hide it. Suppressed
  // warnings keep their cooldown and fire again on the next dock or tick.
  it('a time narrative on arrival suppresses the condition fallback', async () => {
    const game = newGame();
    onlyEvents(game, [
      event('a_time', 'time'),
      event('a_condition', 'condition'),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    const ids = emissionsOf(emitSpy, EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED).map(
      (n) => n?.id
    );
    expect(ids).toEqual(['a_time']);
  });

  // The narrative overlay renders above the encounter view, so a warning
  // here would cover the encounter.
  it('a jump encounter suppresses the condition fallback', async () => {
    const game = newGame();
    onlyEvents(game, [
      event('test_pirate', 'jump', {
        category: 'danger',
        encounter: { generator: 'pirate' },
      }),
      event('a_condition', 'condition'),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    expect(emissionsOf(emitSpy, EVENT_NAMES.ENCOUNTER_TRIGGERED)).toHaveLength(
      1
    );
    expect(
      emissionsOf(emitSpy, EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED)
    ).toHaveLength(0);
  });

  // Same overlay problem as the condition fallback: a newsfeed arriving
  // with pirates was drawn over the pirate encounter. Time events are
  // recorded only when resolved, so a skipped one fires on a later check.
  it('a jump encounter holds back the time narrative', async () => {
    const game = newGame();
    onlyEvents(game, [
      event('a_time', 'time'),
      event('test_pirate', 'jump', {
        category: 'danger',
        encounter: { generator: 'pirate' },
      }),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    expect(emissionsOf(emitSpy, EVENT_NAMES.ENCOUNTER_TRIGGERED)).toHaveLength(
      1
    );
    expect(
      emissionsOf(emitSpy, EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED)
    ).toHaveLength(0);
  });

  it('jump checks see the ship after jump wear', async () => {
    const game = newGame();
    const seen = [];
    vi.spyOn(
      game.mechanicalFailureManager,
      'checkMechanicalFailure'
    ).mockImplementation(() => {
      seen.push(game.state.ship.hull);
      return null;
    });
    const hullBefore = game.state.ship.hull;

    await jump(game, NEIGHBOUR);

    expect(seen).toEqual([game.state.ship.hull]);
    expect(seen[0]).toBeLessThan(hullBefore);
  });

  it('a failing trigger check is logged and does not fail the jump', async () => {
    const game = newGame();
    vi.spyOn(game.eventEngineManager, 'checkEvents').mockImplementation(() => {
      throw new Error('boom');
    });

    await jump(game, NEIGHBOUR);

    expect(game.state.player.currentSystem).toBe(NEIGHBOUR);
    expect(console.error).toHaveBeenCalled();
  });

  it('a time narrative that throws does not drop the jump encounter', async () => {
    const game = newGame();
    onlyEvents(game, [
      event('broken_time', 'time', {
        generateContent: () => {
          throw new Error('boom');
        },
      }),
      event('test_pirate', 'jump', {
        category: 'danger',
        encounter: { generator: 'pirate' },
      }),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    await jump(game, NEIGHBOUR);

    expect(emissionsOf(emitSpy, EVENT_NAMES.ENCOUNTER_TRIGGERED)).toHaveLength(
      1
    );
  });

  it('starting a new game after reaching another system runs no jump checks', async () => {
    const game = newGame();
    await jump(game, NEIGHBOUR);
    onlyEvents(game, [
      event('test_pirate', 'jump', {
        category: 'danger',
        encounter: { generator: 'pirate' },
      }),
    ]);
    const emitSpy = vi.spyOn(game, 'emit');

    game.initNewGame();

    expect(emissionsOf(emitSpy, EVENT_NAMES.ENCOUNTER_TRIGGERED)).toHaveLength(
      0
    );
  });
});

describe('holding time checks', () => {
  function gameFiringTimeNarrative() {
    const game = newGame();
    onlyEvents(game, [event('held_time', 'time')]);
    const fired = [];
    game.subscribe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, (e) =>
      fired.push(e?.id)
    );
    return { game, fired };
  }

  it('a hold inside a hold keeps checks held until the outer one ends', () => {
    const { game, fired } = gameFiringTimeNarrative();
    const triggers = game.encounterTriggerManager;

    triggers.withTimeChecksHeld(() => {
      triggers.withTimeChecksHeld(() => {});
      game.updateTime(game.getDaysElapsed() + 1);
    });

    expect(fired).toEqual([]);
  });

  it('a hold whose work throws still releases the checks', () => {
    const { game, fired } = gameFiringTimeNarrative();

    expect(() =>
      game.encounterTriggerManager.withTimeChecksHeld(() => {
        throw new Error('boom');
      })
    ).toThrow('boom');
    game.updateTime(game.getDaysElapsed() + 1);

    expect(fired).toEqual(['held_time']);
  });
});

describe('encounter rolls per game', () => {
  // Same day and system, so only the game can make the rolls differ
  function jumpRollFires(game) {
    onlyEvents(game, [
      event('coin', 'jump', {
        trigger: { system: null, condition: null, chance: 0.5 },
      }),
    ]);
    return game.encounterTriggerManager.check('jump', { system: SOL }) !== null;
  }

  /** The game, saved and loaded, with its save edited by `edit` first */
  function reloaded(game, edit = () => {}) {
    const raw = JSON.parse(JSON.stringify(game.state));
    edit(raw);
    const loaded = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loaded.restoreState(raw).success).toBe(true);
    return loaded;
  }

  const seeds = Array.from({ length: 20 }, (_, i) => `game-${i}`);

  it('two new games roll their own jump events', () => {
    const fired = new Set(
      seeds.map((seed) => jumpRollFires(createRealGame({ seed })))
    );
    expect(fired).toEqual(new Set([true, false]));
  });

  it('a reloaded game rolls what it rolled before the reload', () => {
    for (const seed of seeds) {
      const game = createRealGame({ seed });
      expect(jumpRollFires(reloaded(game)), seed).toBe(jumpRollFires(game));
    }
  });

  it('a save from before games had a seed keeps its old rolls', () => {
    const unsalted = new SeededRandom(`event-jump-0-${SOL}`).next() < 0.5;
    for (const seed of seeds) {
      const old = reloaded(createRealGame({ seed }), (raw) => {
        delete raw.meta.seed;
      });
      expect(jumpRollFires(old), seed).toBe(unsalted);
    }
  });
});
