// @vitest-environment jsdom
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  LABEL_CONFIG,
  MATRIX_CONFIG,
  STARMAP_CONFIG,
} from '../../src/game/render-config.js';
import { TOP } from '../../src/features/matrix/matrix-navigation.js';
import { createMatrixScene } from '../../src/features/matrix/matrix-scene.js';

// jsdom has no WebGL, so the renderer is stubbed; everything else is real
vi.mock('three', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    WebGLRenderer: vi.fn(() => ({
      // jsdom lacks pointer capture and layout, which OrbitControls uses
      domElement: Object.defineProperties(document.createElement('canvas'), {
        setPointerCapture: { value: () => {} },
        releasePointerCapture: { value: () => {} },
        clientHeight: { value: 600 },
      }),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      setTransparentSort: vi.fn(),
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
let reducedMotion;
let language;
let now;

const renderer = () => THREE.WebGLRenderer.mock.results.at(-1).value;
const refresh = (times = 1) => {
  for (let i = 0; i < times; i += 1) {
    now += FRAME_MS;
    for (const callback of frames.splice(0)) callback(now);
  }
};
const FRAME_MS = 50;
const framesIn = (seconds) => Math.ceil((seconds * 1000) / FRAME_MS) + 1;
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

/** The middle of a name on screen, as the pointer events give it. */
const middleOfName = (text) => {
  const { camera, of } = drawn();
  const label = of('label').find((o) => o.userData.text === text);
  const at = label.position.clone().project(camera);
  const lift =
    (1 / 2 - LABEL_CONFIG.anchorCenterY) * STARMAP_CONFIG.LABEL_HEIGHT_PX;
  return {
    clientX: ((at.x + 1) / 2) * size.width,
    clientY: ((1 - at.y) / 2) * size.height - lift,
    bubbles: true,
  };
};
const send = (type, point) =>
  renderer().domElement.dispatchEvent(new MouseEvent(type, point));
/** Presses on the canvas, and moves far enough to be turning the sphere. */
const drag = () => {
  send('pointerdown', { clientX: 400, clientY: 300 });
  send('pointermove', { clientX: 440, clientY: 300, buttons: 1 });
};
const clickOnName = (text) => {
  const point = middleOfName(text);
  send('pointerdown', point);
  send('click', point);
};

const create = (shownMap = map) => {
  scene = createMatrixScene(container, {
    map: shownMap,
    regionName: (id) => `${language} ${id}`,
    isReducedMotion: () => reducedMotion,
    onPick,
    onLost,
  });
  scene.show(TOP);
  refresh();
};

beforeEach(() => {
  THREE.WebGLRenderer.mockClear();
  reducedMotion = true;
  language = 'region';
  now = 0;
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
  beforeEach(() => create());

  it('starts with every file, the region names, and a lane per linked pair', () => {
    expect(drawn().of('star')).toHaveLength(map.files.length);
    expect(drawn().of('lane')).toHaveLength(2);
    expect(labels()).toEqual(['region people', 'region state', 'region trade']);
  });

  it('fades each beam from the colour of one region to that of the other', () => {
    const { trade, state, people } = MATRIX_CONFIG.regionColors;
    const ends = drawn()
      .of('lane')
      .map(({ material: { uniforms } }) =>
        [uniforms.from.value.getHex(), uniforms.to.value.getHex()].sort()
      );
    expect(ends).toHaveLength(2);
    expect(ends).toContainEqual([trade, state].sort());
    expect(ends).toContainEqual([trade, people].sort());
  });

  it('keeps the names of regions on the far side readable', () => {
    const names = drawn()
      .of('label')
      .filter((o) => o.visible);
    expect(names.map((o) => o.material.opacity)).toEqual([1, 1, 1]);
  });

  it('uses only shader parts that this version of Three.js has', () => {
    const [lane] = drawn().of('lane');
    const source = [lane, ...lane.children]
      .map(({ material }) => material.vertexShader + material.fragmentShader)
      .join('');
    const parts = [...source.matchAll(/#include <(\w+)>/g)].map(([, n]) => n);
    expect(parts).not.toHaveLength(0);
    expect(Object.keys(THREE.ShaderChunk)).toEqual(
      expect.arrayContaining(parts)
    );
  });

  it('gives smoothstep its edges in order, or the result is undefined', () => {
    const [lane] = drawn().of('lane');
    const source = [lane, ...lane.children]
      .map(({ material }) => material.vertexShader + material.fragmentShader)
      .join('');
    const edges = [...source.matchAll(/smoothstep\(([\d.]+), ([\d.]+)/g)];
    expect(edges).not.toHaveLength(0);
    for (const [, low, high] of edges) {
      expect(Number(low)).toBeLessThan(Number(high));
    }
  });

  it('marks a click that opens nothing, so that it starts no double-click', () => {
    const click = (point) => {
      send('pointerdown', point);
      return send('click', { ...point, cancelable: true });
    };
    const target = middleOfName('region state');
    expect(click(target)).toBe(true);
    expect(click({ clientX: 0, clientY: 0 })).toBe(false);
    send('pointerdown', { ...target, clientX: target.clientX - 100 });
    expect(send('click', { ...target, cancelable: true })).toBe(false);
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

  it('writes the code on each lane in the colour the panel gives its list', () => {
    scene.show({ ...TOP, region: 'trade', file: 'a' });
    refresh();
    const colors = drawn()
      .of('lane')
      .map((lane) => lane.children[0].material.uniforms.color.value.getHex());
    const { uses, usedBy } = MATRIX_CONFIG.laneColors;
    expect(colors).toEqual([uses, uses, usedBy]);
  });

  it("draws only the open file's lanes, wherever they lead", () => {
    scene.show({ ...TOP, region: 'trade', file: 'a' });
    refresh();
    expect(drawn().of('lane')).toHaveLength(3);
    // One that would cover another is left out, but never the open file's
    expect(labels()).toContain('a');
    expect(labels()).toContain('c');
    expect(labels()).not.toContain('e');
    clickOn('d');
    expect(onPick).toHaveBeenCalledWith({
      type: 'open',
      region: 'people',
      file: 'd',
    });
  });

  it("opens a region or a file from its name, but not the open file's", () => {
    clickOnName('region state');
    expect(onPick).toHaveBeenLastCalledWith({ type: 'open', region: 'state' });

    scene.show({ ...TOP, region: 'trade', file: 'a' });
    refresh();
    clickOnName('c');
    expect(onPick).toHaveBeenLastCalledWith({
      type: 'open',
      region: 'state',
      file: 'c',
    });
    onPick.mockClear();
    clickOnName('a');
    expect(onPick).not.toHaveBeenCalledWith(
      expect.objectContaining({ file: 'a' })
    );
  });

  it('gives a click on a nearer star to the star, not to a name behind it', () => {
    scene.dispose();
    const crowd = Array.from({ length: 80 }, (_, i) => `file ${i}`);
    create({
      files: crowd.map((path) => file(path, 'trade')),
      regions: [{ id: 'trade', files: crowd }],
    });
    scene.show({ ...TOP, region: 'trade' });
    refresh();
    const { camera, of } = drawn();
    const names = of('label').filter((o) => o.visible);
    const distance = ({ position }) => position.distanceTo(camera.position);
    const onScreen = ({ position }) => {
      const at = position.clone().project(camera);
      return [((at.x + 1) / 2) * size.width, ((1 - at.y) / 2) * size.height];
    };
    let onStars = 0;
    let onNames = 0;
    for (const name of names) {
      const { text } = name.userData;
      const point = middleOfName(text);
      // Moved to the middle of a nearer star, if this name is drawn over one
      const near = of('star').find((star) => {
        const [x, y] = onScreen(star);
        return (
          distance(star) < distance(name) &&
          Math.abs(x - point.clientX) < 5 &&
          Math.abs(y - point.clientY) < 5
        );
      });
      if (near) {
        const [clientX, clientY] = onScreen(near);
        Object.assign(point, { clientX, clientY });
      }
      send('pointerdown', point);
      send('click', point);
      const { file: opened } = onPick.mock.lastCall[0];
      if (near) {
        expect(opened).toBe(near.userData.path);
        onStars += 1;
      } else if (opened === text) onNames += 1;
    }
    expect(onStars).toBeGreaterThan(0);
    // With no nearer star there, the name still wins
    expect(onNames).toBeGreaterThan(0);
  });

  it('shows a pointer over what a click would open, and only there', () => {
    const { style } = renderer().domElement;
    send('pointermove', middleOfName('region state'));
    refresh();
    expect(style.cursor).toBe('pointer');
    send('pointermove', { clientX: 0, clientY: 0 });
    refresh();
    expect(style.cursor).toBe('');

    // The sphere can change under a pointer that stays still
    send('pointermove', middleOfName('region state'));
    refresh();
    size = { width: 800, height: 1600 };
    scene.resize();
    refresh();
    expect(style.cursor).toBe('');
  });

  it('keeps the top quiet until a region is pointed at, then lights it', () => {
    const running = () =>
      drawn()
        .of('lane')
        .filter((lane) => lane.children[0].visible).length;
    const bright = () =>
      drawn()
        .of('lane')
        .filter(
          (lane) =>
            lane.material.uniforms.opacity.value === MATRIX_CONFIG.laneOpacity
        ).length;
    const starColor = (path) =>
      drawn()
        .of('star')
        .find((o) => o.userData.path === path)
        .material.color.getHex();
    const before = starColor('e');
    expect([running(), bright()]).toEqual([0, 0]);

    send('pointermove', middleOfName('region state'));
    refresh();
    expect([running(), bright()]).toEqual([1, 1]);
    expect(starColor('e')).not.toBe(before);

    send('pointermove', { clientX: 0, clientY: 0 });
    refresh();
    expect([running(), bright()]).toEqual([0, 0]);
    expect(starColor('e')).toBe(before);
  });

  it('runs the code on a file lane only while its other end is pointed at', () => {
    scene.show({ ...TOP, region: 'trade', file: 'a' });
    refresh();
    const running = () =>
      drawn()
        .of('lane')
        .filter((lane) => lane.children[0].visible).length;
    expect(running()).toBe(0);

    send('pointermove', middleOfName('c'));
    refresh();
    expect(running()).toBe(1);

    send('pointermove', { clientX: 0, clientY: 0 });
    refresh();
    expect(running()).toBe(0);
  });

  it('shows no pointer during a drag, or once the pointer has left', () => {
    const { style } = renderer().domElement;
    const over = middleOfName('region state');
    send('pointermove', { ...over, buttons: 1 });
    refresh();
    expect(style.cursor).toBe('');
    send('pointermove', over);
    refresh();
    expect(style.cursor).toBe('pointer');
    send('pointerleave', {});
    refresh();
    expect(style.cursor).toBe('');
  });

  it('does not take a drag for a click', () => {
    const end = middleOfName('region state');
    send('pointerdown', { ...end, clientX: end.clientX - 100 });
    send('click', end);
    expect(onPick).not.toHaveBeenCalled();
    // It would have opened something, had it been a click
    send('pointerdown', end);
    send('click', end);
    expect(onPick).toHaveBeenCalledOnce();
  });

  it('names the regions again after a switch of language, wherever it happens', () => {
    const old = drawn().of('label');
    const freed = old.map(({ material }) => {
      const onDispose = vi.fn();
      material.map.addEventListener('dispose', onDispose);
      return onDispose;
    });
    language = 'región';
    scene.show({ ...TOP, region: 'trade' });
    scene.relabel();
    refresh();
    expect(labels()).toEqual(['a', 'b']);
    scene.show(TOP);
    refresh();
    expect(labels()).toEqual(['región people', 'región state', 'región trade']);
    for (const onDispose of freed) expect(onDispose).toHaveBeenCalledOnce();
    expect(THREE.WebGLRenderer).toHaveBeenCalledOnce();
  });

  // Chinese and Japanese share a region's name, but not the font it is drawn in
  it('draws a name again that a switch of language leaves the same', () => {
    const before = drawn()
      .of('label')
      .map(({ material }) => material.map);
    scene.relabel();
    const after = drawn()
      .of('label')
      .map(({ material }) => material.map);
    expect(before.length).toBeGreaterThan(0);
    for (const texture of before) expect(after).not.toContain(texture);
  });

  it('makes nothing new from one frame to the next', () => {
    const before = drawn().root.children.length;
    const labelTexture = drawn().of('label')[0].material.map;
    refresh(5);
    expect(drawn().root.children).toHaveLength(before);
    expect(drawn().of('label')[0].material.map).toBe(labelTexture);
  });
});

it("draws its stars with its own glow, not the star map's", () => {
  const context = document.createElement('canvas').getContext('2d');
  const addColorStop = vi.fn();
  vi.spyOn(
    Object.getPrototypeOf(context),
    'createRadialGradient'
  ).mockReturnValue({ addColorStop });
  create();
  expect(addColorStop.mock.calls).toEqual(
    expect.arrayContaining(MATRIX_CONFIG.starStops)
  );
});

describe("the code sphere's size and end", () => {
  beforeEach(() => create());

  it('keeps the whole sphere in view when the phone is turned', () => {
    const wide = drawn().camera.position.length();
    size = { width: 300, height: 600 };
    scene.resize();
    refresh();
    expect(renderer().setSize).toHaveBeenLastCalledWith(300, 600);
    expect(drawn().camera.aspect).toBe(0.5);
    expect(drawn().camera.position.length()).toBeGreaterThan(wide);
  });

  it('shows the whole sphere in a very narrow view, and after it widens', () => {
    const farthest = () => {
      const { camera, of } = drawn();
      camera.updateMatrixWorld();
      const reach = camera.position.length();
      const half = Math.asin(MATRIX_CONFIG.radius / reach);
      const up = (camera.fov * Math.PI) / 360;
      const across = Math.atan(Math.tan(up) * camera.aspect);
      expect(of('star')).toHaveLength(map.files.length);
      return half / Math.min(up, across);
    };
    for (const [width, height] of [
      [256, 960],
      [512, 700],
    ]) {
      size = { width, height };
      scene.resize();
      refresh();
      expect(farthest()).toBeLessThan(1);
    }
  });

  it.each([
    ['out', 'maxDistance'],
    ['in', 'minDistance'],
  ])(
    "keeps the visitor's zoom, all the way %s, in a narrower view",
    (_, limit) => {
      const { camera } = drawn();
      camera.position.setLength(MATRIX_CONFIG[limit]);
      refresh();
      for (const width of [300, 800]) {
        size = { width, height: 600 };
        scene.resize();
        refresh();
      }
      expect(camera.position.length()).toBeCloseTo(MATRIX_CONFIG[limit]);
      // And from the narrow view, through the wide one, and back
      size = { width: 300, height: 600 };
      scene.resize();
      refresh();
      camera.position.setLength(MATRIX_CONFIG[limit]);
      refresh(); // the limit may be elsewhere in this view
      const narrow = camera.position.length();
      for (const width of [800, 300]) {
        size = { width, height: 600 };
        scene.resize();
        refresh();
      }
      expect(camera.position.length()).toBeCloseTo(narrow);
    }
  );

  it.each([
    ['on a phone', [100, 400], { width: 390, height: 300 }],
    ['among short ones', [20, 80], { width: 1600, height: 1200 }],
  ])('shows %s which files are longer', (_, lengths, view) => {
    scene.dispose();
    const [short, long] = lengths.map(String);
    create({
      files: lengths.map((lines) => ({ ...file(`${lines}`, 'trade'), lines })),
      regions: [{ id: 'trade', files: [short, long] }],
    });
    size = view;
    scene.resize();
    refresh();
    const widthOf = (path) =>
      drawn()
        .of('star')
        .find((o) => o.userData.path === path).scale.x;
    // Area follows length, so four times the lines is twice the width
    expect(widthOf(long) / widthOf(short)).toBeCloseTo(2);
  });

  it('changes size only as it draws, so that dragging never shows a blank', () => {
    const { setSize } = renderer();
    const calls = setSize.mock.calls.length;
    size = { width: 300, height: 600 };
    scene.resize();
    expect(setSize.mock.calls).toHaveLength(calls);
    refresh();
    refresh();
    expect(setSize.mock.calls).toHaveLength(calls + 1);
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

  it('gives way, rather than taking the viewer down, when a level fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    scene.show({ ...TOP, region: 'trade' }); // its names can't be drawn
    expect(onLost).toHaveBeenCalledOnce();
    expect(console.error).toHaveBeenCalledOnce();
  });

  it('gives way in the same way when the regions cannot be renamed', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    language = 'región';
    scene.relabel();
    expect(onLost).toHaveBeenCalledOnce();
    expect(console.error).toHaveBeenCalledOnce();
  });

  it('frees everything it made, and its WebGL context', () => {
    // The top level's beams are not on the scene once a file is open
    const everything = () =>
      drawn().root.children.flatMap((o) => [o, ...o.children]);
    const top = everything();
    scene.show({ ...TOP, region: 'trade', file: 'a' });
    refresh();
    const leaked = new Set();
    for (const { material, geometry, userData } of [...top, ...everything()]) {
      leaked.add(material).add(material.map);
      // Three.js shares one geometry between all sprites
      if (['lane', 'code'].includes(userData.kind)) leaked.add(geometry);
    }
    leaked.delete(null);
    leaked.delete(undefined); // a beam's material has no map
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

describe('movement on the code sphere', () => {
  const eye = () => drawn().camera.position.clone();
  const starAt = (path) =>
    drawn()
      .of('star')
      .find((o) => o.userData.path === path)
      .position.clone();
  const fileA = { ...TOP, region: 'trade', file: 'a' };
  const travelFrames = framesIn(MATRIX_CONFIG.travelSeconds);
  /** Opens a file from the far side of the sphere, and starts on the way. */
  const setOutForA = () => {
    create();
    scene.show(fileA);
    refresh();
    const { camera } = drawn();
    const opposite = starAt('a').negate().setLength(camera.position.length());
    scene.show(TOP);
    refresh();
    reducedMotion = false;
    camera.position.copy(opposite);
    scene.show(fileA);
    refresh(3);
  };

  it.each([
    ['drags', drag],
    [
      'zooms',
      () => renderer().domElement.dispatchEvent(new WheelEvent('wheel')),
    ],
  ])('turns slowly until the visitor %s it', (_, hold) => {
    reducedMotion = false;
    create();
    refresh(travelFrames);
    const start = eye();
    refresh(10);
    expect(eye().distanceTo(start)).toBeGreaterThan(1);
    expect(eye().length()).toBeCloseTo(start.length(), 3);

    hold();
    send('pointerup', {});
    refresh(framesIn(20)); // a drag slides to a stop
    const held = eye();
    refresh(10);
    expect(eye().distanceTo(held)).toBeCloseTo(0, 3);
  });

  it.each([
    ['a beam between regions', TOP],
    ["an open file's lane", fileA],
  ])('runs code along %s, but holds it still for reduced motion', (_, at) => {
    create();
    scene.show(at);
    refresh();
    const time = () => drawn().of('lane')[0].children[0].material.uniforms.time;
    const still = time().value;
    refresh(5);
    expect(time().value).toBe(still);
    reducedMotion = false;
    refresh(5);
    expect(time().value).toBeGreaterThan(still);
  });

  it('travels to a new level over many frames, stars and lanes included', () => {
    reducedMotion = false;
    create();
    const before = { eye: eye(), star: starAt('c') };
    scene.show(fileA);
    refresh(2);
    const during = { eye: eye(), star: starAt('c') };
    refresh(travelFrames);
    const after = { eye: eye(), star: starAt('c') };
    for (const part of ['eye', 'star']) {
      const whole = before[part].distanceTo(after[part]);
      expect(whole).toBeGreaterThan(10);
      expect(before[part].distanceTo(during[part])).toBeLessThan(whole / 2);
    }
    expect(after.star.length()).toBeCloseTo(
      MATRIX_CONFIG.radius * MATRIX_CONFIG.recededRadius
    );
    // A lane is drawn from its middle, so that is halfway between its ends
    const middles = drawn()
      .of('lane')
      .map((lane) => lane.position);
    const expected = starAt('a').add(after.star).multiplyScalar(0.5);
    expect(
      Math.min(...middles.map((middle) => middle.distanceTo(expected)))
    ).toBeCloseTo(0);
  });

  it('brings the open file to the near side', () => {
    create();
    scene.show(fileA);
    refresh();
    expect(eye().angleTo(starAt('a'))).toBeLessThan(1);
  });

  it('stops travelling when the visitor takes hold', () => {
    setOutForA();
    drag();
    refresh(framesIn(20)); // a drag slides to a stop
    const held = eye();
    refresh(travelFrames);
    expect(eye().distanceTo(held)).toBeCloseTo(0, 3);
    expect(eye().angleTo(starAt('a'))).toBeGreaterThan(1);
    // The stars still finish, or the level would stay half built
    expect(starAt('c').length()).toBeCloseTo(
      MATRIX_CONFIG.radius * MATRIX_CONFIG.recededRadius
    );
  });

  it('finishes the journey through a double-click, whose second press holds still', () => {
    setOutForA();
    send('pointerdown', { clientX: 400, clientY: 300 });
    // A hand is never quite still
    send('pointermove', { clientX: 401, clientY: 300, buttons: 1 });
    send('pointerup', { clientX: 401, clientY: 300 });
    refresh(travelFrames);
    expect(eye().angleTo(starAt('a'))).toBeLessThan(1);
  });

  it.each(['pointerup', 'pointercancel'])(
    'keeps travelling when a drag from elsewhere crosses it after a %s',
    (end) => {
      setOutForA();
      send('pointerdown', { clientX: 400, clientY: 300 });
      send(end, { clientX: 400, clientY: 300 });
      // Such as selecting text in the panel
      send('pointermove', { clientX: 100, clientY: 300, buttons: 1 });
      refresh(travelFrames);
      expect(eye().angleTo(starAt('a'))).toBeLessThan(1);
    }
  );

  it('leaves the view alone when the source opens and closes', () => {
    create();
    scene.show(fileA);
    refresh();
    const [lane] = drawn().of('lane');
    scene.show({ ...fileA, source: true });
    refresh();
    expect(drawn().of('lane')[0]).toBe(lane);
  });

  it('arrives at once, and never turns, with reduced motion', () => {
    create();
    const start = eye();
    refresh(10);
    expect(eye().distanceTo(start)).toBeCloseTo(0, 6);
    scene.show(fileA);
    refresh();
    const arrived = eye();
    expect(arrived.distanceTo(start)).toBeGreaterThan(10);
    refresh(travelFrames);
    expect(eye().distanceTo(arrived)).toBeCloseTo(0, 6);
  });

  it('fades names in on every visit, but not one that never left', () => {
    reducedMotion = false;
    create();
    const opacityOf = (text) =>
      drawn()
        .of('label')
        .find((o) => o.userData.text === text).material.opacity;
    const trade = { ...TOP, region: 'trade' };
    const firstFrame = (place, name) => {
      scene.show(place);
      refresh();
      return opacityOf(name);
    };
    const first = firstFrame(trade, 'a');
    refresh(travelFrames);
    const settled = opacityOf('a');
    expect(first).toBeLessThan(settled / 2);
    // Named on both levels
    expect(firstFrame(fileA, 'a')).toBeGreaterThan(settled / 2);
    refresh(travelFrames);
    scene.show(TOP);
    refresh(travelFrames);
    expect(firstFrame(trade, 'a')).toBeLessThan(settled / 2);
  });

  it('rings what was just left, for a few seconds', () => {
    create();
    const ring = () => drawn().of('ring')[0];
    expect(ring().visible).toBe(false);
    scene.show(fileA);
    scene.show({ ...TOP, region: 'trade', left: 'a' });
    refresh();
    expect(ring().visible).toBe(true);
    expect(ring().position.distanceTo(starAt('a'))).toBeCloseTo(0);
    refresh(framesIn(MATRIX_CONFIG.ringSeconds));
    expect(ring().visible).toBe(false);

    scene.show({ ...TOP, left: 'trade' });
    refresh();
    expect(ring().visible).toBe(true);
    scene.show({ ...TOP, region: 'people' });
    refresh();
    expect(ring().visible).toBe(false);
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
