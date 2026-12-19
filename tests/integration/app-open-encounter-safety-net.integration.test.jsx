import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { NotificationProvider } from '../../src/context/NotificationContext.jsx';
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
 * Pins what the player sees across the encounter flow, through App only, so
 * it holds whichever layer owns the open encounter.
 *
 * Feature: danger-system, open encounter
 */
describe('Open encounter safety net', () => {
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
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function renderApp() {
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App devMode={true} />
        </NotificationProvider>
      </GameProvider>
    );
  }

  async function navigateToOrbit() {
    fireEvent.click(screen.getByText('New Game'));
    const input = screen.getByPlaceholderText('Enter ship name...');
    fireEvent.change(input, { target: { value: 'Test Ship' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => {
      expect(document.querySelector('#dev-admin-btn')).toBeTruthy();
    });
  }

  async function triggerPirate() {
    fireEvent.click(document.querySelector('#dev-admin-btn'));
    await waitFor(() => {
      expect(screen.getByText('🏴‍☠️ Pirate')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('🏴‍☠️ Pirate'));
    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
  }

  it('a failed counter-proposal shows the outcome, then a stronger pirate with Negotiate disabled', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();
    // A new game's hold draws a weak crew, as it would after a jump
    expect(screen.getByText('Weak')).toBeInTheDocument();

    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockReturnValue({
      escalate: true,
      success: false,
      description: 'The pirates are done talking!',
      descriptionKey: 'game.negotiation.counterFailed',
      descriptionParams: {},
    });

    fireEvent.click(screen.getByText('Negotiate'));
    fireEvent.click(screen.getByText('Confirm Negotiate'));
    await waitFor(() => {
      expect(screen.getByText('Negotiation')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Counter-Proposal'));
    fireEvent.click(
      screen.getByText('Say: "How about something more reasonable?"')
    );

    await waitFor(() => {
      expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Continue'));

    await waitFor(() => {
      expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
    });
    expect(screen.getByText('Moderate')).toBeInTheDocument();
    expect(
      screen.getByText('Negotiate').closest('.tactical-option')
    ).toBeDisabled();
  });

  it('a failed flee costs hull and shows the combat screen', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();
    const hullBefore = game.getShip().hull;

    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      success: false,
      description: 'The pirates caught up to you!',
      descriptionKey: 'game.combat.evasive.failure',
      descriptionParams: {},
      costs: { hull: 10 },
      rewards: {},
    });

    fireEvent.click(screen.getByText('Flee'));
    fireEvent.click(screen.getByText('Confirm Flee'));

    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    });
    expect(game.getShip().hull).toBe(hullBefore - 10);
  });

  it('a resolver that throws shows the notice and returns to orbit', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();

    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockImplementation(
      () => {
        throw new Error('negotiation failure');
      }
    );

    fireEvent.click(screen.getByText('Surrender'));
    fireEvent.click(screen.getByText('Confirm Surrender'));

    await waitFor(() => {
      expect(
        screen.getByText(/Something went wrong with this encounter/)
      ).toBeInTheDocument();
    });
    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
    expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();
  });

  it('a dev-panel pirate is an open encounter in the game', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();
    expect(game.getOpenEncounter()?.encounter.type).toBe('pirate');
  });

  it('the dev-panel triggers are disabled while an encounter is open', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();

    if (!screen.queryByText('🏴‍☠️ Pirate')) {
      fireEvent.click(document.querySelector('#dev-admin-btn'));
    }
    await waitFor(() => {
      expect(screen.getByText('🏴‍☠️ Pirate')).toBeDisabled();
    });
    expect(screen.getByText('🔍 Inspection')).toBeDisabled();
    expect(screen.getByText('🆘 Distress Call')).toBeDisabled();
  });

  it('a refused choice says why and keeps the player on the choice screen', async () => {
    renderApp();
    await navigateToOrbit();
    fireEvent.click(document.querySelector('#dev-admin-btn'));
    await waitFor(() => {
      expect(screen.getByText('🔍 Inspection')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('🔍 Inspection'));
    await waitFor(() => {
      expect(screen.getByText('Customs Inspection')).toBeInTheDocument();
    });
    const apply = vi.spyOn(game.outcomeManager, 'apply');
    vi.spyOn(game.inspectionManager, 'resolveInspection').mockReturnValue({
      refused: true,
      reason: 'Not enough credits for the bribe',
    });

    fireEvent.click(screen.getByText('Cooperate'));

    await waitFor(() => {
      expect(
        screen.getByText(/Not enough credits for the bribe/)
      ).toBeInTheDocument();
    });
    expect(screen.getByText('Customs Inspection')).toBeInTheDocument();
    expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();
    expect(apply).not.toHaveBeenCalled();
  });

  it('a failed flee line does not carry over to the next pirate', async () => {
    renderApp();
    await navigateToOrbit();
    await triggerPirate();
    vi.spyOn(game.combatManager, 'resolveCombatChoice')
      .mockReturnValueOnce({
        success: false,
        description: 'The pirates caught up to you!',
        descriptionKey: 'game.combat.evasive.failure',
        descriptionParams: {},
        costs: { hull: 5 },
        rewards: {},
      })
      .mockImplementationOnce(() => {
        throw new Error('Combat engine failure');
      });

    fireEvent.click(screen.getByText('Flee'));
    fireEvent.click(screen.getByText('Confirm Flee'));
    await waitFor(() => {
      expect(
        screen.getByText(
          'Evasive maneuvers failed. Pirates scored hits on your hull.'
        )
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Return Fire'));
    fireEvent.click(screen.getByText('Execute Return Fire'));
    await waitFor(() => {
      expect(screen.queryByText('Combat Resolution')).not.toBeInTheDocument();
    });

    await triggerPirate();
    fireEvent.click(screen.getByText('Fight'));
    fireEvent.click(screen.getByText('Confirm Fight'));
    await waitFor(() => {
      expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
    });
    expect(
      screen.queryByText(
        'Evasive maneuvers failed. Pirates scored hits on your hull.'
      )
    ).not.toBeInTheDocument();
  });

  it('a panel that throws while rendering ends in orbit with no encounter open, and says so', async () => {
    renderApp();
    await navigateToOrbit();
    vi.spyOn(game, 'getCombatOdds').mockImplementation(() => {
      throw new Error('render failure');
    });

    fireEvent.click(document.querySelector('#dev-admin-btn'));
    await waitFor(() => {
      expect(screen.getByText('🏴‍☠️ Pirate')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('🏴‍☠️ Pirate'));

    await waitFor(() => {
      expect(
        screen.getByText(/Something went wrong with this encounter/)
      ).toBeInTheDocument();
    });
    expect(game.getOpenEncounter()).toBeNull();
    expect(screen.queryByText('Pirate Encounter')).not.toBeInTheDocument();
  });
});
