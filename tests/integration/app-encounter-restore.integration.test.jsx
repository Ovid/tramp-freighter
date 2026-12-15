import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { NavigationSystem } from '../../src/game/game-navigation';
import { SAVE_KEY } from '../../src/game/save-format.js';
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
 * Feature: open encounter, Decisions 1 and 6 (reload returns to the screen, no toast)
 */
const PIRATE = {
  type: 'pirate',
  encounter: {
    id: 'p1',
    type: 'pirate',
    systemId: 0,
    threatLevel: 'moderate',
    demandPercent: 20,
  },
};

describe('Continue restores an open encounter', () => {
  let game;
  let savedState;

  function saveWith(openEncounter) {
    const state = createRealGame().getState();
    savedState = JSON.stringify({
      ...state,
      world: { ...state.world, openEncounter },
    });
  }

  async function continueGame() {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );
    await waitFor(() => {
      expect(screen.getByText('Continue Game')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Continue Game'));
  }

  beforeEach(() => {
    savedState = null;
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => (key === SAVE_KEY ? savedState : null)),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('Continue returns to an open pirate encounter', async () => {
    saveWith({ encounter: PIRATE, phase: 'initial', escalated: false });
    await continueGame();
    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  });

  it('an escalated pirate comes back stronger with Negotiate disabled', async () => {
    saveWith({
      encounter: {
        ...PIRATE,
        encounter: { ...PIRATE.encounter, threatLevel: 'strong' },
      },
      phase: 'initial',
      escalated: true,
    });
    await continueGame();
    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
    expect(screen.getByText('Strong')).toBeInTheDocument();
    expect(
      screen.getByText('Negotiate').closest('.tactical-option')
    ).toBeDisabled();
  });

  it('a reload in combat returns to the combat screen', async () => {
    saveWith({ encounter: PIRATE, phase: 'combat', escalated: false });
    await continueGame();
    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    });
  });

  it('a reload during an inspection returns to the inspection', async () => {
    saveWith({
      encounter: {
        type: 'inspection',
        encounter: {
          id: 'i',
          type: 'inspection',
          systemId: 0,
          severity: 'routine',
        },
      },
      phase: 'initial',
      escalated: false,
    });
    await continueGame();
    await waitFor(() => {
      expect(screen.getByText('Customs Inspection')).toBeInTheDocument();
    });
  });

  it('a save with no open encounter lands in orbit', async () => {
    saveWith(null);
    await continueGame();
    await waitFor(() => {
      expect(document.querySelector('#dev-admin-btn')).toBeTruthy();
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  // A star clicked on the map mid-encounter would open it beside the
  // encounter panel; the jump it offers is refused anyway
  it('hides the system panel while an encounter is open', async () => {
    saveWith(null);
    await continueGame();
    await waitFor(() => {
      expect(screen.getByText('System Info')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('System Info'));
    expect(screen.getByRole('region', { name: 'Sol' })).toBeInTheDocument();

    act(() => {
      game.startEncounter(PIRATE);
    });
    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
    expect(screen.queryByRole('region', { name: 'Sol' })).toBeNull();
  });
});
