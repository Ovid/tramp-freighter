/**
 * @fileoverview Draws the code sphere with Three.js. It has its own scene and
 * WebGL context, and must never call the star map's scene, star, or lane
 * builders: they share module-level state with the live map.
 */

import * as THREE from 'three';

import { MS_PER_SECOND } from '@game/constants/game.js';
import {
  isDrag,
  minPickRadiusFor,
  pickStar,
  pxToSpriteScale,
  rotationAngle,
} from '@game/engine/starmap-math.js';
import {
  createLabel,
  createLabelTexture,
  createStarTexture,
  createTargetingReticleTexture,
  updateLabels,
  updateStarSizes,
} from '@game/engine/stars.js';
import {
  createOrbitControls,
  createRenderer,
} from '@game/engine/three-setup.js';
import {
  LABEL_CONFIG,
  MATRIX_CONFIG,
  STARMAP_CONFIG,
  VISUAL_CONFIG,
} from '@game/render-config.js';

import {
  createArc,
  createBeamMaterial,
  createCodeMaterial,
  createCodeShape,
  createGlyphSheet,
} from './matrix-beams.js';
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
 * @property {THREE.Vector3} start - Where it set out from on this level
 * @property {THREE.Vector3} goal
 * @property {THREE.Sprite} [label] - Made the first time it is needed
 * @property {import('@game/engine/stars.js').LabelBox} [labelBox] - Where the
 *   label is on screen, kept up to date by updateLabels
 */
/** @typedef {{mesh: THREE.Mesh, code: THREE.Points, from: CodeStar, to: CodeStar, radius: number}} Lane */

const UP = new THREE.Vector3(0, 1, 0);
// A file's lane before it is stretched between two stars, like its cylinder
const UNIT_LANE = new THREE.LineCurve3(
  new THREE.Vector3(0, -1 / 2, 0),
  new THREE.Vector3(0, 1 / 2, 0)
);

/**
 * The star map's helpers read only a star's position, sprite, label, size, and
 * whether it can be reached, so a code star with those will do.
 * @param {CodeStar[]} stars
 */
const asMapStars = (stars) =>
  /** @type {StarObject[]} */ (/** @type {unknown} */ (stars));

/**
 * Returns the running scene. Its stars have no places until `show` is called,
 * and the caller must call `resize` when the container changes size.
 *
 * @param {HTMLElement} container
 * @param {object} options
 * @param {Pick<CodeMap, 'files' | 'regions'>} options.map
 * @param {(id: string) => string} options.regionName
 * @param {() => boolean} options.isReducedMotion
 * @param {(move: import('./matrix-navigation.js').Move) => void} options.onPick
 * @param {() => void} options.onLost - The sphere can't draw any more. The
 *   caller still disposes it.
 * @throws When there is no WebGL, or the sphere can't be built
 */
