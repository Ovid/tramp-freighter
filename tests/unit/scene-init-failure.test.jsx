import { describe, it, expect, vi, afterEach } from 'vitest';

const dispose = vi.fn();

vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => ({
      domElement: document.createElement('canvas'),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      setTransparentSort: vi.fn(),
      dispose,
    })),
  };
});

const { WebGLRenderer } = await import('three');
const { initScene } = await import('../../src/game/engine/scene.js');

/** @param {string[]} supported - The kinds of WebGL context the browser gives */
function stubContexts(supported) {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const getContext = HTMLCanvasElement.prototype.getContext;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    function (type) {
      if (type === '2d') return getContext.call(this, type);
      return supported.includes(type) ? {} : null;
    }
  );
}

describe('initScene without the WebGL that Three.js needs', () => {
  afterEach(() => vi.restoreAllMocks());

  it('says so before it builds anything', () => {
    stubContexts(['webgl', 'experimental-webgl']);
    expect(() => initScene([], [])).toThrow('WebGL not supported');
    expect(WebGLRenderer).not.toHaveBeenCalled();
  });
});

// The caller never receives a renderer from a throwing initScene, so only
// initScene can release it
describe('initScene when building the scene throws', () => {
  afterEach(() => vi.restoreAllMocks());

  it('releases what it created and rethrows', () => {
    stubContexts(['webgl2']);
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');

    // A star with no type fails getStarVisuals' guard while the stars are built
    const typeless = { id: 0, name: 'Typeless', x: 0, y: 0, z: 0 };
    expect(() => initScene([typeless], [])).toThrow(
      'Star type must be a non-empty string'
    );
    expect(dispose).toHaveBeenCalled();
    // The camera controls listen on the document, so they go too
    const listeners = ({ mock }) => mock.calls.map(([type, fn]) => [type, fn]);
    expect(listeners(added)).not.toHaveLength(0);
    expect(listeners(removed)).toEqual(
      expect.arrayContaining(listeners(added))
    );
  });
});
