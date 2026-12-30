// @vitest-environment jsdom
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createOrbitControls,
  createRenderer,
} from '../../src/game/engine/three-setup.js';

// jsdom has no WebGL, so the renderer is stubbed; everything else is real
vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal()),
  WebGLRenderer: vi.fn(() => ({ setTransparentSort: vi.fn() })),
}));

const START = 1000;
const ZOOM_SPEED = 1.2;
/** What one step of the wheel does to the distance, whatever its size */
const ZOOM_STEP = 0.95 ** ZOOM_SPEED;

describe('colours', () => {
  it('reach the screen as they are written, with no conversion', () => {
    expect(createRenderer().outputColorSpace).toBe(THREE.LinearSRGBColorSpace);
    expect(new THREE.Color(0x336699).toArray()).toEqual([0.2, 0.4, 0.6]);
  });
});

describe('renderer options', () => {
  it('smooths edges and sorts like the star map, unless told otherwise', () => {
    const renderer = createRenderer();
    expect(THREE.WebGLRenderer).toHaveBeenLastCalledWith({ antialias: true });
    expect(renderer.setTransparentSort).toHaveBeenCalledOnce();
  });

  it('leaves both to a scene that does them itself', () => {
    const renderer = createRenderer({
      antialias: false,
      powerPreference: 'high-performance',
      sortFarthestFirst: false,
    });
    expect(THREE.WebGLRenderer).toHaveBeenLastCalledWith({
      antialias: false,
      powerPreference: 'high-performance',
    });
    expect(renderer.setTransparentSort).not.toHaveBeenCalled();
    expect(renderer.outputColorSpace).toBe(THREE.LinearSRGBColorSpace);
  });
});

describe('see-through things', () => {
  const camera = new THREE.PerspectiveCamera(60, 1, 1, 10000);
  camera.position.set(0, 0, 100);
  camera.updateMatrixWorld();
  const toScreen = new THREE.Matrix4().multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse
  );
  /** As Three.js hands it over. The camera is at 100, looking toward lower z */
  const item = (name, at, id, rest) => ({
    name,
    id,
    groupOrder: 0,
    renderOrder: 0,
    z: new THREE.Vector4(0, 0, at, 1).applyMatrix4(toScreen).z,
    ...rest,
  });
  const drawn = (...items) => {
    const [[order]] = createRenderer().setTransparentSort.mock.calls;
    return items.sort(order).map(({ name }) => name);
  };

  it('draw from the farthest to the nearest, and first when behind the camera', () => {
    expect(
      drawn(
        item('near star', 50, 1),
        item('lane from Sol, behind', 500, 2),
        item('far star', -900, 3),
        item('another lane from Sol', 500, 4)
      )
    ).toEqual([
      'lane from Sol, behind',
      'another lane from Sol',
      'far star',
      'near star',
    ]);
  });

  it('draw in the order they are given, whatever their depth', () => {
    expect(
      drawn(
        item('last group', -900, 1, { groupOrder: 1 }),
        item('label', 500, 2, { renderOrder: 1 }),
        item('star', 50, 3)
      )
    ).toEqual(['star', 'label', 'last group']);
  });
});

