import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import App from '../../src/App';
import { createRealGame, showNarrative } from '../test-utils.js';

// Mock scene to avoid WebGL in jsdom
vi.mock('../../src/game/engine/scene', async (importOriginal) => {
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
      sprite: {
        material: { color: { setHex: vi.fn() } },
        scale: { set: vi.fn() },
      },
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

/**
 * Integration tests for narrative events and system panel handlers
 *
 * Tests:
 * - Narrative event overlay display and close
 * - System Info toggle via HUD button
 *
 * Feature: narrative-events, system-panel
 */
describe('Narrative Events and System Panel Integration', () => {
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

  /** Helper: navigate past title screen to orbit mode and dismiss the tutorial */
  async function navigateToOrbit() {
    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput = screen.getByPlaceholderText('Enter ship name...');
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });
    fireEvent.keyDown(shipNameInput, { key: 'Enter' });

    await waitFor(() => {
      expect(document.querySelector('#dev-admin-btn')).toBeTruthy();
    });
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();

    // Dismiss the tutorial box if it appeared
    const skipTutorial = screen.queryByText('Skip tutorial');
    if (skipTutorial) {
      fireEvent.click(skipTutorial);
    }
  }

  describe('Narrative Event Overlay', () => {
    const mockNarrativeEvent = {
      id: 'test_narrative_event',
      category: 'narrative',
      cooldown: 10,
      content: {
        speaker: 'kowalski_alpha_centauri',
        text: [
          'Welcome to the frontier, captain.',
          'These are dangerous times.',
        ],
        choices: [
          { text: 'Understood, Commander.', flags: ['met_commander'] },
          { text: 'I can handle myself.' },
        ],
      },
    };

    it('should show NarrativeEventPanel when narrative event is emitted', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      // Emit narrative event through the game coordinator
      act(() => {
        showNarrative(game, mockNarrativeEvent);
      });

      // NarrativeEventPanel should appear with the event content
      await waitFor(() => {
        expect(
          screen.getByText('Welcome to the frontier, captain.')
        ).toBeInTheDocument();
      });

      expect(
        screen.getByText('These are dangerous times.')
      ).toBeInTheDocument();
      expect(screen.getByText('Station Master Kowalski')).toBeInTheDocument();
      expect(screen.getByText('Understood, Commander.')).toBeInTheDocument();
      expect(screen.getByText('I can handle myself.')).toBeInTheDocument();
    });

    it('should close NarrativeEventPanel when a choice is clicked', async () => {
      // Stub manager methods the NarrativeEventPanel calls on choice
      game.markEventFired = vi.fn();
      game.setEventCooldown = vi.fn();
      game.setNarrativeFlag = vi.fn();
      game.markDirty = vi.fn();

      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      act(() => {
        showNarrative(game, mockNarrativeEvent);
      });

      await waitFor(() => {
        expect(
          screen.getByText('Welcome to the frontier, captain.')
        ).toBeInTheDocument();
      });

      // Click a choice to close the panel
      const choiceButton = screen.getByText('Understood, Commander.');
      fireEvent.click(choiceButton);

      // NarrativeEventPanel should disappear
      await waitFor(() => {
        expect(
          screen.queryByText('Welcome to the frontier, captain.')
        ).not.toBeInTheDocument();
      });
    });

    it('should hold a narrative that arrives while another is open until that one closes', async () => {
      game.markEventFired = vi.fn();
      game.setEventCooldown = vi.fn();
      game.setNarrativeFlag = vi.fn();
      game.markDirty = vi.fn();
      const laterEvent = {
        id: 'later_narrative_event',
        category: 'narrative',
        content: {
          speaker: 'chen_barnards',
          text: ['Your berth fee is due.'],
          choices: [{ text: 'Pay up.' }],
        },
      };

      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      act(() => {
        showNarrative(game, mockNarrativeEvent);
      });
      await waitFor(() => {
        expect(
          screen.getByText('Welcome to the frontier, captain.')
        ).toBeInTheDocument();
      });

      act(() => {
        showNarrative(game, laterEvent);
      });
      expect(
        screen.getByText('Welcome to the frontier, captain.')
      ).toBeInTheDocument();
      expect(
        screen.queryByText('Your berth fee is due.')
      ).not.toBeInTheDocument();

      fireEvent.click(screen.getByText('Understood, Commander.'));

      await waitFor(() => {
        expect(screen.getByText('Your berth fee is due.')).toBeInTheDocument();
      });
      expect(
        screen.queryByText('Welcome to the frontier, captain.')
      ).not.toBeInTheDocument();
    });

    it('shows every narrative that queues behind an open one, in order', async () => {
      game.markEventFired = vi.fn();
      game.setEventCooldown = vi.fn();
      game.setNarrativeFlag = vi.fn();
      game.markDirty = vi.fn();
      const second = {
        id: 'second_narrative_event',
        category: 'narrative',
        content: {
          speaker: 'chen_barnards',
          text: ['Your berth fee is due.'],
          choices: [{ text: 'Pay up.' }],
        },
      };
      const third = {
        id: 'third_narrative_event',
        category: 'narrative',
        content: {
          speaker: 'rodriguez_procyon',
          text: ['Your hull is scratched.'],
          choices: [{ text: 'Noted.' }],
        },
      };

      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      act(() => {
        showNarrative(game, mockNarrativeEvent);
      });
      act(() => {
        showNarrative(game, second);
      });
      act(() => {
        showNarrative(game, third);
      });

      fireEvent.click(await screen.findByText('Understood, Commander.'));
      fireEvent.click(await screen.findByText('Pay up.'));
      expect(
        await screen.findByText('Your hull is scratched.')
      ).toBeInTheDocument();
    });

    it('should not change viewMode when narrative event is shown (overlay behavior)', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      // HUD should be visible (orbit mode indicator)
      expect(document.querySelector('#game-hud')).toBeTruthy();

      act(() => {
        showNarrative(game, mockNarrativeEvent);
      });

      await waitFor(() => {
        expect(
          screen.getByText('Welcome to the frontier, captain.')
        ).toBeInTheDocument();
      });

      // HUD should still be visible — narrative event is an overlay, not a mode change
      expect(document.querySelector('#game-hud')).toBeTruthy();

      // Dev admin button should still be present (orbit mode indicator)
      expect(document.querySelector('#dev-admin-btn')).toBeTruthy();
    });
  });

  // App moves focus a frame after the view changes; a dialog that opened with
  // the view has already taken it
  describe('Focus when a dialog opens with the view', () => {
    const nextFrame = () =>
      act(() => new Promise((resolve) => requestAnimationFrame(resolve)));

    it('goes to the map after the ship is named: the tutorial box takes none', async () => {
      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );
      fireEvent.click(screen.getByText('New Game'));
      const nameInput = screen.getByPlaceholderText('Enter ship name...');
      fireEvent.change(nameInput, { target: { value: 'Test Ship' } });
      fireEvent.keyDown(nameInput, { key: 'Enter' });
      await screen.findByText('Skip tutorial');

      await nextFrame();
      expect(document.activeElement).toBe(
        document.getElementById('main-content')
      );
    });

    it('stays in the story event that the first dock opens', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );
      await navigateToOrbit();
      await nextFrame();
      fireEvent.click(screen.getByRole('button', { name: 'Dock' }));
      const story = await screen.findByRole('dialog');
      expect(document.querySelector('#station-interface')).toBeTruthy();

      await nextFrame();
      expect(story).toContainElement(document.activeElement);
    });
  });

  describe('System Info Toggle', () => {
    // Sol's id and the first narrative's count are both 0; as equal React keys
    // they left a panel that nothing could close
    it('closes the panel for Sol while the first narrative event is open', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );
      await navigateToOrbit();
      fireEvent.click(screen.getByText('System Info'));
      act(() => {
        showNarrative(game, {
          id: 'test_key_clash',
          category: 'narrative',
          content: {
            speaker: 'chen_barnards',
            text: ['Your berth fee is due.'],
            choices: [{ text: 'Pay up.' }],
          },
        });
      });
      await screen.findByText('Your berth fee is due.');

      fireEvent.click(screen.getByLabelText(/^Close .* panel$/));
      expect(document.querySelector('.system-panel')).toBeNull();
    });

    it('should show SystemPanel when System Info button is clicked', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      // Click the System Info button in HUD
      const systemInfoButton = screen.getByText('System Info');
      fireEvent.click(systemInfoButton);

      // SystemPanel should appear showing the current system
      await waitFor(() => {
        expect(document.querySelector('.system-panel')).toBeTruthy();
      });

      // Should show system details like Spectral Class
      expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
    });

    it('should close SystemPanel when System Info button is clicked again (toggle)', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      // Click System Info to open
      const systemInfoButton = screen.getByText('System Info');
      fireEvent.click(systemInfoButton);

      await waitFor(() => {
        expect(document.querySelector('.system-panel')).toBeTruthy();
      });

      // Click System Info again to close (toggle behavior)
      fireEvent.click(systemInfoButton);

      await waitFor(() => {
        expect(document.querySelector('.system-panel')).toBeFalsy();
      });
    });

    it('should close SystemPanel when close button is clicked', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      // Open system panel
      const systemInfoButton = screen.getByText('System Info');
      fireEvent.click(systemInfoButton);

      await waitFor(() => {
        expect(document.querySelector('.system-panel')).toBeTruthy();
      });

      // Click the close button on the SystemPanel
      const closeButton = screen.getByLabelText(/^Close .* panel$/);
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(document.querySelector('.system-panel')).toBeFalsy();
      });
    });
  });
});
