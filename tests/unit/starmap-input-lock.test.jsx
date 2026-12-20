import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const components = {
    scene: { background: null, fog: null, add: vi.fn(), traverse: vi.fn() },
    camera: {
      aspect: 1,
      position: { set: vi.fn() },
      lookAt: vi.fn(),
      updateProjectionMatrix: vi.fn(),
    },
    renderer: {
      domElement: document.createElement('canvas'),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
    },
    controls: { update: vi.fn() },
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
        sprite: { material: { color: { setHex: vi.fn() } } },
        originalColor: 0xffffff,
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

vi.mock('../../src/game/engine/game-animation', () => ({
  JumpAnimationSystem: vi.fn().mockImplementation(() => ({
    isAnimating: false,
    inputLockManager: {
      isInputLocked: vi.fn(() => false),
      lock: vi.fn(),
      unlock: vi.fn(),
    },
    playJumpAnimation: vi.fn(),
  })),
}));

vi.mock('../../src/game/engine/interaction', () => ({
  createStarSelection: () => ({
    selectStar: vi.fn(),
    deselectStar: vi.fn(),
    getSelectedStar: () => null,
    updateCurrentSystemIndicator: vi.fn(),
    // The render loop calls these every frame
    getCurrentSystemStar: () => null,
    getCurrentSystemIndicator: () => null,
    updateSelectionRingAnimations: vi.fn(),
  }),
}));

vi.mock('../../src/game/engine/wormholes', () => ({
  updateConnectionColors: vi.fn(),
}));

// The real isDrag runs; picking always misses, so a click means "deselect"
vi.mock('../../src/game/engine/starmap-math', async (importOriginal) => ({
  ...(await importOriginal()),
  pickStar: vi.fn(() => null),
}));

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
  const canvas = initScene.mock.results.at(-1).value.renderer.domElement;
  const { JumpAnimationSystem } =
    await import('../../src/game/engine/game-animation');
  const animation = JumpAnimationSystem.mock.results.at(-1).value;
  const lockInput = () =>
    animation.inputLockManager.isInputLocked.mockReturnValue(true);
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
