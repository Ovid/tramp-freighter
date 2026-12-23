// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { JumpAnimationSystem } from '../../src/game/engine/game-animation';
import { STAR_DATA } from '../../src/game/data/star-data';

function makeSystem(onUnexpectedError = () => {}) {
  const controls = {
    enabled: true,
    target: new THREE.Vector3(),
    update: () => {},
  };
  return new JumpAnimationSystem(
    new THREE.Scene(),
    new THREE.PerspectiveCamera(),
    controls,
    STAR_DATA,
    () => false,
    onUnexpectedError
  );
}

// A frame callback that throws used to leave its phase promise pending, so
// playJumpAnimation's finally never ran and input stayed locked.
describe('JumpAnimationSystem frame errors', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (cb) =>
      setTimeout(() => cb(performance.now()), 0)
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a camera frame that throws settles the jump with input unlocked', async () => {
    const system = makeSystem();
    // Throws once: cleanup calls controls.update again, and a stub that
    // always throws would make cleanup throw too
    let broken = true;
    system.controls.update = () => {
      if (broken) {
        broken = false;
        throw new Error('frame broke');
      }
    };

    await system.playJumpAnimation(0, 1);

    expect(system.isAnimating).toBe(false);
    expect(system.inputLockManager.isInputLocked()).toBe(false);
  });

  it('a frame that throws tells the player something went wrong', async () => {
    const onUnexpectedError = vi.fn();
    const system = makeSystem(onUnexpectedError);
    let broken = true;
    system.controls.update = () => {
      if (broken) {
        broken = false;
        throw new Error('frame broke');
      }
    };

    await system.playJumpAnimation(0, 1);

    expect(onUnexpectedError).toHaveBeenCalledTimes(1);
  });

  it('a ship travel frame that throws rejects its phase', async () => {
    const system = makeSystem();
    system.effects.updateTravel = () => {
      throw new Error('frame broke');
    };

    await expect(
      system.animateShipTravel(
        new THREE.Vector3(),
        new THREE.Vector3(1, 0, 0),
        1,
        null
      )
    ).rejects.toThrow('frame broke');
  });
});
