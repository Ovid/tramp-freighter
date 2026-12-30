import { readFileSync } from 'fs';
import { WebGLCoordinateSystem } from 'three';
import { vi } from 'vitest';

/**
 * Stands in for Three.js's renderer, which jsdom can't run. It draws nothing,
 * but remembers what it was asked to do, and lets a test reject a shader, lose
 * the context, or hold up the compiler.
 */
export function createFakeRenderer() {
  const canvas = Object.defineProperties(document.createElement('canvas'), {
    // jsdom lacks pointer capture and layout, which OrbitControls uses
    setPointerCapture: { value: () => {} },
    releasePointerCapture: { value: () => {} },
    clientHeight: { value: 600 },
  });
  const gl = {
    SIGNALED: 1,
    fenceSync: vi.fn(() => ({})),
    flush: vi.fn(),
    deleteSync: vi.fn(),
    isContextLost: () => false,
    getSyncParameter: vi.fn(() => 1),
    getShaderSource: (shader) => shader.source,
    getShaderInfoLog: (shader) => shader.log,
    getProgramInfoLog: () => '',
  };
  const renderer = {
    domElement: canvas,
    extensions: { has: vi.fn(() => true) },
    debug: { onShaderError: null },
    shadowMap: { enabled: false, autoUpdate: true, needsUpdate: false },
    info: {
      autoReset: true,
      programs: [],
      reset: vi.fn(),
      render: { triangles: 0 },
      memory: { textures: 0 },
    },
    coordinateSystem: WebGLCoordinateSystem,
    state: {
      buffers: {
        depth: { getReversed: () => false },
        stencil: { setTest: vi.fn() },
      },
    },
    autoClear: true,
    xr: { enabled: false },
    getContext: () => gl,
    compileAsync: vi.fn(async (scene) => scene),
    getClearColor: vi.fn(),
    getClearAlpha: () => 1,
    getRenderTarget: () => null,
    getActiveCubeFace: () => 0,
    getActiveMipmapLevel: () => 0,
    getPixelRatio: () => 1,
    clear: vi.fn(),
    clearDepth: vi.fn(),
    render: vi.fn(),
    setAnimationLoop: vi.fn(),
    setClearColor: vi.fn(),
    setPixelRatio: vi.fn(),
    setRenderTarget: vi.fn(),
    setSize: vi.fn(),
    setTransparentSort: vi.fn(),
    dispose: vi.fn(),
    forceContextLoss: vi.fn(),
  };
  return Object.assign(renderer, {
    /** Turns down a shader, as Three.js reports it. */
    rejectShader(name) {
      renderer.debug.onShaderError(
        gl,
        {},
        { source: '', log: '' },
        { source: `#define SHADER_NAME ${name}\n`, log: 'made to fail' }
      );
    },
    loseContext: () => canvas.dispatchEvent(new Event('webglcontextlost')),
    /** The frame callback while the scene is drawing, or null. */
    loop: () => renderer.setAnimationLoop.mock.calls.at(-1)?.[0] ?? null,
  });
}

/** Serves the built models from disk, in place of the network. */
export const serveStations = () =>
  vi.fn(async (url, { signal } = {}) => {
    const name = String(url).split('/').at(-1);
    signal?.throwIfAborted();
    const bytes = readFileSync(`public/stations/${name}`);
    return {
      ok: true,
      status: 200,
      arrayBuffer: async () =>
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        ),
    };
  });
