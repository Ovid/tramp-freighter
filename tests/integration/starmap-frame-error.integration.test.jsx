import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Component } from 'react';
import { render, screen, cleanup, act } from '@testing-library/react';
import * as THREE from 'three';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { GameProvider } from '../../src/context/GameContext';
import { MobileProvider } from '../../src/context/MobileContext';
import { StarmapProvider } from '../../src/context/StarmapContext';
import { initScene } from '../../src/game/engine/scene';
import { VISUAL_CONFIG } from '../../src/game/render-config.js';
import { FakeAudioContext, loadWithFakeAudio } from '../fake-audio-context.js';
import { noopStarmap } from '../react-test-utils';
import { createRealGame } from '../test-utils.js';

vi.mock('../../src/game/engine/scene', async (importOriginal) => ({
  ...(await importOriginal()),
  initScene: vi.fn(),
  onWindowResize: vi.fn(),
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
    controls: { update: vi.fn(), dispose: vi.fn() },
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

// rAF callbacks run outside React, so a throw there never reaches the boundary
// by itself and would repeat every frame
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

  // A caller can still hold the methods the map last published, and those must
  // not act on the disposed scene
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
      visualProperties: { radius: 1 },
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

// Three.js draws nothing without its context, and throws nothing either
describe('Star map that loses its graphics context', () => {
  const { contextLostSeconds } = VISUAL_CONFIG;
  let frames;
  let now;
  let canvas;

  /** Draws a second's worth of frames at a time. */
  const pass = (seconds) => {
    for (let i = 0; i < seconds; i++) {
      now += 1000;
      act(() => frames.splice(0).forEach((frame) => frame()));
    }
  };
  const lose = () => canvas.dispatchEvent(new Event('webglcontextlost'));
  const failed = () => screen.queryByText('map failed') !== null;

  const show = async (props) => {
    const components = sceneWithRender(vi.fn());
    canvas = components.renderer.domElement;
    initScene.mockReturnValueOnce(components);
    render(
      <GameProvider game={createRealGame()}>
        <MobileProvider isMobile={false}>
          <StarmapProvider value={noopStarmap}>
            <Boundary>
              <StarMapCanvas {...props} />
            </Boundary>
          </StarmapProvider>
        </MobileProvider>
      </GameProvider>
    );
    await act(async () => {});
  };

  beforeEach(() => {
    frames = [];
    now = 1_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', (cb) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the error boundary if the browser does not restore it', async () => {
    await show();
    lose();
    pass(contextLostSeconds - 1);
    expect(failed()).toBe(false);
    pass(2);
    expect(failed()).toBe(true);
  });

  it('carries on if the browser restores it, and waits afresh next time', async () => {
    await show();
    for (let i = 0; i < 3; i++) {
      lose();
      pass(contextLostSeconds - 1);
      canvas.dispatchEvent(new Event('webglcontextrestored'));
      pass(contextLostSeconds + 1);
    }
    expect(failed()).toBe(false);
  });

  it('does not count time spent in the background', async () => {
    await show();
    lose();
    now += contextLostSeconds * 10_000;
    pass(1);
    expect(failed()).toBe(false);
  });

  it('does not count time spent covered', async () => {
    await show({ hidden: true });
    lose();
    pass(contextLostSeconds * 2);
    expect(failed()).toBe(false);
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

describe('Star map jump', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('lands the jump thump as the ship arrives', async () => {
    const [
      { StarMapCanvas: Canvas },
      { GameProvider: Game },
      { MobileProvider: Mobile },
      { StarmapProvider: Starmap },
      { JumpAnimationSystem },
      { initScene: init },
    ] = await loadWithFakeAudio(async () => {
      // Loaded alone, or the canvas gets the real scene while the mock loads
      const scene = await import('../../src/game/engine/scene');
      return Promise.all([
        import('../../src/features/navigation/StarMapCanvas'),
        import('../../src/context/GameContext'),
        import('../../src/context/MobileContext'),
        import('../../src/context/StarmapContext'),
        import('../../src/game/engine/game-animation'),
        scene,
      ]);
    });
    // Never run, so the jump stays in its first frame
    vi.stubGlobal('requestAnimationFrame', vi.fn());
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    const secondsToArrival = vi.spyOn(
      JumpAnimationSystem.prototype,
      'secondsToArrival'
    );
    const components = sceneWithRender(vi.fn());
    components.controls.target = new THREE.Vector3();
    init.mockReturnValueOnce(components);
    const game = createRealGame();
    render(
      <Game game={game}>
        <Mobile isMobile={false}>
          <Starmap value={noopStarmap}>
            <Canvas />
          </Starmap>
        </Mobile>
      </Game>
    );

    await act(async () => {
      game.executeJump(1);
    });

    const [arrival] = secondsToArrival.mock.results;
    expect(arrival.value).toBeGreaterThan(2);
    const thumps = FakeAudioContext.instances
      .flatMap((context) => context.sources)
      .filter((source) => source.frequency === 130);
    expect(thumps).toHaveLength(1);
    expect(thumps[0].startedAt).toBeCloseTo(arrival.value);
  });
});
