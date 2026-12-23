import { describe, it, expect } from 'vitest';
import { declutterLabels } from '../../src/game/engine/starmap-math.js';
import { STARMAP_CONFIG } from '../../src/game/render-config.js';

function box(x0, y0, w, h, depth, pinned = 0, reachable = true) {
  return {
    x0,
    y0,
    x1: x0 + w,
    y1: y0 + h,
    depth,
    pinned,
    reachable,
    visible: true,
  };
}

describe('declutterLabels', () => {
  it('hides the farther of two overlapping labels', () => {
    const near = box(0, 0, 100, 20, 300);
    const far = box(50, 10, 100, 20, 600);
    declutterLabels([far, near]);
    expect(near.visible).toBe(true);
    expect(far.visible).toBe(false);
  });

  it('a pinned label beats a nearer one it overlaps', () => {
    const near = box(0, 0, 100, 20, 300);
    const pinned = box(50, 10, 100, 20, 600, 1);
    declutterLabels([near, pinned]);
    expect(pinned.visible).toBe(true);
    expect(near.visible).toBe(false);
  });

  it('a reachable star beats a nearer unreachable one it overlaps', () => {
    const proxima = box(0, 0, 100, 20, 300, 0, false);
    const alpha = box(50, 10, 100, 20, 303);
    declutterLabels([proxima, alpha]);
    expect(alpha.visible).toBe(true);
    expect(proxima.visible).toBe(false);
  });

  it('a pinned label beats a reachable one, even if its star is not', () => {
    const pinned = box(0, 0, 100, 20, 600, 1, false);
    const reachable = box(50, 10, 100, 20, 300);
    declutterLabels([reachable, pinned]);
    expect(pinned.visible).toBe(true);
    expect(reachable.visible).toBe(false);
  });

  it('labels that only touch edges both show', () => {
    const a = box(0, 0, 100, 20, 300);
    const b = box(100, 0, 100, 20, 600);
    declutterLabels([a, b]);
    expect(a.visible && b.visible).toBe(true);
  });

  it('a shown label keeps its place against a slightly nearer rival', () => {
    const shown = box(0, 0, 100, 20, 610);
    const rival = { ...box(50, 10, 100, 20, 600), visible: false };
    declutterLabels([rival, shown]);
    expect(shown.visible).toBe(true);
    expect(rival.visible).toBe(false);
  });

  it('a shown label gives way to a clearly nearer rival', () => {
    const shown = box(0, 0, 100, 20, 900);
    const rival = { ...box(50, 10, 100, 20, 450), visible: false };
    declutterLabels([rival, shown]);
    expect(rival.visible).toBe(true);
    expect(shown.visible).toBe(false);
  });

  it('a shown label gives way to a rival a quarter nearer', () => {
    const shown = box(0, 0, 100, 20, 800);
    const rival = { ...box(50, 10, 100, 20, 600), visible: false };
    declutterLabels([rival, shown]);
    expect(rival.visible).toBe(true);
    expect(shown.visible).toBe(false);
  });

  it('a hidden label comes back only once it is clear by the gap', () => {
    const gap = STARMAP_CONFIG.LABEL_RETURN_GAP_PX;
    const shown = box(0, 0, 100, 20, 300);
    const hidden = { ...box(100 + gap - 1, 0, 100, 20, 600), visible: false };
    declutterLabels([shown, hidden]);
    expect(hidden.visible).toBe(false);
    hidden.x0 += 1;
    hidden.x1 += 1;
    declutterLabels([shown, hidden]);
    expect(hidden.visible).toBe(true);
  });
});
