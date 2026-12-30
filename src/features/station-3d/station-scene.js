/**
 * @fileoverview Draws one station's 3D model at a time, in its own WebGL
 * context. It knows nothing of React or the game: the docked screen and the
 * viewer in scripts/stations both use it.
 */

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import { rejectIfStalled } from '@/download.js';
import { MS_PER_SECOND } from '@game/constants/game.js';
import {
  createOrbitControls,
  createRenderer,
} from '@game/engine/three-setup.js';
import { STATION_3D_CONFIG } from '@game/render-config.js';

import {
  canPrepare,
  compile,
  compilePasses,
  onRejected,
  settled,
  warmUp,
} from './prepare.js';
import { dragLimits, frameShot, viewOffset } from './station-framing.js';
import { createSharedUniforms } from './station-materials.js';
import { buildStation } from './station-model.js';
import { pose } from './station-motion.js';
import { createSky, paintGalaxy, skyDirection } from './station-sky.js';

/** @typedef {import('./station-framing.js').FrameShape} FrameShape */

/**
 * @typedef {object} Quality
 * @property {number} pixelRatio - At most this many pixels to a CSS pixel
 * @property {number} resolution - Share of the pixels that would otherwise be
 *   drawn, along each side
 * @property {boolean} glow
 * @property {number} samples - Edge smoothing; 0 for none
 * @property {'live' | 'slow' | 'once' | 'off'} shadows
 * @property {boolean} small - Whether the small things show
 */

/**
 * The canvas's size in CSS pixels, and the square in it that the shot is framed
 * for.
 * @typedef {{width: number, height: number, square: {left: number, top: number, side: number}}} Layout
 */

export const FULL_QUALITY = Object.freeze(
  /** @type {Quality} */ ({
    ...STATION_3D_CONFIG.full,
    pixelRatio: STATION_3D_CONFIG.maxPixelRatio.desktop,
  })
);

const {
  camera: CAMERA,
  glow: GLOW,
  light: LIGHT,
  motion: MOTION,
  shadow: SHADOW,
} = STATION_3D_CONFIG;

/** Thrown inside when the scene was disposed, or asked for another station. */
class Superseded extends Error {}

/**
 * @template T
 * @param {Promise<T>} download
 */
const inTime = (download) =>
  rejectIfStalled(download, STATION_3D_CONFIG.downloadTimeoutMs);

