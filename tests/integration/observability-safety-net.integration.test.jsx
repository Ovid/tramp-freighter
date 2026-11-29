import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  waitFor,
  fireEvent,
  cleanup,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { NotificationProvider } from '../../src/context/NotificationContext';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import App from '../../src/App';

const sceneControl = vi.hoisted(() => ({ fail: false }));

// jsdom has no WebGL; the flag lets one test make scene init fail
vi.mock('../../src/game/engine/scene', () => {
  const mockStars = [
    {
      data: { id: 1 },
      position: { x: 0, y: 0, z: 0 },
      sprite: { material: { color: { setHex: vi.fn() } } },
      originalColor: 0xffffff,
    },
  ];
  return {
    initScene: vi.fn(() => {
      if (sceneControl.fail) {
        throw new Error('WebGL context unavailable');
      }
      return {
        scene: { background: null, fog: null, add: vi.fn(), traverse: vi.fn() },
        camera: {
          aspect: 1,
          position: { set: vi.fn() },
          lookAt: vi.fn(),
          updateProjectionMatrix: vi.fn(),
        },
        renderer: {
          domElement: document.createElement('canvas'),
          setSize: vi.fn(),
          setPixelRatio: vi.fn(),
          render: vi.fn(),
          dispose: vi.fn(),
        },
        controls: { update: vi.fn() },
        lights: {
          ambientLight: {},
          directionalLight: {
            position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
          },
        },
        stars: mockStars,
        sectorBoundary: { visible: true },
      };
    }),
    onWindowResize: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    toggleBoundary: vi.fn(() => true),
  };
});

vi.mock('../../src/game/engine/game-animation', () => ({
  JumpAnimationSystem: vi.fn().mockImplementation(() => ({
    isAnimating: false,
    inputLockManager: {
      isInputLocked: vi.fn(() => false),
      lock: vi.fn(),
      unlock: vi.fn(),
    },
    playJumpAnimation: vi.fn(),
  })),
}));

// Pins what the player sees when the star map cannot start or a save
// write fails, so logging changes on those paths keep the same UI.
describe('Observability safety net', () => {
  let game;
  let storage;
  let writesFail;

  beforeEach(() => {
    sceneControl.fail = false;
    storage = {};
    writesFail = false;
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((k) => storage[k] ?? null),
      setItem: vi.fn((k, v) => {
        if (writesFail) throw new Error('QuotaExceededError');
        storage[k] = v;
      }),
      removeItem: vi.fn((k) => delete storage[k]),
      clear: vi.fn(() => (storage = {})),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});

    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function renderApp() {
    return render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </GameProvider>
    );
  }

  async function startNewGame() {
    fireEvent.click(screen.getByText('New Game'));
    const input = screen.getByPlaceholderText('Enter ship name...');
    fireEvent.change(input, { target: { value: 'Test Ship' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() =>
      expect(screen.getByRole('navigation', { name: 'Game HUD' })).toBeTruthy()
    );
  }

  it('a star map that fails to initialise shows the error fallback while the HUD keeps working', async () => {
    sceneControl.fail = true;
    renderApp();
    await startNewGame();

    await waitFor(() =>
      expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    );
    // Only the star map's own boundary tripped, not the app-level one
    expect(screen.getAllByText('Something went wrong')).toHaveLength(1);
    expect(screen.getByText(/WebGL context unavailable/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reload Application' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Game HUD' })
    ).toBeInTheDocument();
  });

  it('a save write that fails tells the player progress may be lost', async () => {
    renderApp();
    await startNewGame();

    writesFail = true;
    game.updateShipName('Doomed Write');
    game.flushSave();

    const notice = await screen.findByText(
      /Save failed — game progress may be lost/
    );
    expect(notice.closest('.notification')).toHaveClass('notification-error');
  });
});
