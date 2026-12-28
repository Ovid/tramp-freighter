/**
 * A jump's encounter panel waits until the ship's travel animation nears its
 * end, so the encounter comes as a surprise.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ANIMATION_CONFIG } from '@game/render-config.js';
import { EVENT_NAMES } from '@game/event-names.js';

describe('ANIMATION_CONFIG.ENCOUNTER_REVEAL_PROGRESS', () => {
  it('exists and is between 0 and 1', () => {
    expect(ANIMATION_CONFIG.ENCOUNTER_REVEAL_PROGRESS).toBeDefined();
    expect(ANIMATION_CONFIG.ENCOUNTER_REVEAL_PROGRESS).toBeGreaterThan(0);
    expect(ANIMATION_CONFIG.ENCOUNTER_REVEAL_PROGRESS).toBeLessThan(1);
  });
});

describe('EVENT_NAMES.JUMP_ANIMATION_NEAR_END', () => {
  it('exists as a frozen event name', () => {
    expect(EVENT_NAMES.JUMP_ANIMATION_NEAR_END).toBeDefined();
    expect(typeof EVENT_NAMES.JUMP_ANIMATION_NEAR_END).toBe('string');
    expect(Object.isFrozen(EVENT_NAMES)).toBe(true);
  });
});

describe('executeJump near-end event', () => {
  let NavigationSystem;
  let GameCoordinator;
  let STAR_DATA;
  let WORMHOLE_DATA;

  beforeEach(async () => {
    vi.resetModules();
    const mod = await import('@game/game-navigation.js');
    NavigationSystem = mod.NavigationSystem;
    ({ GameCoordinator } = await import('@game/state/game-coordinator.js'));
    ({ STAR_DATA } = await import('@game/data/star-data.js'));
    ({ WORMHOLE_DATA } = await import('@game/data/wormhole-data.js'));
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // A real coordinator on a new game at Sol (id 0), with validation stubbed
  // so the jump to id 1 always passes.
  function buildMockGameCoordinator(onEmit = () => {}) {
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    stubNavValidation(game.navigationSystem, NavigationSystem);
    game.initNewGame();
    const emit = game.emit.bind(game);
    vi.spyOn(game, 'emit').mockImplementation((event, ...rest) => {
      onEmit(event);
      return emit(event, ...rest);
    });
    return game;
  }

  it('passes onTravelNearEnd callback to playJumpAnimation', async () => {
    const mockAnimationSystem = {
      playJumpAnimation: vi.fn(() => Promise.resolve()),
    };

    const mockGSM = buildMockGameCoordinator();

    mockGSM.setJumpAnimator(mockAnimationSystem.playJumpAnimation);
    await mockGSM.executeJump(1);

    // The third argument is the near-end callback
    expect(mockAnimationSystem.playJumpAnimation).toHaveBeenCalledWith(
      0,
      1,
      expect.any(Function),
      false
    );
  });

  it('emits JUMP_ANIMATION_NEAR_END when animation fires near-end callback', async () => {
    const mockAnimationSystem = {
      playJumpAnimation: vi.fn((_origin, _dest, onNearEnd) => {
        if (onNearEnd) onNearEnd();
        return Promise.resolve();
      }),
    };

    const emittedEvents = [];
    const mockGSM = buildMockGameCoordinator((event) =>
      emittedEvents.push(event)
    );

    mockGSM.setJumpAnimator(mockAnimationSystem.playJumpAnimation);
    await mockGSM.executeJump(1);

    expect(emittedEvents).toContain(EVENT_NAMES.JUMP_ANIMATION_NEAR_END);
  });

  it('does not emit JUMP_ANIMATION_NEAR_END without animation system', async () => {
    const emittedEvents = [];
    const mockGSM = buildMockGameCoordinator((event) =>
      emittedEvents.push(event)
    );

    mockGSM.setJumpAnimator(null);
    await mockGSM.executeJump(1);

    expect(emittedEvents).not.toContain(EVENT_NAMES.JUMP_ANIMATION_NEAR_END);
  });
});

function stubNavValidation(nav, NavigationSystem) {
  vi.spyOn(nav, 'validateJump').mockReturnValue({
    valid: true,
    fuelCost: 5,
    jumpTime: 1,
    distance: 10,
  });

  vi.spyOn(NavigationSystem, 'applyJumpDegradation').mockReturnValue({
    hull: 98,
    engine: 97,
    lifeSupport: 99,
  });
}
