import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { MATRIX_CONFIG } from '../../src/game/render-config.js';
import { CodeRain } from '../../src/features/matrix/CodeRain.jsx';

let frames;
let reduced;

const FRAME_MS = 20;
const rainFor = (seconds) =>
  act(() => {
    for (let ms = 0; ms <= seconds * 1000; ms += FRAME_MS) {
      rainFor.now += FRAME_MS;
      const due = [...frames.values()];
      frames.clear();
      for (const callback of due) callback(rainFor.now);
    }
  });

beforeEach(() => {
  frames = new Map();
  reduced = false;
  rainFor.now = 0;
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (callback) => {
    id += 1;
    frames.set(id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (frame) => frames.delete(frame));
  vi.spyOn(window, 'matchMedia').mockImplementation(() => ({
    matches: reduced,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('falls, then clears itself away', () => {
  const { container } = render(<CodeRain />);
  rainFor(MATRIX_CONFIG.rain.seconds / 2);
  expect(container.querySelector('canvas')).not.toBeNull();
  rainFor(MATRIX_CONFIG.rain.seconds);
  expect(container.querySelector('canvas')).toBeNull();
  expect(frames.size).toBe(0);
});

it.each([200, 1200])('reaches the bottom of a %ipx-high view', (height) => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(height);
  const ctx = document.createElement('canvas').getContext('2d');
  const drawn = vi.spyOn(ctx, 'fillText');
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  render(<CodeRain />);
  rainFor(MATRIX_CONFIG.rain.seconds);
  const lowest = Math.max(0, ...drawn.mock.calls.map(([, , y]) => y));
  expect(lowest).toBeGreaterThan(height - 2 * MATRIX_CONFIG.rain.glyphPx);
});

it('leaves no frame running when the viewer closes mid-rain', () => {
  const { unmount } = render(<CodeRain />);
  rainFor(MATRIX_CONFIG.rain.seconds / 2);
  expect(frames.size).toBe(1);
  unmount();
  expect(frames.size).toBe(0);
});

it('does not fall with reduced motion', () => {
  reduced = true;
  const { container } = render(<CodeRain />);
  expect(container.querySelector('canvas')).toBeNull();
  expect(frames.size).toBe(0);
});
