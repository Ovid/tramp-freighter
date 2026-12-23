// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { JumpAnimationSystem } from '../../src/game/engine/game-animation';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';

function makeSystem(prefersReducedMotion) {
  const controls = {
    enabled: true,
    target: new THREE.Vector3(),
    update: () => {},
  };
  const system = new JumpAnimationSystem(
    new THREE.Scene(),
    new THREE.PerspectiveCamera(),
    controls,
    STAR_DATA,
    () => prefersReducedMotion,
    () => {}
  );
  vi.spyOn(system, 'animateCameraTransition').mockResolvedValue();
  vi.spyOn(system, 'animateShipTravel').mockResolvedValue();
  return system;
}

// The zoom/pan sequence is a vestibular trigger; the OS setting must skip it.
describe('JumpAnimationSystem with reduced motion', () => {
  it('skips the camera and travel animation but still fires the near-end callback', async () => {
    const system = makeSystem(true);
    const onNearEnd = vi.fn();
    await system.playJumpAnimation(0, 1, onNearEnd);
    expect(system.animateCameraTransition).not.toHaveBeenCalled();
    expect(system.animateShipTravel).not.toHaveBeenCalled();
    expect(onNearEnd).toHaveBeenCalledTimes(1);
    expect(system.isAnimating).toBe(false);
  });

  it('plays the full animation otherwise', async () => {
    const system = makeSystem(false);
    await system.playJumpAnimation(0, 1, vi.fn());
    expect(system.animateCameraTransition).toHaveBeenCalled();
    expect(system.animateShipTravel).toHaveBeenCalled();
  });

  it('gives no arrival time with reduced motion', () => {
    expect(makeSystem(true).secondsToArrival(0, 1)).toBeNull();
  });

  it('counts the zoom and the travel until arrival', () => {
    const system = makeSystem(false);
    // The same star is distance 0, the shortest travel: 1 s zoom + 1 s
    expect(system.secondsToArrival(0, 0)).toBe(2);
    // Sol to Alpha Centauri is 4.41 light years on the map
    expect(system.secondsToArrival(0, 1)).toBeCloseTo(2.44, 2);
  });

  it('gives no arrival time for an unknown star', () => {
    expect(makeSystem(false).secondsToArrival(0, -1)).toBeNull();
  });

  // That call is ignored, so no second ship will arrive
  it('gives no arrival time while a jump is animating', () => {
    const system = makeSystem(false);
    system.playJumpAnimation(0, 1);
    expect(system.secondsToArrival(0, 1)).toBeNull();
  });
});

describe('JumpAnimationSystem travel time', () => {
  const ZOOM_SECONDS = 1;

  it('takes longer over longer routes', () => {
    const system = makeSystem(false);
    const travels = WORMHOLE_DATA.map(
      ([from, to]) => system.secondsToArrival(from, to) - ZOOM_SECONDS
    );
    // The shortest route is 2.19 light years, and the longest 27.73
    expect(Math.min(...travels)).toBeCloseTo(1.22, 2);
    expect(Math.max(...travels)).toBe(3);
  });

  // The jump sound is timed by one and the ship moves by the other
  it('moves the ship for as long as secondsToArrival says', async () => {
    const system = makeSystem(false);
    const arrival = system.secondsToArrival(0, 1);
    await system.playJumpAnimation(0, 1);
    const [, , duration] = system.animateShipTravel.mock.calls[0];
    expect(duration).toBeCloseTo(arrival - ZOOM_SECONDS);
  });
});
