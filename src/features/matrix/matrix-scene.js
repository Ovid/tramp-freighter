/**
 * @fileoverview Draws the code sphere with Three.js. It has its own scene and
 * WebGL context, and must never call the star map's scene, star, or lane
 * builders: they share module-level state with the live map.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import {
  isDrag,
  minPickRadiusFor,
  pickStar,
  pxToSpriteScale,
} from '@game/engine/starmap-math.js';
import {
  createLabel,
  createStarTexture,
  updateLabels,
  updateStarSizes,
} from '@game/engine/stars.js';
import {
  MATRIX_CONFIG,
  STAR_TEXTURE_CONFIG,
  VISUAL_CONFIG,
} from '@game/render-config.js';

import { layoutSphere, regionLinks } from './matrix-layout.js';

/** @typedef {import('virtual:code-map').CodeFile} CodeFile */
/** @typedef {import('virtual:code-map').CodeMap} CodeMap */
/** @typedef {import('./matrix-navigation.js').Place} Place */
/** @typedef {import('@game/engine/stars.js').StarObject} StarObject */

/**
 * A file, or the middle of a region, which has a label but no star of its own.
 * @typedef {object} CodeStar
 * @property {string} text
 * @property {string} region
 * @property {string | null} path
 * @property {THREE.Sprite} sprite
 * @property {THREE.Vector3} position
 * @property {THREE.Sprite} [label] - Made the first time it is needed
 */
/** @typedef {{mesh: THREE.Mesh, from: CodeStar, to: CodeStar, radius: number}} Lane */

const UP = new THREE.Vector3(0, 1, 0);

/**
 * The star map's helpers read only a star's position, sprite, label, size, and
 * whether it can be reached, so a code star with those will do.
 * @param {CodeStar[]} stars
 */
const asMapStars = (stars) =>
  /** @type {StarObject[]} */ (/** @type {unknown} */ (stars));

/**
 * @param {HTMLElement} container
 * @param {object} options
 * @param {Pick<CodeMap, 'files' | 'regions'>} options.map
 * @param {(id: string) => string} options.regionName
 * @param {() => boolean} options.isReducedMotion
 * @param {(move: import('./matrix-navigation.js').Move) => void} options.onPick
 * @param {() => void} options.onLost - The sphere can't draw any more. The
 *   caller still disposes it.
 * @throws When there is no WebGL
 */
