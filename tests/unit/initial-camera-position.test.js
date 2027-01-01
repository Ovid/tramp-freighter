// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Vector3 } from 'three';
import { initScene } from '../../src/game/engine/scene.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

// jsdom has no WebGL, so the renderer is stubbed
vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal()),
  WebGLRenderer: vi.fn(() => ({
    domElement: document.createElement('canvas'),
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
    setTransparentSort: vi.fn(),
    dispose: vi.fn(),
  })),
}));

describe('the star map camera at the start', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const getContext = HTMLCanvasElement.prototype.getContext;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      function (type) {
        return type === '2d' ? getContext.call(this, type) : {};
      }
    );
  });
  afterEach(() => vi.restoreAllMocks());

  it('looks at Sol from 700 units away on the diagonal, with room to zoom', () => {
    const { camera, controls } = initScene(TEST_STAR_DATA, TEST_WORMHOLE_DATA);

    // The controls place the camera again, so not exactly
    expect(camera.position.length()).toBeCloseTo(700, 3);
    expect(camera.position.x).toBeCloseTo(camera.position.y, 3);
    expect(camera.position.y).toBeCloseTo(camera.position.z, 3);
    expect(camera.position.x).toBeGreaterThan(0);

    const towardSol = camera.position.clone().negate().normalize();
    expect(
      camera.getWorldDirection(new Vector3()).distanceTo(towardSol)
    ).toBeCloseTo(0, 5);

    expect(controls.minDistance).toBe(50);
    expect(controls.maxDistance).toBe(2000);
  });
});
