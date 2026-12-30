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
    traverse: vi.fn((_callback) => {
      // The cleanup's disposal callback has nothing to visit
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

describe('Property: Scene initialization', () => {
  let initSceneMock;

  beforeAll(async () => {
    const sceneModule = await import('../../src/game/engine/scene');
    initSceneMock = sceneModule.initScene;
  });

  afterEach(() => {
    cleanup();
    if (initSceneMock) {
      initSceneMock.mockClear();
    }
  });

  /**
   * Feature: react-migration, Property 16: Scene initialization once per mount
   * Validates: Requirements 4.3, 14.1
   */
  it('should initialize scene exactly once per mount', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        if (initSceneMock) {
          initSceneMock.mockClear();
        }

        const game = createRealGame();

        render(
          <GameProvider game={game}>
            <MobileProvider isMobile={false}>
              <StarmapProvider value={noopStarmap}>
                <StarMapCanvas />
              </StarmapProvider>
            </MobileProvider>
          </GameProvider>
        );

        await new Promise((resolve) => setTimeout(resolve, 10));

        expect(initSceneMock).toHaveBeenCalledTimes(1);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: react-migration, Property 17: No scene re-initialization on re-render
   * Validates: Requirements 4.2, 14.5
   */
  it('should not re-initialize scene on component re-render', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 5 }),
        async (rerenderCount) => {
          cleanup();

          if (initSceneMock) {
            initSceneMock.mockClear();
          }

          const game = createRealGame();

          const { rerender } = render(
            <GameProvider game={game}>
              <MobileProvider isMobile={false}>
                <StarmapProvider value={noopStarmap}>
                  <StarMapCanvas />
                </StarmapProvider>
              </MobileProvider>
            </GameProvider>
          );

          await new Promise((resolve) => setTimeout(resolve, 10));

          const initialCallCount = initSceneMock.mock.calls.length;

          for (let i = 0; i < rerenderCount; i++) {
            rerender(
              <GameProvider game={game}>
                <MobileProvider isMobile={false}>
                  <StarmapProvider value={noopStarmap}>
                    <StarMapCanvas />
                  </StarmapProvider>
                </MobileProvider>
              </GameProvider>
            );
            await new Promise((resolve) => setTimeout(resolve, 5));
          }

          const finalCallCount = initSceneMock.mock.calls.length;
          expect(finalCallCount).toBe(initialCallCount);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
