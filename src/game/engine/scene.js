/**
 * @fileoverview Builds the star map's Three.js scene: camera, controls,
 * background, stars, and lanes. It also holds the camera's zoom and the sector
 * boundary's switch.
 */

import * as THREE from 'three';

import {
  SPECTRAL_COLORS,
  VECTOR3_COMPONENTS,
  VISUAL_CONFIG,
} from '@game/render-config.js';
import { devLog } from '@game/utils/dev-logger.js';

import { createStarSystems, createStarTexture } from './stars.js';
import {
  createOrbitControls,
  createRenderer,
  sortByOrigin,
} from './three-setup.js';
import { createWormholeLines } from './wormholes.js';

/** @typedef {ReturnType<typeof createOrbitControls>} OrbitControls */

/**
 * Returns the star map's scene and everything in it that the caller must
 * animate or dispose.
 * @param {import('@game/state/game-state').StarSystem[]} starData - The game's map, never the built-in one
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData - The game's lanes
 * @throws {Error} If WebGL 2 is not supported
 */
export function initScene(starData, wormholeData) {
  const canvas = document.createElement('canvas');
  if (!canvas.getContext('webgl2')) {
    throw new Error('WebGL not supported');
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(VISUAL_CONFIG.sceneBackground);

  scene.fog = new THREE.FogExp2(
    VISUAL_CONFIG.sceneBackground,
    VISUAL_CONFIG.fogDensity
  );

  const camera = new THREE.PerspectiveCamera(
    VISUAL_CONFIG.cameraFov,
    window.innerWidth / window.innerHeight,
    VISUAL_CONFIG.cameraNear,
    VISUAL_CONFIG.cameraFar
  );

  const initialPos =
    VISUAL_CONFIG.initialCameraDistance / Math.sqrt(VECTOR3_COMPONENTS);
  camera.position.set(initialPos, initialPos, initialPos);
  camera.lookAt(0, 0, 0);

  const renderer = createRenderer();
  /** @type {OrbitControls|null} */
  let controls = null;
  // The caller gets nothing back from a throw, so what holds on to the page or
  // the GPU is released here
  try {
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    const ambientLight = new THREE.AmbientLight(
      VISUAL_CONFIG.ambientLightColor,
      VISUAL_CONFIG.ambientLightIntensity
    );
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(
      VISUAL_CONFIG.directionalLightColor,
      VISUAL_CONFIG.directionalLightIntensity
    );
    directionalLight.position.set(1, 1, 1).normalize();
    scene.add(directionalLight);

    controls = setupCameraControls(camera, renderer);

    devLog('Scene initialized successfully');

    const starfield = createStarfield(scene);
    const sectorBoundary = setupSectorBoundary(scene);
    const stars = createStarSystems(scene, starData);
    const wormholes = createWormholeLines(scene, wormholeData, stars);

    return {
      scene,
      camera,
      renderer,
      controls,
      lights: { ambientLight, directionalLight },
      starfield,
      sectorBoundary,
      stars,
      wormholes,
    };
  } catch (error) {
    controls?.dispose();
    renderer.dispose();
    throw error;
  }
}

/**
 * Left button orbits, middle button and wheel zoom, and right button pans.
 *
 * @param {THREE.PerspectiveCamera} camera
 * @param {THREE.WebGLRenderer} renderer
 * @returns {OrbitControls}
 */
function setupCameraControls(camera, renderer) {
  const controls = createOrbitControls(camera, renderer.domElement);

  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };

  controls.enableDamping = true;
  controls.dampingFactor = VISUAL_CONFIG.dampingFactor;

  controls.rotateSpeed = 1.0;
  controls.panSpeed = 1.0;
  controls.zoomSpeed = VISUAL_CONFIG.zoomSpeed;

  controls.minDistance = 50;
  controls.maxDistance = 2000;

  controls.enableRotate = true;
  controls.enablePan = true;
  controls.enableZoom = true;

  // Sol
  controls.target.set(0, 0, 0);

  controls.update();

  devLog('Camera controls initialized with OrbitControls');

  return controls;
}

/**
 * Fits the camera and the renderer to the window's size.
 * @param {THREE.PerspectiveCamera} camera
 * @param {THREE.WebGLRenderer} renderer
 */
export function onWindowResize(camera, renderer) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Returns the sector boundary, a wireframe sphere around Sol, already in the
 * scene.
 * @param {THREE.Scene} scene
 * @returns {THREE.LineSegments}
 */
function setupSectorBoundary(scene) {
  const sphereGeometry = new THREE.SphereGeometry(
    VISUAL_CONFIG.sectorBoundaryRadius,
    VISUAL_CONFIG.sectorBoundarySegments,
    VISUAL_CONFIG.sectorBoundarySegments
  );

  const edgesGeometry = new THREE.EdgesGeometry(sphereGeometry);

  // EdgesGeometry has its own copy of the edges
  sphereGeometry.dispose();
  sortByOrigin(edgesGeometry);

  const material = new THREE.LineBasicMaterial({
    color: VISUAL_CONFIG.sectorBoundaryColor,
    transparent: true,
    opacity: 0.16,
  });

  const sectorBoundary = new THREE.LineSegments(edgesGeometry, material);

  sectorBoundary.position.set(0, 0, 0);

  sectorBoundary.visible = true;

  scene.add(sectorBoundary);

  devLog(
    `Sector boundary created with radius ${VISUAL_CONFIG.sectorBoundaryRadius}`
  );

  return sectorBoundary;
}

