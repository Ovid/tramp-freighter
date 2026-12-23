/**
 * @fileoverview Builds the star map's Three.js scene: camera, controls,
 * background, stars, and lanes. It also holds the camera's zoom and the sector
 * boundary's switch.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import {
  SPECTRAL_COLORS,
  VECTOR3_COMPONENTS,
  VISUAL_CONFIG,
} from '@game/render-config.js';
import { devLog } from '@game/utils/dev-logger.js';

import { createStarSystems, createStarTexture } from './stars.js';
import { createWormholeLines } from './wormholes.js';

/**
 * Initialize Three.js scene, camera, renderer, and controls
 * @param {import('@game/state/game-state').StarSystem[]} starData - The game's map, never the built-in one
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData - The game's lanes
 * @returns Scene components: { scene, camera, renderer, controls, lights, starfield, sectorBoundary, stars, wormholes }
 */
export function initScene(starData, wormholeData) {
  // Check for WebGL support
  const canvas = document.createElement('canvas');
  const gl =
    canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) {
    throw new Error('WebGL not supported');
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(VISUAL_CONFIG.sceneBackground);

  // Exponential fog creates subtle volumetric depth without obscuring nearby stars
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

  // Position camera at configured initial distance for better label visibility
  // Using equal x, y, z values creates a diagonal view from corner
  const initialPos =
    VISUAL_CONFIG.initialCameraDistance / Math.sqrt(VECTOR3_COMPONENTS);
  camera.position.set(initialPos, initialPos, initialPos);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  // The caller gets nothing back from a throw, so the renderer is released here
  try {
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Ambient + directional lighting provides depth without harsh shadows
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

    const controls = setupCameraControls(camera, renderer);

    devLog('Scene initialized successfully');

    // Add visual content to scene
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
    renderer.dispose();
    throw error;
  }
}

/**
 * Set up camera controls with OrbitControls.
 *
 * Configures mouse/trackpad controls for camera manipulation:
 * - Left mouse: Orbit (rotate around target)
 * - Middle mouse: Dolly (zoom in/out)
 * - Right mouse: Pan (move target)
 * - Scroll wheel: Dolly (zoom in/out)
 *
 * @param {THREE.PerspectiveCamera} camera - The camera to control
 * @param {THREE.WebGLRenderer} renderer - The renderer providing the DOM element for event listeners
 * @returns {OrbitControls} The configured controls
 */
function setupCameraControls(camera, renderer) {
  // Create OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);

  // Configure left mouse button for rotation (orbit)
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };

  // Enable damping for smooth movement
  controls.enableDamping = true;
  controls.dampingFactor = VISUAL_CONFIG.dampingFactor;

  // Configure control speeds
  controls.rotateSpeed = 1.0;
  controls.panSpeed = 1.0;
  // Configure scroll wheel for dolly (zoom)
  controls.zoomSpeed = VISUAL_CONFIG.zoomSpeed;

  // Set min/max distance limits
  controls.minDistance = 50;
  controls.maxDistance = 2000;

  // Enable orbit, pan, and dolly
  controls.enableRotate = true;
  controls.enablePan = true;
  controls.enableZoom = true;

  // Set the target to Sol (0, 0, 0)
  controls.target.set(0, 0, 0);

  // Update controls to apply initial settings
  controls.update();

  devLog('Camera controls initialized with OrbitControls');

  return controls;
}

/**
 * Handle window resize
 * @param {THREE.PerspectiveCamera} camera - The camera to update
 * @param {THREE.WebGLRenderer} renderer - The renderer to update
 */
export function onWindowResize(camera, renderer) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/**
 * Create sector boundary sphere
 * @param {THREE.Scene} scene - The scene to add the boundary to
 * @returns {THREE.LineSegments} The sector boundary object
 */
