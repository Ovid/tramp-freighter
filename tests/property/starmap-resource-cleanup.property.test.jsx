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
  const mockGeometry = {
    dispose: vi.fn(),
  };

  const mockMaterial = {
    dispose: vi.fn(),
  };

  const mockObject = {
    geometry: mockGeometry,
    material: mockMaterial,
  };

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
      callback(mockObject);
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
    mockGeometry,
    mockMaterial,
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
      mockComponents.mockGeometry.dispose.mockClear();
      mockComponents.mockMaterial.dispose.mockClear();
    }
  });

  /**
   * Feature: react-migration, Property 18: Resource cleanup on unmount
   * Validates: Requirements 14.4
   */
  it('should dispose of the camera controls on unmount', () => {
    const { controls } = mockComponents;
    controls.dispose.mockClear();
    const { unmount } = render(
      <GameProvider game={createRealGame()}>
        <MobileProvider isMobile={false}>
          <StarmapProvider value={noopStarmap}>
            <StarMapCanvas />
          </StarmapProvider>
        </MobileProvider>
      </GameProvider>
    );
    expect(controls.dispose).not.toHaveBeenCalled();
    unmount();
    // They listen on the document, which would keep the whole map alive
    expect(controls.dispose).toHaveBeenCalledOnce();
  });

  /**
   * Feature: react-migration, Property 18: Resource cleanup on unmount
   * Validates: Requirements 14.4
   */
  it('should dispose of renderer on unmount', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        mockComponents.renderer.dispose.mockClear();

        const game = createRealGame();

        const { unmount } = render(
          <GameProvider game={game}>
            <MobileProvider isMobile={false}>
              <StarmapProvider value={noopStarmap}>
                <StarMapCanvas />
              </StarmapProvider>
            </MobileProvider>
          </GameProvider>
        );

        await new Promise((resolve) => setTimeout(resolve, 10));

        expect(mockComponents.renderer.dispose).not.toHaveBeenCalled();

        unmount();

        await new Promise((resolve) => setTimeout(resolve, 10));

        expect(mockComponents.renderer.dispose).toHaveBeenCalled();

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should dispose of geometries and materials on unmount', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        mockComponents.mockGeometry.dispose.mockClear();
        mockComponents.mockMaterial.dispose.mockClear();

        const game = createRealGame();

        const { unmount } = render(
          <GameProvider game={game}>
            <MobileProvider isMobile={false}>
              <StarmapProvider value={noopStarmap}>
                <StarMapCanvas />
              </StarmapProvider>
            </MobileProvider>
          </GameProvider>
        );

        await new Promise((resolve) => setTimeout(resolve, 10));

        expect(mockComponents.mockGeometry.dispose).not.toHaveBeenCalled();
        expect(mockComponents.mockMaterial.dispose).not.toHaveBeenCalled();

        unmount();

        await new Promise((resolve) => setTimeout(resolve, 10));

        expect(mockComponents.scene.traverse).toHaveBeenCalled();

        expect(mockComponents.mockGeometry.dispose).toHaveBeenCalled();
        expect(mockComponents.mockMaterial.dispose).toHaveBeenCalled();

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should remove renderer DOM element on unmount', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        const game = createRealGame();

        const { unmount, container } = render(
          <GameProvider game={game}>
            <MobileProvider isMobile={false}>
              <StarmapProvider value={noopStarmap}>
                <StarMapCanvas />
              </StarmapProvider>
            </MobileProvider>
          </GameProvider>
        );

        await new Promise((resolve) => setTimeout(resolve, 10));

        const starmapContainer = container.querySelector('.starmap-container');
        expect(starmapContainer).toBeTruthy();

        const canvasElement = starmapContainer.querySelector('canvas');
        expect(canvasElement).toBeTruthy();

        unmount();

        await new Promise((resolve) => setTimeout(resolve, 10));

        const canvasAfterUnmount = container.querySelector('canvas');
        expect(canvasAfterUnmount).toBeNull();

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
