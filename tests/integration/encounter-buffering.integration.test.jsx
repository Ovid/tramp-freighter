import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { NotificationProvider } from '../../src/context/NotificationContext';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import App from '../../src/App';
import { createRealGame, holdJump } from '../test-utils.js';

/**
 * Integration tests for encounter buffering during jump animations.
 *
 * Validates that:
 * - Encounters show immediately when no jump is in progress
 * - Encounters are buffered during jump and revealed on JUMP_ANIMATION_NEAR_END
 * - JUMP_ANIMATION_NEAR_END subscription is wired up and cleaned up
 * - Near-end event with no pending encounter is a safe no-op
 *
 * Feature: encounter-animation-timing
 */

// Mock scene to avoid WebGL in jsdom
vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const THREE = await import('three');
  const mockRenderer = {
    domElement: document.createElement('canvas'),
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
  };
  const mockControls = { update: vi.fn() };
  const mockScene = {
    background: null,
    fog: null,
    add: vi.fn(),
    traverse: vi.fn(),
  };
  const mockCamera = {
    aspect: 1,
    position: { set: vi.fn(), distanceTo: () => 1 },
    lookAt: vi.fn(),
    updateProjectionMatrix: vi.fn(),
  };
  const mockLights = {
    ambientLight: {},
    directionalLight: {
      position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
    },
  };
  const mockStars = [
    {
      data: { id: 1 },
      position: { x: 0, y: 0, z: 0 },
      // Real, so the real selection can clone and colour it
      sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
      originalColor: 0xffffff,
      visualProperties: { radius: 1 },
    },
  ];

  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => ({
      scene: mockScene,
      camera: mockCamera,
      renderer: mockRenderer,
      controls: mockControls,
      lights: mockLights,
      stars: mockStars,
      sectorBoundary: { visible: true },
    })),
    onWindowResize: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    toggleBoundary: vi.fn(() => true),
  };
});

const QUIET_JUMP_SEED = 1797786538025;

