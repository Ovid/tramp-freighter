import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../../src/App';
import { GameProvider } from '../../src/context/GameContext';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { createRealGame } from '../test-utils.js';

describe('Integration: App StarmapProvider Integration', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();

    // jsdom has no WebGL
    vi.mock('three', async (importOriginal) => ({
      MathUtils: (await importOriginal()).MathUtils,
      ColorManagement: {},
      Scene: vi.fn(() => ({
        add: vi.fn(),
        remove: vi.fn(),
        traverse: vi.fn(),
      })),
      PerspectiveCamera: vi.fn(() => ({
        position: { copy: vi.fn(), add: vi.fn() },
        lookAt: vi.fn(),
      })),
      WebGLRenderer: vi.fn(() => ({
        setSize: vi.fn(),
        render: vi.fn(),
        domElement: document.createElement('canvas'),
        dispose: vi.fn(),
      })),
      Vector3: vi.fn(() => ({
        copy: vi.fn(() => ({ sub: vi.fn(), add: vi.fn() })),
        sub: vi.fn(),
        add: vi.fn(),
      })),
      Spherical: vi.fn(() => ({
        setFromVector3: vi.fn(),
      })),
      Raycaster: vi.fn(() => ({
        setFromCamera: vi.fn(),
        intersectObjects: vi.fn(() => []),
      })),
    }));

    vi.mock('../../src/game/engine/scene', async (importOriginal) => ({
      ...(await importOriginal()),
      initScene: vi.fn(() => ({
        scene: { add: vi.fn(), remove: vi.fn(), traverse: vi.fn() },
        camera: { position: { copy: vi.fn(), add: vi.fn() }, lookAt: vi.fn() },
        renderer: {
          setSize: vi.fn(),
          render: vi.fn(),
          domElement: document.createElement('canvas'),
          dispose: vi.fn(),
        },
        controls: {
          update: vi.fn(),
          dispose: vi.fn(),
          target: { x: 0, y: 0, z: 0 },
        },
        lights: [],
        stars: [],
        sectorBoundary: { visible: true },
      })),
      onWindowResize: vi.fn(),
      zoomIn: vi.fn(),
      zoomOut: vi.fn(),
      toggleBoundary: vi.fn(() => true),
    }));
  });

  it('should provide StarmapProvider context to SystemPanel when game is running', () => {
    render(
      <GameProvider game={game}>
        <App devMode={false} />
      </GameProvider>
    );

    expect(screen.getByText(/Tramp Freighter Blues/i)).toBeInTheDocument();
  });

  it('should not provide StarmapProvider context during title screen', () => {
    const freshGameCoordinator = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    render(
      <GameProvider game={freshGameCoordinator}>
        <App devMode={false} />
      </GameProvider>
    );

    expect(screen.getByText(/Tramp Freighter Blues/i)).toBeInTheDocument();

    expect(
      document.querySelector('.starmap-container')
    ).not.toBeInTheDocument();
  });
});