function setupSectorBoundary(scene) {
  // Create sphere geometry
  const sphereGeometry = new THREE.SphereGeometry(
    VISUAL_CONFIG.sectorBoundaryRadius,
    VISUAL_CONFIG.sectorBoundarySegments,
    VISUAL_CONFIG.sectorBoundarySegments
  );

  // Use EdgesGeometry for clean wireframe lines
  const edgesGeometry = new THREE.EdgesGeometry(sphereGeometry);

  // Dispose source geometry immediately - no longer needed after EdgesGeometry extracts edges
  sphereGeometry.dispose();

  const material = new THREE.LineBasicMaterial({
    color: VISUAL_CONFIG.sectorBoundaryColor,
    transparent: true,
    opacity: 0.16,
  });

  // Create line segments from edges geometry
  const sectorBoundary = new THREE.LineSegments(edgesGeometry, material);

  // Position at origin (0, 0, 0) - centered on Sol
  sectorBoundary.position.set(0, 0, 0);

  // Set initial visibility to true
  sectorBoundary.visible = true;

  // Add to scene
  scene.add(sectorBoundary);

  devLog(
    `Sector boundary created with radius ${VISUAL_CONFIG.sectorBoundaryRadius}`
  );

  return sectorBoundary;
}

/**
 * Create starfield background.
 *
 * PERFORMANCE NOTE: This function allocates 1200 stars with Float32Arrays.
 * It should only be called once during scene initialization, never in animation loops.
 *
 * @param {THREE.Scene} scene - The scene to add the starfield to
 * @returns {THREE.Points} The starfield object
 */
function createStarfield(scene) {
  const starfieldGeometry = new THREE.BufferGeometry();
  const starCount = VISUAL_CONFIG.starfieldCount;
  const positions = new Float32Array(starCount * VECTOR3_COMPONENTS);
  const colors = new Float32Array(starCount * VECTOR3_COMPONENTS);

  // Create stars at random positions in a spherical shell
  const minRadius = VISUAL_CONFIG.starfieldMinRadius;
  const maxRadius = VISUAL_CONFIG.starfieldMaxRadius;

  const spectralWeights = Object.entries(
    VISUAL_CONFIG.starfieldSpectralWeights
  );
  // Reused per star; this runs once at setup, but there are many stars
  const point = new THREE.Vector3();
  const color = new THREE.Color();

  // Generate starfield positions and colors
  for (let i = 0; i < starCount; i++) {
    // Random spherical coordinates
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = minRadius + Math.random() * (maxRadius - minRadius);

    // Convert to cartesian coordinates
    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.sin(phi) * Math.sin(theta);
    const z = radius * Math.cos(phi);

    point.set(x, y, z).toArray(positions, i * VECTOR3_COMPONENTS);

    // Select spectral type based on weighted distribution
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

    // Get color from SPECTRAL_COLORS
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

  // Create glow texture for background starfield points
  const starTexture = createStarTexture();

  // Create material for starfield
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

  // Create points mesh
  const starfield = new THREE.Points(starfieldGeometry, starfieldMaterial);

  // Add to scene
  scene.add(starfield);

  devLog(`Created starfield background with ${starCount} stars`);

  return starfield;
}

// Looked up by the starfield's weighted types: a miss is undefined.
/** @type {Record<string, number|undefined>} */
const SPECTRAL_COLOR_BY_TYPE = SPECTRAL_COLORS;

// Temp vectors for camera control calculations (reused to avoid allocation during user interaction)
// These are module-scoped because zoom functions are called from React event handlers,
// and we want to avoid allocating new Vector3 objects on every button click.
const _tempZoomDirection = new THREE.Vector3();
const _tempZoomPosition = new THREE.Vector3();

/**
 * Zoom In button handler - decreases camera distance
 * @param {THREE.PerspectiveCamera} camera - The camera
 * @param {OrbitControls} controls - The controls
 */
export function zoomIn(camera, controls) {
  zoomStep(camera, controls, 1);
}

/**
 * Zoom Out button handler - increases camera distance
 * @param {THREE.PerspectiveCamera} camera - The camera
 * @param {OrbitControls} controls - The controls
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

  // Reuse temp vectors to avoid allocation during user interaction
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
 * Toggle boundary visibility
 * @param {THREE.LineSegments} sectorBoundary - The sector boundary object
 * @returns {boolean} New visibility state
 */
export function toggleBoundary(sectorBoundary) {
  if (sectorBoundary) {
    sectorBoundary.visible = !sectorBoundary.visible;
    return sectorBoundary.visible;
  }
  return false;
}
