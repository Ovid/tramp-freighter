// @vitest-environment jsdom
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TOP } from '../../src/features/matrix/matrix-navigation.js';
import { createMatrixScene } from '../../src/features/matrix/matrix-scene.js';

// jsdom has no WebGL, so the renderer is stubbed; everything else is real
vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => ({
      // jsdom lacks pointer capture, which OrbitControls uses
      domElement: Object.assign(document.createElement('canvas'), {
        setPointerCapture: () => {},
        releasePointerCapture: () => {},
      }),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
      forceContextLoss: vi.fn(),
    })),
  };
});

const file = (path, region, uses = [], usedBy = []) => ({
  path,
  label: path,
  region,
  lines: 100,
  uses,
  usedBy,
});
const map = {
  files: [
    file('a', 'trade', ['b', 'c'], ['d']),
    file('b', 'trade', [], ['a']),
    file('c', 'state', [], ['a']),
    file('d', 'people', ['a']),
    file('e', 'people'),
  ],
  regions: [
    { id: 'trade', files: ['a', 'b'] },
    { id: 'state', files: ['c'] },
    { id: 'people', files: ['d', 'e'] },
  ],
};

let container;
let size;
let frames;
let onPick;
let onLost;
let scene;

const renderer = () => THREE.WebGLRenderer.mock.results.at(-1).value;
const refresh = (times = 1) => {
  for (let i = 0; i < times; i += 1) {
    for (const callback of frames.splice(0)) callback(0);
  }
};
/** What the last frame drew. */
const drawn = () => {
  const [root, camera] = renderer().render.mock.calls.at(-1);
  const of = (kind) => root.children.filter((o) => o.userData.kind === kind);
  return { root, camera, of };
};
const labels = () =>
  drawn()
    .of('label')
    .filter((o) => o.visible)
    .map((o) => o.userData.text)
    .sort();

/** Clicks where a file's star is on screen, or away from any star. */
const clickOn = (path) => {
  const { camera, of } = drawn();
  const star = of('star').find((o) => o.userData.path === path);
  const at = star
    ? star.position.clone().project(camera)
    : new THREE.Vector3(-1, 1, 0);
  const point = {
    clientX: ((at.x + 1) / 2) * size.width,
    clientY: ((1 - at.y) / 2) * size.height,
    bubbles: true,
  };
  const canvas = renderer().domElement;
  canvas.dispatchEvent(new MouseEvent('pointerdown', point));
  canvas.dispatchEvent(new MouseEvent('click', point));
};

const create = () => {
  scene = createMatrixScene(container, {
    map,
    regionName: (id) => `region ${id}`,
    isReducedMotion: () => true,
    onPick,
    onLost,
  });
  scene.show(TOP);
  refresh();
};

beforeEach(() => {
  frames = [];
  size = { width: 800, height: 600 };
  vi.stubGlobal('requestAnimationFrame', (cb) => frames.push(cb));
  vi.stubGlobal('cancelAnimationFrame', (id) => frames.splice(id - 1, 1));
  container = document.createElement('div');
  Object.defineProperties(container, {
    clientWidth: { get: () => size.width },
    clientHeight: { get: () => size.height },
  });
  vi.spyOn(
    HTMLCanvasElement.prototype,
    'getBoundingClientRect'
  ).mockImplementation(() => ({ left: 0, top: 0, ...size }));
  onPick = vi.fn();
  onLost = vi.fn();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the code sphere at each level', () => {
  beforeEach(create);

  it('starts with every file, the region names, and a lane per linked pair', () => {
    expect(drawn().of('star')).toHaveLength(map.files.length);
    expect(drawn().of('lane')).toHaveLength(2);
    expect(labels()).toEqual(['region people', 'region state', 'region trade']);
  });

  it("opens a star's region from the top", () => {
    clickOn('c');
    expect(onPick).toHaveBeenCalledWith({ type: 'open', region: 'state' });
  });

  it('spreads the open region out, with no lanes, and opens its files', () => {
    scene.show({ ...TOP, region: 'trade' });
    refresh();
    expect(drawn().of('lane')).toHaveLength(0);
    expect(labels()).toEqual(['a', 'b']);
    clickOn('b');
    expect(onPick).toHaveBeenCalledWith({
      type: 'open',
      region: 'trade',
      file: 'b',
    });
  });

  it('ignores a star that the panel has no button for', () => {
    scene.show({ ...TOP, region: 'trade' });
    refresh();
    clickOn('e');
    expect(onPick).not.toHaveBeenCalledWith(
      expect.objectContaining({ file: 'e' })
    );
  });

  it("draws only the open file's lanes, wherever they lead", () => {
    scene.show({ ...TOP, region: 'trade', file: 'a' });
    refresh();
    expect(drawn().of('lane')).toHaveLength(3);
    expect(labels()).toEqual(['a', 'b', 'c', 'd']);
    clickOn('d');
    expect(onPick).toHaveBeenCalledWith({
      type: 'open',
      region: 'people',
      file: 'd',
    });
  });

  it('does not take a drag for a click', () => {
    const canvas = renderer().domElement;
    canvas.dispatchEvent(new MouseEvent('pointerdown', { clientX: 0 }));
    canvas.dispatchEvent(new MouseEvent('click', { clientX: 400 }));
    expect(onPick).not.toHaveBeenCalled();
  });

  it('makes nothing new from one frame to the next', () => {
    const before = drawn().root.children.length;
    const labelTexture = drawn().of('label')[0].material.map;
    refresh(5);
    expect(drawn().root.children).toHaveLength(before);
    expect(drawn().of('label')[0].material.map).toBe(labelTexture);
  });
});