export function createMatrixScene(
  container,
  { map, regionName, isReducedMotion, onPick, onLost }
) {
  // No separate check for WebGL: it would use up a context, and past the
  // browser's limit the oldest one, the star map's, is dropped
  const renderer = createRenderer();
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
  /** @type {ReturnType<typeof createOrbitControls> | null} */
  let controls = null;
  /** @type {number | null} */
  let frame = null;
  /** @type {{x: number, y: number, pointerType: string} | null} */
  let pointerDownAt = null;
  // Apart from pointerDownAt, which the click after the release still needs
  let pressed = false;

  /** @param {PointerEvent} event */
  const handlePointerDown = (event) => {
    pressed = true;
    pointerDownAt = {
      x: event.clientX,
      y: event.clientY,
      pointerType: event.pointerType,
    };
  };

  const handlePointerEnd = () => {
    pressed = false;
  };

  /** @param {unknown} error */
  const giveUp = (error) => {
    console.error('The code sphere stopped:', error);
    onLost();
  };

  /**
   * Thrown into React, an error would take the panel down as well.
   * @param {() => void} work
   */
  const orGiveUp = (work) => {
    try {
      work();
    } catch (error) {
      giveUp(error);
    }
  };

  const clearLanes = () => {
    for (const { mesh, code } of lanes.splice(0)) {
      scene.remove(mesh);
      code.geometry.dispose();
    }
  };

  const dispose = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    canvas.removeEventListener('pointerdown', handlePointerDown);
    canvas.removeEventListener('pointerup', handlePointerEnd);
    canvas.removeEventListener('pointercancel', handlePointerEnd);
    canvas.removeEventListener('pointermove', handlePointerMove);
    canvas.removeEventListener('pointerleave', handlePointerLeave);
    canvas.removeEventListener('click', handleClick);
    canvas.removeEventListener('wheel', handleHold);
    canvas.removeEventListener('webglcontextlost', onLost);
    controls?.dispose();
    clearLanes();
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
  const pixelRatio = Math.min(
    window.devicePixelRatio,
    MATRIX_CONFIG.maxPixelRatio
  );
  let unitsPerPx = 1;
  let fitDistance = 0;
  /** @type {Place | null} */
  let shown = null;
  /** @type {number | null} */
  let lastFrameAt = null;
  // How far the stars and camera are between levels, from 0 to 1
  let progress = 1;
  let cameraTravels = false;
  let turning = true;
  /** @type {CodeStar | undefined} */
  let ringed;
  let ringSecondsLeft = 0;

  // Reused, because the cursor asks on every frame
  const aim = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    camera,
    stars: asMapStars(pickable),
    minRadiusPx: 0,
  };
  let hovering = false;

  /** @param {MouseEvent} event */
  const aimAt = (event) => {
    const rect = canvas.getBoundingClientRect();
    aim.x = event.clientX - rect.left;
    aim.y = event.clientY - rect.top;
    aim.width = rect.width;
    aim.height = rect.height;
  };

  /**
   * The star at the pointer, or near enough to it.
   * @param {number} minRadiusPx
   */
  const starAtAim = (minRadiusPx) => {
    aim.minRadiusPx = minRadiusPx;
    return /** @type {CodeStar | null} */ (
      /** @type {unknown} */ (pickStar(aim))
    );
  };

  /** @param {CodeStar} star */
  const distanceTo = (star) => camera.position.distanceTo(star.position);

  /**
   * What a click would open. Names are drawn over the stars, so they win,
   * except that a file's name fades with distance and must not take a click
   * from a nearer star right under the pointer. Pinned names never fade.
   * @param {string | undefined} pointerType
   * @returns {CodeStar | null}
   */
  const findTarget = (pointerType) => {
    for (const star of labelled) {
      const box = star.labelBox;
      if (
        box?.visible &&
        aim.x >= box.x0 &&
        aim.x <= box.x1 &&
        aim.y >= box.y0 &&
        aim.y <= box.y1 &&
        // Not the open file's own name, which leads nowhere new
        (!star.path || pickable.includes(star))
      ) {
        const under = pinned.includes(star) ? null : starAtAim(0);
        return under && distanceTo(under) < distanceTo(star) ? under : star;
      }
    }
    return starAtAim(minPickRadiusFor(pointerType));
  };

  /** @param {PointerEvent} event */
  const handlePointerMove = (event) => {
    // With a button down, the visitor is turning the sphere, or dragging
    // something that began outside it, such as a selection in the panel
    hovering = event.buttons === 0;
    if (
      pressed &&
      !hovering &&
      isDrag(pointerDownAt, { x: event.clientX, y: event.clientY })
    ) {
      handleHold();
    }
    aimAt(event);
  };
  const handlePointerLeave = () => {
    hovering = false;
  };

  // Dragging or zooming stops the turning until the next level. Not the
  // controls' own start event: that comes on any press, so the second half of
  // a double-click would stop the camera on its way to what the first opened.
  const handleHold = () => {
    turning = false;
    cameraTravels = false;
  };

  /** @param {MouseEvent} event */
  function handleClick(event) {
    aimAt(event);
    const star = isDrag(pointerDownAt, { x: event.clientX, y: event.clientY })
      ? null
      : findTarget(pointerDownAt?.pointerType);
    if (!star) {
      // Tells DoubleClickGuard that nothing opened
      event.preventDefault();
      return;
    }
    const { region, path } = star;
    onPick(
      shown?.region && path
        ? { type: 'open', region, file: path }
        : { type: 'open', region }
    );
  }

  try {
    /** @param {string} region */
    const colorOf = (region) =>
      MATRIX_CONFIG.regionColors[region] ?? VISUAL_CONFIG.defaultStarColor;

    const texture = own(createStarTexture(MATRIX_CONFIG.starStops));
    /** @type {Map<string, {bright: THREE.SpriteMaterial, dim: THREE.SpriteMaterial}>} */
    const materials = new Map();
    for (const { id } of map.regions) {
      /** @param {number} brightness */
      const material = (brightness) =>
        own(
          new THREE.SpriteMaterial({
            map: texture,
            color: new THREE.Color(colorOf(id)).multiplyScalar(brightness),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
      materials.set(id, {
        bright: material(MATRIX_CONFIG.starGain),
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
        start: new THREE.Vector3(),
        goal: new THREE.Vector3(),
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
        middle.goal.copy(middle.position);
        return [id, middle];
      })
    );

    const laneShape = own(
      new THREE.CylinderGeometry(1, 1, 1, MATRIX_CONFIG.laneSides, 1, true)
    );
    const codeUniforms = {
      time: { value: 0 },
      viewPx: { value: 0 },
      sheet: { value: own(createGlyphSheet()) },
    };
    /**
     * @param {THREE.BufferGeometry} shape
     * @param {THREE.Material} material
     */
    const createCode = (shape, material) => {
      const code = new THREE.Points(shape, material);
      code.userData = { kind: 'code' };
      return code;
    };
    /** @param {number} color */
    const laneMaterial = (color) => ({
      beam: own(createBeamMaterial(color)),
      code: own(
        createCodeMaterial({
          shared: codeUniforms,
          size: MATRIX_CONFIG.code.fileSize,
          color,
        })
      ),
    });
    const laneMaterials = {
      uses: laneMaterial(MATRIX_CONFIG.laneColors.uses),
      usedBy: laneMaterial(MATRIX_CONFIG.laneColors.usedBy),
    };

    const links = regionLinks(map.files);
    const most = Math.max(...links.map(({ count }) => count));
    // Regions never move, so these are shaped once
    const regionBeams = links.flatMap(({ from, to, count }, index) => {
      const start = middles.get(from);
      const end = middles.get(to);
      if (!start || !end) return [];
      const { lerp } = THREE.MathUtils;
      const { laneMinRadius, laneMaxRadius, code } = MATRIX_CONFIG;
      const share = count / most;
      const arc = createArc(start.position, end.position);
      const mesh = new THREE.Mesh(
        own(
          new THREE.TubeGeometry(
            arc,
            MATRIX_CONFIG.arcSegments,
            lerp(laneMinRadius, laneMaxRadius, share),
            MATRIX_CONFIG.laneSides
          )
        ),
        own(createBeamMaterial(colorOf(from), colorOf(to)))
      );
      const size = lerp(code.minSize, code.maxSize, share);
      mesh.add(
        createCode(
          own(createCodeShape(arc, arc.getLength(), size, index)),
          own(
            createCodeMaterial({
              shared: codeUniforms,
              size,
              color: code.color,
            })
          )
        )
      );
      mesh.userData = { kind: 'lane', ends: [from, to] };
      return [mesh];
    });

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
     * @param {ReturnType<typeof laneMaterial>} material
     * @param {number} radius
     */
    const addLane = (from, to, material, radius) => {
      if (!from || !to) return;
      const mesh = new THREE.Mesh(laneShape, material.beam);
      mesh.userData = { kind: 'lane' };
      const code = createCode(
        createCodeShape(
          UNIT_LANE,
          from.goal.distanceTo(to.goal),
          MATRIX_CONFIG.code.fileSize,
          lanes.length
        ),
        material.code
      );
      code.visible = false;
      mesh.add(code);
      scene.add(mesh);
      lanes.push({ mesh, code, from, to, radius });
    };

    /** @param {CodeStar} star */
    const addLabel = (star) => {
      if (!star.label) {
        star.label = createLabel(star.text);
        star.label.userData = { kind: 'label', text: star.text };
        // A region's name carries its colour, as its beams do
        if (!star.path) star.label.material.color.setHex(colorOf(star.region));
        own(star.label.material);
        if (star.label.material.map) own(star.label.material.map);
        scene.add(star.label);
      }
      labelled.push(star);
    };

    /**
     * Only regions have names that are translated. One that reads the same in
     * the new language is drawn again too, because its font may differ.
     */
    const relabel = () => {
      for (const [id, middle] of middles) {
        const text = regionName(id);
        middle.text = text;
        if (!middle.label) continue;
        const { material, userData } = middle.label;
        material.map?.dispose();
        material.map = own(createLabelTexture(text, LABEL_CONFIG.maxFontSize));
        userData.text = text;
      }
    };

    /** Sends every file where this level wants it. @param {string | null} region */
    const placeStars = (region) => {
      const open = layoutSphere(
        map.files.filter((file) => file.region === region)
      );
      for (const [path, { position, start, goal }] of stars) {
        start.copy(position);
        const top = topPlaces.get(path);
        const spread = open.get(path);
        if (spread) goal.copy(spread);
        else if (top) {
          goal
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

    /** @type {string | null} */
    let pointed = null;
    /**
     * At the top, lights one region: its stars, its beams, and the code on
     * them. With none, every star is lit and the beams rest, because all of
     * them at once leave the eye nowhere to start.
     * @param {string | null} region
     */
    const point = (region) => {
      pointed = region;
      for (const beam of regionBeams) {
        const lit = beam.userData.ends.includes(region);
        const { opacity } = beam.material.uniforms;
        if (opacity) {
          opacity.value = lit
            ? MATRIX_CONFIG.laneOpacity
            : MATRIX_CONFIG.restingBeamOpacity;
        }
        for (const run of beam.children) run.visible = lit;
      }
      const paths = map.regions.find(({ id }) => id === region)?.files;
      lightStars(paths ? new Set(paths) : null);
    };

    const ring = new THREE.Sprite(
      own(
        new THREE.SpriteMaterial({
          map: own(createTargetingReticleTexture()),
          color: MATRIX_CONFIG.ringColor,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          sizeAttenuation: false,
        })
      )
    );
    ring.userData = { kind: 'ring' };
    ring.visible = false;
    scene.add(ring);

    // The camera's place around the middle, with its distance as a multiple
    // of fitDistance, so that a resize on the way doesn't send it astray
    const cameraStart = new THREE.Spherical();
    const cameraGoal = new THREE.Spherical();
    const cameraNow = new THREE.Spherical();

    /** @param {CodeStar | undefined} facing - Brought to the near side */
    const sendCamera = (facing) => {
      cameraStart.setFromVector3(camera.position);
      cameraStart.radius = fitDistance ? cameraStart.radius / fitDistance : 1;
      cameraGoal.copy(cameraStart);
      if (facing) {
        cameraGoal.setFromVector3(facing.goal);
        cameraGoal.theta += MATRIX_CONFIG.facingOffset;
        // The short way round
        const turn = cameraGoal.theta - cameraStart.theta;
        cameraGoal.theta =
          cameraStart.theta + Math.atan2(Math.sin(turn), Math.cos(turn));
        cameraGoal.makeSafe();
      }
      cameraGoal.radius = 1;
      cameraTravels = true;
    };

    /** @param {number} seconds - Since the last frame */
    const travel = (seconds) => {
      if (progress === 1) return;
      progress = isReducedMotion()
        ? 1
        : Math.min(progress + seconds / MATRIX_CONFIG.travelSeconds, 1);
      const eased = THREE.MathUtils.smoothstep(progress, 0, 1);
      for (const { position, start, goal } of stars.values()) {
        position.lerpVectors(start, goal, eased);
      }
      for (const lane of lanes) placeLane(lane);
      for (const { label, position } of labelled)
        label?.position.copy(position);
      if (!cameraTravels) return;
      const { lerp } = THREE.MathUtils;
      cameraNow.set(
        lerp(cameraStart.radius, cameraGoal.radius, eased) * fitDistance,
        lerp(cameraStart.phi, cameraGoal.phi, eased),
        lerp(cameraStart.theta, cameraGoal.theta, eased)
      );
      camera.position.setFromSpherical(cameraNow);
    };

    /** @param {number} seconds - Since the last frame */
    const move = (seconds) => {
      if (!isReducedMotion()) codeUniforms.time.value += seconds;
      const arrived = progress === 1;
      travel(seconds);
      if (arrived && turning && !isReducedMotion()) {
        camera.position.applyAxisAngle(
          UP,
          rotationAngle(MATRIX_CONFIG.turnDegPerSec, seconds)
        );
      }
      ringSecondsLeft -= seconds;
      ring.visible = ringed !== undefined && ringSecondsLeft > 0;
      if (ringed) ring.position.copy(ringed.position);
      ring.scale.setScalar(MATRIX_CONFIG.ringSizePx * unitsPerPx);
    };

    /** @param {Place} place */
    const show = (place) => {
      const sameLevel =
        shown?.region === place.region && shown.file === place.file;
      shown = place;
      // Opening the source changes nothing out here
      if (sameLevel) return;
      clearLanes();
      for (const mesh of regionBeams) scene.remove(mesh);
      for (const { label } of labelled) if (label) label.visible = false;
      const before = labelled.splice(0);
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
        for (const mesh of regionBeams) scene.add(mesh);
        for (const middle of middles.values()) {
          addLabel(middle);
          pinned.push(middle);
        }
        pickable.push(...stars.values());
        point(null);
      }

      // A name fades in again next time, unless it is still here
      for (const star of before) {
        if (!labelled.includes(star)) star.labelBox = undefined;
      }

      ringed = place.left
        ? (stars.get(place.left) ?? middles.get(place.left))
        : undefined;
      ringSecondsLeft = MATRIX_CONFIG.ringSeconds;
      progress = 0;
      turning = true;
      sendCamera(file ? stars.get(file.path) : ringed);
    };

    controls = createOrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = VISUAL_CONFIG.dampingFactor;
    controls.enablePan = false;

    const resize = () => {
      viewport.width = container.clientWidth;
      viewport.height = container.clientHeight;
      const { width, height } = viewport;
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      codeUniforms.viewPx.value = height * pixelRatio;
      unitsPerPx = pxToSpriteScale(1, camera.fov, height);
      // The narrower side of the view decides how far back the camera sits
      const halfHeight = (camera.fov * THREE.MathUtils.DEG2RAD) / 2;
      const halfWidth = Math.atan(Math.tan(halfHeight) * camera.aspect);
      const narrower = Math.sin(Math.min(halfHeight, halfWidth));
      const fit = (MATRIX_CONFIG.radius * MATRIX_CONFIG.fitMargin) / narrower;
      // The limits move with it, or they would cut off the visitor's zoom
      if (controls) {
        const further = Math.sin(halfHeight) / narrower;
        controls.minDistance = MATRIX_CONFIG.minDistance * further;
        controls.maxDistance = MATRIX_CONFIG.maxDistance * further;
      }
      // The visitor's own zoom is kept, relative to the fit
      if (fitDistance === 0) camera.position.setLength(fit);
      else camera.position.multiplyScalar(fit / fitDistance);
      fitDistance = fit;
    };

    let resized = false;
    /** @param {number} seconds - Since the last frame */
    const draw = (seconds) => {
      if (resized) {
        resized = false;
        resize();
      }
      if (viewport.width === 0 || viewport.height === 0) return;
      move(seconds);
      controls?.update();
      camera.updateMatrixWorld();
      updateStarSizes(
        allStars,
        camera,
        unitsPerPx,
        MATRIX_CONFIG.minStarSizePx
      );
      updateLabels(
        asMapStars(labelled),
        camera,
        unitsPerPx,
        viewport,
        asMapStars(pinned),
        isReducedMotion() ? Infinity : seconds
      );
      // Each frame, because the sphere turns under a pointer that stays still
      const target = hovering ? findTarget(undefined) : null;
      canvas.style.cursor = target ? 'pointer' : '';
      const region = target?.region ?? null;
      // Below the top, the level decides what is lit
      if (!shown?.region && region !== pointed) point(region);
      // A file can have many lanes, and they meet at it
      for (const { code, from, to } of lanes) {
        code.visible = from === target || to === target;
      }
      renderer.render(scene, camera);
    };

    // The next frame is asked for only after this one works, or a failure
    // would repeat forever where React can't see it
    /** @param {number} now */
    const animate = (now) => {
      frame = null;
      // A tab left in the background resumes where it was
      const seconds = Math.min(
        (now - (lastFrameAt ?? now)) / MS_PER_SECOND,
        STARMAP_CONFIG.MAX_FRAME_DT_SEC
      );
      lastFrameAt = now;
      try {
        draw(seconds);
      } catch (error) {
        giveUp(error);
        return;
      }
      frame = requestAnimationFrame(animate);
    };

    scene.background = new THREE.Color(VISUAL_CONFIG.sceneBackground);
    renderer.setPixelRatio(pixelRatio);
    camera.position.set(1, 1 / 2, 1);
    resize();
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointerup', handlePointerEnd);
    canvas.addEventListener('pointercancel', handlePointerEnd);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('wheel', handleHold, { passive: true });
    canvas.addEventListener('webglcontextlost', onLost);
    container.appendChild(canvas);
    frame = requestAnimationFrame(animate);

    return {
      /** @param {Place} place */
      show: (place) => orGiveUp(() => show(place)),
      relabel: () => orGiveUp(relabel),
      // Left for the next frame: a new size blanks the canvas, which would
      // flicker if the page were shown before the sphere is drawn again
      resize: () => {
        resized = true;
      },
      dispose,
    };
  } catch (error) {
    // The caller gets nothing back from a throw, so nothing could free this
    dispose();
    throw error;
  }
}