export function createMatrixScene(
  container,
  { map, regionName, onPick, onLost }
) {
  // No separate check for WebGL: it would use up a context, and past the
  // browser's limit the oldest one, the star map's, is dropped
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    VISUAL_CONFIG.cameraFov,
    1,
    VISUAL_CONFIG.cameraNear,
    VISUAL_CONFIG.cameraFar
  );
  /** @type {Array<{dispose: () => void}>} */
  const owned = [];
  /**
   * @template {{dispose: () => void}} T
   * @param {T} resource
   */
  const own = (resource) => {
    owned.push(resource);
    return resource;
  };
  /** @type {OrbitControls | null} */
  let controls = null;
  /** @type {number | null} */
  let frame = null;
  /** @type {{x: number, y: number, pointerType: string} | null} */
  let pointerDownAt = null;

  /** @param {PointerEvent} event */
  const handlePointerDown = (event) => {
    pointerDownAt = {
      x: event.clientX,
      y: event.clientY,
      pointerType: event.pointerType,
    };
  };

  const dispose = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    canvas.removeEventListener('pointerdown', handlePointerDown);
    canvas.removeEventListener('click', handleClick);
    canvas.removeEventListener('webglcontextlost', onLost);
    controls?.dispose();
    for (const resource of owned.splice(0)) resource.dispose();
    renderer.dispose();
    // dispose() keeps the context, and the browser allows only so many
    renderer.forceContextLoss();
    canvas.remove();
  };

  const files = new Map(map.files.map((file) => [file.path, file]));
  const topPlaces = layoutSphere(map.files);
  /** @type {CodeStar[]} */
  const pickable = [];
  /** @type {CodeStar[]} */
  const labelled = [];
  /** @type {CodeStar[]} */
  const pinned = [];
  /** @type {Lane[]} */
  const lanes = [];
  const viewport = { width: 0, height: 0 };
  let unitsPerPx = 1;
  let fitDistance = 0;
  /** @type {Place | null} */
  let shown = null;

  /** @param {MouseEvent} event */
  function handleClick(event) {
    if (isDrag(pointerDownAt, { x: event.clientX, y: event.clientY })) return;
    const rect = canvas.getBoundingClientRect();
    const star = pickStar({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      camera,
      stars: asMapStars(pickable),
      minRadiusPx: minPickRadiusFor(pointerDownAt?.pointerType),
    });
    if (!star) return;
    const { region, path } = /** @type {CodeStar} */ (
      /** @type {unknown} */ (star)
    );
    onPick(
      shown?.region && path
        ? { type: 'open', region, file: path }
        : { type: 'open', region }
    );
  }

  try {
    const texture = own(createStarTexture(STAR_TEXTURE_CONFIG.starStops));
    /** @type {Map<string, {bright: THREE.SpriteMaterial, dim: THREE.SpriteMaterial}>} */
    const materials = new Map();
    for (const { id } of map.regions) {
      /** @param {number} brightness */
      const material = (brightness) =>
        own(
          new THREE.SpriteMaterial({
            map: texture,
            color: new THREE.Color(
              MATRIX_CONFIG.regionColors[id] ?? VISUAL_CONFIG.defaultStarColor
            ).multiplyScalar(brightness),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
      materials.set(id, {
        bright: material(VISUAL_CONFIG.starGlowGain),
        dim: material(MATRIX_CONFIG.dimmed),
      });
    }

    /**
     * @param {string} text
     * @param {string} region
     * @param {CodeFile | null} file
     */
    const createCodeStar = (text, region, file) => {
      const sprite = new THREE.Sprite(materials.get(region)?.bright);
      sprite.userData = { kind: 'star', path: file?.path };
      const size = file
        ? Math.sqrt(file.lines / MATRIX_CONFIG.linesOfSunSize)
        : 0;
      return {
        text,
        region,
        path: file?.path ?? null,
        sprite,
        position: sprite.position,
        visualProperties: {
          radius: THREE.MathUtils.clamp(
            size,
            MATRIX_CONFIG.minStarRadius,
            MATRIX_CONFIG.maxStarRadius
          ),
        },
        data: { r: 1, id: text },
      };
    };
    const stars = new Map(
      map.files.map((file) => [
        file.path,
        createCodeStar(file.label, file.region, file),
      ])
    );
    for (const { sprite } of stars.values()) scene.add(sprite);
    const allStars = asMapStars([...stars.values()]);
    /** @type {Map<string, CodeStar>} */
    const middles = new Map(
      map.regions.map(({ id, files: paths }) => {
        const middle = createCodeStar(regionName(id), id, null);
        for (const path of paths) {
          middle.position.add(topPlaces.get(path) ?? middle.position);
        }
        middle.position.setLength(MATRIX_CONFIG.radius);
        return [id, middle];
      })
    );

    const laneShape = own(
      new THREE.CylinderGeometry(1, 1, 1, MATRIX_CONFIG.laneSides, 1, true)
    );
    /** @param {number} color */
    const laneMaterial = (color) =>
      own(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: MATRIX_CONFIG.laneOpacity,
          depthWrite: false,
        })
      );
    const laneMaterials = {
      regions: laneMaterial(MATRIX_CONFIG.laneColors.regions),
      uses: laneMaterial(MATRIX_CONFIG.laneColors.uses),
      usedBy: laneMaterial(MATRIX_CONFIG.laneColors.usedBy),
    };

    // Reused so that placing a lane doesn't allocate
    const direction = new THREE.Vector3();
    /** @param {Lane} lane */
    const placeLane = ({ mesh, from, to, radius }) => {
      direction.subVectors(to.position, from.position);
      mesh.position
        .addVectors(from.position, to.position)
        .multiplyScalar(1 / 2);
      mesh.scale.set(radius, direction.length(), radius);
      mesh.quaternion.setFromUnitVectors(UP, direction.normalize());
    };

    /**
     * @param {CodeStar | undefined} from
     * @param {CodeStar | undefined} to
     * @param {THREE.Material} material
     * @param {number} radius
     */
    const addLane = (from, to, material, radius) => {
      if (!from || !to) return;
      const mesh = new THREE.Mesh(laneShape, material);
      mesh.userData = { kind: 'lane' };
      scene.add(mesh);
      const lane = { mesh, from, to, radius };
      placeLane(lane);
      lanes.push(lane);
    };

    /** @param {CodeStar} star */
    const addLabel = (star) => {
      if (!star.label) {
        star.label = createLabel(star.text);
        star.label.userData = { kind: 'label', text: star.text };
        own(star.label.material);
        if (star.label.material.map) own(star.label.material.map);
        scene.add(star.label);
      }
      star.label.position.copy(star.position);
      labelled.push(star);
    };

    /** Puts every file where this level wants it. @param {string | null} region */
    const placeStars = (region) => {
      const open = layoutSphere(
        map.files.filter((file) => file.region === region)
      );
      for (const [path, { position }] of stars) {
        const top = topPlaces.get(path);
        const spread = open.get(path);
        if (spread) position.copy(spread);
        else if (top) {
          position
            .copy(top)
            .multiplyScalar(region ? MATRIX_CONFIG.recededRadius : 1);
        }
      }
    };

    /** @param {Set<string> | null} lit - Paths; null lights every star */
    const lightStars = (lit) => {
      for (const [path, { sprite, region }] of stars) {
        const material = materials.get(region);
        if (!material) continue;
        sprite.material =
          !lit || lit.has(path) ? material.bright : material.dim;
      }
    };

    /** @param {Place} place */
    const show = (place) => {
      shown = place;
      for (const { mesh } of lanes.splice(0)) scene.remove(mesh);
      for (const { label } of labelled) if (label) label.visible = false;
      labelled.length = 0;
      pinned.length = 0;
      pickable.length = 0;
      placeStars(place.region);

      const file = place.file ? files.get(place.file) : undefined;
      if (file) {
        const selected = stars.get(file.path);
        const linked = [...file.uses, ...file.usedBy];
        for (const path of file.uses) {
          addLane(
            selected,
            stars.get(path),
            laneMaterials.uses,
            MATRIX_CONFIG.fileLaneRadius
          );
        }
        for (const path of file.usedBy) {
          addLane(
            stars.get(path),
            selected,
            laneMaterials.usedBy,
            MATRIX_CONFIG.fileLaneRadius
          );
        }
        for (const path of new Set([file.path, ...linked])) {
          const star = stars.get(path);
          if (!star) continue;
          addLabel(star);
          pinned.push(star);
          if (path !== file.path) pickable.push(star);
        }
        lightStars(new Set([file.path, ...linked]));
      } else if (place.region) {
        const paths =
          map.regions.find(({ id }) => id === place.region)?.files ?? [];
        for (const path of paths) {
          const star = stars.get(path);
          if (!star) continue;
          addLabel(star);
          pickable.push(star);
        }
        lightStars(new Set(paths));
      } else {
        const links = regionLinks(map.files);
        const most = Math.max(...links.map(({ count }) => count));
        for (const { from, to, count } of links) {
          addLane(
            middles.get(from),
            middles.get(to),
            laneMaterials.regions,
            THREE.MathUtils.lerp(
              MATRIX_CONFIG.laneMinRadius,
              MATRIX_CONFIG.laneMaxRadius,
              count / most
            )
          );
        }
        for (const middle of middles.values()) addLabel(middle);
        pickable.push(...stars.values());
        lightStars(null);
      }
    };

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = VISUAL_CONFIG.dampingFactor;
    controls.enablePan = false;
    controls.minDistance = MATRIX_CONFIG.minDistance;
    controls.maxDistance = MATRIX_CONFIG.maxDistance;

    const resize = () => {
      viewport.width = container.clientWidth;
      viewport.height = container.clientHeight;
      const { width, height } = viewport;
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      unitsPerPx = pxToSpriteScale(1, camera.fov, height);
      // The narrower side of the view decides how far back the camera sits
      const halfHeight = (camera.fov * THREE.MathUtils.DEG2RAD) / 2;
      const halfWidth = Math.atan(Math.tan(halfHeight) * camera.aspect);
      const fit =
        (MATRIX_CONFIG.radius * MATRIX_CONFIG.fitMargin) /
        Math.sin(Math.min(halfHeight, halfWidth));
      // The visitor's own zoom is kept, relative to that
      if (fitDistance === 0) camera.position.setLength(fit);
      else camera.position.multiplyScalar(fit / fitDistance);
      fitDistance = fit;
    };

    const draw = () => {
      if (viewport.width === 0 || viewport.height === 0) return;
      controls?.update();
      camera.updateMatrixWorld();
      updateStarSizes(allStars, camera, unitsPerPx);
      updateLabels(
        asMapStars(labelled),
        camera,
        unitsPerPx,
        viewport,
        asMapStars(pinned)
      );
      renderer.render(scene, camera);
    };

    // The next frame is asked for only after this one works, or a failure
    // would repeat forever where React can't see it
    const animate = () => {
      frame = null;
      try {
        draw();
      } catch (error) {
        console.error('The code sphere stopped:', error);
        onLost();
        return;
      }
      frame = requestAnimationFrame(animate);
    };

    scene.background = new THREE.Color(VISUAL_CONFIG.sceneBackground);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, MATRIX_CONFIG.maxPixelRatio)
    );
    camera.position.set(1, 1 / 2, 1);
    resize();
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('webglcontextlost', onLost);
    container.appendChild(canvas);
    frame = requestAnimationFrame(animate);

    return { show, resize, dispose };
  } catch (error) {
    // The caller gets nothing back from a throw, so nothing could free this
    dispose();
    throw error;
  }
}
