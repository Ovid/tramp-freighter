import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import App from '../../src/App';
import { DOUBLE_CLICK_MS } from '../../src/components/ui-config.js';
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
  const mockControls = { update: vi.fn() };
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

describe('Two-Step Encounter Flow', () => {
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
    const shipNameInput = screen.getByPlaceholderText('Enter ship name...');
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
    fireEvent.click(screen.getByText('🏴‍☠️ Pirate'));
    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  }

  it('should show CombatPanel when player chooses Fight', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    await triggerPirateEncounter();

    // Click Fight option
    fireEvent.click(screen.getByText('Fight'));

    // Should now see CombatPanel with its 4 options
    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
      expect(screen.getByText('Evasive Maneuvers')).toBeInTheDocument();
      expect(screen.getByText('Return Fire')).toBeInTheDocument();
      expect(screen.getByText('Dump Cargo')).toBeInTheDocument();
      expect(screen.getByText('Distress Call')).toBeInTheDocument();
    });
  });

  it('should show NegotiationPanel when player chooses Negotiate', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    await triggerPirateEncounter();

    // Click Negotiate option
    fireEvent.click(screen.getByText('Negotiate'));

    // Should now see NegotiationPanel
    await waitFor(() => {
      expect(screen.getByText('Negotiation')).toBeInTheDocument();
      expect(screen.getByText('Counter-Proposal')).toBeInTheDocument();
      expect(screen.getByText('Accept Demand')).toBeInTheDocument();
    });
  });

  it('should resolve immediately when player chooses Surrender', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    await triggerPirateEncounter();

    // Click Surrender option
    fireEvent.click(screen.getByText('Surrender'));

    // Should go directly to OutcomePanel (not NegotiationPanel)
    await waitFor(() => {
      expect(screen.queryByText('Negotiation')).not.toBeInTheDocument();
      // OutcomePanel should be visible
      expect(screen.getByText('Continue')).toBeInTheDocument();
    });
  });

  // fireEvent.click has detail 0, which the guard takes for the keyboard
  function pointerClick(text, timeStamp) {
    const event = new MouseEvent('click', { bubbles: true, detail: 1 });
    Object.defineProperty(event, 'timeStamp', { value: timeStamp });
    fireEvent(screen.getByText(text), event);
  }

  async function openPirates() {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );
    await navigateToOrbit();
    await triggerPirateEncounter();
  }

  it('ignores a pointer click that lands as the encounter opens', async () => {
    await openPirates();

    // Before the panel was there, as the second half of a double-click on
    // Proceed is when the jump has no animation. Not 0, which React replaces
    // with Date.now().
    pointerClick('Fight', 1);

    expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    expect(screen.queryByText('Combat Resolution')).toBeNull();
  });

  it('a double-click makes one choice, on each screen of a fight', async () => {
    await openPirates();
    const start = performance.now() + DOUBLE_CLICK_MS;

    pointerClick('Fight', start);
    expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    pointerClick('Return Fire', start + 1);
    expect(screen.queryByText('Encounter Outcome')).toBeNull();

    pointerClick('Return Fire', start + DOUBLE_CLICK_MS);
    expect(await screen.findByText('Encounter Outcome')).toBeInTheDocument();
    pointerClick('Continue', start + DOUBLE_CLICK_MS + 1);
    expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
  });
});
