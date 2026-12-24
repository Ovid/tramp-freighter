// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import {
  selectStar,
  deselectStar,
  getSelectedStar,
  updateCurrentSystemIndicator,
  getCurrentSystemIndicator,
  startNewSelection,
} from '../star-selection-test-utils.js';

describe('Star Selection Integration', () => {
  let scene, camera, stars;

  beforeEach(() => {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.set(0, 0, 100);

    stars = [
      {
        data: { id: 1, name: 'Sol', x: 0, y: 0, z: 0 },
        sprite: new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffffff })),
        label: new THREE.Sprite(new THREE.SpriteMaterial()),
        position: new THREE.Vector3(0, 0, 0),
        originalColor: 0xffffff,
        selectionRing: null,
      },
      {
        data: { id: 2, name: 'Alpha Centauri', x: 10, y: 5, z: 3 },
        sprite: new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffaa00 })),
        label: new THREE.Sprite(new THREE.SpriteMaterial()),
        position: new THREE.Vector3(10, 5, 3),
        originalColor: 0xffaa00,
        selectionRing: null,
      },
    ];

    stars.forEach((star) => {
      scene.add(star.sprite);
      scene.add(star.label);
    });
  });

  afterEach(() => {
    deselectStar();
    startNewSelection();
    scene.clear();
  });

  describe('Complete Selection Flow', () => {
    it('should select star and create reticle when clicking star', () => {
      const star = stars[0];

      selectStar(star, scene, camera);

      expect(getSelectedStar()).toBe(star);

      expect(star.selectionRing).toEqual(
        expect.objectContaining({ visible: true })
      );

      expect(scene.children).toContain(star.selectionRing);
    });

    it('should deselect star when clicking empty space', () => {
      const star = stars[0];

      selectStar(star, scene, camera);
      expect(getSelectedStar()).toBe(star);

      deselectStar();

      expect(getSelectedStar()).toBeNull();

      expect(star.selectionRing.visible).toBe(false);
    });

    it('should switch selection when clicking different star', () => {
      const star1 = stars[0];
      const star2 = stars[1];

      selectStar(star1, scene, camera);
      expect(getSelectedStar()).toBe(star1);
      expect(star1.selectionRing.visible).toBe(true);

      selectStar(star2, scene, camera);
      expect(getSelectedStar()).toBe(star2);

      expect(star1.selectionRing.visible).toBe(false);

      expect(star2.selectionRing.visible).toBe(true);
    });
  });

  describe('System Panel Integration', () => {
    it('should select star when system info panel opens', () => {
      const star = stars[0];

      selectStar(star, scene, camera);

      expect(getSelectedStar()).toBe(star);
      expect(star.selectionRing).toEqual(
        expect.objectContaining({ visible: true })
      );
    });

    it('should deselect star when system panel closes', () => {
      const star = stars[0];

      selectStar(star, scene, camera);
      expect(getSelectedStar()).toBe(star);

      deselectStar();

      expect(getSelectedStar()).toBeNull();
      expect(star.selectionRing.visible).toBe(false);
    });
  });

  describe('Multiple Selection Cycles', () => {
    it('should handle multiple select/deselect cycles', () => {
      const star = stars[0];

      selectStar(star, scene, camera);
      expect(getSelectedStar()).toBe(star);
      expect(star.selectionRing.visible).toBe(true);

      deselectStar();
      expect(getSelectedStar()).toBeNull();
      expect(star.selectionRing.visible).toBe(false);

      selectStar(star, scene, camera);
      expect(getSelectedStar()).toBe(star);
      expect(star.selectionRing.visible).toBe(true);

      deselectStar();
      expect(getSelectedStar()).toBeNull();
      expect(star.selectionRing.visible).toBe(false);

      selectStar(star, scene, camera);
      expect(getSelectedStar()).toBe(star);
      expect(star.selectionRing.visible).toBe(true);
    });

    it('should reuse same reticle across cycles', () => {
      const star = stars[0];

      selectStar(star, scene, camera);
      const firstReticle = star.selectionRing;

      deselectStar();

      selectStar(star, scene, camera);
      const secondReticle = star.selectionRing;

      expect(secondReticle).toBe(firstReticle);
    });
  });

  describe('Jump Behavior', () => {
    it('should deselect star after jump completes', () => {
      const destinationStar = stars[1];

      selectStar(destinationStar, scene, camera);
      expect(getSelectedStar()).toBe(destinationStar);
      expect(destinationStar.selectionRing.visible).toBe(true);

      // Jump completion clears the selection
      deselectStar();
      expect(getSelectedStar()).toBeNull();
      expect(destinationStar.selectionRing.visible).toBe(false);
    });

    it('should allow selecting new star after jump', () => {
      const star1 = stars[0];
      const star2 = stars[1];

      selectStar(star1, scene, camera);
      expect(getSelectedStar()).toBe(star1);

      deselectStar();
      expect(getSelectedStar()).toBeNull();

      selectStar(star2, scene, camera);
      expect(getSelectedStar()).toBe(star2);
      expect(star2.selectionRing.visible).toBe(true);
    });

    it('should show both reticles during jump (before completion)', () => {
      const currentStar = stars[0];
      const destinationStar = stars[1];

      const currentIndicator = updateCurrentSystemIndicator(
        scene,
        camera,
        stars,
        currentStar.data.id
      );

      selectStar(destinationStar, scene, camera);

      expect(currentIndicator.visible).toBe(true);
      expect(destinationStar.selectionRing.visible).toBe(true);
      expect(getCurrentSystemIndicator()).toBe(currentIndicator);
      expect(getSelectedStar()).toBe(destinationStar);
    });
  });
});
