// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StationMenu } from '../../src/features/station/StationMenu.jsx';
import { STATION_3D_CONFIG } from '../../src/game/render-config.js';
import { setStations3d } from '../../src/features/station-3d/station-3d-setting.js';
import { serveStations } from '../fixtures/fake-webgl.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// jsdom has no WebGL and loads no pictures; everything else is real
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

let game;
let intersect;
let media;

const menu = (props) => (
  <StationMenu onOpenPanel={() => {}} onUndock={() => {}} {...props} />
);
const dock = (props) => render(menu(props), { wrapper: createWrapper(game) });
const painting = () =>
  document.querySelector('img[src$="scene/station_0.webp"]');
const showing = () => document.querySelector('[data-station-3d="showing"]');
const renderer = () => THREE.WebGLRenderer.mock.results.at(-1)?.value;
const untilShown = () =>
  waitFor(() => expect(showing()).toBeTruthy(), { timeout: 5000 });
const hideTab = (hidden) => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
  act(() => void document.dispatchEvent(new Event('visibilitychange')));
};

beforeEach(() => {
  game = createRealGame();
  THREE.WebGLRenderer.mockClear();
  media = {};
  vi.stubGlobal('fetch', serveStations());
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback) {
        intersect = (isIntersecting) =>
          act(() => callback([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    }
  );
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: media[query] ?? false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 800,
    height: 800,
  });
});

afterEach(() => {
  cleanup();
  setStations3d(false);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the docked screen with 3D stations', () => {
  it('stays as it was with the setting off', () => {
    dock();
    expect(painting()).toBeTruthy();
    expect(document.querySelector('[data-station-3d]')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(THREE.WebGLRenderer).not.toHaveBeenCalled();
  });

  it('shows the model once it has drawn a frame', async () => {
    setStations3d(true);
    dock();
    expect(painting()).toBeTruthy();
    expect(showing()).toBeNull();
    await untilShown();
    expect(renderer().render).toHaveBeenCalled();
    expect(showing().contains(renderer().domElement)).toBe(true);
    expect(renderer().loop()).toBeTypeOf('function');
  });

  it('says when the painting is all there will be', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetch.mockResolvedValue({ ok: false, status: 404 });
    setStations3d(true);
    dock();
    expect(document.querySelector('[data-station-3d="waiting"]')).toBeTruthy();
    await waitFor(
      () =>
        expect(document.querySelector('[data-station-3d="gone"]')).toBeTruthy(),
      { timeout: 5000 }
    );
  });

  it('follows the setting while docked', async () => {
    dock();
    act(() => setStations3d(true));
    await untilShown();
    const used = renderer();
    act(() => setStations3d(false));
    expect(showing()).toBeNull();
    expect(painting()).toBeTruthy();
    expect(used.dispose).toHaveBeenCalled();
    expect(used.loop()).toBeNull();
  });

  it('stops drawing while the tab is hidden', async () => {
    setStations3d(true);
    dock();
    await untilShown();
    hideTab(true);
    expect(renderer().loop()).toBeNull();
    hideTab(false);
    expect(renderer().loop()).toBeTypeOf('function');
  });

  it('stops drawing while it is scrolled out of view', async () => {
    setStations3d(true);
    dock();
    await untilShown();
    intersect(false);
    expect(renderer().loop()).toBeNull();
    intersect(true);
    expect(renderer().loop()).toBeTypeOf('function');
  });

  it('stops drawing while something covers it', async () => {
    setStations3d(true);
    const { rerender } = dock({ covered: true });
    await untilShown();
    expect(renderer().loop()).toBeNull();
    rerender(menu({ covered: false }));
    expect(renderer().loop()).toBeTypeOf('function');
    rerender(menu({ covered: true }));
    expect(renderer().loop()).toBeNull();
  });

  it('cancels a load when the ship undocks', async () => {
    setStations3d(true);
    const { unmount } = dock();
    await waitFor(() => expect(renderer()).toBeTruthy());
    unmount();
    await waitFor(() => expect(renderer().dispose).toHaveBeenCalled());
    expect(renderer().forceContextLoss).toHaveBeenCalled();
    expect(renderer().loop()).toBeNull();
  });

  it('frames the shot for a phone when the screen is stacked', async () => {
    media['(max-width: 700px)'] = true;
    vi.stubGlobal('devicePixelRatio', 3);
    setStations3d(true);
    dock();
    await untilShown();
    // The phone's limit, not the desktop's
    expect(renderer().setPixelRatio).toHaveBeenLastCalledWith(
      STATION_3D_CONFIG.maxPixelRatio.phone
    );
  });

  it('keeps the page to screen readers as it was', async () => {
    setStations3d(true);
    dock();
    await untilShown();
    expect(renderer().domElement.closest('[aria-hidden="true"]')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
  });
});
