// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { updateLabels } from '../../src/game/engine/stars.js';
import { LABEL_CONFIG, STARMAP_CONFIG } from '../../src/game/render-config.js';

function labelledStar(z, r = 1) {
  return {
    data: { r },
    position: new THREE.Vector3(0, 0, z),
    label: {
      visible: true,
      scale: new THREE.Vector3(),
      material: { opacity: 0, map: { image: { width: 200, height: 40 } } },
    },
  };
}

describe('updateLabels', () => {
  const camera = new THREE.PerspectiveCamera(60, 1, 1, 10000);
  camera.position.set(0, 0, 0);
  const unitsPerPx = 0.002;
  const viewport = { width: 500, height: 500 };

  it('hides labels closer than hideDistance', () => {
    const s = labelledStar(-(LABEL_CONFIG.hideDistance - 1));
    updateLabels([s], camera, unitsPerPx, viewport);
    expect(s.label.visible).toBe(false);
  });

  it('shows farther labels at a fixed screen height, keeping aspect', () => {
    const s = labelledStar(-LABEL_CONFIG.farDistance * 2);
    updateLabels([s], camera, unitsPerPx, viewport);
    const h = STARMAP_CONFIG.LABEL_HEIGHT_PX * unitsPerPx;
    expect(s.label.visible).toBe(true);
    expect(s.label.scale.y).toBeCloseTo(h);
    expect(s.label.scale.x).toBeCloseTo(h * 5);
    expect(s.label.material.opacity).toBeCloseTo(LABEL_CONFIG.minOpacity);
  });

  it('label size does not depend on distance', () => {
    const near = labelledStar(-LABEL_CONFIG.nearDistance);
    const far = labelledStar(-LABEL_CONFIG.farDistance);
    updateLabels([near, far], camera, unitsPerPx, viewport);
    expect(near.label.scale.y).toBe(far.label.scale.y);
  });

  it('a label hidden up close shows again when the camera moves away', () => {
    const s = labelledStar(-(LABEL_CONFIG.hideDistance - 1));
    updateLabels([s], camera, unitsPerPx, viewport);
    s.position.z = -LABEL_CONFIG.farDistance;
    updateLabels([s], camera, unitsPerPx, viewport);
    expect(s.label.visible).toBe(true);
  });

  it('hides a farther label that overlaps a nearer one on screen', () => {
    const near = labelledStar(-LABEL_CONFIG.nearDistance);
    const far = labelledStar(-LABEL_CONFIG.farDistance);
    updateLabels([far, near], camera, unitsPerPx, viewport);
    expect(near.label.visible).toBe(true);
    expect(far.label.visible).toBe(false);
  });

  it('shows a reachable star over a nearer unreachable one', () => {
    const near = labelledStar(-LABEL_CONFIG.nearDistance, 0);
    const far = labelledStar(-LABEL_CONFIG.farDistance);
    updateLabels([near, far], camera, unitsPerPx, viewport);
    expect(far.label.visible).toBe(true);
    expect(near.label.visible).toBe(false);
  });

  it('a pinned label shows even behind a nearer overlapping one', () => {
    const near = labelledStar(-LABEL_CONFIG.nearDistance);
    const far = labelledStar(-LABEL_CONFIG.farDistance);
    updateLabels([near, far], camera, unitsPerPx, viewport, [null, far]);
    expect(far.label.visible).toBe(true);
    expect(near.label.visible).toBe(false);
  });

  it('a star behind the camera does not hide a visible label', () => {
    // Behind the camera, project() mirrors the star onto the screen
    const behind = labelledStar(LABEL_CONFIG.nearDistance);
    const ahead = labelledStar(-LABEL_CONFIG.farDistance);
    updateLabels([behind, ahead], camera, unitsPerPx, viewport);
    expect(ahead.label.visible).toBe(true);
    expect(behind.label.visible).toBe(false);
  });

  it('a pinned label shows at full brightness however far away', () => {
    const far = labelledStar(-LABEL_CONFIG.farDistance * 2);
    updateLabels([far], camera, unitsPerPx, viewport, [far]);
    expect(far.label.material.opacity).toBe(LABEL_CONFIG.maxOpacity);
  });

  describe('fading over time', () => {
    const FRAME = 1 / 60;
    const NEVER_PINNED = [];
    const step = (stars, dt) =>
      updateLabels(stars, camera, unitsPerPx, viewport, NEVER_PINNED, dt);

    it('a label that gains its place brightens over several frames', () => {
      const s = labelledStar(-LABEL_CONFIG.nearDistance);
      step([s], FRAME);
      const first = s.label.material.opacity;
      expect(first).toBeGreaterThan(0);
      expect(first).toBeLessThan(LABEL_CONFIG.maxOpacity / 2);
      step([s], FRAME);
      expect(s.label.material.opacity).toBeGreaterThan(first);
      step([s], LABEL_CONFIG.fadeInSeconds);
      expect(s.label.material.opacity).toBe(LABEL_CONFIG.maxOpacity);
    });

    it('a label that loses its place dims before it goes', () => {
      const loser = labelledStar(-LABEL_CONFIG.farDistance);
      step([loser], Infinity);
      const full = loser.label.material.opacity;
      const winner = labelledStar(-LABEL_CONFIG.nearDistance);
      step([loser, winner], FRAME);
      expect(loser.label.visible).toBe(true);
      expect(loser.label.material.opacity).toBeLessThan(full);
      step([loser, winner], LABEL_CONFIG.fadeOutSeconds);
      expect(loser.label.visible).toBe(false);
    });

    it('a label the camera flies up to dims before it goes', () => {
      const s = labelledStar(-LABEL_CONFIG.nearDistance);
      step([s], Infinity);
      s.position.z = -(LABEL_CONFIG.hideDistance - 1);
      step([s], FRAME);
      expect(s.label.visible).toBe(true);
      expect(s.label.material.opacity).toBeLessThan(LABEL_CONFIG.maxOpacity);
    });

    it('a clock that runs backwards does not undo a fade', () => {
      const s = labelledStar(-LABEL_CONFIG.nearDistance);
      step([s], Infinity);
      step([s], -1);
      expect(s.label.material.opacity).toBe(LABEL_CONFIG.maxOpacity);
    });
  });
});