/** A soft shoulder for the highlights, and a little grain. */
const createFinalPass = () =>
  new ShaderPass(
    new THREE.ShaderMaterial({
      name: 'final',
      uniforms: { tDiffuse: { value: null } },
      vertexShader:
        'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; varying vec2 v;
    void main(){ vec3 c = texture2D(tDiffuse, v).rgb * 1.28; c = c * (1. + c / 7.) / (1. + c * .62); c = sRGBTransferOETF(vec4(c, 1.)).rgb;
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (n - .5) * .018, 1.); }`,
    })
  );

/**
 * @param {object} options
 * @param {(file: string) => string} options.fileUrl - Where a file of
 *   public/stations is served
 * @param {() => boolean} options.isReducedMotion
 * @param {(error: Error) => void} options.onFailed - The model can't be drawn
 *   any more, though it was showing. The caller still disposes the scene.
 * @param {(now: number) => void} [options.onFrame] - After each frame that was
 *   drawn on time, and not for a resize
 * @param {FrameShape} [options.shape]
 * @param {Quality} [options.quality]
 * @throws When there is no WebGL
 */
export function createStationScene({
  fileUrl,
  isReducedMotion,
  onFailed,
  onFrame,
  shape = 'desktop',
  quality = FULL_QUALITY,
}) {
  const renderer = createRenderer({
    antialias: false, // the passes do it, with quality.samples
    powerPreference: 'high-performance',
    sortFarthestFirst: false, // that is for the star map's lanes
  });
  const canvas = renderer.domElement;
  renderer.shadowMap.enabled = quality.shadows !== 'off';
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    CAMERA.fov,
    1,
    CAMERA.near,
    CAMERA.far
  );
  const controls = createOrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  // The controls turn off scrolling on the canvas, which would trap a phone's
  // vertical swipes
  canvas.style.touchAction = 'pan-y pinch-zoom';

  const shared = createSharedUniforms();
  const sky = createSky({
    dpr: shared.dpr,
    sunDirection: shared.sunDirection.value,
  });
  const sunlight = new THREE.DirectionalLight();
  sunlight.castShadow = quality.shadows !== 'off';
  sunlight.shadow.bias = SHADOW.bias;
  shared.sunColor.value = sunlight.color;
  const skylight = new THREE.HemisphereLight();
  const fill = new THREE.DirectionalLight(LIGHT.fillColor);
  scene.add(sunlight, sunlight.target, skylight, fill);

  const bloom = new UnrealBloomPass(
    new THREE.Vector2(GLOW.firstSize, GLOW.firstSize),
    GLOW.strength,
    GLOW.radius,
    GLOW.threshold
  );
  bloom.enabled = quality.glow;
  const finalPass = createFinalPass();
  const renderPass = new RenderPass(scene, camera);
  const targetOptions = () => ({
    type: THREE.HalfFloatType,
    samples: settings.samples,
  });

  const state = {
    shape,
    time: 0,
    turnDeg: 0,
    disposed: false,
    // Drawing before the shaders are compiled freezes the page
    ready: false,
    drawing: false,
    shadowsDirty: true,
    lastShadow: 0,
  };
  const settings = { ...quality };
  /** @type {import('./station-model.js').StationModel | null} */
  let model = null;
  /** @type {import('./station-framing.js').Shot | null} */
  let shot = null;
  /** @type {Layout | null} */
  let layout = null;
  /** @type {THREE.WebGLCubeRenderTarget | null} */
  let galaxy = null;
  /** @type {AbortController | null} */
  let work = null;
  // Settles, and never rejects, when the load that is going ends
  /** @type {Promise<void> | null} */
  let loadEnding = null;
  /** @type {number | null} */
  let lastFrameAt = null;
  /** @type {Error | null} */
  let rejection = null;
  /** @type {Error | null} */
  let lost = null;
  let composer = createComposer();

  /** @param {Error} error */
  const fail = (error) => {
    if (state.disposed || !state.ready) return;
    state.ready = false;
    setDrawing(false);
    onFailed(error);
  };

  onRejected(renderer, (name, why) => {
    rejection = new Error(
      `The graphics driver rejected the shader ${name}: ${why}`
    );
    // One made late, after the model was showing. Before that, prepare() finds
    // it
    fail(rejection);
  });

  const handleLost = () => {
    lost = new Error('The browser lost the WebGL context');
    fail(lost);
  };
  canvas.addEventListener('webglcontextlost', handleLost);

  function createComposer() {
    const made = new EffectComposer(
      renderer,
      new THREE.WebGLRenderTarget(
        GLOW.firstSize,
        GLOW.firstSize,
        targetOptions()
      )
    );
    for (const pass of [renderPass, bloom, finalPass]) made.addPass(pass);
    return made;
  }

  /** @type {Map<string, Promise<THREE.Texture>>} */
  const tiles = new Map();

  /** @param {string} file */
  async function loadTexture(file) {
    const url = fileUrl(file);
    const texture = await inTime(
      new THREE.TextureLoader().loadAsync(url).catch(() => {
        // Three.js rejects with a bare event, which names nothing
        throw new Error(`${url} could not load`);
      })
    );
    texture.flipY = false;
    texture.anisotropy = STATION_3D_CONFIG.anisotropy;
    texture.colorSpace = THREE.SRGBColorSpace;
    if (state.disposed) texture.dispose();
    return texture;
  }

  /** @param {string} name */
  function loadTile(name) {
    const known = tiles.get(name);
    if (known) return known;
    const loading = loadTexture(`tile_${name}.webp`).then((texture) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      return texture;
    });
    tiles.set(name, loading);
    // So that the next station asks for it again
    loading.catch(() => tiles.delete(name));
    return loading;
  }

  /** @param {number} id @param {AbortSignal} signal */
  async function loadModel(id, signal) {
    const [buffer, map] = await Promise.all([
      inTime(
        fetch(fileUrl(`station_${id}.bin`), { signal }).then((response) => {
          if (!response.ok)
            throw new Error(`Station ${id} could not load: ${response.status}`);
          return response.arrayBuffer();
        })
      ),
      loadTexture(`station_${id}.webp`),
    ]);
    if (signal.aborted) {
      map.dispose();
      throw new Superseded();
    }
    return buildStation(buffer, { map, loadTile, shared });
  }

  /** Lights and dresses the scene for the model that is in it. */
  function light() {
    if (!model) return;
    const { station } = model;
    sunlight.color.set(station.star.light);
    sunlight.intensity = LIGHT.scale * LIGHT.sun * station.star.power;
    // Real air softens shadows
    sunlight.shadow.radius = station.air ? SHADOW.airSoftness : SHADOW.softness;
    skylight.color.set(station.air?.lit ?? LIGHT.skyColor);
    skylight.groundColor.set(station.air?.shade ?? LIGHT.groundColor);
    skylight.intensity = fill.intensity =
      LIGHT.scale * LIGHT.fill * (station.fillLight ?? 1);
    shared.lamp.value.set(station.lamp);
    shared.axisLight.value
      .set(station.axis?.color ?? 0)
      .multiplyScalar(station.axis?.power ?? 0);
    sky.dress(scene, station);
  }

  /** Shows or hides the small things, whose lights pose() turns off. */
  function showSmall() {
    for (const thing of model?.small ?? []) thing.visible = settings.small;
  }

  /** Points the camera and the sun for the current shape of frame. */
  function aim() {
    if (!model) return;
    const { station, root } = model;
    shot = frameShot(model, state.shape);
    root.quaternion.copy(shot.hung);
    camera.near = shot.near;
    camera.far = shot.far;
    camera.up.set(0, 1, 0);
    camera.position
      .copy(shot.toCamera)
      .applyAxisAngle(camera.up, THREE.MathUtils.degToRad(state.turnDeg))
      .multiplyScalar(shot.distance)
      .add(shot.target);
    controls.target.copy(shot.target);
    Object.assign(controls, dragLimits(station, state.shape, shot.elevation));
    controls.update();

    const [azimuth, elevation] = station.sun;
    shared.sunDirection.value.copy(skyDirection(azimuth, elevation));
    const reach = station.shadowR ?? shot.radius * SHADOW.margin;
    sunlight.target.position.copy(shot.target);
    sunlight.position
      .copy(shot.target)
      .addScaledVector(
        shared.sunDirection.value,
        reach * (station.ground ? SHADOW.groundSunDistance : SHADOW.sunDistance)
      );
    const { shadow } = sunlight;
    const size = SHADOW.size[state.shape];
    if (shadow.mapSize.x !== size) {
      shadow.mapSize.setScalar(size);
      shadow.map?.dispose();
      shadow.map = null;
    }
    shadow.normalBias = (SHADOW.normalBias * reach) / size;
    Object.assign(shadow.camera, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: SHADOW.near,
      far: reach * (station.ground ? SHADOW.groundFar : SHADOW.far),
    });
    shadow.camera.updateProjectionMatrix();
    const [across, up, toward] = /** @type {[number, number, number]} */ (
      LIGHT.fillPosition
    );
    fill.position.set(
      -Math.sin(THREE.MathUtils.degToRad(azimuth)) * across,
      up,
      toward
    );
    state.shadowsDirty = true;
  }

  /** Fits the buffers and the camera to the layout. Draws nothing. */
  function fit() {
    if (!layout || !model || !shot) return;
    const { width, height, square } = layout;
    if (!width || !height || !square.side) return;
    const ratio =
      settings.resolution *
      Math.min(
        window.devicePixelRatio,
        settings.pixelRatio,
        STATION_3D_CONFIG.maxPixelRatio[state.shape],
        Math.sqrt(STATION_3D_CONFIG.maxPixels / (width * height))
      );
    shared.dpr.value = ratio;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
    const { x, y } = viewOffset(shot, model.station, state.shape, square);
    camera.setViewOffset(square.side, square.side, x, y, width, height);
  }

  function animate() {
    if (!model) return;
    pose(model, {
      time: state.time,
      calm: isReducedMotion(),
      small: settings.small,
      shared,
      sunlight,
      sky,
    });
  }

  function render() {
    if (!state.ready || !layout?.width || !layout.height) return;
    const { shadows } = settings;
    const { slowSeconds } = SHADOW;
    if (
      shadows === 'live' ||
      state.shadowsDirty ||
      (shadows === 'slow' && state.time - state.lastShadow > slowSeconds)
    ) {
      renderer.shadowMap.needsUpdate = true;
      state.shadowsDirty = false;
      state.lastShadow = state.time;
    }
    sky.follow(camera);
    renderer.info.reset();
    composer.render();
  }

  /** @param {number} now */
  function tick(now) {
    if (!state.ready) return;
    const elapsed = lastFrameAt === null ? 0 : now - lastFrameAt;
    lastFrameAt = now;
    if (!isReducedMotion())
      state.time += Math.min(elapsed / MS_PER_SECOND, MOTION.maxStepSeconds);
    try {
      animate();
      controls.update();
      render();
    } catch (error) {
      fail(new Error('A frame could not be drawn', { cause: error }));
      return;
    }
    onFrame?.(now);
  }

  /** @param {boolean} on */
  function setDrawing(on) {
    state.drawing = on;
    lastFrameAt = null;
    renderer.setAnimationLoop(on ? tick : null);
  }

  /**
   * Compiles what the scene holds now, a task at a time, then draws a frame.
   * @param {AbortSignal} signal
   * @throws With the graphics driver's reason, when it rejected a shader
   */
  async function prepare(signal) {
    rejection = null;
    try {
      await compileAndDraw(signal);
    } catch (error) {
      // What found the rejected shader knows only its name
      throw lost ?? rejection ?? error;
    }
  }

  /** @param {AbortSignal} signal */
  async function compileAndDraw(signal) {
    const orStop = () => {
      if (signal.aborted) throw new Superseded();
      if (lost) throw lost;
      if (rejection) throw rejection;
    };
    orStop();
    if (!canPrepare(renderer))
      throw new Error('This browser can not compile shaders in the background');
    await compilePasses(
      renderer,
      [
        bloom.materialHighPassFilter,
        ...bloom.separableBlurMaterials,
        bloom.compositeMaterial,
        bloom.blendMaterial,
        finalPass.material,
      ],
      camera,
      signal
    );
    orStop();
    if (!galaxy) {
      const painted = await paintGalaxy(renderer, camera, signal);
      try {
        orStop();
      } catch (error) {
        painted.dispose();
        throw error;
      }
      galaxy = painted;
      scene.background = galaxy.texture;
    }
    await compile(renderer, scene, camera, signal);
    orStop();
    await warmUp(renderer, scene, camera, targetOptions(), signal);
    orStop();
    state.ready = true;
    state.shadowsDirty = true;
    animate();
    render();
    await settled(renderer);
    orStop();
  }

  /** Takes over from whatever load or change was still going. */
  function begin() {
    work?.abort();
    work = new AbortController();
    if (state.disposed) work.abort();
    return work.signal;
  }

  /**
   * Runs work that a newer call may replace. Resolves to whether it finished.
   * @param {(signal: AbortSignal) => Promise<void>} job
   */
  async function replaceable(job) {
    const signal = begin();
    try {
      await job(signal);
      return true;
    } catch (error) {
      // Whatever went wrong after that, nobody is waiting for it
      if (signal.aborted) return false;
      state.ready = false;
      throw error;
    }
  }

  /** Waits for the load that is going, and for any that took its place. */
  async function untilLoaded() {
    if (!loadEnding) return;
    await loadEnding;
    await untilLoaded();
  }

  function dropModel() {
    if (!model) return;
    scene.remove(model.root);
    model.dispose();
    model = null;
    shot = null;
  }

  return {
    canvas,
    // For the viewer in scripts/stations, which measures and picks them apart
    parts: {
      renderer,
      scene,
      camera,
      controls,
      sky,
      bloom,
      state,
      settings,
      get model() {
        return model;
      },
    },
    render,
    tick,
    animate,
    setDrawing,

    /**
     * Shows a station. Resolves once a frame of it has been drawn, to true, or
     * to false if the scene was disposed or asked for another one meanwhile.
     * @param {number} id
     * @returns {Promise<boolean>}
     * @throws When it can't load, or the graphics driver turns a shader down
     */
    load(id) {
      const loaded = replaceable(async (signal) => {
        const next = await loadModel(id, signal);
        if (signal.aborted) {
          next.dispose();
          throw new Superseded();
        }
        // Only one station is in the graphics memory at a time
        state.ready = false;
        dropModel();
        model = next;
        scene.add(model.root);
        showSmall();
        light();
        aim();
        animate();
        fit();
        await prepare(signal);
      });
      const ended = () => {
        if (loadEnding === mine) loadEnding = null;
      };
      const mine = loaded.then(ended, ended);
      loadEnding = mine;
      return loaded;
    },

    /** @param {Layout} next */
    resize(next) {
      layout = next;
      fit();
      // Resizing cleared the canvas, so draw now
      render();
    },

    /** @param {FrameShape} next */
    setShape(next) {
      state.shape = next;
      aim();
      fit();
      render();
    },

    /**
     * Turning the shadows on or off rebuilds every lit shader, so nothing is
     * drawn until that is done. Resolves as load() does.
     * @param {Partial<Quality>} change
     * @returns {Promise<boolean>}
     */
    async setQuality(change) {
      // Compiling again would take the place of a load that is going, and
      // its station would never show. With none, the change is made at once.
      if (loadEnding) await untilLoaded();
      if (state.disposed) return false;
      const before = { ...settings };
      Object.assign(settings, change);
      bloom.enabled = settings.glow;
      if (settings.samples !== before.samples) {
        composer.renderTarget1.dispose();
        composer.renderTarget2.dispose();
        // The passes are kept, or their shaders would compile again
        composer = createComposer();
      }
      showSmall();
      const lit = settings.shadows !== 'off';
      state.shadowsDirty = true;
      if (lit === renderer.shadowMap.enabled || !model) {
        renderer.shadowMap.enabled = lit;
        sunlight.castShadow = lit;
        fit();
        render();
        return true;
      }
      state.ready = false;
      renderer.shadowMap.enabled = lit;
      sunlight.castShadow = lit;
      return replaceable(async (signal) => {
        fit();
        await prepare(signal);
      });
    },

    dispose() {
      if (state.disposed) return;
      state.disposed = true;
      state.ready = false;
      work?.abort();
      setDrawing(false);
      canvas.removeEventListener('webglcontextlost', handleLost);
      controls.dispose();
      dropModel();
      sky.dispose();
      galaxy?.dispose();
      sunlight.dispose();
      for (const loading of tiles.values())
        loading.then(
          (texture) => texture.dispose(),
          () => {}
        );
      bloom.dispose();
      finalPass.dispose();
      composer.dispose();
      renderer.dispose();
      // dispose() keeps the context, and the browser allows only so many
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
/** @typedef {ReturnType<typeof createStationScene>} StationScene */
