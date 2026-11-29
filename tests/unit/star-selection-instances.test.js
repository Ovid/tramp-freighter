// @vitest-environment jsdom
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';

import { createStarSelection } from '../../src/game/engine/interaction.js';

function star(id) {
  return {
    data: { id },
    position: new THREE.Vector3(id, 0, 0),
    sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
  };
}

// Each star map owns its selection, so one map's selection or teardown can't
// reach into another's
describe('createStarSelection', () => {
  it('keeps each selection to itself', () => {
    const a = createStarSelection();
    const b = createStarSelection();
    const sceneA = new THREE.Scene();
    const sceneB = new THREE.Scene();
    const starA = star(1);
    const starB = star(2);

    a.selectStar(starA, sceneA);
    b.selectStar(starB, sceneB);

    expect(a.getSelectedStar()).toBe(starA);
    expect(b.getSelectedStar()).toBe(starB);

    a.deselectStar();
    expect(a.getSelectedStar()).toBeNull();
    expect(b.getSelectedStar()).toBe(starB);
    expect(starB.selectionRing.visible).toBe(true);
  });

  it('gives each selection its own current-system marker material', () => {
    const a = createStarSelection();
    const b = createStarSelection();
    const stars = [star(1)];

    const markerA = a.updateCurrentSystemIndicator(
      new THREE.Scene(),
      null,
      stars,
      1
    );
    const markerB = b.updateCurrentSystemIndicator(
      new THREE.Scene(),
      null,
      stars,
      1
    );

    expect(markerA.material).not.toBe(markerB.material);
    expect(a.getCurrentSystemIndicator()).toBe(markerA);
    expect(b.getCurrentSystemStar()).toBe(stars[0]);
  });
});
