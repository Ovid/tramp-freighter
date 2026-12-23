// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { JumpAnimationSystem } from '../../src/game/engine/game-animation';
import { STAR_DATA } from '../../src/game/data/star-data';

const FRAME_MS = 50;

let clock;
let scene;
let system;

const visibleObjects = () => scene.children.filter((o) => o.visible);

beforeEach(() => {
  clock = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
  vi.stubGlobal('requestAnimationFrame', (cb) =>
    setTimeout(() => {
      clock += FRAME_MS;
      cb(clock);
    }, 0)
  );
  scene = new THREE.Scene();
  system = new JumpAnimationSystem(
    scene,
    new THREE.PerspectiveCamera(),
    { enabled: true, target: new THREE.Vector3(), update: () => {} },
    STAR_DATA,
    () => false,
    () => {}
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a whole jump', () => {
  it('opens the arrival ring during the zoom out, and leaves nothing behind', async () => {
    const seen = [];
    system.controls.update = () => {
      if (system.effects.ring.visible) seen.push(clock);
    };

    await system.playJumpAnimation(0, 1);

    expect(seen.length).toBeGreaterThan(0);
    expect(visibleObjects()).toEqual([]);
  });

  it('adds no time to the zooms and the travel', async () => {
    const expected = (system.secondsToArrival(0, 1) + 1) * 1000;

    await system.playJumpAnimation(0, 1);

    // Each of the three phases can overrun by up to a frame
    expect(clock).toBeGreaterThanOrEqual(expected);
    expect(clock).toBeLessThanOrEqual(expected + 3 * FRAME_MS);
  });

  it('hides everything when a frame fails part way', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const update = system.effects.updateTravel.bind(system.effects);
    system.effects.updateTravel = (progress, elapsed) => {
      if (progress > 0.5) throw new Error('frame broke');
      update(progress, elapsed);
    };

    await system.playJumpAnimation(0, 1);

    expect(visibleObjects()).toEqual([]);
  });

  it('takes its lights out of the scene when disposed', () => {
    system.dispose();
    expect(scene.children).toEqual([]);
  });
});