describe("the code sphere's size and end", () => {
  beforeEach(create);

  it('keeps the whole sphere in view when the phone is turned', () => {
    const wide = drawn().camera.position.length();
    size = { width: 300, height: 600 };
    scene.resize();
    refresh();
    expect(renderer().setSize).toHaveBeenLastCalledWith(300, 600);
    expect(drawn().camera.aspect).toBe(0.5);
    expect(drawn().camera.position.length()).toBeGreaterThan(wide);
  });

  it('waits, rather than drawing, while it has no size', () => {
    const calls = renderer().render.mock.calls.length;
    size = { width: 0, height: 0 };
    scene.resize();
    refresh();
    expect(renderer().render.mock.calls).toHaveLength(calls);
    expect(onLost).not.toHaveBeenCalled();
  });

  it('gives way when the browser drops the WebGL context', () => {
    renderer().domElement.dispatchEvent(new Event('webglcontextlost'));
    expect(onLost).toHaveBeenCalledOnce();
  });

  it('gives way, and stops, when a frame fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderer().render.mockImplementation(() => {
      throw new Error('drawing failed');
    });
    refresh();
    expect(onLost).toHaveBeenCalledOnce();
    expect(frames).toHaveLength(0);
  });

  it('frees everything it made, and its WebGL context', () => {
    scene.show({ ...TOP, region: 'trade', file: 'a' });
    refresh();
    const { root } = drawn();
    const leaked = new Set();
    for (const { material, geometry, userData } of root.children) {
      leaked.add(material).add(material.map);
      // Three.js shares one geometry between all sprites
      if (userData.kind === 'lane') leaked.add(geometry);
    }
    leaked.delete(null);
    for (const thing of leaked) {
      thing.addEventListener('dispose', () => leaked.delete(thing));
    }
    expect(leaked.size).toBeGreaterThan(map.files.length);

    const { domElement, dispose, forceContextLoss } = renderer();
    scene.dispose();
    expect([...leaked]).toEqual([]);
    expect(dispose).toHaveBeenCalledOnce();
    expect(forceContextLoss).toHaveBeenCalledOnce();
    expect(domElement.isConnected).toBe(false);
    expect(container.children).toHaveLength(0);
    expect(frames).toHaveLength(0);

    // Losing the context on purpose is not a failure to report
    domElement.dispatchEvent(new Event('webglcontextlost'));
    expect(onLost).not.toHaveBeenCalled();
  });
});

it('creates one WebGL context, and lets its failure through', () => {
  THREE.WebGLRenderer.mockClear();
  create();
  expect(THREE.WebGLRenderer).toHaveBeenCalledOnce();
  THREE.WebGLRenderer.mockImplementationOnce(() => {
    throw new Error('Error creating WebGL context.');
  });
  expect(create).toThrow('WebGL');
  expect(container.children).toHaveLength(1);
});
