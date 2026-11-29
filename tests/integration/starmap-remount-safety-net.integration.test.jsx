import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRef } from 'react';
import { render, cleanup, act } from '@testing-library/react';
import * as THREE from 'three';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import {
  getCurrentSystemIndicator,
  getSelectedStar,
} from '../../src/game/engine/interaction';
import { initScene } from '../../src/game/engine/scene';
import { STAR_DATA } from '../../src/game/data/star-data';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/context/MobileContext', () => ({
  useMobile: () => ({ isMobile: false }),
}));

// jsdom has no WebGL, so the renderer is a stub; the scene, camera and
// sprites are real Three.js objects so selection state lands on them
vi.mock('../../src/game/engine/scene', () => ({
  initScene: vi.fn(),
  onWindowResize: vi.fn(),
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

function sceneFor(systemIds) {
  const scene = new THREE.Scene();
  const stars = systemIds.map((id) => ({
    data: { id },
    position: new THREE.Vector3(id, 0, 0),
    sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
    originalColor: 0xffffff,
  }));
  return {
    scene,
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
    stars,
    sectorBoundary: { visible: true },
  };
}

// Pins that a star map mounted after another one was unmounted starts clean,
// whatever owns the selection state.
describe('Star map remount safety net', () => {
  afterEach(() => {
    cleanup();
  });

  it('a remounted star map has no selection and marks the current system on its own scene with a fresh material', async () => {
    const game = createRealGame();
    const currentId = game.getPlayer().currentSystem;
    const otherId = STAR_DATA.find((s) => s.id !== currentId).id;

    const first = sceneFor([currentId, otherId]);
    initScene.mockReturnValueOnce(first);
    const ref = createRef();
    const mount = (starmapRef) =>
      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <StarMapCanvas ref={starmapRef} />
          </StarmapProvider>
        </GameProvider>
      );

    const { unmount } = mount(ref);
    await act(async () => {});

    ref.current.selectStarById(otherId);
    expect(getSelectedStar().data.id).toBe(otherId);
    const firstIndicator = getCurrentSystemIndicator();
    expect(first.scene.children).toContain(firstIndicator);

    unmount();
    expect(getSelectedStar()).toBeNull();

    const second = sceneFor([currentId, otherId]);
    initScene.mockReturnValueOnce(second);
    mount(createRef());
    await act(async () => {});

    expect(getSelectedStar()).toBeNull();
    const secondIndicator = getCurrentSystemIndicator();
    expect(secondIndicator).not.toBe(firstIndicator);
    expect(second.scene.children).toContain(secondIndicator);
    expect(secondIndicator.material).not.toBe(firstIndicator.material);
  });
});