/**
 * Returns the background starfield, already in the scene.
 * @param {THREE.Scene} scene
 * @returns {THREE.Points}
 */
function createStarfield(scene) {
  const starfieldGeometry = new THREE.BufferGeometry();
  const starCount = VISUAL_CONFIG.starfieldCount;
  const positions = new Float32Array(starCount * VECTOR3_COMPONENTS);
  const colors = new Float32Array(starCount * VECTOR3_COMPONENTS);

  const minRadius = VISUAL_CONFIG.starfieldMinRadius;
  const maxRadius = VISUAL_CONFIG.starfieldMaxRadius;

  const spectralWeights = Object.entries(
    VISUAL_CONFIG.starfieldSpectralWeights
  );
  // Reused per star, as there are many
  const point = new THREE.Vector3();
  const color = new THREE.Color();

  for (let i = 0; i < starCount; i++) {
    // acos keeps the directions even; a uniform phi would crowd the poles
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = minRadius + Math.random() * (maxRadius - minRadius);

    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.sin(phi) * Math.sin(theta);
    const z = radius * Math.cos(phi);

    point.set(x, y, z).toArray(positions, i * VECTOR3_COMPONENTS);

    const roll = Math.random();
    let cumulativeWeight = 0;
    let spectralType = 'G';

    for (const [type, weight] of spectralWeights) {
      cumulativeWeight += weight;
      if (roll < cumulativeWeight) {
        spectralType = type;
        break;
      }
    }

    const baseColor = SPECTRAL_COLOR_BY_TYPE[spectralType];
    if (baseColor === undefined) {
      throw new Error(`No starfield colour for spectral type ${spectralType}`);
    }
    const brightness =
      VISUAL_CONFIG.starfieldMinBrightness +
      Math.random() * VISUAL_CONFIG.starfieldBrightnessRange;

    // Linear color space keeps the raw hex channels, with no sRGB conversion
    color
      .setHex(baseColor, THREE.LinearSRGBColorSpace)
      .multiplyScalar(brightness)
      .toArray(colors, i * VECTOR3_COMPONENTS);
  }

  starfieldGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(positions, VECTOR3_COMPONENTS)
  );
  starfieldGeometry.setAttribute(
    'color',
    new THREE.BufferAttribute(colors, VECTOR3_COMPONENTS)
  );

  sortByOrigin(starfieldGeometry);

  const starTexture = createStarTexture();

  const starfieldMaterial = new THREE.PointsMaterial({
    size: VISUAL_CONFIG.starfieldPointSize,
    map: starTexture,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: 1.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const starfield = new THREE.Points(starfieldGeometry, starfieldMaterial);

  scene.add(starfield);

  devLog(`Created starfield background with ${starCount} stars`);

  return starfield;
}

// Looked up by the starfield's weighted types: a miss is undefined.
/** @type {Record<string, number|undefined>} */
const SPECTRAL_COLOR_BY_TYPE = SPECTRAL_COLORS;

// Module-scoped so that a zoom click allocates nothing
const _tempZoomDirection = new THREE.Vector3();
const _tempZoomPosition = new THREE.Vector3();

/**
 * Does nothing if the step would take the camera within the controls'
 * minDistance.
 *
 * @param {THREE.PerspectiveCamera} camera
 * @param {OrbitControls} controls
 */
export function zoomIn(camera, controls) {
  zoomStep(camera, controls, 1);
}

/**
 * Does nothing if the step would take the camera past the controls' maxDistance.
 *
 * @param {THREE.PerspectiveCamera} camera
 * @param {OrbitControls} controls
 */
export function zoomOut(camera, controls) {
  zoomStep(camera, controls, -1);
}

// Moves the camera one step toward (+1) or away from (-1) the target, unless
// that would cross the controls' distance limit.
/**
 * @param {THREE.PerspectiveCamera} camera
 * @param {OrbitControls|null|undefined} controls
 * @param {1|-1} direction
 */
function zoomStep(camera, controls, direction) {
  if (!controls) return;

  const currentDistance = camera.position.distanceTo(controls.target);
  const zoomAmount = Math.max(
    currentDistance * VISUAL_CONFIG.zoomStepRatio,
    VISUAL_CONFIG.zoomMinStep
  );

  _tempZoomDirection
    .subVectors(controls.target, camera.position)
    .normalize()
    .multiplyScalar(direction * zoomAmount);
  _tempZoomPosition.copy(camera.position).add(_tempZoomDirection);

  const newDistance = _tempZoomPosition.distanceTo(controls.target);
  // Only the limit being moved toward applies, so a camera already past the
  // far limit can still zoom in
  const withinLimit =
    direction > 0
      ? newDistance > controls.minDistance
      : newDistance < controls.maxDistance;
  if (withinLimit) {
    camera.position.copy(_tempZoomPosition);
    controls.update();
  }
}

/**
 * @param {THREE.LineSegments} sectorBoundary
 * @returns {boolean} Whether the boundary ends up visible; false with no
 *   boundary
 */
export function toggleBoundary(sectorBoundary) {
  if (sectorBoundary) {
    sectorBoundary.visible = !sectorBoundary.visible;
    return sectorBoundary.visible;
  }
  return false;
}