describe('Encounter Buffering During Jump Animations', () => {
  let game;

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
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** @param {number} [seed] - Pins the new game's seed, which it takes from the clock */
  async function navigateToOrbit(seed) {
    const newGameButton = screen.getByText('New Game');
    const clock =
      seed === undefined ? null : vi.spyOn(Date, 'now').mockReturnValue(seed);
    fireEvent.click(newGameButton);
    clock?.mockRestore();
    const shipNameInput = screen.getByPlaceholderText('Enter ship name...');
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });
    fireEvent.keyDown(shipNameInput, { key: 'Enter' });
    await waitFor(() => {
      expect(document.querySelector('#dev-admin-btn')).toBeTruthy();
    });
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
    // Through the game, not the button, whose notice would hold up the queue
    act(() => game.skipTutorial());
  }

  const pirateEncounterData = {
    type: 'pirate',
    encounter: {
      id: 'pirate_test',
      type: 'pirate',
      title: 'Pirate Encounter',
      description: 'Pirates approach your vessel.',
      choices: [
        { id: 'fight', label: 'Fight' },
        { id: 'negotiate', label: 'Negotiate' },
        { id: 'surrender', label: 'Surrender' },
      ],
    },
  };

  /** Starts a jump whose animation waits; returns what ends it */
  function startHeldJump() {
    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    act(() => {
      finish = holdJump(game);
      // The jump may roll its own encounter; these cases open their own
      if (game.getOpenEncounter()) game.abandonEncounter();
    });
    return finish;
  }

  it('should show encounter immediately when no jump is in progress', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    // Emit encounter event directly (no jump in progress)
    act(() => {
      game.startEncounter(pirateEncounterData);
    });

    // Encounter should appear immediately
    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  });

  it('should buffer encounter during jump and reveal on JUMP_ANIMATION_NEAR_END', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    // Open SystemPanel via System Info button
    const systemInfoBtn = screen.getByText('System Info');
    fireEvent.click(systemInfoBtn);

    await waitFor(() => {
      expect(screen.getByRole('region', { name: 'Sol' })).toBeInTheDocument();
    });

    startHeldJump();

    // Emit encounter while jump is in progress — should be buffered, not shown
    act(() => {
      game.startEncounter(pirateEncounterData);
    });

    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();

    // Emit near-end event — buffered encounter should now be revealed
    act(() => {
      game.emit(EVENT_NAMES.JUMP_ANIMATION_NEAR_END);
    });

    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  });

  it('should not show encounter when JUMP_ANIMATION_NEAR_END fires with no pending encounter', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    // Emit near-end event with no pending encounter — should be a safe no-op
    act(() => {
      game.emit(EVENT_NAMES.JUMP_ANIMATION_NEAR_END);
    });

    // No encounter should appear
    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
    expect(screen.queryByText('Customs Inspection')).not.toBeInTheDocument();
  });

  it('should not reveal encounter after near-end if encounter was already resolved', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    // Trigger and fully resolve an encounter
    act(() => {
      game.startEncounter(pirateEncounterData);
    });

    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Surrender'));
    fireEvent.click(screen.getByText('Confirm Surrender'));

    await waitFor(() => {
      expect(screen.getByText('Continue')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Continue'));

    await waitFor(() => {
      expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
    });

    // Emit near-end after encounter is fully resolved — no ghost encounter
    act(() => {
      game.emit(EVENT_NAMES.JUMP_ANIMATION_NEAR_END);
    });

    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
  });

  it('should subscribe to JUMP_ANIMATION_NEAR_END on mount and unsubscribe on unmount', async () => {
    const subscribeSpy = vi.spyOn(game, 'subscribe');
    const unsubscribeSpy = vi.spyOn(game, 'unsubscribe');

    const { unmount } = render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    // Should have subscribed to JUMP_ANIMATION_NEAR_END
    const nearEndSubscriptions = subscribeSpy.mock.calls.filter(
      ([eventName]) => eventName === EVENT_NAMES.JUMP_ANIMATION_NEAR_END
    );
    expect(nearEndSubscriptions.length).toBeGreaterThanOrEqual(1);

    // Capture the handler that was subscribed
    const handler = nearEndSubscriptions[0][1];

    unmount();

    // Should have unsubscribed the same handler
    const nearEndUnsubscriptions = unsubscribeSpy.mock.calls.filter(
      ([eventName, fn]) =>
        eventName === EVENT_NAMES.JUMP_ANIMATION_NEAR_END && fn === handler
    );
    expect(nearEndUnsubscriptions.length).toBeGreaterThanOrEqual(1);
  });

  // Role queries over the real SystemPanel are slow (jsdom styles each element
  // against every CSS module), so this test runs past the 5 s default when
  // the full suite shares the CPU
  it('should clear viewingSystemId and deselect star on jump complete', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    // A seed whose jump to Alpha Centauri rolls no encounter
    await navigateToOrbit(QUIET_JUMP_SEED);

    // Open SystemPanel via System Info button
    const systemInfoBtn = screen.getByText('System Info');
    fireEvent.click(systemInfoBtn);

    await waitFor(() => {
      expect(screen.getByRole('region', { name: 'Sol' })).toBeInTheDocument();
    });

    // Pick a connected system and jump to it, holding the animation
    fireEvent.click(screen.getByRole('button', { name: 'Alpha Centauri' }));
    let finishAnimation = () => {};
    game.setJumpAnimator(
      () =>
        new Promise((resolve) => {
          finishAnimation = resolve;
        })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Jump to System' }));
    await waitFor(() => expect(game.isJumping()).toBe(true));
    // An encounter would block System Info, and its reveal at the jump's end
    // would hide the panel whether or not the jump's completion closes it
    expect(game.getOpenEncounter()).toBeNull();

    // System Info stays open to the player while the jump animates
    fireEvent.click(screen.getByText('System Info'));
    await waitFor(() => {
      expect(
        screen.getByRole('region', { name: 'Alpha Centauri' })
      ).toBeInTheDocument();
    });

    // Completing the jump clears viewingSystemId and deselects the star,
    // which closes the panel opened mid-jump
    await act(async () => finishAnimation());

    await waitFor(() => {
      expect(
        screen.queryByRole('region', { name: 'Alpha Centauri' })
      ).not.toBeInTheDocument();
    });
  }, 15000);

  it('should reveal buffered encounter on jump complete as safety fallback', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    // Open SystemPanel via System Info button
    const systemInfoBtn = screen.getByText('System Info');
    fireEvent.click(systemInfoBtn);

    await waitFor(() => {
      expect(screen.getByRole('region', { name: 'Sol' })).toBeInTheDocument();
    });

    const finishJump = startHeldJump();

    // Emit encounter while jump is in progress — should be buffered
    act(() => {
      game.startEncounter(pirateEncounterData);
    });

    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();

    // Complete the jump without near-end event — safety fallback should reveal encounter
    await act(finishJump);

    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  });

  it('should show salvage notifications when encounter outcome produces salvage messages', async () => {
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App devMode={true} />
        </NotificationProvider>
      </GameProvider>
    );

    await navigateToOrbit();

    // Fill the cargo hold to near capacity so salvage messages are triggered
    const state = game.getState();
    const nearFullCargo = [
      { good: 'grain', qty: state.ship.cargoCapacity - 1, buyPrice: 10 },
    ];
    game.updateCargo(nearFullCargo);

    // Emit a distress call encounter
    const distressCallData = {
      type: 'distress_call',
      encounter: {
        id: 'dist_salvage_test',
        type: 'mechanical',
        description: 'A civilian transport needs help.',
        choices: [{ id: 'loot', label: 'Loot' }],
      },
    };

    act(() => {
      game.startEncounter(distressCallData);
    });

    await waitFor(() => {
      expect(screen.getByText('Distress Call')).toBeInTheDocument();
    });

    // Select "Salvage the Wreck" (loot choice)
    fireEvent.click(screen.getByText('Salvage the Wreck'));

    // Confirm the choice
    await waitFor(() => {
      expect(
        screen.getByText('Salvage the Wreck', {
          selector: 'button.distress-btn',
        })
      ).toBeInTheDocument();
    });
    fireEvent.click(
      screen.getByText('Salvage the Wreck', { selector: 'button.distress-btn' })
    );

    // Salvage notification should appear — only 1 of 2 parts fit
    await waitFor(() => {
      expect(
        screen.getByText(/Could only fit 1 of 2 units/)
      ).toBeInTheDocument();
    });
  });
});
