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
      controls: { update: vi.fn(), dispose: vi.fn() },
      lights: {},
      stars: [star(0), star(1)],
      sectorBoundary: { visible: true },
    })),
    onWindowResize: vi.fn(),
  };
});

// The docked screen covers the window, star map included. A jump is planned on
// the map, so the player can look at it without undocking; "looking at the
// map" is interface state and ends with the dock.

// Not role queries: each one computes styles across the whole App, which took
// nearly all of these tests' time
const BUTTON = { selector: 'button' };
const HEADING = { selector: 'h1, h2, h3' };
const getButton = (name) => screen.getByText(name, BUTTON);
const findButton = (name) => screen.findByText(name, BUTTON);
const queryButton = (name) => screen.queryByText(name, BUTTON);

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
    await findButton('Undock');
    // The first dock's story panel covers the station until it is dismissed
    fireEvent.click(await screen.findByText('Time to get to work.'));
  }

  // The settings stay on screen over the station, so Find Star works there
  function findStar(name) {
    fireEvent.click(screen.getByLabelText('Toggle settings'));
    fireEvent.click(screen.getByLabelText('Find star system'));
    fireEvent.click(screen.getByText(name, { selector: '[role="option"]' }));
  }

  it('draws no map behind the title screen', async () => {
    game.initNewGame();
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );
    expect(screen.getByText('New Game')).toBeInTheDocument();
    expect(document.querySelector('[data-starmap]')).toBeNull();

    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Confirm'));

    expect(document.querySelector('[data-starmap]')).toBeInTheDocument();
  });

  it('shows the map without undocking, and comes back', async () => {
    await dock();
    expect(queryButton('Star map')).toBeNull();
    const controls = document.getElementById('camera-controls');
    expect(controls).toHaveClass('over-station');

    fireEvent.click(screen.getByText('Routes'));
    const back = await findButton('Back to station');
    expect(controls).not.toHaveClass('over-station');
    expect(document.getElementById('station-interface')).toBeNull();
    expect(game.getPlayer().docked).toBe(true);

    fireEvent.click(back);
    await findButton('Undock');
    expect(queryButton('Back to station')).toBeNull();
  });

  // A jump from the map undocks the ship without passing through the
  // station's Undock button
  it('the next dock shows the station, not the map', async () => {
    await dock();
    fireEvent.click(screen.getByText('Routes'));
    await findButton('Back to station');

    act(() => {
      game.undock();
    });
    expect(queryButton('Back to station')).toBeNull();

    fireEvent.click(screen.getByText('Dock'));
    await findButton('Undock');
  });

  // The docked screen covers the map, so the system panel has nowhere to
  // show: the button would do nothing and leave a selection behind
  it('Routes opens the map with the system panel', async () => {
    await dock();

    fireEvent.click(screen.getByText('Routes'));
    await findButton('Back to station');
    expect(screen.getByText('Spectral Class:')).toBeInTheDocument();

    // The panel's own Escape handler needs focus inside it
    await act(() => new Promise((r) => requestAnimationFrame(r)));
    expect(document.activeElement).toBe(screen.getByText('Sol', HEADING));
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(screen.queryByText('Spectral Class:')).toBeNull();
  });

  // Back to station leaves the page when pressed, as Routes does on a narrow
  // window, which would drop a keyboard or screen-reader user at the top of
  // the document
  it('moves focus to the system panel, and back to the station name', async () => {
    await dock();

    fireEvent.click(screen.getByText('Routes'));
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByText('Sol', HEADING))
    );

    fireEvent.click(getButton('Back to station'));
    await waitFor(() =>
      expect(document.activeElement).toBe(
        document.querySelector('#station-interface h2')
      )
    );
  });

  it('Find Star on the docked screen opens the map with that star', async () => {
    await dock();

    findStar(/Alpha Centauri/);

    await findButton('Back to station');
    expect(screen.getByText('Alpha Centauri', HEADING)).toBeInTheDocument();
  });

  // The panel would show this system with the ring on another star
  it('Routes drops the star picked before going back to the station', async () => {
    await dock();
    findStar(/Alpha Centauri/);
    fireEvent.click(await findButton('Back to station'));
    const star = initScene.mock.results
      .at(-1)
      .value.stars.find((s) => s.data.id === ALPHA_CENTAURI_ID);
    expect(star.selectionRing.visible).toBe(true);

    fireEvent.click(await screen.findByText('Routes'));

    expect(screen.getByText('Sol', HEADING)).toBeInTheDocument();
    expect(star.selectionRing.visible).toBe(false);
  });

  // The map looks like orbit, so Dock there reads as the way to the station
  it("the HUD's Dock button on the map goes back to the station", async () => {
    await dock();
    fireEvent.click(screen.getByText('Routes'));
    await findButton('Back to station');

    fireEvent.click(screen.getByText('Dock'));

    await findButton('Undock');
    expect(game.getPlayer().docked).toBe(true);
  });

  it.each([
    ["the station's Undock", () => getButton('Undock')],
    ["the HUD's Dock", () => screen.getByText('Dock')],
  ])('%s clears the star picked on the map', async (_name, undockButton) => {
    await dock();
    findStar(/Alpha Centauri/);
    fireEvent.click(await findButton('Back to station'));
    const star = initScene.mock.results
      .at(-1)
      .value.stars.find((s) => s.data.id === ALPHA_CENTAURI_ID);
    expect(star.selectionRing.visible).toBe(true);

    await findButton('Undock');
    fireEvent.click(undockButton());

    expect(game.getPlayer().docked).toBe(false);
    expect(star.selectionRing.visible).toBe(false);
    expect(screen.queryByText('Alpha Centauri', HEADING)).toBeNull();
  });
});
