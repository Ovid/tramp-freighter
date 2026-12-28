// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import {
  JumpAnimationSystem,
  jumpReach,
} from '../../src/game/engine/game-animation';
import { ANIMATION_CONFIG } from '../../src/game/render-config.js';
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

describe('a jump that loses the ship', () => {
  it('ends the flight part way, with no arrival ring and nothing left behind', async () => {
    const { ship, ring } = system.effects;
    const { x, y, z } = STAR_DATA[1];
    const destination = new THREE.Vector3(x, y, z);
    const lane = destination.distanceTo(new THREE.Vector3());
    let closest = Infinity;
    let rang = false;
    system.controls.update = () => {
      if (ship.visible) {
        closest = Math.min(closest, ship.position.distanceTo(destination));
      }
      rang ||= ring.visible;
    };

    await system.playJumpAnimation(0, 1, null, 0.5);

    expect(closest / lane).toBeCloseTo(0.5);
    expect(rang).toBe(false);
    expect(visibleObjects()).toEqual([]);
  });

  it('ends at a point that varies, never near either star', () => {
    const { MIN_LOSS_REACH, MAX_LOSS_REACH } = ANIMATION_CONFIG;
    const reaches = Array.from({ length: 100 }, (_, day) =>
      jumpReach(0, 1, day)
    );

    expect(Math.min(...reaches)).toBeGreaterThanOrEqual(MIN_LOSS_REACH);
    expect(Math.max(...reaches)).toBeLessThan(MAX_LOSS_REACH);
    // Consecutive days must not all land in one part of the lane
    const spread = Math.max(...reaches) - Math.min(...reaches);
    expect(spread).toBeGreaterThan((MAX_LOSS_REACH - MIN_LOSS_REACH) / 2);
  });

  it('times the sound to the loss, not to the arrival', () => {
    const flight = system.secondsToArrival(0, 1) - 1;

    expect(system.secondsToArrival(0, 1, 0.5)).toBeCloseTo(1 + flight / 2);
  });
});
