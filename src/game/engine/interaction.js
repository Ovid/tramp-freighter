/**
 * @fileoverview Marks the selected star and the player's current system on the
 * star map. Which star a click hits is decided in starmap-math.js.
 */

import { STARMAP_CONFIG, VISUAL_CONFIG } from '@game/render-config.js';

import { createSelectionRing } from './stars.js';

/** @typedef {import('./stars.js').StarObject} StarObject */

const TWO_PI = 2 * Math.PI;

// Sprite rotation is a float32 shader uniform: an unwrapped wall-clock angle
// (~1e8 rad) breaks sin/cos on the GPU and the sprite disappears
/**
 * @param {number} angle - Radians
 * @returns {number} The same angle, from 0 up to but not including 2*pi
 */
function wrapAngle(angle) {
  return ((angle % TWO_PI) + TWO_PI) % TWO_PI;
}

/**
 * Returns the selection state for one star map: the selected star and the
 * marker on the player's current system. Each map creates its own, so a
 * torn-down map's stars and disposed materials can't leak into the next one.
 */
export function createStarSelection() {
  /** @type {StarObject|null} */
  let selectedStar = null;
  /** @type {import('three').Sprite|null} */
  let currentSystemIndicator = null;
  /** @type {StarObject|null} */
  let currentSystemStar = null;
  /** @type {import('three').SpriteMaterial|null} */
  let currentSystemMaterial = null;

  function deselectStar() {
    if (!selectedStar) {
      return;
    }

    if (selectedStar.originalMaterial) {
      selectedStar.sprite.material = selectedStar.originalMaterial;
    }

    if (selectedStar.selectionRing) {
      selectedStar.selectionRing.visible = false;
    }

    selectedStar = null;
  }

  /**
   * Returns `star`, having deselected any other and shown the reticle on it.
   * @param {StarObject} star
   * @param {import('three').Scene} scene
   * @param {import('three').PerspectiveCamera} [_camera] - Unused: the reticle is a sprite, so it always faces the camera
   */
  function selectStar(star, scene, _camera) {
    if (selectedStar) {
      deselectStar();
    }

    selectedStar = star;

    // Stars of one spectral type share a material, so tinting it would tint
    // them all
    if (!star.originalMaterial) {
      star.originalMaterial = star.sprite.material;
    }
    star.sprite.material = star.originalMaterial.clone();
    star.sprite.material.color
      .setHex(VISUAL_CONFIG.selectionColor)
      .multiplyScalar(VISUAL_CONFIG.starGlowGain);

    if (!star.selectionRing) {
      star.selectionRing = createSelectionRing();
      star.selectionRing.position.set(
        star.position.x,
        star.position.y,
        star.position.z
      );
      scene.add(star.selectionRing);
    } else {
      star.selectionRing.visible = true;
      star.selectionRing.position.set(
        star.position.x,
        star.position.y,
        star.position.z
      );
    }

    return selectedStar;
  }

  /**
   * Returns a new marker, which replaces the last one in the scene, on the
   * player's current system. Returns null, leaving the last one alone, if that
   * system isn't among `stars`.
   * @param {import('three').Scene} scene
   * @param {import('three').PerspectiveCamera} camera - Unused, as in selectStar
   * @param {StarObject[]} stars
   * @param {number} currentSystemId
   * @returns {import('three').Sprite|null}
   */
  function updateCurrentSystemIndicator(scene, camera, stars, currentSystemId) {
    const currentStar = stars.find((star) => star.data.id === currentSystemId);

    if (!currentStar) {
      return null;
    }
    currentSystemStar = currentStar;

    if (currentSystemIndicator) {
      // Sprites share one geometry and the material is shared, so nothing to dispose
      scene.remove(currentSystemIndicator);
    }

    currentSystemIndicator = createSelectionRing();
    currentSystemIndicator.position.set(
      currentStar.position.x,
      currentStar.position.y,
      currentStar.position.z
    );

    // One material for the map's life, rather than a clone per jump
    if (!currentSystemMaterial) {
      currentSystemMaterial = currentSystemIndicator.material.clone();
      currentSystemMaterial.color.setHex(VISUAL_CONFIG.currentSystemColor);
    }
    currentSystemIndicator.material = currentSystemMaterial;

    scene.add(currentSystemIndicator);

    return currentSystemIndicator;
  }

  /**
   * Pulses and turns the reticle and the current-system marker. Their sizes are
   * fixed in screen px, so scale comes from unitsPerPx; rotation is the sprite
   * material's screen-space rotation.
   * @param {number} time - Seconds
   * @param {boolean} reducedMotion - Hold both still
   * @param {number} unitsPerPx - Sprite scale per CSS px (see pxToSpriteScale)
   */
  function updateSelectionRingAnimations(
    time,
    reducedMotion = false,
    unitsPerPx
  ) {
    const ringBase = STARMAP_CONFIG.RETICLE_SIZE_PX * unitsPerPx;
    const markerBase = STARMAP_CONFIG.CURRENT_SYSTEM_SIZE_PX * unitsPerPx;

    if (selectedStar && selectedStar.selectionRing) {
      const ring = selectedStar.selectionRing;
      if (reducedMotion) {
        ring.scale.set(ringBase, ringBase, 1);
        ring.material.opacity = VISUAL_CONFIG.selectionRingBaseOpacity;
        ring.material.rotation = 0;
      } else {
        const pulse =
          1 +
          Math.sin(time * VISUAL_CONFIG.selectionRingPulseSpeed) *
            VISUAL_CONFIG.selectionRingScaleAmplitude;
        ring.scale.set(ringBase * pulse, ringBase * pulse, 1);

        ring.material.opacity =
          VISUAL_CONFIG.selectionRingBaseOpacity +
          Math.sin(
            time *
              VISUAL_CONFIG.selectionRingPulseSpeed *
              VISUAL_CONFIG.selectionRingOpacityFrequency
          ) *
            VISUAL_CONFIG.selectionRingOpacityAmplitude;

        ring.material.rotation = wrapAngle(
          time * VISUAL_CONFIG.selectionRingRotationSpeed
        );
      }
    }

    if (currentSystemIndicator) {
      const marker = currentSystemIndicator;
      if (reducedMotion) {
        marker.scale.set(markerBase, markerBase, 1);
        marker.material.opacity = VISUAL_CONFIG.currentSystemBaseOpacity;
        marker.material.rotation = 0;
      } else {
        const pulse =
          1 +
          Math.sin(
            time *
              VISUAL_CONFIG.selectionRingPulseSpeed *
              VISUAL_CONFIG.currentSystemScaleFrequency
          ) *
            VISUAL_CONFIG.currentSystemScaleAmplitude;
        marker.scale.set(markerBase * pulse, markerBase * pulse, 1);

        marker.material.opacity =
          VISUAL_CONFIG.currentSystemBaseOpacity +
          Math.sin(time * VISUAL_CONFIG.selectionRingPulseSpeed) *
            VISUAL_CONFIG.currentSystemOpacityAmplitude;

        // Its material is its own clone, so it spins opposite the selection ring
        marker.material.rotation = wrapAngle(
          -time * VISUAL_CONFIG.currentSystemRotationSpeed
        );
      }
    }
  }

  return {
    selectStar,
    deselectStar,
    getSelectedStar: () => selectedStar,
    updateCurrentSystemIndicator,
    getCurrentSystemIndicator: () => currentSystemIndicator,
    getCurrentSystemStar: () => currentSystemStar,
    updateSelectionRingAnimations,
  };
}
