import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import App from '../../src/App';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { GameProvider } from '../../src/context/GameContext';
import { initScene } from '../../src/game/engine/scene';

const ALPHA_CENTAURI_ID = 1;

// WebGL has no jsdom equivalent, so the scene is a stand-in with real sprites
vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const THREE = await import('three');
  const star = (id) => ({
    data: { id },
    position: new THREE.Vector3(),
    sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
    label: new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(document.createElement('canvas')),
      })
    ),
    originalColor: 0xffffff,
    visualProperties: { radius: 1 },
  });
  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => ({
      scene: new THREE.Scene(),
      camera: new THREE.PerspectiveCamera(),
      renderer: {
        domElement: document.createElement('canvas'),
        render: vi.fn(),
        dispose: vi.fn(),
      },
      controls: { update: vi.fn() },
      lights: {},
      stars: [star(0), star(1)],
      sectorBoundary: { visible: true },
    })),
    onWindowResize: vi.fn(),
  };
});

// The docked screen covers the window, star map included. A jump is planned on the map, so the player can look at it without
// undocking; "looking at the map" is interface state and ends with the dock.
// A new game, naming, and a first dock: slow under the coverage run
const SLOW_TEST_MS = 30_000;

describe('Star map while docked', () => {
  let game;

  beforeEach(() => {
    localStorage.clear();
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  async function dock() {
    game.initNewGame();
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByText('Skip tutorial'));
    fireEvent.click(await screen.findByText('Dock'));
    await screen.findByRole('button', { name: 'Undock' });
    // The first dock's story panel hides the station from assistive
    // technology, and so from role queries, until it is dismissed
    fireEvent.click(await screen.findByText('Time to get to work.'));
  }

  // The settings stay on screen over the station, so Find Star works there
  function findStar(name) {
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    fireEvent.click(screen.getByRole('combobox', { name: 'Find star system' }));
    fireEvent.click(screen.getByRole('option', { name }));
  }

  it(
    'shows the map without undocking, and comes back',
    async () => {
      await dock();
      const controls = document.getElementById('camera-controls');
      expect(controls).toHaveClass('over-station');

      fireEvent.click(screen.getByRole('button', { name: 'Star map' }));
      const back = await screen.findByRole('button', {
        name: 'Back to station',
      });
      expect(controls).not.toHaveClass('over-station');
      expect(document.getElementById('station-interface')).toBeNull();
      expect(game.getPlayer().docked).toBe(true);

      fireEvent.click(back);
      await screen.findByRole('button', { name: 'Undock' });
      expect(
        screen.queryByRole('button', { name: 'Back to station' })
      ).toBeNull();
    },
    SLOW_TEST_MS
  );

  // A jump from the map undocks the ship without passing through the
  // station's Undock button
  it(
    'the next dock shows the station, not the map',
    async () => {
      await dock();
      fireEvent.click(screen.getByRole('button', { name: 'Star map' }));
      await screen.findByRole('button', { name: 'Back to station' });

      act(() => {
        game.undock();
      });
      expect(
        screen.queryByRole('button', { name: 'Back to station' })
      ).toBeNull();

      fireEvent.click(screen.getByText('Dock'));
      await screen.findByRole('button', { name: 'Undock' });
    },
    SLOW_TEST_MS
  );

  // The docked screen covers the map, so the system panel has nowhere to
  // show: the button would do nothing and leave a selection behind
  it(
    'System Info opens the map with the system panel',
    async () => {
      await dock();

      fireEvent.click(screen.getByText('System Info'));
      await screen.findByRole('button', { name: 'Back to station' });
      expect(screen.getByText('Spectral Class:')).toBeInTheDocument();

      // The panel's own Escape handler needs focus inside it
      await act(() => new Promise((r) => requestAnimationFrame(r)));
      expect(document.activeElement).toBe(
        screen.getByRole('heading', { name: 'Sol' })
      );
      fireEvent.keyDown(document.activeElement, { key: 'Escape' });
      expect(screen.queryByText('Spectral Class:')).toBeNull();
    },
    SLOW_TEST_MS
  );

  // The focused button leaves the page both ways, which would drop a
  // keyboard or screen-reader user at the top of the document
  it(
    'moves focus to the map, and back to the station name',
    async () => {
      await dock();

      fireEvent.click(screen.getByRole('button', { name: 'Star map' }));
      await waitFor(() =>
        expect(document.activeElement).toBe(
          document.getElementById('main-content')
        )
      );

      fireEvent.click(screen.getByRole('button', { name: 'Back to station' }));
      await waitFor(() =>
        expect(document.activeElement).toBe(
          document.querySelector('#station-interface h2')
        )
      );
    },
    SLOW_TEST_MS
  );

  it(
    'Find Star on the docked screen opens the map with that star',
    async () => {
      await dock();

      findStar(/Alpha Centauri/);

      await screen.findByRole('button', { name: 'Back to station' });
      expect(
        screen.getByRole('heading', { name: 'Alpha Centauri' })
      ).toBeInTheDocument();
    },
    SLOW_TEST_MS
  );

  // The map looks like orbit, so Dock there reads as the way to the station
  it(
    "the HUD's Dock button on the map goes back to the station",
    async () => {
      await dock();
      fireEvent.click(screen.getByRole('button', { name: 'Star map' }));
      await screen.findByRole('button', { name: 'Back to station' });

      fireEvent.click(screen.getByText('Dock'));

      await screen.findByRole('button', { name: 'Undock' });
      expect(game.getPlayer().docked).toBe(true);
    },
    SLOW_TEST_MS
  );

  it.each([
    [
      "the station's Undock",
      () => screen.getByRole('button', { name: 'Undock' }),
    ],
    ["the HUD's Dock", () => screen.getByText('Dock')],
  ])(
    '%s clears the star picked on the map',
    async (_name, undockButton) => {
      await dock();
      findStar(/Alpha Centauri/);
      fireEvent.click(
        await screen.findByRole('button', { name: 'Back to station' })
      );
      const star = initScene.mock.results
        .at(-1)
        .value.stars.find((s) => s.data.id === ALPHA_CENTAURI_ID);
      expect(star.selectionRing.visible).toBe(true);

      await screen.findByRole('button', { name: 'Undock' });
      fireEvent.click(undockButton());

      expect(game.getPlayer().docked).toBe(false);
      expect(star.selectionRing.visible).toBe(false);
      expect(
        screen.queryByRole('heading', { name: 'Alpha Centauri' })
      ).toBeNull();
    },
    SLOW_TEST_MS
  );
});
