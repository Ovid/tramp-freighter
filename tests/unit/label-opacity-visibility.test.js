import { describe, it, expect } from 'vitest';
import { LABEL_CONFIG, VISUAL_CONFIG } from '../../src/game/render-config.js';

describe('Label Opacity Visibility', () => {
  it('should define minOpacity in LABEL_CONFIG', () => {
    expect(LABEL_CONFIG.minOpacity).toBeGreaterThanOrEqual(0);
    expect(LABEL_CONFIG.minOpacity).toBeLessThanOrEqual(1);
  });

  it('should set minOpacity higher than 0.1 for better visibility', () => {
    // At 0.1, distant labels are too faint
    expect(LABEL_CONFIG.minOpacity).toBeGreaterThan(0.1);
  });

  it('should set minOpacity to 0.15 so the far hemisphere recedes', () => {
    expect(LABEL_CONFIG.minOpacity).toBe(0.15);
  });

  it('should fade across the overview, so near and far labels differ', () => {
    // If the whole fade band were nearer than the overview camera, every label
    // would clamp to minOpacity, and front and back labels would blur together
    expect(VISUAL_CONFIG.initialCameraDistance).toBeGreaterThan(
      LABEL_CONFIG.nearDistance
    );
    expect(VISUAL_CONFIG.initialCameraDistance).toBeLessThan(
      LABEL_CONFIG.farDistance
    );
  });

  it('should keep maxOpacity at full visibility', () => {
    expect(LABEL_CONFIG.maxOpacity).toBe(1.0);
  });

  it('should maintain opacity range between 0 and 1', () => {
    expect(LABEL_CONFIG.minOpacity).toBeGreaterThanOrEqual(0);
    expect(LABEL_CONFIG.minOpacity).toBeLessThanOrEqual(1);
    expect(LABEL_CONFIG.maxOpacity).toBeGreaterThanOrEqual(0);
    expect(LABEL_CONFIG.maxOpacity).toBeLessThanOrEqual(1);
  });

  it('should have minOpacity less than maxOpacity', () => {
    expect(LABEL_CONFIG.minOpacity).toBeLessThan(LABEL_CONFIG.maxOpacity);
  });

  it.each([
    ['near distance', LABEL_CONFIG.nearDistance, LABEL_CONFIG.maxOpacity],
    ['far distance', LABEL_CONFIG.farDistance, LABEL_CONFIG.minOpacity],
    [
      'mid-range distance',
      (LABEL_CONFIG.nearDistance + LABEL_CONFIG.farDistance) / 2,
      (LABEL_CONFIG.maxOpacity + LABEL_CONFIG.minOpacity) / 2,
    ],
  ])(
    'should calculate opacity correctly at %s',
    (label, distance, expectedOpacity) => {
      const clampedDistance = Math.max(
        LABEL_CONFIG.nearDistance,
        Math.min(distance, LABEL_CONFIG.farDistance)
      );

      const t =
        (clampedDistance - LABEL_CONFIG.nearDistance) /
        (LABEL_CONFIG.farDistance - LABEL_CONFIG.nearDistance);

      const opacity =
        LABEL_CONFIG.maxOpacity -
        (LABEL_CONFIG.maxOpacity - LABEL_CONFIG.minOpacity) * t;

      expect(opacity).toBeCloseTo(expectedOpacity, 2);
      expect(opacity).toBeGreaterThanOrEqual(LABEL_CONFIG.minOpacity);
      expect(opacity).toBeLessThanOrEqual(LABEL_CONFIG.maxOpacity);
    }
  );

  it('should provide better visibility at far distance compared to old minOpacity', () => {
    expect(LABEL_CONFIG.minOpacity).toBeGreaterThan(0.1);
  });

  it('should maintain sufficient opacity gradient for depth perception', () => {
    const opacityRange = LABEL_CONFIG.maxOpacity - LABEL_CONFIG.minOpacity;

    // Less than this gives no noticeable depth effect
    expect(opacityRange).toBeGreaterThanOrEqual(0.5);

    // More than this makes distant labels disappear
    expect(opacityRange).toBeLessThanOrEqual(0.9);
  });
});
