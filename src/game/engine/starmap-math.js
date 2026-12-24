/**
 * @fileoverview The star map's geometry: which star a click hits, which labels
 * fit, and how far a frame turns the map. Nothing here draws.
 */

import * as THREE from 'three';

import {
  LABEL_CONFIG,
  STARMAP_CONFIG,
  VISUAL_CONFIG,
} from '@game/render-config.js';

/**
 * OrbitControls still fires `click` after a drag. Comparing the click
 * position with the pointerdown position tells a drag from a click.
 * `down.pointerType` comes from pointerdown; Safari's click has none.
 *
 * @param {{x: number, y: number, pointerType?: string}|null|undefined} down
 * @param {{x: number, y: number}} up
 * @returns {boolean}
 */
export function isDrag(down, up) {
  if (!down) return false;
  const threshold =
    down.pointerType === 'touch'
      ? STARMAP_CONFIG.CLICK_DRAG_THRESHOLD_TOUCH_PX
      : STARMAP_CONFIG.CLICK_DRAG_THRESHOLD_PX;
  return Math.hypot(up.x - down.x, up.y - down.y) > threshold;
}

/**
 * Fingertips need a bigger target than a mouse pointer.
 * @param {string|undefined} pointerType
 * @returns {number}
 */
export function minPickRadiusFor(pointerType) {
  return pointerType === 'touch'
    ? STARMAP_CONFIG.MIN_PICK_RADIUS_TOUCH_PX
    : STARMAP_CONFIG.MIN_PICK_RADIUS_PX;
}

const DEG_TO_RAD = THREE.MathUtils.DEG2RAD;

/**
 * Rotation for one frame. Frame time is capped so rotation stays smooth.
 * @param {number} speedDegPerSec
 * @param {number} dtSec
 * @returns {number} Radians
 */
export function rotationAngle(speedDegPerSec, dtSec) {
  const dt = Math.min(Math.max(dtSec, 0), STARMAP_CONFIG.MAX_FRAME_DT_SEC);
  return speedDegPerSec * dt * DEG_TO_RAD;
}

/**
 * null/undefined means "player never chose": default, or 0 for reduced motion.
 * @param {number|null|undefined} preference
 * @param {boolean} reducedMotion
 * @returns {number}
 */
export function resolveAutoRotationSpeed(preference, reducedMotion) {
  if (preference !== null && preference !== undefined) return preference;
  return reducedMotion ? 0 : VISUAL_CONFIG.autoRotationDefaultSpeed;
}

/**
 * A sizeAttenuation:false sprite's scale is a fraction of viewport height,
 * so a fixed pixel size needs the viewport height and field of view.
 * @param {number} px
 * @param {number} fovDeg
 * @param {number} viewportHeightPx
 * @returns {number}
 */
export function pxToSpriteScale(px, fovDeg, viewportHeightPx) {
  return (px * 2 * Math.tan((fovDeg * DEG_TO_RAD) / 2)) / viewportHeightPx;
}

/**
 * A label's screen rect. declutterLabels writes `visible`, and reads the last
 * frame's value to favour labels already shown. `pinned` is 0 for an ordinary
 * label; of two pinned labels, the higher number claims space first.
 * @typedef {{x0: number, y0: number, x1: number, y1: number, depth: number, pinned: number, reachable: boolean, visible: boolean}} LabelRect
 */

// Reused so per-frame decluttering doesn't allocate
/** @type {LabelRect[]} */
const _kept = [];

/** @param {LabelRect} b */
function claimDepth(b) {
  return b.visible ? b.depth * LABEL_CONFIG.shownDepthRatio : b.depth;
}

/**
 * @param {LabelRect} a
 * @param {LabelRect} b
 */
function byClaimOrder(a, b) {
  return (
    b.pinned - a.pinned ||
    Number(b.reachable) - Number(a.reachable) ||
    claimDepth(a) - claimDepth(b)
  );
}

/** @param {LabelRect} b */
function crowdsKept(b) {
  const gap = b.visible ? 0 : STARMAP_CONFIG.LABEL_RETURN_GAP_PX;
  for (const k of _kept) {
    if (
      b.x0 - gap < k.x1 &&
      k.x0 - gap < b.x1 &&
      b.y0 - gap < k.y1 &&
      k.y0 - gap < b.y1
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Fixed-size labels can't all fit in a dense view, so a label is hidden
 * when it overlaps one already shown, and returns only once it is clear by
 * LABEL_RETURN_GAP_PX. Pinned labels claim space first, in rank order, then
 * those of stars the player can reach (or Proxima would hide Alpha Centauri),
 * then nearer ones, with a head start for those already shown. `visible` is written on each box. Sorts `boxes` in place.
 * ponytail: O(n²) overlap scan; fine for ~100 labels, use a grid if that grows.
 *
 * @param {LabelRect[]} boxes
 */
export function declutterLabels(boxes) {
  boxes.sort(byClaimOrder);
  _kept.length = 0;
  for (const b of boxes) {
    b.visible = !crowdsKept(b);
    if (b.visible) _kept.push(b);
  }
}

// Reused so clicks don't allocate
const _view = new THREE.Vector3();
const _ndc = new THREE.Vector3();

/**
 * Screen-space star picking. A star is hit within max(minRadiusPx, its
 * apparent radius); the closest hit on screen wins, so a big near star
 * can't block a distant one beside it. But a reachable star within
 * minRadiusPx beats any unreachable one, as its label does (declutterLabels).
 *
 * x, y are CSS px relative to the canvas; width/height are the canvas CSS size.
 *
 * @template {{data: {r: number}, position: THREE.Vector3, sprite: THREE.Sprite}} S
 * @param {{x: number, y: number, width: number, height: number,
 *   camera: THREE.PerspectiveCamera, stars: S[], minRadiusPx?: number}} args
 * @returns {S|null} The star hit, or null
 */
export function pickStar({
  x,
  y,
  width,
  height,
  camera,
  stars,
  minRadiusPx = STARMAP_CONFIG.MIN_PICK_RADIUS_PX,
}) {
  camera.updateMatrixWorld();
  const tanHalfFov = Math.tan((camera.fov * DEG_TO_RAD) / 2);
  /** @type {S|null} */
  let best = null;
  let bestDistance = Infinity;
  let bestPreferred = false;

  for (const s of stars) {
    _view.copy(s.position).applyMatrix4(camera.matrixWorldInverse);
    const depth = -_view.z;
    if (depth <= camera.near) continue;

    _ndc.copy(s.position).project(camera);
    const sx = ((_ndc.x + 1) / 2) * width;
    const sy = ((1 - _ndc.y) / 2) * height;
    const apparentRadius =
      (s.sprite.scale.y / 2 / (depth * tanHalfFov)) * (height / 2);
    const distance = Math.hypot(x - sx, y - sy);

    if (distance > Math.max(minRadiusPx, apparentRadius)) continue;

    const preferred = s.data.r === 1 && distance <= minRadiusPx;
    if (preferred === bestPreferred ? distance < bestDistance : preferred) {
      best = s;
      bestDistance = distance;
      bestPreferred = preferred;
    }
  }
  return best;
}
