// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATION_3D_CONFIG } from '../../src/game/render-config.js';
import { createFakeRenderer, serveStations } from '../fixtures/fake-webgl.js';

// Outside the mock, which is made anew after each vi.resetModules()
const THREE = vi.hoisted(() => ({ WebGLRenderer: vi.fn(), picture: null }));
// jsdom has no WebGL and loads no pictures; everything else is real
vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: THREE.WebGLRenderer,
    TextureLoader: vi.fn(() => ({
      loadAsync: async () => (await THREE.picture) ?? new actual.Texture(),
    })),
  };
});

const MARKER = 'trampFreighterStations3dDrawing';
const marked = () => localStorage.getItem(MARKER) !== null;
const { slow } = STATION_3D_CONFIG;

let renderer;
let shows;
let shown;
let errors;
let locks;

/** Web Locks, as far as the game uses them. */
const fakeLocks = () => {
  const held = [];
  return {
    held,
    query: async () => ({ held: [...held] }),
    async request(name, options, work) {
      const lock = { name, mode: options.mode };
      held.push(lock);
      await work(lock);
      held.splice(held.indexOf(lock), 1);
    },
  };
};
const setLocks = (value) =>
  Object.defineProperty(navigator, 'locks', { configurable: true, value });

/** A new launch of the game: what lasts until a reload starts over. */
async function launch() {
  vi.resetModules();
  const { showStation } =
    await import('../../src/features/station-3d/station-show.js');
  return (systemId = 0) => {
    const stage = document.createElement('div');
    const show = showStation({
      stage,
      frame: stage,
      systemId,
      shape: 'desktop',
      isReducedMotion: () => false,
      onShowing: shown,
    });
    shows.push(show);
    return show;
  };
}
const showing = () => shown.mock.calls.at(-1)?.[0] ?? false;
const untilShown = () =>
  vi.waitFor(() => expect(showing()).toBe(true), { timeout: 5000 });
const untilLogged = () => vi.waitFor(() => expect(errors).toHaveBeenCalled());
const logged = () => errors.mock.calls.flat().map(String).join('\n');
const hideTab = (hidden) => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
  document.dispatchEvent(new Event('visibilitychange'));
};

let clock;
/** Draws at a steady rate for a while, and stops if the model goes. */
const draw = (fps, ms) => {
  for (const end = clock + ms; clock < end; ) {
    clock += 1000 / fps;
    renderer.loop()?.(clock);
  }
};
const measured = slow.ignoreMs + slow.measureMs + 200;

beforeEach(() => {
  clock = 0;
  shows = [];
  THREE.picture = null;
  shown = vi.fn();
  renderer = createFakeRenderer();
  THREE.WebGLRenderer.mockReset().mockImplementation(() => renderer);
  locks = fakeLocks();
  setLocks(locks);
  vi.stubGlobal('fetch', serveStations());
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 800,
    height: 800,
  });
});

afterEach(() => {
  for (const show of shows) show.dispose();
  delete navigator.locks;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the painting comes back', () => {
  const gone = () => {
    expect(showing()).toBe(false);
    expect(renderer.dispose).toHaveBeenCalled();
    expect(renderer.loop()).toBeNull();
    expect(marked()).toBe(false);
  };

  it('without WebGL', async () => {
    THREE.WebGLRenderer.mockImplementation(() => {
      throw new Error('no WebGL');
    });
    (await launch())();
    await untilLogged();
    expect(logged()).toMatch(/no WebGL/);
    expect(showing()).toBe(false);
    expect(marked()).toBe(false);
  });

  it('when a download fails', async () => {
    fetch.mockResolvedValue({ ok: false, status: 404 });
    (await launch())();
    await untilLogged();
    expect(logged()).toMatch(/Station 0 could not load: 404/);
    gone();
  });

  it.each([
    ['the model', () => fetch.mockReturnValue(new Promise(() => {}))],
    ['the picture', () => (THREE.picture = new Promise(() => {}))],
  ])('when the download of %s stalls', async (_what, stall) => {
    stall();
    const start = await launch();
    // Loading the code takes real time, which the fake clock doesn't pass
    await import('../../src/features/station-3d/station-scene.js');
    const { downloadTimeoutMs } = STATION_3D_CONFIG;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      start();
      await vi.advanceTimersByTimeAsync(downloadTimeoutMs - 1000);
      expect(errors).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(2000);
      expect(logged()).toMatch(/timed out/);
    } finally {
      vi.useRealTimers();
    }
    gone();
  });

  it('when the browser can not compile in the background', async () => {
    renderer.extensions.has.mockReturnValue(false);
    (await launch())();
    await untilLogged();
    gone();
  });

  it('when the context is lost', async () => {
    (await launch())();
    await untilShown();
    renderer.loseContext();
    gone();
  });

  it('when a shader is rejected before the model shows', async () => {
    renderer.compileAsync.mockImplementationOnce(async () =>
      renderer.rejectShader('rock')
    );
    (await launch())();
    await untilLogged();
    await vi.waitFor(gone);
    expect(shown).not.toHaveBeenCalledWith(true);
    expect(logged()).toMatch(/rock.*made to fail/);
    expect(errors).toHaveBeenCalledOnce();
  });

  it('when a shader is rejected after the model shows', async () => {
    (await launch())();
    await untilShown();
    renderer.rejectShader('hull');
    gone();
    expect(logged()).toMatch(/hull.*made to fail/);
    expect(errors).toHaveBeenCalledOnce();
  });

  it('when a frame can not be drawn, and says why once', async () => {
    (await launch())();
    await untilShown();
    renderer.render.mockImplementationOnce(() => {
      throw new Error('bad frame');
    });
    renderer.loop()(0);
    gone();
    expect(errors).toHaveBeenCalledOnce();
    expect(errors.mock.calls[0][1].cause.message).toBe('bad frame');
  });
});

