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

/** @returns {WebGLRenderer} */
export function createRenderer() {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  return renderer;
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
    if (event.target === canvas) _onPointerUp(event);
  };

  controls.connect(canvas);
  return controls;
}
