import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRef } from 'react';
import { render, cleanup, act } from '@testing-library/react';
import * as THREE from 'three';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { VISUAL_CONFIG } from '../../src/game/render-config.js';
import { initScene } from '../../src/game/engine/scene';
import { STAR_DATA } from '../../src/game/data/star-data';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

// jsdom has no WebGL, so the renderer is a stub; the scene, camera, and
// sprites are real Three.js objects so selection state lands on them
vi.mock('../../src/game/engine/scene', async (importOriginal) => ({
  ...(await importOriginal()),
  initScene: vi.fn(),
  onWindowResize: vi.fn(),
}));

function sceneFor(systemIds) {
  const scene = new THREE.Scene();
  const stars = systemIds.map((id) => ({
    data: { id },
    position: new THREE.Vector3(id, 0, 0),
    sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
    originalColor: 0xffffff,
    visualProperties: { radius: 1 },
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
    controls: { update: vi.fn(), dispose: vi.fn() },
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
          <MobileProvider isMobile={false}>
            <StarmapProvider value={noopStarmap}>
              <StarMapCanvas ref={starmapRef} />
            </StarmapProvider>
          </MobileProvider>
        </GameProvider>
      );

    const selectedOn = (built) =>
      built.stars.find((s) => s.selectionRing?.visible) ?? null;
    // Colour alone would accept a stray marker anywhere on the scene, so also
    // require it to sit on the current star and to be the only one
    const indicatorOn = (built) => {
      const currentPosition = built.stars.find(
        (s) => s.data.id === currentId
      ).position;
      const matches = built.scene.children.filter(
        (c) =>
          c.material?.color?.getHex() === VISUAL_CONFIG.currentSystemColor &&
          c.position.equals(currentPosition)
      );
      expect(matches.length).toBeLessThanOrEqual(1);
      return matches[0] ?? null;
    };

    const { unmount } = mount(ref);
    await act(async () => {});

    ref.current.selectStarById(otherId);
    expect(selectedOn(first).data.id).toBe(otherId);
    const firstIndicator = indicatorOn(first);
    expect(firstIndicator).not.toBeNull();

    unmount();

    const second = sceneFor([currentId, otherId]);
    initScene.mockReturnValueOnce(second);
    mount(createRef());
    await act(async () => {});

    expect(selectedOn(second)).toBeNull();
    const secondIndicator = indicatorOn(second);
    expect(secondIndicator).not.toBe(firstIndicator);
    expect(secondIndicator).not.toBeNull();
    expect(secondIndicator.material).not.toBe(firstIndicator.material);
  });

  // Observes only what lands on the scene and its stars, so it holds whatever
  // owns the selection state
  it('selection shows on the scene and a remounted map selects on its own scene only', async () => {
    const SELECTION_COLOR = 0xffff00;
    const CURRENT_SYSTEM_COLOR = 0xe9a23b;
    const game = createRealGame();
    const currentId = game.getPlayer().currentSystem;
    const otherId = STAR_DATA.find((s) => s.id !== currentId).id;
    const mount = (starmapRef) =>
      render(
        <GameProvider game={game}>
          <MobileProvider isMobile={false}>
            <StarmapProvider value={noopStarmap}>
              <StarMapCanvas ref={starmapRef} />
            </StarmapProvider>
          </MobileProvider>
        </GameProvider>
      );
    const starById = (built, id) => built.stars.find((s) => s.data.id === id);
    const indicatorsOn = (built) =>
      built.scene.children.filter(
        (child) =>
          child.material?.color?.getHex() === CURRENT_SYSTEM_COLOR &&
          child.position.equals(starById(built, currentId).position)
      );

    const first = sceneFor([currentId, otherId]);
    initScene.mockReturnValueOnce(first);
    const firstRef = createRef();
    const { unmount } = mount(firstRef);
    await act(async () => {});

    expect(indicatorsOn(first)).toHaveLength(1);

    const other = starById(first, otherId);
    const otherMaterial = other.sprite.material;
    firstRef.current.selectStarById(otherId);
    expect(other.sprite.material).not.toBe(otherMaterial);
    expect(other.sprite.material.color.getHex()).toBe(SELECTION_COLOR);
    expect(first.scene.children).toContain(other.selectionRing);
    expect(other.selectionRing.visible).toBe(true);
    expect(other.selectionRing.position.equals(other.position)).toBe(true);

    const current = starById(first, currentId);
    firstRef.current.selectStarById(currentId);
    expect(other.sprite.material).toBe(otherMaterial);
    expect(other.selectionRing.visible).toBe(false);
    expect(current.selectionRing.visible).toBe(true);

    firstRef.current.deselectStar();
    expect(current.selectionRing.visible).toBe(false);

    firstRef.current.selectStarById(otherId);
    unmount();

    const second = sceneFor([currentId, otherId]);
    initScene.mockReturnValueOnce(second);
    const secondRef = createRef();
    mount(secondRef);
    await act(async () => {});

    expect(indicatorsOn(second)).toHaveLength(1);
    for (const star of second.stars) {
      expect(star.selectionRing).toBeUndefined();
    }

    const secondOther = starById(second, otherId);
    const secondOtherMaterial = secondOther.sprite.material;
    secondRef.current.selectStarById(otherId);
    expect(second.scene.children).toContain(secondOther.selectionRing);
    expect(secondOther.selectionRing.visible).toBe(true);

    secondRef.current.selectStarById(currentId);
    expect(secondOther.sprite.material).toBe(secondOtherMaterial);
  });

  // The docked screen covers the map: drawing it would be wasted frames. The
  // corner controls stay, because settings, achievements, and the language
  // choice live there and are not about the map.
  it('a hidden map is not shown and draws nothing, but keeps its corner controls', async () => {
    const game = createRealGame();
    const built = sceneFor([game.getPlayer().currentSystem]);
    initScene.mockReturnValueOnce(built);
    const tree = (hidden) => (
      <GameProvider game={game}>
        <MobileProvider isMobile={false}>
          <StarmapProvider value={noopStarmap}>
            <StarMapCanvas hidden={hidden} />
          </StarmapProvider>
        </MobileProvider>
      </GameProvider>
    );

    const { container, rerender } = render(tree(true));
    await act(async () => {});
    expect(container.querySelector('[data-starmap]').hidden).toBe(true);
    expect(container.querySelector('#camera-controls')).not.toBeNull();
    expect(built.renderer.render).not.toHaveBeenCalled();

    rerender(tree(false));
    await vi.waitFor(() => expect(built.renderer.render).toHaveBeenCalled());
    expect(container.querySelector('[data-starmap]').hidden).toBe(false);
    expect(container.querySelector('#camera-controls')).not.toBeNull();
  });
});
