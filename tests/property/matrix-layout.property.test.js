import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { MATRIX_CONFIG } from '../../src/game/render-config.js';
import { layoutSphere } from '../../src/features/matrix/matrix-layout.js';

/**
 * Property: every file has its own place on the sphere
 *
 * Validates: docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md#the-spheres-layout
 */
const filesArb = fc.uniqueArray(
  fc.record({
    path: fc.string({ minLength: 1 }),
    region: fc.constantFrom('trade', 'state', 'people', 'rules'),
  }),
  { selector: ({ path }) => path, minLength: 1, maxLength: 80 }
);

describe('Property: the code sphere layout', () => {
  it('puts every file on the sphere, and no two in one place', () => {
    fc.assert(
      fc.property(filesArb, (files) => {
        const places = layoutSphere(files);
        expect(places.size).toBe(files.length);
        const positions = [...places.values()];
        for (const p of positions) {
          expect(p.length()).toBeCloseTo(MATRIX_CONFIG.radius, 6);
        }
        for (const [i, a] of positions.entries()) {
          for (const b of positions.slice(i + 1)) {
            expect(a.distanceTo(b)).toBeGreaterThan(1);
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  it('gives the same files the same places, whatever their order', () => {
    fc.assert(
      fc.property(filesArb, (files) => {
        const again = layoutSphere([...files].reverse());
        for (const [path, position] of layoutSphere(files)) {
          expect(again.get(path).toArray()).toEqual(position.toArray());
        }
      }),
      { numRuns: 100 }
    );
  });
});
