import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const NEIGHBOUR = WORMHOLE_DATA.find(([a, b]) => a === SOL || b === SOL).find(
  (id) => id !== SOL
);

describe('Encounter trigger integration', () => {
  let game;
  let emitSpy;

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

    game = createRealGame();
    game.state.ship.fuel = 100;

    emitSpy = vi.spyOn(game, 'emit');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should not trigger encounters when a new game starts', () => {
    game.initNewGame();

    const encounterEmissions = emitSpy.mock.calls.filter(
      ([event]) => event === 'encounterTriggered'
    );
    expect(encounterEmissions).toHaveLength(0);
  });

  it('should process jump events when a jump completes', async () => {
    const result = await game.executeJump(NEIGHBOUR);

    // Whether an encounter fires depends on the seeded roll and event data;
    // the jump must complete without the trigger checks throwing.
    expect(result.success).toBe(true);
    expect(console.error).not.toHaveBeenCalled();
  });

  it('should trigger dock event checks when the ship docks', () => {
    emitSpy.mockClear();

    game.dock();

    // dock_sol_first always fires on the first dock at Sol
    const narrativeEmissions = emitSpy.mock.calls.filter(
      ([event]) => event === 'narrativeEventTriggered'
    );

    expect(narrativeEmissions.length).toBeGreaterThanOrEqual(1);
    expect(narrativeEmissions[0][1]).toHaveProperty('id', 'dock_sol_first');
  });

  it('should route narrative events to narrativeEventTriggered, not encounterTriggered', () => {
    emitSpy.mockClear();

    game.dock();

    const encounterEmissions = emitSpy.mock.calls.filter(
      ([event]) => event === 'encounterTriggered'
    );
    const narrativeEmissions = emitSpy.mock.calls.filter(
      ([event]) => event === 'narrativeEventTriggered'
    );

    expect(encounterEmissions).toHaveLength(0);
    expect(narrativeEmissions.length).toBeGreaterThanOrEqual(1);
  });

  it('should route danger events to encounterTriggered', async () => {
    game.eventEngineManager.registerEvent({
      id: 'test_danger_jump',
      type: 'jump',
      category: 'danger',
      trigger: { system: null, condition: null, chance: 1.0 },
      once: false,
      cooldown: 0,
      priority: 999, // Outranks every other event
      encounter: { generator: 'pirate' },
    });

    emitSpy.mockClear();

    await game.executeJump(NEIGHBOUR);

    const encounterEmissions = emitSpy.mock.calls.filter(
      ([event]) => event === 'encounterTriggered'
    );

    expect(encounterEmissions.length).toBeGreaterThanOrEqual(1);
    expect(encounterEmissions[0][1]).toHaveProperty('type', 'pirate');
  });

  it('should not trigger an encounter when markVictory moves the player to Delta Pavonis', () => {
    game.eventEngineManager.registerEvent({
      id: 'test_danger_jump_victory',
      type: 'jump',
      category: 'danger',
      trigger: { system: null, condition: null, chance: 1.0 },
      once: false,
      cooldown: 0,
      priority: 999,
      encounter: { generator: 'pirate' },
    });

    emitSpy.mockClear();

    // The Pavonis Run's "Arrive at Delta Pavonis" calls markVictory, which
    // relocates the player. The ending must not be hijacked by an encounter.
    game.markVictory();

    const encounterEmissions = emitSpy.mock.calls.filter(
      ([event]) => event === 'encounterTriggered'
    );
    expect(encounterEmissions).toHaveLength(0);
  });
});
