import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

function createMockSceneComponents(THREE) {
  // What the scene holds; each test puts in its own
  const sceneObjects = [];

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
    traverse: vi.fn((callback) => {
      sceneObjects.forEach(callback);
    }),
  };

  const mockCamera = new THREE.PerspectiveCamera();

  const mockLights = {
    ambientLight: {},
    directionalLight: {
      position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
    },
  };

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
  ];

  return {
    scene: mockScene,
    camera: mockCamera,
    renderer: mockRenderer,
    controls: mockControls,
    lights: mockLights,
    stars: mockStars,
    sectorBoundary: { visible: true },
    sceneObjects,
  };
}

vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const mockComponents = createMockSceneComponents(await import('three'));
  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => mockComponents),
    onWindowResize: vi.fn(),
    _mockComponents: mockComponents,
  };
});

const renderStarMap = () =>
  render(
    <GameProvider game={createRealGame()}>
      <MobileProvider isMobile={false}>
        <StarmapProvider value={noopStarmap}>
          <StarMapCanvas />
        </StarmapProvider>
      </MobileProvider>
    </GameProvider>
  );

describe('Property: Resource cleanup', () => {
  let initSceneMock;
  let mockComponents;

  beforeAll(async () => {
    const sceneModule = await import('../../src/game/engine/scene');
    initSceneMock = sceneModule.initScene;
    mockComponents = sceneModule._mockComponents;
  });

  afterEach(() => {
    cleanup();
    if (initSceneMock) {
      initSceneMock.mockClear();
    }
    if (mockComponents) {
      mockComponents.renderer.dispose.mockClear();
      mockComponents.sceneObjects.length = 0;
    }
  });

  /**
   * Feature: react-migration, Property 18: Resource cleanup on unmount
   * Validates: Requirements 14.4
   */
  it('should dispose of the camera controls on unmount', () => {
    const { controls } = mockComponents;
    controls.dispose.mockClear();
    const { unmount } = renderStarMap();
    expect(controls.dispose).not.toHaveBeenCalled();
    unmount();
    // They listen on the document, which would keep the whole map alive
    expect(controls.dispose).toHaveBeenCalledOnce();
  });

  /**
   * Feature: react-migration, Property 18: Resource cleanup on unmount
   * Validates: Requirements 14.4
   */
  it('should dispose of the renderer and take its canvas away on unmount', () => {
    const { unmount, container } = renderStarMap();
    const { renderer } = mockComponents;
    expect(renderer.dispose).not.toHaveBeenCalled();
    expect(container.querySelector('.starmap-container canvas')).toBe(
      renderer.domElement
    );

    unmount();

    expect(renderer.dispose).toHaveBeenCalledOnce();
    expect(renderer.domElement.parentElement).toBeNull();
  });

  it('should dispose of every geometry, material, and texture on unmount', () => {
    const arbMaterial = fc.record({ textured: fc.boolean() });
    const arbObject = fc.record({
      geometry: fc.boolean(),
      // None, one, or a list, as Three.js allows
      material: fc.oneof(
        fc.constant(null),
        arbMaterial,
        fc.array(arbMaterial, { minLength: 1, maxLength: 3 })
      ),
    });

    fc.assert(
      fc.property(fc.array(arbObject, { maxLength: 6 }), (plan) => {
        const disposals = [];
        const disposable = (extra = {}) => {
          const dispose = vi.fn();
          disposals.push(dispose);
          return { dispose, ...extra };
        };
        const material = ({ textured }) =>
          disposable({ map: textured ? disposable() : null });
        const objects = plan.map((object) => ({
          ...(object.geometry && { geometry: disposable() }),
          ...(object.material && {
            material: Array.isArray(object.material)
              ? object.material.map(material)
              : material(object.material),
          }),
        }));
        mockComponents.sceneObjects.splice(0, Infinity, ...objects);

        const { unmount } = renderStarMap();
        for (const dispose of disposals) expect(dispose).not.toBeCalled();
        unmount();
        for (const dispose of disposals) expect(dispose).toBeCalledTimes(1);
      }),
      { numRuns: 100 }
    );
  });
});
