// @vitest-environment jsdom
import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { STAR_DATA } from '@game/data/star-data.js';
import {
  createStarSystems,
  relabelStars,
  resetStarCaches,
} from '@game/engine/stars.js';
import { setLocale } from '@i18n/index.js';

const BARNARDS_ID = 4;
const BARNARDS = STAR_DATA.filter((s) => s.id === BARNARDS_ID);

// Labels are canvas textures drawn once, so a language switch has to redraw
// them and free the old ones
describe('relabelStars', () => {
  afterEach(() => {
    resetStarCaches();
    vi.restoreAllMocks();
  });

  it('redraws a label in the new language and disposes the old texture', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const [star] = createStarSystems(new THREE.Scene(), BARNARDS);
    if (!star) throw new Error('no star');
    const old = star.label.material.map;
    if (!old) throw new Error('no label texture');
    const dispose = vi.spyOn(old, 'dispose');
    // The setup's canvas mock, not one of our modules
    const context = Object.getPrototypeOf(
      document.createElement('canvas').getContext('2d')
    );
    const fillText = vi.spyOn(context, 'fillText');

    setLocale('fr');
    relabelStars([star]);

    expect(dispose).toHaveBeenCalled();
    expect(star.label.material.map).not.toBe(old);
    expect(star.label.material.map?.image).toBeInstanceOf(HTMLCanvasElement);
    expect(fillText).toHaveBeenCalledWith(
      'Étoile de Barnard',
      expect.any(Number),
      expect.any(Number)
    );
  });
});
