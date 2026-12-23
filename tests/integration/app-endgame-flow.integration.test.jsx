import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { ENDGAME_CONFIG } from '../../src/game/constants/narrative.js';
import App from '../../src/App';
import { createRealGame } from '../test-utils.js';
import { CREDITS_CONFIG } from '../../src/components/ui-config.js';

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
 * Integration tests for endgame flows
 *
 * Tests the complete Pavonis Run → Epilogue → PostCreditsStation → Title flow,
 * plus cancel and dev epilogue preview paths.
 *
 * Feature: endgame
 */
// Each test renders the whole app and plays through the real endgame screens.
// Role queries there are slow (jsdom styles each element against every CSS
// module), so the slowest test takes up to ~18 s when the full suite shares
// the CPU
describe('Endgame Flow Integration', { timeout: 30000 }, () => {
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

    // jsdom has no Web Animations; the credits scroll with one
    Element.prototype.animate = vi.fn(() => ({
      onfinish: null,
      cancel: vi.fn(),
    }));

    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Helper: navigate past title screen to orbit mode */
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

  const pavonisRun = () => document.querySelector('#pavonis-run');
  const epilogue = () => screen.queryByRole('heading', { name: 'EPILOGUE' });
  const postCredits = () => screen.queryByRole('heading', { name: /Colony$/ });

  /** Confirms the run and reads every beat through to arrival */
  async function completeRun() {
    fireEvent.click(await screen.findByText("YES, I'M READY"));
    while (!screen.queryByText('Arrive at Delta Pavonis')) {
      fireEvent.click(screen.getByText('Continue'));
    }
    fireEvent.click(screen.getByText('Arrive at Delta Pavonis'));
  }

  /** Reads the epilogue, sits through the fade to the credits, and skips them */
  async function finishCredits() {
    await waitFor(() => expect(epilogue()).toBeInTheDocument());
    fireEvent.click(screen.getByText('Continue'));
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      fireEvent.click(screen.getByText('Credits'));
      act(() => {
        vi.advanceTimersByTime(
          CREDITS_CONFIG.FADE_OUT_MS + CREDITS_CONFIG.FADE_HOLD_MS
        );
      });
    } finally {
      vi.useRealTimers();
    }
    fireEvent.click(
      await screen.findByRole('button', { name: 'Skip credits' })
    );
  }

  it('resets Yumi interaction counter when the credits finish', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    game.npcManager.ensureNPCState('yumi_delta_pavonis').interactions = 5;

    game.emit(EVENT_NAMES.PAVONIS_RUN_TRIGGERED, true);
    await waitFor(() => {
      expect(pavonisRun()).toBeInTheDocument();
    });
    await completeRun();
    await waitFor(() => {
      expect(epilogue()).toBeInTheDocument();
    });

    await finishCredits();
    await waitFor(() => {
      expect(postCredits()).toBeInTheDocument();
    });

    expect(
      game.npcManager.ensureNPCState('yumi_delta_pavonis').interactions
    ).toBe(0);
  });

  // The gear sits over the credits' Skip button
  it('hides the dev admin gear during the credits', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    game.startPavonisRun();
    await completeRun();
    await waitFor(() => expect(epilogue()).toBeInTheDocument());

    expect(document.querySelector('#dev-admin-btn')).toBeNull();
  });

  it('saves the post-credits flag when the credits finish', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    game.startPavonisRun();
    await completeRun();
    await finishCredits();
    await waitFor(() => expect(postCredits()).toBeInTheDocument());

    game.saveLoadManager.flushSave();
    const lastWrite = localStorage.setItem.mock.calls.at(-1);
    expect(
      JSON.parse(lastWrite[1]).world.narrativeEvents.flags.post_credits
    ).toBe(true);
  });

  it('should complete the full Pavonis Run → Epilogue → PostCreditsStation → Title flow', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    // Emit PAVONIS_RUN_TRIGGERED to start the endgame sequence
    game.emit(EVENT_NAMES.PAVONIS_RUN_TRIGGERED, true);

    // PavonisRun should render
    await waitFor(() => {
      expect(pavonisRun()).toBeInTheDocument();
    });

    // Complete the Pavonis Run → should transition to Epilogue
    await completeRun();

    await waitFor(() => {
      expect(epilogue()).toBeInTheDocument();
    });

    // Verify markVictory was called
    expect(game.getState().meta.victory).toBe(true);

    // Complete credits → should transition to STATION with postCredits=true
    await finishCredits();

    await waitFor(() => {
      expect(postCredits()).toBeInTheDocument();
    });

    // Verify narrative flag was set
    expect(game.getNarrativeFlags()?.post_credits).toBe(true);

    // Return to title
    fireEvent.click(screen.getByText('Return to Title'));

    await waitFor(() => {
      expect(screen.getByText('New Game')).toBeInTheDocument();
    });

    // PostCreditsStation should be gone
    expect(postCredits()).not.toBeInTheDocument();
  });

  it('should return to station when Pavonis Run is cancelled', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    // Dock first so we can verify station renders after cancel
    game.dock();

    // Emit PAVONIS_RUN_TRIGGERED
    game.emit(EVENT_NAMES.PAVONIS_RUN_TRIGGERED, true);

    await waitFor(() => {
      expect(pavonisRun()).toBeInTheDocument();
    });

    // Cancel the run → should go to STATION mode
    fireEvent.click(screen.getByText('NOT YET'));

    // PavonisRun should be gone, and since postCredits is false, StationMenu shows
    await waitFor(() => {
      expect(pavonisRun()).not.toBeInTheDocument();
    });

    // Should not show PostCreditsStation (postCredits is false)
    expect(postCredits()).not.toBeInTheDocument();
  });

  it('an epilogue preview from the docked map ends at the colony, not the map', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    fireEvent.click(screen.getByRole('button', { name: 'Dock' }));
    fireEvent.click(await screen.findByText('Star map'));
    await screen.findByText('Back to station');
    fireEvent.click(screen.getByRole('button', { name: 'System Info' }));
    expect(document.querySelector('.system-panel')).toBeTruthy();

    act(() => {
      game.emit(EVENT_NAMES.EPILOGUE_PREVIEW_TRIGGERED, 1);
    });
    await finishCredits();

    await waitFor(() => expect(postCredits()).toBeInTheDocument());
    expect(screen.queryByText('Back to station')).toBeNull();
    expect(document.querySelector('.system-panel')).toBeNull();
  });

  // The colony fills a phone's screen, so the map's buttons would be tab stops
  // nobody can see
  it("leaves the map toolbar out behind a phone's colony", async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );
    await navigateToOrbit();
    expect(document.querySelector('[role="toolbar"]')).toBeTruthy();

    act(() => game.enterPostCredits());
    await waitFor(() => expect(postCredits()).toBeInTheDocument());
    expect(document.querySelector('[role="toolbar"]')).toBeNull();
    vi.unstubAllGlobals();
  });

  // UAT: Tanaka's dialogue was open when "Let's fly." started the run, and
  // it reappeared over the post-credits colony, offering the run again.
  it('does not carry a station or system panel open at launch into the post-credits station', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    // Docking hides this panel but keeps the selection for the Star map
    fireEvent.click(screen.getByRole('button', { name: 'System Info' }));
    expect(document.querySelector('.system-panel')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Dock' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Trade' }));
    await waitFor(() => {
      expect(document.querySelector('#trade-panel')).toBeTruthy();
    });

    game.startPavonisRun();
    await waitFor(() => {
      expect(pavonisRun()).toBeInTheDocument();
    });
    expect(document.querySelector('.system-panel')).toBeNull();
    await completeRun();
    await finishCredits();

    await waitFor(() => {
      expect(postCredits()).toBeInTheDocument();
    });
    expect(document.querySelector('#trade-panel')).toBeNull();
    expect(document.querySelector('.system-panel')).toBeNull();
  });

  it('does not carry a post-credits panel back through the title screen', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    game.startPavonisRun();
    await completeRun();
    await finishCredits();
    await waitFor(() => expect(postCredits()).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Yumi Tanaka/ }));
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Close dialogue' })
      ).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'System Info' }));
    expect(document.querySelector('.system-panel')).toBeTruthy();

    fireEvent.click(screen.getByText('Return to Title'));
    await navigateToOrbit();
    expect(document.querySelector('.system-panel')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Dock' }));
    await screen.findByRole('button', { name: 'Trade' });
    expect(screen.queryByRole('button', { name: 'Close dialogue' })).toBeNull();
  });

  it('should restart the Pavonis Run after the player cancels once', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();
    game.dock();

    game.startPavonisRun();
    await waitFor(() => {
      expect(pavonisRun()).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('NOT YET'));
    await waitFor(() => {
      expect(pavonisRun()).not.toBeInTheDocument();
    });

    // Choosing "Let's fly." again must reopen the Point of No Return screen
    game.startPavonisRun();
    await waitFor(() => {
      expect(pavonisRun()).toBeInTheDocument();
    });
  });

  it('should show Epilogue directly when EPILOGUE_PREVIEW_TRIGGERED is emitted', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    const markVictorySpy = vi.spyOn(game, 'markVictory');

    // Emit EPILOGUE_PREVIEW_TRIGGERED (dev shortcut, skips Pavonis Run)
    game.emit(EVENT_NAMES.EPILOGUE_PREVIEW_TRIGGERED, true);

    // Epilogue should render directly (no PavonisRun)
    await waitFor(() => {
      expect(epilogue()).toBeInTheDocument();
    });

    expect(pavonisRun()).not.toBeInTheDocument();

    expect(markVictorySpy).toHaveBeenCalled();
    expect(game.getState().player.currentSystem).toBe(
      ENDGAME_CONFIG.DELTA_PAVONIS_ID
    );
  });

  it('should not let a jump encounter hijack the dev Epilogue preview', async () => {
    render(
      <GameProvider game={game}>
        <App devMode={true} />
      </GameProvider>
    );

    await navigateToOrbit();

    game.eventEngineManager.registerEvent({
      id: 'test_danger_jump_preview',
      type: 'jump',
      category: 'danger',
      trigger: { system: null, condition: null, chance: 1.0 },
      once: false,
      cooldown: 0,
      priority: 999,
      encounter: { generator: 'pirate' },
    });
    const emitSpy = vi.spyOn(game, 'emit');

    game.emit(EVENT_NAMES.EPILOGUE_PREVIEW_TRIGGERED, true);

    await waitFor(() => {
      expect(epilogue()).toBeInTheDocument();
    });
    const encounters = emitSpy.mock.calls.filter(
      ([event]) => event === EVENT_NAMES.ENCOUNTER_TRIGGERED
    );
    expect(encounters).toHaveLength(0);
  });
});
