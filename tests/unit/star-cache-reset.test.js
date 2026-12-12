// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as THREE from 'three';
import {
  createSelectionRing,
  createStarSystems,
  resetStarCaches,
} from '../../src/game/engine/stars.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';

const SOL = STAR_DATA.filter((s) => s.id === 0);

// The caches outlive the star map; after a reset a new map must get its own
// textures and materials, not the ones the old map's unmount disposed.
describe('resetStarCaches', () => {
  afterEach(() => {
    resetStarCaches();
    vi.restoreAllMocks();
  });

  it('gives the next star map a new star material and texture', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const [before] = createStarSystems(new THREE.Scene(), SOL);

    resetStarCaches();
    const [after] = createStarSystems(new THREE.Scene(), SOL);

    expect(after.sprite.material).not.toBe(before.sprite.material);
    expect(after.sprite.material.map).not.toBe(before.sprite.material.map);
  });

  it('gives the next selection ring a new material and texture', () => {
    const before = createSelectionRing();

    resetStarCaches();
    const after = createSelectionRing();

    expect(after.material).not.toBe(before.material);
    expect(after.material.map).not.toBe(before.material.map);
  });

  it('disposes what it drops', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const [star] = createStarSystems(new THREE.Scene(), SOL);
    const ring = createSelectionRing();
    const disposed = vi.fn();
    for (const obj of [
      star.sprite.material,
      star.sprite.material.map,
      ring.material,
      ring.material.map,
    ]) {
      obj.addEventListener('dispose', disposed);
    }

    resetStarCaches();

    expect(disposed).toHaveBeenCalledTimes(4);
  });
});