describe('camera controls', () => {
  let canvas;
  let button;
  let camera;
  let controls;

  beforeEach(() => {
    // jsdom lacks pointer capture and layout, which OrbitControls uses
    canvas = Object.defineProperties(document.createElement('canvas'), {
      setPointerCapture: { value: () => {} },
      releasePointerCapture: { value: () => {} },
      clientHeight: { value: 600 },
    });
    button = document.createElement('button');
    document.body.append(canvas, button);
    camera = new THREE.PerspectiveCamera();
    camera.position.set(0, 0, START);
    controls = createOrbitControls(camera, canvas);
    controls.zoomSpeed = ZOOM_SPEED;
  });

  afterEach(() => {
    controls.dispose();
    document.body.replaceChildren();
  });

  /** jsdom has no PointerEvent */
  const send = (target, type, { id = 1, touch = false, x, y, ...rest }) => {
    const at = { clientX: x, clientY: y };
    const event = new MouseEvent(type, { bubbles: true, ...at, ...rest });
    Object.defineProperties(event, {
      pointerId: { value: id },
      pointerType: { value: touch ? 'touch' : 'mouse' },
      pageX: { value: x },
      pageY: { value: y },
    });
    target.dispatchEvent(event);
  };
  const distance = () => controls.getDistance();
  const heading = () => controls.getAzimuthalAngle();

  it.each([
    ['a trackpad', { deltaY: 1 }],
    ['a wheel', { deltaY: 100 }],
    ['a fast wheel', { deltaY: 480 }],
    ['a wheel that counts lines', { deltaY: 3, deltaMode: 1 }],
    ['a pinch on a trackpad', { deltaY: 2, ctrlKey: true }],
  ])('zoom by the same step for each event from %s', (_, init) => {
    canvas.dispatchEvent(new WheelEvent('wheel', init));
    expect(distance()).toBeCloseTo(START / ZOOM_STEP);
    canvas.dispatchEvent(
      new WheelEvent('wheel', { ...init, deltaY: -init.deltaY })
    );
    expect(distance()).toBeCloseTo(START);
  });

  it('zoom by the same step for each move of a middle-button drag', () => {
    send(canvas, 'pointerdown', { button: 1, x: 100, y: 100 });
    send(canvas, 'pointermove', { x: 100, y: 101 });
    expect(distance()).toBeCloseTo(START / ZOOM_STEP);
    send(canvas, 'pointermove', { x: 100, y: 160 });
    expect(distance()).toBeCloseTo(START / ZOOM_STEP ** 2);
  });

  it('turn with one finger, whatever another finger does off the canvas', () => {
    send(canvas, 'pointerdown', { touch: true, x: 100, y: 100 });
    send(canvas, 'pointermove', { touch: true, x: 130, y: 100 });
    const turned = heading();
    expect(turned).not.toBe(0);

    const other = { touch: true, id: 2 };
    send(button, 'pointerdown', { ...other, x: 700, y: 500 });
    send(button, 'pointermove', { ...other, x: 720, y: 520 });
    send(button, 'pointerup', { ...other, x: 720, y: 520 });
    expect(heading()).toBe(turned);

    send(canvas, 'pointermove', { touch: true, x: 160, y: 100 });
    expect(heading()).toBeCloseTo(2 * turned);
  });

  it('survive a finger lifting off a panel during a mouse drag', () => {
    // dispatchEvent reports a listener's error here instead of throwing it
    const onError = vi.fn((event) => event.preventDefault());
    window.addEventListener('error', onError);
    try {
      send(canvas, 'pointerdown', { button: 0, x: 100, y: 100 });
      send(button, 'pointerup', { touch: true, id: 2, x: 700, y: 500 });
      expect(onError).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('error', onError);
    }
    send(canvas, 'pointermove', { x: 130, y: 100 });
    expect(heading()).not.toBe(0);
  });

  it('stay still for the finger left behind by a pinch', () => {
    const [one, two] = [1, 2].map((id) => ({ id, touch: true, y: 100 }));
    const pinch = () => {
      send(canvas, 'pointerdown', { ...one, x: 100 });
      send(canvas, 'pointerdown', { ...two, x: 200 });
      send(canvas, 'pointermove', { ...two, x: 300 });
    };
    pinch();
    const zoomed = distance();
    expect(zoomed).toBeLessThan(START);
    send(canvas, 'pointerup', { ...two, x: 300 });
    const pinched = heading();
    send(canvas, 'pointermove', { ...one, x: 160 });
    expect(heading()).toBe(pinched);

    send(canvas, 'pointerup', { ...one, x: 160 });
    pinch();
    expect(distance()).toBeLessThan(zoomed);
    send(canvas, 'pointerup', { ...one, x: 100 });
    send(canvas, 'pointerup', { ...two, x: 300 });
    const before = heading();
    send(canvas, 'pointerdown', { ...one, x: 100 });
    send(canvas, 'pointermove', { ...one, x: 160 });
    expect(heading()).not.toBe(before);
  });

  it('leave nothing listening on the page once disposed', () => {
    controls.dispose();
    const listening = new Set();
    const key = (type, listener, options) =>
      [type, listener.name, Boolean(options?.capture)].join();
    vi.spyOn(document, 'addEventListener').mockImplementation((...args) => {
      listening.add(key(...args));
    });
    vi.spyOn(document, 'removeEventListener').mockImplementation((...args) => {
      listening.delete(key(...args));
    });
    try {
      const others = createOrbitControls(camera, canvas);
      send(canvas, 'pointerdown', { x: 100, y: 100 });
      expect(listening.size).toBeGreaterThan(0);
      others.dispose();
      expect([...listening]).toEqual([]);
    } finally {
      vi.restoreAllMocks();
    }
  });
});