describe('the crash marker', () => {
  const start = async () => {
    const show = (await launch())();
    await untilShown();
    return show;
  };

  it('is there before the renderer starts', async () => {
    let markedAtStart;
    THREE.WebGLRenderer.mockImplementation(() => {
      markedAtStart = marked();
      return renderer;
    });
    await start();
    expect(markedAtStart).toBe(true);
    expect(marked()).toBe(true);
    expect(locks.held).toHaveLength(1);
  });

  it('goes when 3D stops', async () => {
    (await start()).dispose();
    expect(marked()).toBe(false);
    await vi.waitFor(() => expect(locks.held).toHaveLength(0));
  });

  it('goes while the page is hidden, and comes back', async () => {
    await start();
    hideTab(true);
    expect(marked()).toBe(false);
    hideTab(false);
    expect(marked()).toBe(true);
  });

  it('goes when the page closes', async () => {
    await start();
    window.dispatchEvent(new Event('pagehide'));
    expect(marked()).toBe(false);
  });

  it('goes while something covers the station', async () => {
    const show = await start();
    show.setVisible(false);
    expect(marked()).toBe(false);
    show.setVisible(true);
    expect(marked()).toBe(true);
  });

  /** What this window is told when another one changes the marker. */
  const elsewhere = (newValue) =>
    window.dispatchEvent(
      new StorageEvent('storage', { key: MARKER, newValue })
    );

  it('comes back when another window that drew a station removes it', async () => {
    const show = await start();
    localStorage.removeItem(MARKER);
    elsewhere(null);
    expect(marked()).toBe(true);

    show.dispose();
    elsewhere(null);
    expect(marked()).toBe(false);
  });

  const crashed = async () => {
    vi.resetModules();
    const { crashedLastTime } =
      await import('../../src/features/station-3d/crash-marker.js');
    return crashedLastTime();
  };

  it('says at the next launch that the last one crashed, once', async () => {
    localStorage.setItem(MARKER, 'true');
    expect(await crashed()).toBe(true);
    expect(await crashed()).toBe(false);
  });

  it('means nothing while another window is drawing', async () => {
    localStorage.setItem(MARKER, 'true');
    locks.held.push({ name: MARKER });
    expect(await crashed()).toBe(false);
    expect(marked()).toBe(true);
  });

  it('means nothing while another window waits for the lock', async () => {
    localStorage.setItem(MARKER, 'true');
    locks.query = async () => ({ held: [], pending: [{ name: MARKER }] });
    expect(await crashed()).toBe(false);
    expect(marked()).toBe(true);
  });

  it('means nothing when another window stops drawing during the check', async () => {
    localStorage.setItem(MARKER, 'true');
    locks.query = async () => {
      localStorage.removeItem(MARKER); // as a window that stops does
      return { held: [], pending: [] };
    };
    expect(await crashed()).toBe(false);
  });

  it('is enough by itself without Web Locks', async () => {
    setLocks(undefined);
    localStorage.setItem(MARKER, 'true');
    expect(await crashed()).toBe(true);
    await start();
    expect(marked()).toBe(true);
  });

  it('means nothing without Web Locks while another window puts it back', async () => {
    setLocks(undefined);
    localStorage.setItem(MARKER, 'true');
    const asked = crashed();
    await vi.waitFor(() => expect(marked()).toBe(false));
    localStorage.setItem(MARKER, 'true'); // as a window that is drawing does
    expect(await asked).toBe(false);
    expect(marked()).toBe(true);
  });

  it('keeps 3D off for the launch after a crash', async () => {
    localStorage.setItem(MARKER, 'true');
    (await launch())();
    await new Promise((done) => setTimeout(done, 50));
    expect(THREE.WebGLRenderer).not.toHaveBeenCalled();
  });
});

