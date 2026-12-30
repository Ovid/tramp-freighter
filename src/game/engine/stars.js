/**
 * @fileoverview Draws the star map's stars and their labels, and keeps both
 * readable as the camera moves.
 */

import * as THREE from 'three';

import { getStarVisuals } from '@game/engine/star-visuals.js';
import {
  LABEL_CONFIG,
  RETICLE_TEXTURE_CONFIG,
  STAR_TEXTURE_CONFIG,
  STARMAP_CONFIG,
  VISUAL_CONFIG,
} from '@game/render-config.js';
import { devLog } from '@game/utils/dev-logger.js';
import { starName } from '@game/utils/display-names.js';
import { isCompanion } from '@game/utils/star-systems.js';
import { getLocale } from '@i18n/index.js';

import { regionTint } from './region-tint.js';
import { declutterLabels } from './starmap-math.js';

/**
 * A star on the map. selectStar sets selectionRing and originalMaterial;
 * updateLabels sets labelBox.
 * @typedef {object} StarObject
 * @property {import('@game/state/game-state').StarSystem} data
 * @property {THREE.Sprite} sprite
 * @property {THREE.Sprite} label
 * @property {THREE.Sprite|null} selectionRing
 * @property {THREE.Vector3} position
 * @property {number} originalColor
 * @property {ReturnType<typeof getStarVisuals>} visualProperties
 * @property {THREE.SpriteMaterial} [originalMaterial]
 * @property {LabelBox} [labelBox]
 */
/** @typedef {import('./starmap-math.js').LabelRect & {star: StarObject, opacity: number, fade: number}} LabelBox */

// Shared by every star map, to save GPU memory; resetStarCaches frees them
/** @type {THREE.CanvasTexture|null} */
let sharedStarTexture = null;
/** @type {THREE.CanvasTexture|null} */
let sharedSpikedTexture = null;
/** @type {Map<number, THREE.SpriteMaterial>} */
const starMaterials = new Map();

/** @type {THREE.CanvasTexture|null} */
let sharedReticleTexture = null;
/** @type {THREE.SpriteMaterial|null} */
let sharedReticleMaterial = null;

/**
 * Disposes and forgets the shared star and reticle resources. The caches
 * outlive the star map, so its unmount calls this; otherwise the next map
 * would be handed the textures and materials that unmount disposed.
 */
export function resetStarCaches() {
  sharedStarTexture?.dispose();
  sharedStarTexture = null;
  sharedSpikedTexture?.dispose();
  sharedSpikedTexture = null;
  for (const material of starMaterials.values()) material.dispose();
  starMaterials.clear();
  sharedReticleTexture?.dispose();
  sharedReticleTexture = null;
  sharedReticleMaterial?.dispose();
  sharedReticleMaterial = null;
}

/**
 * Returns a round texture shaded from its centre out: a star's glow by default.
 * The caller disposes it.
 * @param {Array<[number, string]>} [stops] - Gradient offsets and opaque colours
 * @param {boolean} [spikes] - Add a cross of diffraction spikes
 * @returns {THREE.CanvasTexture}
 * @throws {Error} If the browser gives no 2D canvas context
 */
