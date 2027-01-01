// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import * as THREE from 'three';
import { pickStar } from '../../src/game/engine/starmap-math.js';

const W = 1000;
const H = 1000;
const MIN_RADIUS_PX = 12;

function star(id, x, y, z, size = 0.001) {
  return {
    data: { id, r: id % 2 },
    position: new THREE.Vector3(x, y, z),
    sprite: { scale: new THREE.Vector3(size, size, 1) },
  };
}

describe('Property: pickStar', () => {
  // Property: pickStar returns the closest star within the pick radius, a
  // reachable one first, and none when the click is outside every radius.
  // Validates: docs/plans/2026-11-25-navigation-sphere-design.md#2-labels-reticle-and-picking-55-51
  it('returns the closest star within the pick radius, reachable ones first', () => {
    const coord = fc.double({ min: -300, max: 300, noNaN: true });
    fc.assert(
      fc.property(
        fc.array(fc.tuple(coord, coord, coord), {
          minLength: 1,
          maxLength: 20,
        }),
        // Aimed near a star, or nearly every click would miss
        fc.nat(),
        fc.double({ min: 0, max: 2 * MIN_RADIUS_PX, noNaN: true }),
        fc.double({ min: 0, max: 2 * Math.PI, noNaN: true }),
        (positions, aim, offset, angle) => {
          const camera = new THREE.PerspectiveCamera(60, 1, 1, 10000);
          camera.position.set(0, 0, 700);
          camera.lookAt(0, 0, 0);
          camera.updateMatrixWorld();
          const stars = positions.map(([x, y, z], i) => star(i, x, y, z));
          // Independent of pickStar: where each star is drawn, in pixels. The
          // sprites are tiny, so the pick radius is the minimum
          const drawnAt = (s) => {
            const p = s.position.clone().project(camera);
            return { x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H };
          };
          const target = drawnAt(stars[aim % stars.length]);
          const px = target.x + offset * Math.cos(angle);
          const py = target.y + offset * Math.sin(angle);
          const missedBy = (s) => {
            const at = drawnAt(s);
            return Math.hypot(px - at.x, py - at.y);
          };
          const hit = pickStar({
            x: px,
            y: py,
            width: W,
            height: H,
            camera,
            stars,
            minRadiusPx: MIN_RADIUS_PX,
          });
          const nearest = stars
            .filter((s) => missedBy(s) <= MIN_RADIUS_PX)
            // A reachable star beats an unreachable one, then the closest wins
            .sort(
              (a, b) => b.data.r - a.data.r || missedBy(a) - missedBy(b)
            )[0];
          expect(hit?.data.id).toBe(nearest?.data.id);
        }
      ),
      { numRuns: 200 }
    );
  });
});
