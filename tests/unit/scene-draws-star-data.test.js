// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { LinearSRGBColorSpace, Vector3 } from 'three';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { VISUAL_CONFIG } from '../../src/game/render-config.js';
import { isCompanion } from '../../src/game/utils/star-systems.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

// jsdom has no WebGL, so the renderer is stubbed
vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => ({
      domElement: document.createElement('canvas'),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      setTransparentSort: vi.fn(),
      dispose: vi.fn(),
    })),
  };
});

const { initScene } = await import('../../src/game/engine/scene.js');

function stubWebGL() {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const getContext = HTMLCanvasElement.prototype.getContext;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    function (type) {
      return type === '2d' ? getContext.call(this, type) : {};
    }
  );
}

describe('initScene draws the galaxy', () => {
  afterEach(() => vi.restoreAllMocks());

  it('draws one point per system in the star data, at its primary', () => {
    stubWebGL();
    const { stars } = initScene(STAR_DATA, WORMHOLE_DATA);
    const primaries = STAR_DATA.filter((s) => !isCompanion(s));
    expect(stars.map((s) => s.data.id)).toEqual(primaries.map((s) => s.id));
  });

  it('draws a line for each wormhole in the data whose ends are reachable', () => {
    stubWebGL();
    const { stars, wormholes } = initScene(STAR_DATA, WORMHOLE_DATA);
    const reachable = new Set(
      stars.filter((s) => s.data.r === 1).map((s) => s.data.id)
    );
    const drawn = WORMHOLE_DATA.filter(
      ([a, b]) => reachable.has(a) && reachable.has(b)
    );
    expect(wormholes.map((w) => [w.systemId1, w.systemId2])).toEqual(drawn);
    expect(drawn.length).toBeGreaterThan(0);
  });
});

describe('initScene colours', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sends every colour to the screen as it is written', () => {
    stubWebGL();
    const { renderer, scene, stars, wormholes, sectorBoundary } = initScene(
      STAR_DATA,
      WORMHOLE_DATA
    );
    expect(renderer.outputColorSpace).toBe(LinearSRGBColorSpace);
    const raw = (hex) =>
      [16, 8, 0].map((shift) => ((hex >> shift) & 255) / 255);
    const { sceneBackground, sectorBoundaryColor, connectionColors } =
      VISUAL_CONFIG;
    expect(scene.background.toArray()).toEqual(raw(sceneBackground));
    expect(scene.fog.color.toArray()).toEqual(raw(sceneBackground));
    expect(sectorBoundary.material.color.toArray()).toEqual(
      raw(sectorBoundaryColor)
    );
    expect(wormholes[0].line.material.color.toArray()).toEqual(
      raw(connectionColors.default)
    );
    for (const { sprite, originalColor } of stars) {
      expect(sprite.material.color.toArray()).toEqual(
        raw(originalColor).map((c) => c * VISUAL_CONFIG.starGlowGain)
      );
    }
  });
});

describe('initScene drawing order', () => {
  afterEach(() => vi.restoreAllMocks());

  // Three.js draws see-through things by the middle of their bounding sphere,
  // the farthest first, and hides them when all of the sphere is off screen
  it('places the lanes, boundary, and starfield at Sol, whole', () => {
    stubWebGL();
    const { starfield, sectorBoundary, wormholes } = initScene(
      STAR_DATA,
      WORMHOLE_DATA
    );
    const drawn = [starfield, sectorBoundary, ...wormholes.map((w) => w.line)];
    for (const { geometry } of drawn) {
      const { center, radius } = geometry.boundingSphere;
      expect(center.toArray()).toEqual([0, 0, 0]);
      const { position } = geometry.attributes;
      const farthest = Math.max(
        ...Array.from({ length: position.count }, (_, i) =>
          new Vector3().fromBufferAttribute(position, i).length()
        )
      );
      // A hair of slack: the positions are 32-bit
      expect(radius).toBeGreaterThan(farthest * 0.999999);
    }
  });
});

describe('initScene on a map it is given', () => {
  afterEach(() => vi.restoreAllMocks());

  it('draws that map, not the built-in one', () => {
    stubWebGL();
    const { stars, wormholes } = initScene(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
    expect(stars.map((s) => s.data.id)).toEqual(
      TEST_STAR_DATA.filter((s) => !isCompanion(s)).map((s) => s.id)
    );
    const reachable = new Set(
      TEST_STAR_DATA.filter((s) => s.r === 1).map((s) => s.id)
    );
    expect(wormholes.map((w) => [w.systemId1, w.systemId2])).toEqual(
      TEST_WORMHOLE_DATA.filter(
        ([a, b]) => reachable.has(a) && reachable.has(b)
      )
    );
  });
});
