import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRef } from 'react';
import { render, cleanup, act } from '@testing-library/react';
import * as THREE from 'three';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { initScene } from '../../src/game/engine/scene';
import { resetStarCaches } from '../../src/game/engine/stars';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

// jsdom has no WebGL, so the renderer is a stub
vi.mock('../../src/game/engine/scene', async (importOriginal) => ({
  ...(await importOriginal()),
  initScene: vi.fn(),
  onWindowResize: vi.fn(),
}));

vi.mock('../../src/game/engine/stars', async (importOriginal) => ({
  ...(await importOriginal()),
  resetStarCaches: vi.fn(),
}));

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

function emptyScene() {
  return {
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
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
    stars: [],
    sectorBoundary: { visible: true },
  };
}

describe('Star map unmount', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('resets the shared star caches, so a later map builds its own', async () => {
    initScene.mockReturnValueOnce(emptyScene());
    const { unmount } = render(
      <GameProvider game={createRealGame()}>
        <MobileProvider isMobile={false}>
          <StarmapProvider value={noopStarmap}>
            <StarMapCanvas ref={createRef()} />
          </StarmapProvider>
        </MobileProvider>
      </GameProvider>
    );
    await act(async () => {});
    expect(resetStarCaches).not.toHaveBeenCalled();

    unmount();

    expect(resetStarCaches).toHaveBeenCalledTimes(1);
  });
});