export function createStarTexture(
  stops = STAR_TEXTURE_CONFIG.glowStops,
  spikes = false
) {
  const canvas = document.createElement('canvas');
  const { size } = STAR_TEXTURE_CONFIG;
  const center = size / 2;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  // Stops must be opaque: a canvas stores premultiplied colour, and
  // AdditiveBlending multiplies by alpha again on Safari but not Chrome
  /** @param {Array<[number, string]>} gradientStops */
  const radial = (gradientStops) => {
    const gradient = ctx.createRadialGradient(
      center,
      center,
      0,
      center,
      center,
      center
    );
    for (const [offset, color] of gradientStops) {
      gradient.addColorStop(offset, color);
    }
    return gradient;
  };

  ctx.fillStyle = radial(stops);
  ctx.fillRect(0, 0, size, size);

  if (spikes) {
    const { spikeStops, spikeWidth } = STAR_TEXTURE_CONFIG;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = radial(spikeStops);
    ctx.fillRect(0, center - spikeWidth / 2, size, spikeWidth);
    ctx.fillRect(center - spikeWidth / 2, 0, spikeWidth, size);
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * Returns the text drawn on a canvas sized to fit it. The caller disposes it.
 * @param {string} text
 * @param {number} fontSize - Canvas px
 * @returns {THREE.CanvasTexture} Its image is the canvas
 * @throws {Error} If the browser gives no 2D canvas context
 */
export function createLabelTexture(text, fontSize) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  const fontFamily =
    getLocale() === 'ja'
      ? LABEL_CONFIG.fontFamilyJapanese
      : LABEL_CONFIG.fontFamily;
  ctx.font = `${fontSize}px ${fontFamily}`;

  const metrics = ctx.measureText(text);
  const textWidth = metrics.width;
  const textHeight = fontSize * LABEL_CONFIG.lineHeight;

  canvas.width = textWidth + LABEL_CONFIG.paddingX;
  canvas.height = textHeight + LABEL_CONFIG.paddingY;

  // Resizing a canvas resets its context
  ctx.font = `${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.lineJoin = 'round';
  ctx.lineWidth = LABEL_CONFIG.outlineWidth;
  ctx.strokeStyle = LABEL_CONFIG.outlineColor;
  ctx.strokeText(text, canvas.width / 2, canvas.height / 2);

  ctx.fillStyle = LABEL_CONFIG.color;
  ctx.shadowColor = LABEL_CONFIG.color;
  ctx.shadowBlur = LABEL_CONFIG.glowBlur;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Returns a text sprite, for a star's label or the code viewer's. The caller
 * disposes its material and texture.
 * @param {string} text
 * @param {number} fontSize - Canvas px, not size on screen
 * @returns {THREE.Sprite}
 */
export function createLabel(text, fontSize = LABEL_CONFIG.maxFontSize) {
  const spriteMaterial = new THREE.SpriteMaterial({
    map: createLabelTexture(text, fontSize),
    color: LABEL_CONFIG.untinted,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    // Fixed screen size; updateLabels sets the scale every frame
    sizeAttenuation: false,
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.renderOrder = LABEL_CONFIG.renderOrder;
  // Anchor below the label so it sits above its star at any zoom
  sprite.center.set(LABEL_CONFIG.anchorCenterX, LABEL_CONFIG.anchorCenterY);

  return sprite;
}

/**
 * Redraws every label in the active language, after a language switch.
 * @param {StarObject[]} stars
 */
export function relabelStars(stars) {
  for (const star of stars) {
    star.label.material.map?.dispose();
    star.label.material.map = createLabelTexture(
      starName(star.data.id),
      LABEL_CONFIG.maxFontSize
    );
  }
}

/**
 * Colours every label for the Regions view, or clears the tints when it is off.
 * The tint is on the material, so a redrawn label texture keeps it.
 * @param {StarObject[]} stars
 * @param {boolean} on
 */
export function setLabelRegionTints(stars, on) {
  for (const star of stars) {
    if (!star.label) continue;
    star.label.material.color.setHex(
      (on ? regionTint(star.data) : undefined) ?? LABEL_CONFIG.untinted
    );
  }
}

/**
 * Returns the map's stars, already in the scene. A companion star has no entry.
 * Stars of one colour share a sprite material, so clone it before changing one
 * star's.
 *
 * @param {THREE.Scene} scene
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @returns {StarObject[]}
 */
export function createStarSystems(scene, starData) {
  /** @type {StarObject[]} */
  const stars = [];

  const { starStops } = STAR_TEXTURE_CONFIG;
  const plainTexture = (sharedStarTexture ??= createStarTexture(starStops));
  const spikedTexture = (sharedSpikedTexture ??= createStarTexture(
    starStops,
    true
  ));

  starData.forEach((data) => {
    // A multi-star system is one point on the map, drawn at its primary
    if (isCompanion(data)) return;

    const visuals = getStarVisuals(data.type);

    const color = parseInt(visuals.color.substring(1), 16);

    const spriteSize = VISUAL_CONFIG.starSize * visuals.radius;

    let spriteMaterial = starMaterials.get(color);
    if (!spriteMaterial) {
      spriteMaterial = new THREE.SpriteMaterial({
        map: visuals.spikes ? spikedTexture : plainTexture,
        color: color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });
      spriteMaterial.color.multiplyScalar(VISUAL_CONFIG.starGlowGain);
      starMaterials.set(color, spriteMaterial);
    }

    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(spriteSize, spriteSize, 1);

    sprite.position.set(data.x, data.y, data.z);

    scene.add(sprite);

    const label = createLabel(starName(data.id), LABEL_CONFIG.maxFontSize);

    // At the star; the screen-space offset above it lives in sprite.center
    label.position.set(data.x, data.y, data.z);

    scene.add(label);

    const starObject = {
      data: data,
      sprite: sprite,
      label: label,
      selectionRing: null,
      position: sprite.position,
      originalColor: color,
      visualProperties: visuals,
    };

    stars.push(starObject);
  });

  devLog(`Created ${stars.length} star systems`);

  return stars;
}

/**
 * Returns a new targeting reticle texture, which the caller disposes.
 * @returns {THREE.CanvasTexture}
 * @throws {Error} If the browser gives no 2D canvas context
 */
export function createTargetingReticleTexture() {
  const canvas = document.createElement('canvas');
  const {
    size,
    radius,
    lineWidth,
    innerRingRatio,
    bracketSize,
    bracketGap,
    crosshairLength,
    crosshairGap,
  } = RETICLE_TEXTURE_CONFIG;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  const centerX = size / 2;
  const centerY = size / 2;

  ctx.clearRect(0, 0, size, size);

  ctx.strokeStyle = RETICLE_TEXTURE_CONFIG.color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * innerRingRatio, 0, Math.PI * 2);
  ctx.stroke();

  const bracketOffset = radius + bracketGap;

  ctx.beginPath();
  ctx.moveTo(centerX - bracketOffset, centerY - bracketOffset + bracketSize);
  ctx.lineTo(centerX - bracketOffset, centerY - bracketOffset);
  ctx.lineTo(centerX - bracketOffset + bracketSize, centerY - bracketOffset);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX + bracketOffset - bracketSize, centerY - bracketOffset);
  ctx.lineTo(centerX + bracketOffset, centerY - bracketOffset);
  ctx.lineTo(centerX + bracketOffset, centerY - bracketOffset + bracketSize);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX - bracketOffset, centerY + bracketOffset - bracketSize);
  ctx.lineTo(centerX - bracketOffset, centerY + bracketOffset);
  ctx.lineTo(centerX - bracketOffset + bracketSize, centerY + bracketOffset);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX + bracketOffset - bracketSize, centerY + bracketOffset);
  ctx.lineTo(centerX + bracketOffset, centerY + bracketOffset);
  ctx.lineTo(centerX + bracketOffset, centerY + bracketOffset - bracketSize);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX - crosshairLength - crosshairGap, centerY);
  ctx.lineTo(centerX - crosshairGap, centerY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX + crosshairGap, centerY);
  ctx.lineTo(centerX + crosshairLength + crosshairGap, centerY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX, centerY - crosshairLength - crosshairGap);
  ctx.lineTo(centerX, centerY - crosshairGap);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX, centerY + crosshairGap);
  ctx.lineTo(centerX, centerY + crosshairLength + crosshairGap);
  ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

/**
 * Returns a targeting reticle sprite: a fixed size on screen, and always facing
 * the camera. Its material is shared, so clone it before recolouring it.
 * updateSelectionRingAnimations sets its scale every frame.
 * @returns {THREE.Sprite}
 */
export function createSelectionRing() {
  if (!sharedReticleTexture) {
    sharedReticleTexture = createTargetingReticleTexture();
  }

  if (!sharedReticleMaterial) {
    sharedReticleMaterial = new THREE.SpriteMaterial({
      map: sharedReticleTexture,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false,
    });
  }

  return new THREE.Sprite(sharedReticleMaterial);
}

// Reused every frame to avoid allocation
const _starView = new THREE.Vector3();

/**
 * Draws each star at its own size, held on screen between a smallest size and
 * its share of MAX_SUN_SIZE_PX.
 * @param {StarObject[]} stars
 * @param {THREE.PerspectiveCamera} camera
 * @param {number} unitsPerPx - Sprite scale per CSS px (see pxToSpriteScale)
 * @param {number} [minSizePx]
 */
export function updateStarSizes(
  stars,
  camera,
  unitsPerPx,
  minSizePx = STARMAP_CONFIG.MIN_STAR_SIZE_PX
) {
  for (const { sprite, position, visualProperties } of stars) {
    // three.js shrinks a sprite by its depth in the view, not its distance.
    // The matrix is the one the last render used: at most a frame stale
    const depth = -_starView
      .copy(position)
      .applyMatrix4(camera.matrixWorldInverse).z;
    if (depth <= camera.near) continue; // not drawn
    const { radius } = visualProperties;
    const unitsPerPxHere = unitsPerPx * depth;
    const size = Math.max(
      minSizePx * unitsPerPxHere,
      Math.min(
        STARMAP_CONFIG.MAX_SUN_SIZE_PX * radius * unitsPerPxHere,
        VISUAL_CONFIG.starSize * radius
      )
    );
    sprite.scale.set(size, size, 1);
  }
}

/**
 * @param {number} distance - From the camera, in map units
 * @returns {number} Opacity: nearer labels are brighter
 */
function calculateLabelOpacity(distance) {
  const clampedDistance = Math.max(
    LABEL_CONFIG.nearDistance,
    Math.min(distance, LABEL_CONFIG.farDistance)
  );

  // 0 at near, 1 at far
  const t =
    (clampedDistance - LABEL_CONFIG.nearDistance) /
    (LABEL_CONFIG.farDistance - LABEL_CONFIG.nearDistance);

  return (
    LABEL_CONFIG.maxOpacity -
    (LABEL_CONFIG.maxOpacity - LABEL_CONFIG.minOpacity) * t
  );
}

// Reused every frame to avoid allocation
const _tempLabelDistance = new THREE.Vector3();
const _labelNdc = new THREE.Vector3();
/** @type {LabelBox[]} */
const _labelBoxes = [];

/**
 * Moves a label toward shown or hidden. `fade` is how far in it is, 0 to 1.
 * @param {LabelBox} box
 * @param {number} dtSec - Infinity finishes the fade at once
 */
function stepLabelFade(box, dtSec) {
  const dt = Math.max(dtSec, 0);
  box.fade = box.visible
    ? Math.min(1, box.fade + dt / LABEL_CONFIG.fadeInSeconds)
    : Math.max(0, box.fade - dt / LABEL_CONFIG.fadeOutSeconds);
  const { label } = box.star;
  label.visible = box.fade > 0;
  label.material.opacity = box.opacity * box.fade;
}

/**
 * Keeps labels a fixed height on screen, fades them with distance, and hides
 * those that would overlap a label with a better claim (see declutterLabels).
 * Labels fade in and out rather than switch.
 * @param {StarObject[]} stars
 * @param {THREE.PerspectiveCamera} camera
 * @param {number} unitsPerPx - Sprite scale per CSS px (see pxToSpriteScale)
 * @param {{width: number, height: number}} viewport - Canvas size in CSS px
 * @param {Array<StarObject|null>} [pinnedStars] - Stars whose labels beat unpinned ones in declutter
 *   and never dim with distance, the most important first (null entries ignored)
 * @param {number} [dtSec] - Seconds since the last frame; by default fades finish at once
 */
export function updateLabels(
  stars,
  camera,
  unitsPerPx,
  viewport,
  pinnedStars = [],
  dtSec = Infinity
) {
  const heightPx = STARMAP_CONFIG.LABEL_HEIGHT_PX;
  const inset = STARMAP_CONFIG.LABEL_DECLUTTER_INSET_PX;
  const height = heightPx * unitsPerPx;
  // Camera matrices are the ones the last render used: at most a frame stale
  _labelBoxes.length = 0;

  for (const star of stars) {
    if (!star.label) continue;
    // Kept on the star, so its fade carries over from frame to frame
    const box = (star.labelBox ??= {
      star,
      x0: 0,
      y0: 0,
      x1: 0,
      y1: 0,
      depth: 0,
      pinned: 0,
      reachable: star.data.r === 1,
      visible: false,
      opacity: 0,
      fade: 0,
    });
    const distance = _tempLabelDistance
      .subVectors(camera.position, star.position)
      .length();
    // NDC z > 1 means behind the camera (or past the far plane): not drawn,
    // and project() would mirror it onto the screen to steal a visible slot
    _labelNdc.copy(star.position).project(camera);
    if (_labelNdc.z > 1) {
      box.visible = false;
      stepLabelFade(box, Infinity);
      continue;
    }
    const pinIndex = pinnedStars.indexOf(star);
    const pinned = pinIndex < 0 ? 0 : pinnedStars.length - pinIndex;
    // The player is looking for a pinned label, so distance never dims it
    box.opacity = pinned
      ? LABEL_CONFIG.maxOpacity
      : calculateLabelOpacity(distance);
    const labelTexture = star.label.material.map;
    if (!labelTexture) {
      throw new Error(`Label for star ${star.data.id} has no texture`);
    }
    const canvas = /** @type {HTMLCanvasElement} */ (labelTexture.image);
    const aspect = canvas.width / canvas.height;
    star.label.scale.set(height * aspect, height, 1);

    // Screen box of the label: centred on the star, above it by sprite.center
    const sx = ((_labelNdc.x + 1) / 2) * viewport.width;
    const sy = ((1 - _labelNdc.y) / 2) * viewport.height;
    const halfWidthPx = (heightPx * aspect) / 2;
    const bottom = sy + LABEL_CONFIG.anchorCenterY * heightPx;

    box.x0 = sx - halfWidthPx + inset;
    box.x1 = sx + halfWidthPx - inset;
    box.y0 = bottom - heightPx + inset;
    box.y1 = bottom - inset;
    box.depth = distance;
    box.pinned = pinned;
    _labelBoxes.push(box);
  }

  declutterLabels(_labelBoxes);
  for (const box of _labelBoxes) stepLabelFade(box, dtSec);
}
