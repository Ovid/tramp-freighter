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

describe('Combat and Negotiation Resolution Paths', () => {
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

  function navigateToCombat() {
    fireEvent.click(screen.getByText('Fight'));
  }

  function navigateToNegotiation() {
    fireEvent.click(screen.getByText('Negotiate'));
  }

  it('should resolve combat choice and show OutcomePanel after Return Fire', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    await triggerPirateEncounter();

    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      success: true,
      description: 'You drove off the pirates!',
      descriptionKey: 'game.combat.returnFire.success',
      descriptionParams: {},
      costs: { hull: 10 },
      rewards: { factionRep: { outlaws: 5 } },
    });

    navigateToCombat();

    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Return Fire'));

    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });

    expect(game.combatManager.resolveCombatChoice).toHaveBeenCalledWith(
      expect.any(Object),
      'return_fire',
      'combat'
    );

    expect(screen.getByText('Continue')).toBeInTheDocument();
  });

  it('should map negotiation flee to evasive via resolveCombatChoice', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    await triggerPirateEncounter();

    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      success: true,
      description: 'You broke off negotiations and escaped!',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
      costs: { fuel: 15 },
      rewards: {},
    });

    navigateToNegotiation();

    await waitFor(() => {
      expect(screen.getByText('Negotiation')).toBeInTheDocument();
    });

    const closeBtn = document.querySelector('#negotiation-panel .close-btn');
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });

    // Combat has no 'flee', so the close button's choice maps to 'evasive'
    expect(game.combatManager.resolveCombatChoice).toHaveBeenCalledWith(
      expect.any(Object),
      'evasive',
      'negotiation'
    );
  });

  it('should call resolveNegotiation for counter-proposal choice', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    await triggerPirateEncounter();

    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockReturnValue({
      success: true,
      description: 'The pirates accepted your counter-proposal.',
      descriptionKey: 'game.negotiation.counterCargo',
      descriptionParams: {},
      costs: { cargoPercent: 10 },
      rewards: {},
    });

    navigateToNegotiation();

    await waitFor(() => {
      expect(screen.getByText('Negotiation')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Counter-Proposal'));

    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });

    expect(game.negotiationManager.resolveNegotiation).toHaveBeenCalledWith(
      expect.any(Object),
      'counter_proposal'
    );
  });

  it('should escalate to combat when negotiation returns escalate: true', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    await triggerPirateEncounter();

    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockReturnValue({
      escalate: true,
      success: false,
      description: 'The pirates are done talking!',
      descriptionKey: 'game.negotiation.counterFailed',
      descriptionParams: {},
      costs: {},
      rewards: {},
    });

    navigateToNegotiation();

    await waitFor(() => {
      expect(screen.getByText('Negotiation')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Counter-Proposal'));

    // The failed counter-proposal shows its outcome before the escalated pirate
    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Continue'));

    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });

    const negotiateOption = screen
      .getByText('Negotiate')
      .closest('.tactical-option');
    expect(negotiateOption).toBeDisabled();

    expect(screen.getByText("They're done talking.")).toBeInTheDocument();
  });

  it('should return to orbit when encounter resolution throws an error', async () => {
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

    navigateToCombat();

    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Return Fire'));

    await waitFor(() => {
      expect(screen.queryByText('Combat Resolution')).not.toBeInTheDocument();
    });

    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
    expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();

    expect(console.error).toHaveBeenCalledWith(
      'Encounter resolution failed:',
      expect.any(Error)
    );
  });
});
