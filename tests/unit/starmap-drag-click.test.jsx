import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  onTestFinished,
} from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { noopStarmap } from '../react-test-utils';
import { STARMAP_CONFIG } from '../../src/game/render-config.js';
import { createRealGame } from '../test-utils.js';
import * as starmapMath from '../../src/game/engine/starmap-math';
import * as wormholes from '../../src/game/engine/wormholes';

// In front of the camera, so it is drawn at the middle of the canvas
const STAR_AHEAD_ID = vi.hoisted(() => 7);

function createMockSceneComponents(THREE) {
  const mockRenderer = {
    domElement: document.createElement('canvas'),
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
  };

  const mockControls = {
    update: vi.fn(),
    dispose: vi.fn(),
  };

  const mockScene = {
    background: null,
    fog: null,
    add: vi.fn(),
    traverse: vi.fn((_callback) => {}),
  };

  // Real, so the real pickStar can project through it
  const mockCamera = new THREE.PerspectiveCamera();

  const mockLights = {
    ambientLight: {},
    directionalLight: {
      position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
    },
  };

  // The minimum updateCurrentSystemIndicator reads
  const mockStars = [
    {
      data: { id: 1 },
      position: { x: 0, y: 0, z: 0 },
      sprite: {
        material: { color: { setHex: vi.fn() } },
        scale: { set: vi.fn() },
      },
      originalColor: 0xffffff,
      visualProperties: { radius: 1 },
    },
    {
      data: { id: STAR_AHEAD_ID, r: 1 },
      position: new THREE.Vector3(0, 0, -100),
      sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
      originalColor: 0xffffff,
      visualProperties: { radius: 1 },
    },
  ];

  return {
    scene: mockScene,
    camera: mockCamera,
    renderer: mockRenderer,
    controls: mockControls,
    lights: mockLights,
    stars: mockStars,
    sectorBoundary: { visible: true },
  };
}

vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const mockComponents = createMockSceneComponents(await import('three'));
  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => mockComponents),
    onWindowResize: vi.fn(),
  };
});

async function renderCanvas() {
  const game = createRealGame();
  const onSystemSelected = vi.fn();
  const onSystemDeselected = vi.fn();

  render(
    <GameProvider game={game}>
      <MobileProvider isMobile={false}>
        <StarmapProvider value={noopStarmap}>
          <StarMapCanvas
            onSystemSelected={onSystemSelected}
            onSystemDeselected={onSystemDeselected}
          />
        </StarmapProvider>
      </MobileProvider>
    </GameProvider>
  );

  const { initScene } = await import('../../src/game/engine/scene');
  const canvas = initScene.mock.results.at(-1).value.renderer.domElement;
  return { canvas, onSystemSelected, onSystemDeselected };
}

describe('StarMapCanvas drag versus click', () => {
  let pickStar;
  beforeEach(() => {
    pickStar = vi.spyOn(starmapMath, 'pickStar');
  });
  afterEach(() => {
    cleanup();
    pickStar.mockRestore();
  });

  it('ignores a click that ends past the drag threshold', async () => {
    const { canvas, onSystemSelected, onSystemDeselected } =
      await renderCanvas();

    canvas.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 100, clientY: 100 })
    );
    canvas.dispatchEvent(
      new MouseEvent('click', {
        clientX: 100 + STARMAP_CONFIG.CLICK_DRAG_THRESHOLD_PX + 1,
        clientY: 100,
      })
    );

    expect(onSystemSelected).not.toHaveBeenCalled();
    expect(onSystemDeselected).not.toHaveBeenCalled();
  });

  it('a click without a drag still reaches the handler', async () => {
    const { canvas, onSystemDeselected } = await renderCanvas();

    canvas.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 100, clientY: 100 })
    );
    canvas.dispatchEvent(
      new MouseEvent('click', { clientX: 100, clientY: 100 })
    );

    expect(onSystemDeselected).toHaveBeenCalledTimes(1);
  });

  it('a click without a drag picks relative to the canvas, and deselects on a miss', async () => {
    const { canvas, onSystemDeselected } = await renderCanvas();
    // Every render shares one mocked canvas, so the spy must not outlive this test
    const rectSpy = vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 20,
      width: 800,
      height: 600,
    });
    onTestFinished(() => rectSpy.mockRestore());

    canvas.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: 110, clientY: 120 })
    );
    canvas.dispatchEvent(
      new MouseEvent('click', { clientX: 110, clientY: 120 })
    );

    expect(pickStar).toHaveBeenCalledWith(
      expect.objectContaining({ x: 100, y: 100, width: 800, height: 600 })
    );
    expect(onSystemDeselected).toHaveBeenCalledTimes(1);
  });

  it('a click on a star reports that star, and only once', async () => {
    const { canvas, onSystemSelected, onSystemDeselected } =
      await renderCanvas();
    const rectSpy = vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 20,
      width: 800,
      height: 600,
    });
    onTestFinished(() => rectSpy.mockRestore());
    const middle = { clientX: 10 + 400, clientY: 20 + 300 };

    canvas.dispatchEvent(new MouseEvent('pointerdown', middle));
    canvas.dispatchEvent(new MouseEvent('click', middle));

    expect(onSystemSelected.mock.calls).toEqual([[STAR_AHEAD_ID]]);
    expect(onSystemDeselected).not.toHaveBeenCalled();
  });

  it('a touch tap picks with the touch radius', async () => {
    const { canvas } = await renderCanvas();

    const down = new MouseEvent('pointerdown', { clientX: 100, clientY: 100 });
    Object.defineProperty(down, 'pointerType', { value: 'touch' });
    canvas.dispatchEvent(down);
    canvas.dispatchEvent(
      new MouseEvent('click', { clientX: 100, clientY: 100 })
    );

    expect(pickStar).toHaveBeenCalledWith(
      expect.objectContaining({
        minRadiusPx: STARMAP_CONFIG.MIN_PICK_RADIUS_TOUCH_PX,
      })
    );
  });
});

// The colour effect runs before the scene exists on mount, so without a
// colouring pass at scene creation a freshly loaded game shows every line
// uncoloured.
describe('StarMapCanvas wormhole colours', () => {
  afterEach(cleanup);

  it('colours the lines once the scene is built', async () => {
    const updateConnectionColors = vi.spyOn(
      wormholes,
      'updateConnectionColors'
    );
    onTestFinished(() => updateConnectionColors.mockRestore());

    await renderCanvas();

    expect(updateConnectionColors).toHaveBeenCalled();
  });
});
