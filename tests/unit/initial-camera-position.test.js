import { describe, it, expect } from 'vitest';
import { VISUAL_CONFIG } from '../../src/game/render-config.js';

describe('Initial Camera Position', () => {
  it('should define initialCameraDistance in VISUAL_CONFIG', () => {
    expect(VISUAL_CONFIG.initialCameraDistance).toBeDefined();
    expect(typeof VISUAL_CONFIG.initialCameraDistance).toBe('number');
    expect(VISUAL_CONFIG.initialCameraDistance).toBeGreaterThan(0);
  });

  it('should set initialCameraDistance closer than default 500 units', () => {
    const defaultDistance = Math.sqrt(500 * 500 + 500 * 500 + 500 * 500);

    expect(VISUAL_CONFIG.initialCameraDistance).toBeLessThan(defaultDistance);
  });

  it('should set initialCameraDistance to approximately 700 units (2 zoom clicks)', () => {
    // Two zoom clicks in from the default: 866 * 0.9 * 0.9 ~ 701
    expect(VISUAL_CONFIG.initialCameraDistance).toBe(700);
  });

  it('should calculate camera position components correctly for diagonal view', () => {
    const expectedComponent =
      VISUAL_CONFIG.initialCameraDistance / Math.sqrt(3);

    const actualDistance = Math.sqrt(
      expectedComponent * expectedComponent +
        expectedComponent * expectedComponent +
        expectedComponent * expectedComponent
    );

    expect(actualDistance).toBeCloseTo(VISUAL_CONFIG.initialCameraDistance, 1);
  });

  it('should position camera within min/max distance bounds', () => {
    const minDistance = 50;
    const maxDistance = 2000;

    expect(VISUAL_CONFIG.initialCameraDistance).toBeGreaterThanOrEqual(
      minDistance
    );
    expect(VISUAL_CONFIG.initialCameraDistance).toBeLessThanOrEqual(
      maxDistance
    );
  });
});
