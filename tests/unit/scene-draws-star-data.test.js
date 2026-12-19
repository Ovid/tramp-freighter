// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { isCompanion } from '../../src/game/utils/star-systems.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

// jsdom has no WebGL, so the renderer is stubbed; everything else is real
vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => ({
      domElement: document.createElement('canvas'),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      dispose: vi.fn(),
    })),
  };
});

vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({
  OrbitControls: vi.fn(() => ({ update: vi.fn(), target: { set: vi.fn() } })),
}));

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
