import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../../src/App.jsx';
import { NotificationProvider } from '../../src/context/NotificationContext.jsx';
import { setStations3d } from '../../src/features/station-3d/station-3d-setting.js';
import { serveStations } from '../fixtures/fake-webgl.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  const { createFakeRenderer } = await import('../fixtures/fake-webgl.js');
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => createFakeRenderer()),
    TextureLoader: vi.fn(() => ({
      loadAsync: vi.fn(async () => new actual.Texture()),
    })),
  };
});
// The map draws with a renderer of its own, which only a real browser has
vi.mock('../../src/game/engine/scene', async (importOriginal) => ({
  ...(await importOriginal()),
  initScene: vi.fn(() => {
    throw new Error('no map in this test');
  }),
}));

let game;
let phone;

const asked = () => fetch.mock.calls.map(([url]) => String(url));
const drawing = () =>
  THREE.WebGLRenderer.mock.results.at(-1).value.loop() !== null;
const openGame = () => {
  render(
    <NotificationProvider>
      <App />
    </NotificationProvider>,
    { wrapper: createWrapper(game) }
  );
  fireEvent.click(screen.getByRole('button', { name: 'Continue Game' }));
};
const dockAndWait = async () => {
  act(() => void game.dock());
  await waitFor(
    () =>
      expect(
        document.querySelector('[data-station-3d="showing"]')
      ).toBeTruthy(),
    { timeout: 5000 }
  );
};

beforeEach(() => {
  phone = false;
  game = createRealGame();
  game.saveGame();
  THREE.WebGLRenderer.mockClear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', serveStations());
  for (const name of ['ResizeObserver', 'IntersectionObserver'])
    vi.stubGlobal(
      name,
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: phone && query.startsWith('(max-width'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  setStations3d(true);
});

afterEach(() => {
  cleanup();
  setStations3d(false);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('3D stations in the game', () => {
  it('downloads the station while the ship is still in orbit', () => {
    openGame();
    expect(asked()).toEqual([
      '/stations/station_0.bin',
      '/stations/station_0.webp',
      '/stations/tile_dust.webp',
      '/stations/tile_hull.webp',
      '/stations/tile_rock.webp',
    ]);
    expect(THREE.WebGLRenderer).not.toHaveBeenCalled();
  });

  it.each([
    ['keeps moving around', false, true],
    ["is stopped by a phone's full-screen", true, false],
  ])('%s panel', async (_, isPhone, moves) => {
    phone = isPhone;
    openGame();
    await dockAndWait();
    while (game.getCurrentNarrative())
      fireEvent.click(
        document.querySelector('[aria-modal="true"] button') ??
          document.querySelector('[data-panel] button')
      );
    expect(drawing()).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Trade' }));
    expect(drawing()).toBe(moves);
  });

  it('stops while the code viewer covers it', async () => {
    openGame();
    await dockAndWait();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'Enter the Matrix' }));
    expect(drawing()).toBe(false);
  });
});
