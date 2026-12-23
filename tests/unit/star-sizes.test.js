// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import {
  createStarSystems,
  updateStarSizes,
} from '../../src/game/engine/stars.js';
import { pxToSpriteScale } from '../../src/game/engine/starmap-math.js';
import { getStarVisuals } from '../../src/game/utils/star-visuals.js';
import { STARMAP_CONFIG, VISUAL_CONFIG } from '../../src/game/render-config.js';

const HEIGHT = 900;
const camera = new THREE.PerspectiveCamera(60, 1, 1, 10000);
const unitsPerPx = pxToSpriteScale(1, camera.fov, HEIGHT);

const starAt = (type, z) =>
  createStarSystems(new THREE.Scene(), [
    { id: 0, name: 'Test', type, x: 0, y: 0, z },
  ])[0];

describe('updateStarSizes', () => {
  it('keeps a small far star at the smallest visible size', () => {
    const z = 1500;
    const star = starAt('T8', -z);
    updateStarSizes([star], camera, unitsPerPx);
    const px = star.sprite.scale.x / (unitsPerPx * z);
    expect(px).toBeCloseTo(STARMAP_CONFIG.MIN_STAR_SIZE_PX);
    expect(star.sprite.scale.y).toBe(star.sprite.scale.x);
  });

  it('leaves a star that is big enough at its own size, after a zoom too', () => {
    const star = starAt('M5', -1900);
    updateStarSizes([star], camera, unitsPerPx);
    star.sprite.position.z = -500;
    updateStarSizes([star], camera, unitsPerPx);
    expect(star.sprite.scale.x).toBeCloseTo(
      VISUAL_CONFIG.starSize * star.visualProperties.radius
    );
  });

  it('stops growing up close, so its name stays clear of the glare', () => {
    const z = 60;
    const pxOf = (type) => {
      const star = starAt(type, -z);
      updateStarSizes([star], camera, unitsPerPx);
      return star.sprite.scale.x / (unitsPerPx * z);
    };
    expect(pxOf('G2')).toBeCloseTo(STARMAP_CONFIG.MAX_SUN_SIZE_PX);
    // The cap follows the star's radius, so relative sizes survive it
    expect(pxOf('A1') / pxOf('G2')).toBeCloseTo(
      getStarVisuals('A1').radius / getStarVisuals('G2').radius
    );
  });

  it('draws names over the stars, not under them', () => {
    const star = starAt('G2', -100);
    expect(star.label.renderOrder).toBeGreaterThan(star.sprite.renderOrder);
  });
});
