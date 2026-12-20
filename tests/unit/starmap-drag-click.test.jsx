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

/**
 * Mock Three.js for testing
 */
function createMockSceneComponents() {
  const mockRenderer = {
    domElement: document.createElement('canvas'),
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
  };

  const mockControls = {
    update: vi.fn(),
  };

  const mockScene = {
    background: null,
    fog: null,
    add: vi.fn(),
    traverse: vi.fn((_callback) => {
      // Mock traverse for cleanup - callback not needed in mock
    }),
  };

  const mockCamera = {
    aspect: 1,
    position: { set: vi.fn() },
    lookAt: vi.fn(),
    updateProjectionMatrix: vi.fn(),
  };

  const mockLights = {
    ambientLight: {},
    directionalLight: {
      position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
    },
  };

  // Mock stars array with minimal data needed for updateCurrentSystemIndicator
  const mockStars = [
    {
      data: { id: 1 },
      position: { x: 0, y: 0, z: 0 },
      sprite: { material: { color: { setHex: vi.fn() } } },
      originalColor: 0xffffff,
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

// Mock MobileContext
// Mock the scene module before tests run
vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const mockComponents = createMockSceneComponents();
  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => mockComponents),
    onWindowResize: vi.fn(),
  };
});

// Mock the animation system
vi.mock('../../src/game/engine/game-animation', () => {
  return {
    JumpAnimationSystem: vi.fn().mockImplementation(() => ({
      isAnimating: false,
      inputLockManager: {
        isInputLocked: vi.fn(() => false),
        lock: vi.fn(),
        unlock: vi.fn(),
      },
      playJumpAnimation: vi.fn(),
    })),
  };
});

vi.mock('../../src/game/engine/wormholes', () => ({
  updateConnectionColors: vi.fn(),
}));

// Partial mock: the real isDrag runs, but picking is controlled by the test
vi.mock('../../src/game/engine/starmap-math', async (importOriginal) => ({
  ...(await importOriginal()),
  pickStar: vi.fn(() => null),
}));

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
  beforeEach(async () => {
    const { pickStar } = await import('../../src/game/engine/starmap-math');
    vi.mocked(pickStar).mockClear();
  });
  afterEach(cleanup);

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

    const { pickStar } = await import('../../src/game/engine/starmap-math');
    expect(pickStar).toHaveBeenCalledWith(
      expect.objectContaining({ x: 100, y: 100, width: 800, height: 600 })
    );
    expect(onSystemDeselected).toHaveBeenCalledTimes(1);
  });

  it('a touch tap picks with the touch radius', async () => {
    const { canvas } = await renderCanvas();

    const down = new MouseEvent('pointerdown', { clientX: 100, clientY: 100 });
    Object.defineProperty(down, 'pointerType', { value: 'touch' });
    canvas.dispatchEvent(down);
    canvas.dispatchEvent(
      new MouseEvent('click', { clientX: 100, clientY: 100 })
    );

    const { pickStar } = await import('../../src/game/engine/starmap-math');
    expect(pickStar).toHaveBeenCalledWith(
      expect.objectContaining({
        minRadiusPx: STARMAP_CONFIG.MIN_PICK_RADIUS_TOUCH_PX,
      })
    );
  });
});

// The colour effect runs before the scene exists on mount, so without a
// colouring pass at scene creation a freshly loaded game showed every line
// uncoloured until fuel or ship condition next changed.
describe('StarMapCanvas wormhole colours', () => {
  afterEach(cleanup);

  it('colours the lines once the scene is built', async () => {
    const { updateConnectionColors } =
      await import('../../src/game/engine/wormholes');
    vi.mocked(updateConnectionColors).mockClear();

    await renderCanvas();

    expect(updateConnectionColors).toHaveBeenCalled();
  });
});
