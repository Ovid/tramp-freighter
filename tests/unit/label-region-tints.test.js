// @vitest-environment jsdom
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STAR_DATA } from '@game/data/star-data.js';
import {
  createStarSystems,
  relabelStars,
  resetStarCaches,
  setLabelRegionTints,
} from '@game/engine/stars.js';
import { LABEL_CONFIG, VISUAL_CONFIG } from '@game/render-config.js';

const SOL_ID = 0;
const OUTER_REACH_ID = 51; // L 143-23

describe('setLabelRegionTints', () => {
  let stars;
  const labelColor = (id) =>
    stars.find((s) => s.data.id === id).label.material.color.getHex();

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    stars = createStarSystems(
      new THREE.Scene(),
      STAR_DATA.filter((s) => s.id === SOL_ID || s.id === OUTER_REACH_ID)
    );
  });

  afterEach(() => {
    resetStarCaches();
    vi.restoreAllMocks();
  });

  it('starts every label untinted, before the view is ever switched', () => {
    expect(labelColor(SOL_ID)).toBe(LABEL_CONFIG.untinted);
  });

  it('tints each label by its region when the view is on', () => {
    setLabelRegionTints(stars, true);
    expect(labelColor(SOL_ID)).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
    expect(labelColor(OUTER_REACH_ID)).toBe(LABEL_CONFIG.untinted);
  });

  it('keeps the tint when the labels are redrawn for a language switch', () => {
    setLabelRegionTints(stars, true);
    relabelStars(stars);
    expect(labelColor(SOL_ID)).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
  });

  it('removes every tint when the view is turned off', () => {
    setLabelRegionTints(stars, true);
    setLabelRegionTints(stars, false);
    expect(labelColor(SOL_ID)).toBe(LABEL_CONFIG.untinted);
    expect(labelColor(OUTER_REACH_ID)).toBe(LABEL_CONFIG.untinted);
  });
});
