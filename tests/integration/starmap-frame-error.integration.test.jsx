import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Component } from 'react';
import { render, screen, cleanup, act } from '@testing-library/react';
import * as THREE from 'three';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { initScene } from '../../src/game/engine/scene';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/game/engine/scene', async (importOriginal) => ({
  ...(await importOriginal()),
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

class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    return this.state.error ? <p>map failed</p> : this.props.children;
  }
}

function sceneWithRender(renderFn) {
  return {
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
    renderer: {
      domElement: document.createElement('canvas'),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
      render: renderFn,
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

// rAF callbacks run outside React, so a throw there never reached the boundary
// and repeated every frame
describe('Star map frame that throws', () => {
  let frames;

  beforeEach(() => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (cb) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('stops the loop and shows the error boundary', async () => {
    let calls = 0;
    initScene.mockReturnValueOnce(
      sceneWithRender(() => {
        calls += 1;
        if (calls > 1) throw new Error('render failed');
      })
    );

    render(
      <GameProvider game={createRealGame()}>
        <MobileProvider isMobile={false}>
          <StarmapProvider value={noopStarmap}>
            <Boundary>
              <StarMapCanvas />
            </Boundary>
          </StarmapProvider>
        </MobileProvider>
      </GameProvider>
    );
    await act(async () => {});

    const next = frames.splice(0);
    expect(next).toHaveLength(1);
    act(() => next[0]());

    expect(screen.getByText('map failed')).toBeInTheDocument();
    expect(calls).toBe(2);
    // Unmounting must not leave a frame behind either
    for (const cb of frames.splice(0)) cb();
    expect(calls).toBe(2);
  });

  // The boundary never resets, so the HUD keeps calling whatever the map
  // last published; those must not act on the disposed scene
  it('leaves the published star methods inert once the map is gone', async () => {
    let calls = 0;
    const components = sceneWithRender(() => {
      calls += 1;
      if (calls > 1) throw new Error('render failed');
    });
    const star = {
      data: { id: 9999 },
      position: new THREE.Vector3(),
      sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
    };
    components.stars = [star];
    initScene.mockReturnValueOnce(components);
    let methods;
    const onSystemSelected = vi.fn();

    render(
      <GameProvider game={createRealGame()}>
        <MobileProvider isMobile={false}>
          <StarmapProvider value={noopStarmap}>
            <Boundary>
              <StarMapCanvas
                onSystemSelected={onSystemSelected}
                onStarmapMethodsReady={(m) => {
                  methods = m;
                }}
              />
            </Boundary>
          </StarmapProvider>
        </MobileProvider>
      </GameProvider>
    );
    await act(async () => {});
    act(() => frames.splice(0)[0]());
    expect(screen.getByText('map failed')).toBeInTheDocument();

    methods.selectStarById(9999);

    expect(onSystemSelected).not.toHaveBeenCalled();
    expect(star.selectionRing).toBeUndefined();
  });
});

// A throwing effect gives React no cleanup, so setup must undo itself
describe('Star map setup that throws', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('removes the canvas, disposes the renderer and unregisters the jump animator', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const components = sceneWithRender(vi.fn());
    initScene.mockReturnValueOnce(components);
    const game = createRealGame();
    const setJumpAnimator = vi.spyOn(game, 'setJumpAnimator');

    render(
      <GameProvider game={game}>
        <MobileProvider isMobile={false}>
          <StarmapProvider value={noopStarmap}>
            <Boundary>
              <StarMapCanvas
                onStarmapMethodsReady={() => {
                  throw new Error('setup failed');
                }}
              />
            </Boundary>
          </StarmapProvider>
        </MobileProvider>
      </GameProvider>
    );
    await act(async () => {});

    expect(screen.getByText('map failed')).toBeInTheDocument();
    expect(components.renderer.domElement.isConnected).toBe(false);
    expect(components.renderer.dispose).toHaveBeenCalled();
    expect(setJumpAnimator).toHaveBeenLastCalledWith(null);
  });
});
