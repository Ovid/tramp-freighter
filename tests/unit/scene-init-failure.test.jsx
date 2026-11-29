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
      dispose,
    })),
  };
});

vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({
  OrbitControls: vi.fn(() => ({ update: vi.fn(), target: { set: vi.fn() } })),
}));

vi.mock('../../src/game/engine/stars.js', async (importOriginal) => ({
  ...(await importOriginal()),
  createStarSystems: vi.fn(() => {
    throw new Error('stars failed');
  }),
}));

const { initScene } = await import('../../src/game/engine/scene.js');

// The caller never receives a renderer from a throwing initScene, so only
// initScene can release it
describe('initScene when building the scene throws', () => {
  afterEach(() => vi.restoreAllMocks());

  it('disposes the renderer it created and rethrows', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const getContext = HTMLCanvasElement.prototype.getContext;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      function (type) {
        return type === '2d' ? getContext.call(this, type) : {};
      }
    );

    expect(() => initScene()).toThrow('stars failed');
    expect(dispose).toHaveBeenCalled();
  });
});
