import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render,
  cleanup,
  act,
  fireEvent,
  screen,
} from '@testing-library/react';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const THREE = await import('three');
  const components = {
    scene: { background: null, fog: null, add: vi.fn(), traverse: vi.fn() },
    // Real, so the real pickStar can project through it
    camera: new THREE.PerspectiveCamera(),
    renderer: {
      domElement: document.createElement('canvas'),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
    },
    // The jump animation saves and restores the camera target
    controls: {
      update: vi.fn(),
      dispose: vi.fn(),
      target: new THREE.Vector3(),
      enabled: true,
      minDistance: 0,
      maxDistance: Infinity,
    },
    lights: {
      ambientLight: {},
      directionalLight: {
        position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
      },
    },
    stars: [
      {
        data: { id: 1 },
        position: { x: 0, y: 0, z: 0 },
        // Real, so the real selection can clone and colour it
        sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
        originalColor: 0xffffff,
        visualProperties: { radius: 1 },
      },
    ],
    sectorBoundary: { visible: true },
  };
  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => components),
    onWindowResize: vi.fn(),
  };
});

// The real pick misses (the one star sits at the camera), so a click means
// "deselect"

async function renderCanvas() {
  const game = createRealGame();
  const props = {
    onSystemSelected: vi.fn(),
    onSystemDeselected: vi.fn(),
    onStarmapMethodsReady: vi.fn(),
  };
  const ui = (p) => (
    <GameProvider game={game}>
      <MobileProvider isMobile={false}>
        <StarmapProvider value={noopStarmap}>
          <StarMapCanvas {...p} />
        </StarmapProvider>
      </MobileProvider>
    </GameProvider>
  );
  const { rerender } = render(ui(props));

  const { initScene } = await import('../../src/game/engine/scene');
  const { camera, renderer } = initScene.mock.results.at(-1).value;
  const canvas = renderer.domElement;
  // A real jump locks input before its first animation frame
  const lockInput = () => {
    const [to] = game.getConnectedSystems(game.getCurrentSystem().id);
    act(() => {
      void game.executeJump(to);
    });
  };
  const click = () => {
    canvas.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 100, clientY: 100 })
    );
    canvas.dispatchEvent(
      new MouseEvent('click', { clientX: 100, clientY: 100 })
    );
  };
  const methods = () => props.onStarmapMethodsReady.mock.calls.at(-1)[0];
  return {
    props,
    click,
    camera,
    lockInput,
    methods,
    rerender: (p) => rerender(ui(p)),
  };
}

// During a jump the Jump button must stay unreachable: a pick would open the
// system panel mid-animation
describe('StarMapCanvas while input is locked', () => {
  afterEach(cleanup);

  it('a click selects and deselects nothing', async () => {
    const { props, click, lockInput } = await renderCanvas();
    lockInput();

    click();

    expect(props.onSystemSelected).not.toHaveBeenCalled();
    expect(props.onSystemDeselected).not.toHaveBeenCalled();
  });

  it('selecting by id does nothing', async () => {
    const { props, lockInput, methods } = await renderCanvas();
    lockInput();

    methods().selectStarById(1);

    expect(props.onSystemSelected).not.toHaveBeenCalled();
  });
});

// The jump moves the camera itself, so anything else that moves it shakes the view
describe('StarMapCanvas camera while a jump animates', () => {
  let frames;

  beforeEach(() => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (cb) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const START = [0, 0, 500];
  const map = () => screen.getByRole('application');
  const settings = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));

  const moves = [
    ...['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-'].map(
      (key) => [`the ${key} key`, () => fireEvent.keyDown(map(), { key })]
    ),
    ...['Zoom In', 'Zoom Out'].map((name) => [
      `the ${name} button`,
      () => fireEvent.click(screen.getByRole('button', { name })),
    ]),
  ];

  it.each(moves)(
    '%s moves it only when no jump is playing',
    async (_, move) => {
      const { camera, lockInput } = await renderCanvas();
      settings();
      camera.position.set(...START);
      move();
      expect(camera.position.toArray()).not.toEqual(START);

      camera.position.set(...START);
      lockInput();
      move();
      expect(camera.position.toArray()).toEqual(START);
    }
  );

  it('a camera key still never scrolls the page', async () => {
    const { lockInput } = await renderCanvas();
    lockInput();
    // fireEvent returns false when the default was prevented
    expect(fireEvent.keyDown(map(), { key: 'ArrowDown' })).toBe(false);
    expect(fireEvent.keyDown(map(), { key: 'Tab' })).toBe(true);
  });

  it('the map stops turning by itself', async () => {
    let now = Date.now();
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    const { camera, lockInput } = await renderCanvas();
    // The map's own loop is the one frame waiting before a jump starts
    const drawFrame = () => {
      now += 50;
      frames.shift()();
    };
    camera.position.set(...START);
    drawFrame();
    expect(camera.position.toArray()).not.toEqual(START);

    camera.position.set(...START);
    lockInput();
    drawFrame();
    expect(camera.position.toArray()).toEqual(START);
  });
});

// The scene is built once on mount, so its handlers must read callbacks
// through a ref or they call the first render's forever
describe('StarMapCanvas callbacks', () => {
  afterEach(cleanup);

  it('a click calls the latest onSystemDeselected', async () => {
    const { props, click, rerender } = await renderCanvas();
    const latest = { ...props, onSystemDeselected: vi.fn() };
    rerender(latest);

    click();

    expect(latest.onSystemDeselected).toHaveBeenCalledTimes(1);
    expect(props.onSystemDeselected).not.toHaveBeenCalled();
  });
});
