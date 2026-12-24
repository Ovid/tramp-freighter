import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  JUMP_EFFECTS_CONFIG,
  STAR_TEXTURE_CONFIG,
} from '../../src/game/render-config.js';

/**
 * Safari multiplies alpha twice when a canvas texture is drawn with
 * THREE.AdditiveBlending, so any stop with alpha under 1.0 fades too fast and
 * leaves a bright dot; the glow must live in the RGB channels.
 */
describe('Star glow texture Safari compatibility', () => {
  let capturedStops;
  let originalGetContext;

  beforeEach(() => {
    capturedStops = [];
    originalGetContext = HTMLCanvasElement.prototype.getContext;

    HTMLCanvasElement.prototype.getContext = function (type) {
      if (type === '2d') {
        return {
          fillStyle: '',
          strokeStyle: '',
          shadowColor: '',
          shadowBlur: 0,
          lineWidth: 1,
          lineCap: 'butt',
          font: '',
          textAlign: 'start',
          textBaseline: 'alphabetic',
          createRadialGradient: () => ({
            addColorStop: (position, color) => {
              capturedStops.push({ position, color });
            },
          }),
          fillRect: () => {},
          clearRect: () => {},
          fillText: () => {},
          beginPath: () => {},
          closePath: () => {},
          moveTo: () => {},
          lineTo: () => {},
          arc: () => {},
          stroke: () => {},
          fill: () => {},
          measureText: (text) => ({ width: text.length * 10 }),
        };
      }
      return null;
    };
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  it.each([
    ['default glow', []],
    ['map star', [STAR_TEXTURE_CONFIG.starStops]],
    ['map star with spikes', [STAR_TEXTURE_CONFIG.starStops, true]],
    ['arrival ring', [JUMP_EFFECTS_CONFIG.RING_STOPS]],
  ])('%s: every gradient stop has alpha 1.0', async (_name, args) => {
    // Dynamic import so the module picks up our canvas mock
    const { createStarTexture } =
      await import('../../src/game/engine/stars.js');

    capturedStops = [];
    createStarTexture(...args);

    expect(capturedStops.length).toBeGreaterThan(0);

    for (const stop of capturedStops) {
      const match = stop.color.match(
        /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/
      );
      expect(match).not.toBeNull();

      const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1.0;
      expect(alpha).toBe(1.0);
    }
  });
});
