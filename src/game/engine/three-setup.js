/**
 * @fileoverview Makes the renderer and camera controls, and holds Three.js to
 * the behaviour the game was designed around, where newer versions differ. Any
 * scene the game draws starts here, not from Three.js's own constructors.
 */

import { ColorManagement, LinearSRGBColorSpace, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { ZOOM_STEP } from '@game/render-config.js';

// Every colour, glow, and fade was picked by eye with hex values going to the
// screen as written. Colour management would convert them on the way.
ColorManagement.enabled = false;

/** @typedef {import('three/src/renderers/webgl/WebGLRenderLists.js').RenderItem} RenderItem */

/**
 * The order Three.js draws see-through things in, the farthest first, except
 * that things with their origin behind the camera count as farthest. By default
 * they count as nearest, so all the lanes, whose origin is Sol, would jump in
 * front of every star once the camera passed it.
 * @param {RenderItem} a
 * @param {RenderItem} b
 */
function farthestFirst(a, b) {
  const depthA = a.z < 0 ? Infinity : a.z;
  const depthB = b.z < 0 ? Infinity : b.z;
  return (
    a.groupOrder - b.groupOrder ||
    a.renderOrder - b.renderOrder ||
    // Not a plain subtraction, because Infinity - Infinity is NaN
    (depthA === depthB ? a.id - b.id : depthA < depthB ? 1 : -1)
  );
}

/**
 * @param {import('three').WebGLRendererParameters & {sortFarthestFirst?: boolean}} [options] -
 *   Three.js's own, and whether see-through things are sorted for the star
 *   map's lanes
 * @returns {WebGLRenderer}
 */
export function createRenderer({ sortFarthestFirst = true, ...options } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, ...options });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  if (sortFarthestFirst) renderer.setTransparentSort(farthestFirst);
  return renderer;
}

/**
 * Makes a see-through object draw in front of the stars beyond its own origin
 * and behind the nearer ones. By default Three.js goes by the middle of the
 * shape, so each lane would cross over some glows and under others.
 * @param {import('three').BufferGeometry} geometry - With its final positions
 */
export function sortByOrigin(geometry) {
  geometry.computeBoundingSphere();
  const sphere = geometry.boundingSphere;
  if (!sphere) return;
  // Still holds the whole shape, or part of it could vanish at a screen edge
  sphere.radius += sphere.center.length();
  sphere.center.set(0, 0, 0);
}

/**
 * What createOrbitControls changes inside OrbitControls, which its types hide.
 * three-setup.test.js fails if a new version of Three.js renames any of it.
 * @typedef {object} OrbitControlsInternals
 * @property {() => number} _getZoomScale
 * @property {(event: PointerEvent) => void} _onPointerMove
 * @property {(event: PointerEvent) => void} _onPointerUp
 */

/**
 * @param {import('three').PerspectiveCamera} camera
 * @param {HTMLCanvasElement} canvas
 * @returns {OrbitControls} The caller disposes it: it listens on the document
 */
export function createOrbitControls(camera, canvas) {
  // Not connected yet, because it hands its listeners over when it connects
  const controls = new OrbitControls(camera, null);
  const internals = /** @type {OrbitControlsInternals} */ (
    /** @type {unknown} */ (controls)
  );
  const idle = controls.state;

  // One step per event. By default it grows with the distance scrolled, which
  // makes a trackpad slower and a fast wheel leap.
  internals._getZoomScale = () => ZOOM_STEP ** controls.zoomSpeed;

  // It listens to the whole document while a finger is down, so a second
  // finger on a panel would jerk the camera
  const { _onPointerMove, _onPointerUp } = internals;
  internals._onPointerMove = (event) => {
    if (event.target === canvas) _onPointerMove(event);
  };
  internals._onPointerUp = (event) => {
    if (event.target !== canvas) return;
    _onPointerUp(event);
    // By default the finger left behind by a pinch starts to turn the camera,
    // which jerks it when the two don't lift together
    controls.state = idle;
  };

  controls.connect(canvas);
  return controls;
}
