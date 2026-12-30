// @vitest-environment jsdom
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createStationScene,
  FULL_QUALITY,
} from '../../src/features/station-3d/station-scene.js';
import { createFakeRenderer, serveStations } from '../fixtures/fake-webgl.js';

// jsdom has no WebGL and loads no pictures; everything else is real
vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  const { createFakeRenderer: make } =
    await import('../fixtures/fake-webgl.js');
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => make()),
    TextureLoader: vi.fn(() => ({
      loadAsync: vi.fn(async () => new actual.Texture()),
    })),
  };
});

const LAYOUT = {
  width: 1000,
  height: 800,
  square: { left: 300, top: 100, side: 500 },
};

let scene;
let onFailed;
let onFrame;
let calm;
let errors;

const create = (options) => {
  scene = createStationScene({
    fileUrl: (file) => `/stations/${file}`,
    isReducedMotion: () => calm,
    onFailed,
    onFrame,
    ...options,
  });
  scene.resize(LAYOUT);
  return scene;
};
const renderer = () => scene.parts.renderer;
const drawn = () => renderer().render.mock.calls.length;
const inScene = () => scene.parts.scene.children;

beforeEach(() => {
  calm = false;
  onFailed = vi.fn();
  onFrame = vi.fn();
  vi.stubGlobal('fetch', serveStations());
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  scene?.dispose();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('loading a station', () => {
  it('draws nothing until every shader is compiled', async () => {
    create();
    let compiled;
    renderer().compileAsync.mockImplementationOnce(
      () => new Promise((done) => (compiled = done))
    );
    const loading = scene.load(0);
    await vi.waitFor(() => expect(compiled).toBeTypeOf('function'));
    scene.resize(LAYOUT);
    scene.tick(1);
    expect(drawn()).toBe(0);
    compiled();
    expect(await loading).toBe(true);
    expect(drawn()).toBeGreaterThan(0);
  });

  it('checks each shader as soon as it is compiled', async () => {
    create();
    const program = { getUniforms: vi.fn(), isReady: () => true };
    renderer().info.programs.push(program);
    await scene.load(0);
    expect(program.getUniforms).toHaveBeenCalled();
  });

  it('waits for the graphics process between the first draws', async () => {
    create();
    const gl = renderer().getContext();
    gl.getSyncParameter.mockReturnValueOnce(0);
    await scene.load(0);
    expect(gl.getSyncParameter.mock.calls.length).toBeGreaterThan(
      gl.fenceSync.mock.calls.length
    );
  });

  it('leaves the shaders of a newer load alone when it has given way', async () => {
    create();
    const program = { getUniforms: vi.fn(), isReady: () => true };
    renderer().info.programs.push(program);
    let compiled;
    renderer().compileAsync.mockImplementationOnce(
      () => new Promise((done) => (compiled = done))
    );
    const first = scene.load(0);
    await vi.waitFor(() => expect(compiled).toBeTypeOf('function'));
    // The newer load's shaders are still linking, and a check would block
    renderer().compileAsync.mockImplementation(() => new Promise(() => {}));
    scene.load(7);
    compiled();
    expect(await first).toBe(false);
    expect(program.getUniforms).not.toHaveBeenCalled();
  });

  it('leaves the shaders of an older load alone while they still link', async () => {
    create();
    const program = { getUniforms: vi.fn(), isReady: () => false };
    renderer().info.programs.push(program);
    expect(await scene.load(0)).toBe(true);
    expect(program.getUniforms).not.toHaveBeenCalled();
  });

  it('keeps one station in the graphics memory at a time', async () => {
    create();
    await scene.load(0);
    const [first] = inScene().filter((o) => o.isGroup);
    const freed = vi.fn();
    first.traverse((o) => o.isMesh && o.addEventListener('dispose', freed));
    await scene.load(7);
    expect(freed).toHaveBeenCalled();
    expect(inScene().filter((o) => o.isGroup)).toHaveLength(1);
    expect(scene.parts.model.station.id).toBe(7);
  });

  it('gives way to a newer load', async () => {
    create();
    const first = scene.load(0);
    const second = scene.load(7);
    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(scene.parts.model.station.id).toBe(7);
  });

  it('is cancelled when the scene is disposed', async () => {
    create();
    const loading = scene.load(0);
    const [, { signal }] = fetch.mock.calls[0];
    scene.dispose();
    expect(signal.aborted).toBe(true);
    expect(await loading).toBe(false);
    expect(drawn()).toBe(0);
  });

  it('paints no galaxy once it is cancelled', async () => {
    create();
    let compiled;
    // First the passes, then the galaxy
    renderer()
      .compileAsync.mockImplementationOnce(async () => {})
      .mockImplementationOnce(() => new Promise((done) => (compiled = done)));
    const loading = scene.load(0);
    await vi.waitFor(() => expect(compiled).toBeTypeOf('function'));
    scene.dispose();
    compiled();
    expect(await loading).toBe(false);
    expect(drawn()).toBe(0);
  });

  it('rejects a station whose model is missing', async () => {
    create();
    fetch.mockResolvedValueOnce({ ok: false, status: 404 });
    await expect(scene.load(0)).rejects.toThrow('404');
  });

  it('names a texture that is missing, and asks again next time', async () => {
    create();
    THREE.TextureLoader.mockImplementationOnce(() => ({
      loadAsync: () => Promise.reject(new Event('error')),
    }));
    await expect(scene.load(0)).rejects.toThrow('station_0.webp');
    expect(await scene.load(0)).toBe(true);
  });

  it('refuses a browser that can not compile in the background', async () => {
    create();
    renderer().extensions.has.mockReturnValue(false);
    await expect(scene.load(0)).rejects.toThrow('background');
    expect(drawn()).toBe(0);
  });
});

describe('a load that fails', () => {
  const freed = () => {
    const targets = [];
    const { dispose } = THREE.WebGLRenderTarget.prototype;
    vi.spyOn(THREE.WebGLRenderTarget.prototype, 'dispose').mockImplementation(
      function free() {
        targets.push(this);
        dispose.call(this);
      }
    );
    return targets;
  };

  it('frees the hidden picture that its first draw was for', async () => {
    create();
    const targets = freed();
    renderer().render.mockImplementation((what) => {
      if (what === scene.parts.scene) throw new Error('no draw');
    });
    await expect(scene.load(0)).rejects.toThrow('no draw');
    expect(targets.some((target) => target.width === 1)).toBe(true);
  });

  it('frees the galaxy that it could not paint', async () => {
    create();
    const targets = freed();
    renderer().render.mockImplementationOnce(() => {
      throw new Error('no draw');
    });
    await expect(scene.load(0)).rejects.toThrow('no draw');
    expect(targets.some((target) => target.isWebGLCubeRenderTarget)).toBe(true);
  });

  it('frees the galaxy that was painted as the context was lost', async () => {
    create();
    const targets = freed();
    // The galaxy is painted with the first draw
    renderer().render.mockImplementationOnce(() => renderer().loseContext());
    await expect(scene.load(0)).rejects.toThrow('context');
    expect(targets.some((target) => target.isWebGLCubeRenderTarget)).toBe(true);
  });
});

describe('a rejected shader', () => {
  it('fails the load, and says which and why', async () => {
    create();
    renderer().compileAsync.mockImplementation(async () =>
      renderer().rejectShader('hull')
    );
    await expect(scene.load(0)).rejects.toThrow(/hull.*made to fail/);
    // The load has told the caller already, which logs it
    expect(errors).not.toHaveBeenCalled();
    expect(onFailed).not.toHaveBeenCalled();
  });

  it('is found in the shadows and the sky, which compile as they are drawn', async () => {
    create();
    renderer().render.mockImplementationOnce(() =>
      renderer().rejectShader('MeshDepthMaterial')
    );
    await expect(scene.load(0)).rejects.toThrow('MeshDepthMaterial');
  });

  it('reports one made after the model was showing', async () => {
    create();
    await scene.load(0);
    scene.setDrawing(true);
    renderer().rejectShader('hull');
    expect(onFailed).toHaveBeenCalledOnce();
    expect(renderer().loop()).toBeNull();
  });

  it('does not spoil the next station, which lacks the sky part that failed', async () => {
    create();
    const { belt } = scene.parts.sky.parts;
    const { programs } = renderer().info;
    // As Three.js keeps a program that failed, until its material is disposed
    const failed = {
      getUniforms: vi.fn(),
      isReady: () => true,
      name: 'belt',
      diagnostics: { runnable: false },
    };
    belt.material.addEventListener('dispose', () =>
      programs.splice(programs.indexOf(failed), 1)
    );
    renderer().compileAsync.mockImplementationOnce(async () => {
      programs.push(failed);
      renderer().rejectShader('belt');
    });
    await expect(scene.load(13)).rejects.toThrow(/belt.*made to fail/);
    expect(belt.parent).toBe(scene.parts.scene);
    expect(await scene.load(0)).toBe(true);
    expect(belt.parent).toBeNull();
  });

  it('spoils the next station if it is one that outlives the first', async () => {
    create();
    // As Three.js leaves a program that failed, which it reports only once
    const final = {
      getUniforms: vi.fn(),
      isReady: () => true,
      name: 'final',
    };
    renderer().info.programs.push(final);
    renderer().compileAsync.mockImplementationOnce(async () => {
      final.diagnostics = { runnable: false };
      renderer().rejectShader('final');
    });
    await expect(scene.load(0)).rejects.toThrow('final');
    await expect(scene.load(7)).rejects.toThrow('final');
  });
});

describe('a lost context', () => {
  it('is reported once the model is showing', async () => {
    create();
    await scene.load(0);
    renderer().loseContext();
    expect(onFailed).toHaveBeenCalledOnce();
  });

  it('fails a load that was still going', async () => {
    create();
    const loading = scene.load(0);
    renderer().loseContext();
    await expect(loading).rejects.toThrow('context');
    expect(onFailed).not.toHaveBeenCalled();
  });

  it('fails a load whose shaders were still compiling', async () => {
    create();
    // Three.js waits for ever for a lost context's shaders
    renderer().compileAsync.mockImplementation(() => new Promise(() => {}));
    const loading = scene.load(0);
    await vi.waitFor(() => expect(renderer().compileAsync).toHaveBeenCalled());
    renderer().loseContext();
    await expect(loading).rejects.toThrow('context');
  });
});

describe('drawing', () => {
  it('runs only when asked', async () => {
    create();
    await scene.load(0);
    scene.setDrawing(true);
    renderer().loop()(0);
    renderer().loop()(50);
    expect(scene.parts.state.time).toBeCloseTo(0.05);
    expect(onFrame).toHaveBeenCalledTimes(2);
    scene.setDrawing(false);
    expect(renderer().loop()).toBeNull();
  });

  it('does not leap after a pause', async () => {
    create();
    await scene.load(0);
    scene.setDrawing(true);
    scene.tick(0);
    scene.setDrawing(false);
    scene.setDrawing(true);
    scene.tick(60_000);
    expect(scene.parts.state.time).toBe(0);
  });

  it('stands still for reduced motion, but still draws for dragging', async () => {
    calm = true;
    create();
    await scene.load(0);
    const before = drawn();
    scene.tick(0);
    scene.tick(50);
    expect(scene.parts.state.time).toBe(0);
    expect(drawn()).toBeGreaterThan(before);
  });

  it('stops, and says so, when a frame throws', async () => {
    create();
    await scene.load(0);
    scene.setDrawing(true);
    renderer().render.mockImplementationOnce(() => {
      throw new Error('broken');
    });
    scene.tick(0);
    expect(onFailed).toHaveBeenCalledOnce();
    expect(renderer().loop()).toBeNull();
  });

  it('leaves vertical swipes and pinches to the page', () => {
    create();
    expect(scene.canvas.style.touchAction).toBe('pan-y pinch-zoom');
  });

  it('frames the phone again when the window changes shape', async () => {
    create();
    await scene.load(0);
    const size = scene.parts.scene.children.find((o) => o.isDirectionalLight)
      .shadow.mapSize;
    expect(size.x).toBe(4096);
    scene.setShape('phone');
    expect(size.x).toBe(2048);
    const { minPolarAngle, maxPolarAngle } = scene.parts.controls;
    expect(minPolarAngle).toBe(maxPolarAngle);
  });
});

describe('quality', () => {
  const passes = () =>
    renderer().compileAsync.mock.calls.filter(([what]) => what.isScene).length;

  it('changes resolution, glow, and samples without compiling anything', async () => {
    create();
    await scene.load(0);
    const before = passes();
    expect(
      await scene.setQuality({ pixelRatio: 0.5, glow: false, samples: 0 })
    ).toBe(true);
    expect(passes()).toBe(before);
    expect(renderer().setPixelRatio).toHaveBeenLastCalledWith(0.5);
    expect(scene.parts.bloom.enabled).toBe(false);
  });

  it('draws nothing while it compiles for no shadows', async () => {
    create();
    await scene.load(0);
    let compiled;
    renderer().compileAsync.mockImplementationOnce(
      () => new Promise((done) => (compiled = done))
    );
    const change = scene.setQuality({ shadows: 'off' });
    const before = drawn();
    scene.tick(0);
    expect(drawn()).toBe(before);
    compiled();
    expect(await change).toBe(true);
    expect(renderer().shadowMap.enabled).toBe(false);
    expect(drawn()).toBeGreaterThan(before);
  });

  it('draws the shadows as often as it is told to', async () => {
    create({ quality: { ...FULL_QUALITY, shadows: 'once' } });
    await scene.load(0);
    renderer().shadowMap.needsUpdate = false;
    scene.tick(0);
    expect(renderer().shadowMap.needsUpdate).toBe(false);
    await scene.setQuality({ shadows: 'slow' });
    renderer().shadowMap.needsUpdate = false;
    scene.parts.state.time += 2;
    scene.tick(50);
    expect(renderer().shadowMap.needsUpdate).toBe(true);
  });

  it('lets a load that is still going finish first', async () => {
    create();
    await scene.load(0);
    const loading = scene.load(7);
    const change = scene.setQuality({ shadows: 'off' });
    expect(await loading).toBe(true);
    expect(await change).toBe(true);
    expect(scene.parts.model.station.id).toBe(7);
    expect(renderer().shadowMap.enabled).toBe(false);
  });

  it('can start without glow', () => {
    create({ quality: { ...FULL_QUALITY, glow: false } });
    expect(scene.parts.bloom.enabled).toBe(false);
  });

  it('hides the small things', async () => {
    create();
    await scene.load(0);
    await scene.setQuality({ small: false });
    const { small } = scene.parts.model;
    expect(small.length).toBeGreaterThan(0);
    expect(small.every((o) => !o.visible)).toBe(true);
  });

  it('hides the small things of a station loaded without them', async () => {
    create({ quality: { ...FULL_QUALITY, small: false } });
    await scene.load(0);
    expect(scene.parts.model.small.every((o) => !o.visible)).toBe(true);
  });
});

describe('cleaning up', () => {
  it('gives the context back, and removes the canvas', async () => {
    create();
    document.body.append(scene.canvas);
    await scene.load(0);
    const used = renderer();
    scene.dispose();
    scene.dispose();
    expect(used.dispose).toHaveBeenCalledOnce();
    expect(used.forceContextLoss).toHaveBeenCalledOnce();
    expect(document.querySelector('canvas')).toBeNull();
    used.loseContext();
    expect(onFailed).not.toHaveBeenCalled();
    expect(await scene.load(0)).toBe(false);
  });
});

it('the stand-in renderer starts out idle', () => {
  expect(createFakeRenderer().loop()).toBeNull();
});
