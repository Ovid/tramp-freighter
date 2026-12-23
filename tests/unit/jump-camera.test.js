// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as THREE from 'three';
import { JumpAnimationSystem } from '../../src/game/engine/game-animation';
import { VISUAL_CONFIG } from '../../src/game/render-config';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';

const PHONE = 390 / 844;
const DESKTOP = 1440 / 900;

function makeSystem(aspect) {
  const camera = new THREE.PerspectiveCamera(
    VISUAL_CONFIG.cameraFov,
    aspect,
    VISUAL_CONFIG.cameraNear,
    VISUAL_CONFIG.cameraFar
  );
  camera.position.set(0, 0, 500);
  const target = new THREE.Vector3();
  const controls = {
    enabled: true,
    target,
    update: () => {
      camera.lookAt(target);
      camera.updateMatrixWorld();
    },
  };
  return new JumpAnimationSystem(
    new THREE.Scene(),
    camera,
    controls,
    STAR_DATA,
    () => false,
    () => {}
  );
}

const starAt = (id) => {
  const { x, y, z } = STAR_DATA.find((s) => s.id === id);
  return new THREE.Vector3(x, y, z);
};

/** How far from the centre of the screen a star is drawn: 1 is the edge. */
function offCentre(camera, star) {
  const { x, y } = star.clone().project(camera);
  return Math.max(Math.abs(x), Math.abs(y));
}

function lookFromTheSide(system, from, to) {
  const { position, lookAt } = system.calculateSideViewPosition(
    from,
    to,
    from.distanceTo(to)
  );
  system.camera.position.copy(position);
  system.controls.target.copy(lookAt);
  system.controls.update();
}

describe('the side view of a jump', () => {
  it('keeps both stars of every wormhole clear of the edges of a phone', () => {
    const system = makeSystem(PHONE);
    for (const [fromId, toId] of WORMHOLE_DATA) {
      const from = starAt(fromId);
      const to = starAt(toId);
      lookFromTheSide(system, from, to);
      expect(offCentre(system.camera, from)).toBeLessThan(0.75);
      expect(offCentre(system.camera, to)).toBeLessThan(0.75);
    }
  });

  it('stays at one and a half lane lengths on a desktop', () => {
    const system = makeSystem(DESKTOP);
    for (const [fromId, toId] of WORMHOLE_DATA) {
      const from = starAt(fromId);
      const to = starAt(toId);
      lookFromTheSide(system, from, to);
      expect(
        system.camera.position.distanceTo(system.controls.target)
      ).toBeCloseTo(Math.max(1.5 * from.distanceTo(to), 100));
    }
  });
});

/** Draw a frame every 50ms of a fake clock, without waiting. */
function startClock() {
  let clock = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => clock);
  vi.stubGlobal('requestAnimationFrame', (cb) =>
    queueMicrotask(() => {
      clock += 50;
      cb(clock);
    })
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the camera while it zooms in on a jump', () => {
  // The zoom lasts a second, so a turn after 950ms is first seen by its last
  // frame
  it.each([100, 500, 950])(
    'ends framing both stars when a phone is turned after %ims',
    async (turnedAt) => {
      for (const [fromId, toId] of WORMHOLE_DATA) {
        const system = makeSystem(1 / PHONE);
        const { camera, controls } = system;
        const before = camera.position.clone();
        startClock();

        let movedByFirstTurnedFrame = null;
        const update = controls.update;
        controls.update = () => {
          update();
          if (camera.aspect === PHONE) {
            movedByFirstTurnedFrame ??= camera.position.distanceTo(before);
          } else if (performance.now() === turnedAt) {
            camera.aspect = PHONE;
            camera.updateProjectionMatrix();
          }
        };

        let settled = null;
        const start = system.effects.start.bind(system.effects);
        system.effects.start = (from, to, cam) => {
          settled ??= Math.max(offCentre(cam, from), offCentre(cam, to));
          start(from, to, cam);
        };
        await system.playJumpAnimation(fromId, toId);

        expect(settled).toBeLessThan(0.75);
        // Early in the zoom the camera has barely left where it began
        if (turnedAt === 100) expect(movedByFirstTurnedFrame).toBeLessThan(30);
      }
    }
  );
});

describe('the camera while the ship travels', () => {
  /** Fly one jump, and call `onFrame` as each frame of the travel is drawn. */
  async function fly(system, from, to, onFrame) {
    startClock();
    lookFromTheSide(system, from, to);
    const draw = system.effects.updateTravel.bind(system.effects);
    system.effects.updateTravel = (progress, elapsed) => {
      draw(progress, elapsed);
      onFrame(progress);
    };
    await system.animateShipTravel(from, to, 1);
  }

  it('drifts toward the destination, starting and stopping gently', async () => {
    const system = makeSystem(DESKTOP);
    const [fromId, toId] = WORMHOLE_DATA[0];
    const to = starAt(toId);
    const distances = [];
    await fly(system, starAt(fromId), to, () =>
      distances.push(system.camera.position.distanceTo(to))
    );

    const steps = distances.slice(1).map((d, i) => distances[i] - d);
    const fastest = Math.max(...steps);
    expect(Math.min(...steps)).toBeGreaterThan(0);
    expect(steps[0]).toBeLessThan(fastest / 4);
    expect(steps.at(-1)).toBeLessThan(fastest / 4);
  });

  it('keeps both stars of every wormhole on a phone screen throughout', async () => {
    const system = makeSystem(PHONE);
    for (const [fromId, toId] of WORMHOLE_DATA) {
      const from = starAt(fromId);
      const to = starAt(toId);
      let worst = 0;
      await fly(system, from, to, () => {
        worst = Math.max(
          worst,
          offCentre(system.camera, from),
          offCentre(system.camera, to)
        );
      });
      expect(worst).toBeLessThan(0.8);
    }
  });

  it('frames both stars again when a phone is turned mid-flight', async () => {
    for (const [fromId, toId] of WORMHOLE_DATA) {
      const system = makeSystem(1 / PHONE);
      const from = starAt(fromId);
      const to = starAt(toId);
      let worst = 0;
      await fly(system, from, to, (progress) => {
        if (system.camera.aspect === PHONE) {
          worst = Math.max(
            worst,
            offCentre(system.camera, from),
            offCentre(system.camera, to)
          );
        } else if (progress > 0.4) {
          system.camera.aspect = PHONE;
          system.camera.updateProjectionMatrix();
        }
      });
      expect(worst).toBeGreaterThan(0);
      expect(worst).toBeLessThan(0.8);
    }
  });
});
