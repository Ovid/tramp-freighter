import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import App from '../../src/App';
import { createRealGame } from '../test-utils.js';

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
    position: { set: vi.fn() },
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
      sprite: { material: { color: { setHex: vi.fn() } } },
      originalColor: 0xffffff,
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

// Mock animation system
vi.mock('../../src/game/engine/game-animation', () => {
  return {
    JumpAnimationSystem: vi.fn().mockImplementation(() => ({
      isAnimating: false,
      inputLockManager: {
        isInputLocked: vi.fn(() => false),
        lock: vi.fn(),
        unlock: vi.fn(),
      },
      playJumpAnimation: vi.fn(),
    })),
  };
});

/**
 * Integration tests for non-pirate encounter panels in App.jsx
 *
 * Tests that InspectionPanel, MechanicalFailurePanel, and DistressCallPanel
 * render correctly when their encounter type is emitted, and that closing
 * the encounter returns the player to orbit view.
 *
 * Feature: danger-system
 */
describe('Non-Pirate Encounter Integration', () => {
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

  /** Navigate past title screen to orbit mode */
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
  }

  describe('Inspection encounter', () => {
    const inspectionData = {
      type: 'inspection',
      encounter: {
        id: 'insp_test_1',
        severity: 'routine',
        description:
          'Customs officials are conducting a standard cargo inspection.',
        choices: [{ id: 'cooperate', label: 'Cooperate' }],
      },
    };

    it('should render InspectionPanel when inspection encounter is emitted', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      game.startEncounter(inspectionData);

      await waitFor(() => {
        expect(screen.getByText('Customs Inspection')).toBeInTheDocument();
      });

      expect(screen.getByText('Cooperate')).toBeInTheDocument();
      expect(screen.getByText('Attempt Bribery')).toBeInTheDocument();
      expect(screen.getByText('Flee')).toBeInTheDocument();
    });

    it('moves focus to the encounter dialog when the encounter starts', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      game.startEncounter(inspectionData);

      await waitFor(() => {
        // getByRole computes styles across the whole App on every poll,
        // which outlasts waitFor's timeout under full-suite load
        expect(document.activeElement).toBe(
          screen.getByText('Cooperate').closest('button')
        );
      });
    });

    it('should return to orbit after resolving inspection encounter', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      game.startEncounter(inspectionData);

      await waitFor(() => {
        expect(screen.getByText('Customs Inspection')).toBeInTheDocument();
      });

      // Cooperate option resolves through handleEncounterChoice -> chooseEncounterOption
      const cooperateOption = screen.getByText('Cooperate');
      fireEvent.click(cooperateOption);

      // OutcomePanel should appear after resolution
      await waitFor(() => {
        expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
      });

      // Click Continue to return to orbit
      const continueButton = screen.getByText('Continue');
      fireEvent.click(continueButton);

      await waitFor(() => {
        expect(
          screen.queryByText('Customs Inspection')
        ).not.toBeInTheDocument();
        expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();
      });
    });
  });

  it('shows the inspector again on the outcome of an inspection', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    game.startEncounter({
      type: 'inspection',
      encounter: { id: 'insp_test_portrait', severity: 'routine' },
    });

    await waitFor(() => {
      expect(screen.getByText('Customs Inspection')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Cooperate'));

    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });
    expect(
      document.querySelector('#outcome-panel img.portrait')?.getAttribute('src')
    ).toBe('/portraits/encounter/inspection.webp');
  });

  describe('Mechanical failure encounter', () => {
    const hullBreachData = {
      type: 'mechanical_failure',
      encounter: {
        id: 'mech_test_1',
        type: 'hull_breach',
        severity: 'serious',
        choices: [{ id: 'acknowledge', label: 'Acknowledge' }],
      },
    };

    it('should render MechanicalFailurePanel when mechanical failure encounter is emitted', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      game.startEncounter(hullBreachData);

      await waitFor(() => {
        expect(screen.getByText('Mechanical Failure')).toBeInTheDocument();
      });

      expect(screen.getByText('Hull Breach')).toBeInTheDocument();
      expect(screen.getByText('Acknowledge')).toBeInTheDocument();
    });

    // Acknowledge is the panel's only button and sits at its bottom, so a
    // plain focus() scrolls the title and failure description out of view.
    it('focuses Acknowledge without scrolling the panel away from its top', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();
      const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus');

      game.startEncounter(hullBreachData);

      await waitFor(() => {
        expect(document.activeElement).toBe(screen.getByText('Acknowledge'));
      });
      const call = focusSpy.mock.instances.indexOf(
        screen.getByText('Acknowledge')
      );
      expect(focusSpy.mock.calls[call]).toEqual([{ preventScroll: true }]);
    });

    it('should return to orbit when mechanical failure encounter is acknowledged', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      game.startEncounter(hullBreachData);

      await waitFor(() => {
        expect(screen.getByText('Mechanical Failure')).toBeInTheDocument();
      });

      // Hull breach Acknowledge button resolves through encounter resolution
      const acknowledgeButton = screen.getByText('Acknowledge');
      fireEvent.click(acknowledgeButton);

      // OutcomePanel should appear after resolution
      await waitFor(() => {
        expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
      });

      // Click Continue to return to orbit
      const continueButton = screen.getByText('Continue');
      fireEvent.click(continueButton);

      await waitFor(() => {
        expect(
          screen.queryByText('Mechanical Failure')
        ).not.toBeInTheDocument();
        expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();
      });
    });
  });

  describe('Distress call encounter', () => {
    const distressCallData = {
      type: 'distress_call',
      encounter: {
        id: 'dist_test_1',
        type: 'mechanical',
        description: 'A civilian transport is requesting emergency assistance.',
        choices: [{ id: 'respond', label: 'Respond' }],
      },
    };

    it('should render DistressCallPanel when distress call encounter is emitted', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      game.startEncounter(distressCallData);

      await waitFor(() => {
        expect(screen.getByText('Distress Call')).toBeInTheDocument();
      });

      expect(screen.getByText('Respond to Distress Call')).toBeInTheDocument();
      expect(screen.getByText('Ignore the Call')).toBeInTheDocument();
      expect(screen.getByText('Salvage the Wreck')).toBeInTheDocument();
    });

    it('should return to orbit after resolving distress call encounter', async () => {
      render(
        <GameProvider game={game}>
          <App devMode={true} />
        </GameProvider>
      );

      await navigateToOrbit();

      game.startEncounter(distressCallData);

      await waitFor(() => {
        expect(screen.getByText('Distress Call')).toBeInTheDocument();
      });

      // Select "Ignore the Call" then confirm
      const ignoreOption = screen.getByText('Ignore the Call');
      fireEvent.click(ignoreOption);

      // Confirm the choice
      await waitFor(() => {
        expect(screen.getByText('Continue on Course')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Continue on Course'));

      // OutcomePanel should appear after resolution
      await waitFor(() => {
        expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
      });

      // Click Continue to return to orbit
      const continueButton = screen.getByText('Continue');
      fireEvent.click(continueButton);

      await waitFor(() => {
        expect(screen.queryByText('Distress Call')).not.toBeInTheDocument();
        expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();
      });
    });
  });
});