describe('after a crash', () => {
  it('draws again once the player turns 3D back on', async () => {
    localStorage.setItem(MARKER, 'true');
    const open = await launch();
    const { setStations3d } =
      await import('../../src/features/station-3d/station-3d-setting.js');
    setStations3d(true);
    open();
    await untilShown();
  });
});

describe('a slow device', () => {
  const ratio = () => renderer.setPixelRatio.mock.calls.at(-1)[0];

  it('keeps full quality at a good rate, and ignores a slow first second', async () => {
    (await launch())();
    await untilShown();
    renderer.setPixelRatio.mockClear();
    draw(5, slow.ignoreMs);
    draw(slow.minFps + 2, measured * 2);
    expect(renderer.setPixelRatio).not.toHaveBeenCalled();
  });

  it('does not count time while drawing is stopped', async () => {
    const show = (await launch())();
    await untilShown();
    renderer.setPixelRatio.mockClear();
    draw(60, slow.ignoreMs + slow.measureMs / 2);
    show.setVisible(false);
    clock += 60_000;
    show.setVisible(true);
    draw(60, measured);
    expect(renderer.setPixelRatio).not.toHaveBeenCalled();
  });

  // A computer that sleeps doesn't always hide the page first
  it('does not count one long gap', async () => {
    (await launch())();
    await untilShown();
    renderer.setPixelRatio.mockClear();
    draw(60, slow.ignoreMs + slow.measureMs / 2);
    clock += 60_000;
    draw(60, measured);
    expect(renderer.setPixelRatio).not.toHaveBeenCalled();
  });

  it('counts frames that keep coming that far apart', async () => {
    (await launch())();
    await untilShown();
    const full = ratio();
    draw(1000 / (slow.measureMs + 1000), 3 * (slow.measureMs + 1000));
    expect(ratio()).toBeCloseTo(full * slow.steps[0].resolution);
  });

  it('gives up one thing at a time, then the model', async () => {
    const open = await launch();
    open();
    await untilShown();
    const full = ratio();
    draw(10, measured);
    expect(ratio()).toBeCloseTo(full * slow.steps[0].resolution);
    expect(showing()).toBe(true);
    draw(10, measured); // glow
    draw(10, measured); // edge smoothing
    expect(showing()).toBe(true);

    let compiled;
    renderer.compileAsync.mockImplementationOnce(
      () => new Promise((done) => (compiled = done))
    );
    draw(10, measured); // shadows
    expect(showing()).toBe(false);
    expect(renderer.loop()).toBeNull();
    await vi.waitFor(() => expect(compiled).toBeTypeOf('function'));
    compiled();
    await untilShown();
    expect(renderer.shadowMap.enabled).toBe(false);

    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
    draw(10, measured);
    expect(showing()).toBe(false);
    expect(renderer.dispose).toHaveBeenCalled();
    expect(warned).toHaveBeenCalledOnce();

    // Until the game is reloaded
    THREE.WebGLRenderer.mockClear();
    open(1);
    await new Promise((done) => setTimeout(done, 50));
    expect(THREE.WebGLRenderer).not.toHaveBeenCalled();
    (await launch())(1);
    await untilShown();
  });

  it('starts the next station where the last one ended', async () => {
    const open = await launch();
    const first = open();
    await untilShown();
    const full = ratio();
    draw(10, measured);
    first.dispose();
    renderer = createFakeRenderer();
    open(1);
    await untilShown();
    expect(ratio()).toBeCloseTo(full * slow.steps[0].resolution);
  });

  it('shows the painting if the shaders without shadows are rejected', async () => {
    (await launch())();
    await untilShown();
    for (let i = 0; i < 3; i += 1) draw(10, measured);
    renderer.compileAsync.mockImplementationOnce(async () =>
      renderer.rejectShader('hull')
    );
    draw(10, measured);
    await untilLogged();
    await vi.waitFor(() => expect(renderer.dispose).toHaveBeenCalled());
    expect(showing()).toBe(false);
  });
});
