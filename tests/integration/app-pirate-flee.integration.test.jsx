import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import App from '../../src/App';
import { createRealGame } from '../test-utils.js';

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
  const mockControls = { update: vi.fn(), dispose: vi.fn() };
  const mockScene = {
    background: null,
    fog: null,
    add: vi.fn(),
    traverse: vi.fn(),
  };
  const mockCamera = new THREE.PerspectiveCamera();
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

describe('Pirate Flee Path Integration', () => {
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

  async function navigateToOrbit() {
    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    const shipNameInput = screen.getByPlaceholderText('Rocinante');
    fireEvent.change(shipNameInput, { target: { value: 'Test Ship' } });
    fireEvent.keyDown(shipNameInput, { key: 'Enter' });

    await waitFor(() => {
      expect(document.querySelector('#dev-admin-btn')).toBeTruthy();
    });
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument();
  }

  async function triggerPirateEncounter() {
    const devAdminButton = document.querySelector('#dev-admin-btn');
    fireEvent.click(devAdminButton);

    await waitFor(() => {
      expect(screen.getByText('🏴‍☠️ Pirate')).toBeInTheDocument();
    });

    const pirateButton = screen.getByText('🏴‍☠️ Pirate');
    fireEvent.click(pirateButton);

    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  }

  function chooseFlee() {
    const fleeOption = screen.getByText('Flee');
    fireEvent.click(fleeOption);
  }

  it('should show OutcomePanel after successful flee', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    await triggerPirateEncounter();

    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      success: true,
      description: 'You escaped the pirates!',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
      costs: {},
      rewards: {},
    });

    chooseFlee();

    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });

    expect(screen.getByText('Continue')).toBeInTheDocument();
  });

  it('should show CombatPanel with flee context after failed flee', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    await triggerPirateEncounter();

    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      success: false,
      description: 'The pirates caught up to you!',
      descriptionKey: 'game.combat.evasive.failure',
      descriptionParams: {},
      costs: { hull: 10 },
      rewards: {},
    });

    chooseFlee();

    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    });

    expect(
      screen.getByText('EVASION FAILED — YOU COULD NOT FLEE')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Evasive maneuvers failed. Pirates scored hits on your hull.'
      )
    ).toBeInTheDocument();
    expect(
      screen.queryByText('The pirates caught up to you!')
    ).not.toBeInTheDocument();
  });

  it('should return to orbit when flee resolution throws an error', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    await triggerPirateEncounter();

    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockImplementation(
      () => {
        throw new Error('Combat system failure');
      }
    );

    chooseFlee();

    await waitFor(() => {
      expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
    });

    expect(screen.queryByText('Combat Resolution')).not.toBeInTheDocument();
    expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();

    expect(console.error).toHaveBeenCalledWith(
      'Encounter resolution failed:',
      expect.any(Error)
    );
  });
});
