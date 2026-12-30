/**
 * @fileoverview Compiles a scene's shaders in the background, before anything
 * is drawn with them, so that the page doesn't freeze.
 */

import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  Scene,
  WebGLRenderTarget,
} from 'three';

import { STATION_3D_CONFIG, VECTOR3_COMPONENTS } from '@game/render-config.js';

/** @typedef {import('three').WebGLRenderer} WebGLRenderer */
/** @typedef {import('three').Camera} Camera */

/**
 * Ends the task, so that the browser can draw the page and answer a finger. A
 * timer, because hidden tabs stop animation frames.
 * @param {number} [ms]
 * @returns {Promise<void>}
 */
export const breathe = (ms) =>
  new Promise((done) => {
    setTimeout(done, ms);
  });

/**
 * Waits, without blocking, until the graphics process has done everything asked
 * of it. The next question to it would block for that long.
 * @param {WebGLRenderer} renderer
 */
export async function settled(renderer) {
  const gl = /** @type {WebGL2RenderingContext} */ (renderer.getContext());
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (fence) {
    // A lost context would never signal it
    while (
      !gl.isContextLost() &&
      gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED
    ) {
      await breathe(STATION_3D_CONFIG.fencePollMs);
    }
    gl.deleteSync(fence);
  }
  await breathe();
}

/**
 * Has Three.js check for errors now, while nothing waits for it. Left until the
 * first draw, it blocks for 300 to 400 ms.
 * @param {WebGLRenderer} renderer
 * @throws When a shader was rejected, now or for an earlier station. Three.js
 *   reports it only once, and the shaders of the passes and the sky outlive
 *   the station.
 */
function checkAll(renderer) {
  for (const program of renderer.info.programs ?? []) {
    // The types leave out some of what Three.js keeps of a program
    const known =
      /** @type {typeof program & {isReady: () => boolean, diagnostics?: {runnable: boolean}}} */ (
        program
      );
    // One that is still linking belongs to a job that gave way, and checking it
    // would block
    if (!known.isReady()) continue;
    known.getUniforms();
    if (known.diagnostics?.runnable === false)
      throw new Error(`The shader ${program.name} was rejected`);
  }
}

/**
 * Without this, compileAsync() returns before the shaders are ready, and the
 * first draw freezes after all.
 * @param {WebGLRenderer} renderer
 */
export const canPrepare = (renderer) =>
  renderer.extensions.has('KHR_parallel_shader_compile');

/**
 * Calls back with the name and the fault of each shader that the graphics
 * driver turns down.
 * @param {WebGLRenderer} renderer
 * @param {(name: string, why: string) => void} tell
 */
export function onRejected(renderer, tell) {
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    const source = gl.getShaderSource(fragment) ?? '';
    const name =
      /#define SHADER_NAME (.*)/.exec(source)?.[1] ??
      /#define SHADER_TYPE (.*)/.exec(source)?.[1] ??
      'unnamed';
    const why = [
      gl.getProgramInfoLog(program),
      gl.getShaderInfoLog(vertex),
      gl.getShaderInfoLog(fragment),
    ];
    tell(name, why.filter(Boolean).join('\n').trim());
  };
}

/**
 * Compiles everything in the scene, whether or not it is visible, so take out
 * what won't be drawn.
 * @param {WebGLRenderer} renderer
 * @param {import('three').Object3D} scene
 * @param {Camera} camera
 * @param {AbortSignal} signal - Aborted when a newer load has taken over. Its
 *   shaders may still be linking, and checking them now would block.
 */
export async function compile(renderer, scene, camera, signal) {
  const canvas = renderer.domElement;
  let stop = () => {};
  // compileAsync() waits for ever for the shaders of a lost context
  const lost = new Promise((_, reject) => {
    stop = () => reject(new Error('The browser lost the WebGL context'));
  });
  canvas.addEventListener('webglcontextlost', stop);
  try {
    await Promise.race([renderer.compileAsync(scene, camera), lost]);
  } finally {
    canvas.removeEventListener('webglcontextlost', stop);
  }
  if (signal.aborted) return;
  checkAll(renderer);
  await breathe();
}

/**
 * For the passes that draw over the whole picture. They use a shape without
 * normals, and one with normals would need other shaders.
 * @param {WebGLRenderer} renderer
 * @param {import('three').Material[]} materials
 * @param {Camera} camera
 * @param {AbortSignal} signal
 */
export async function compilePasses(renderer, materials, camera, signal) {
  const shape = new BufferGeometry();
  shape.setAttribute(
    'position',
    new BufferAttribute(
      new Float32Array(VECTOR3_COMPONENTS ** 2),
      VECTOR3_COMPONENTS
    )
  );
  shape.setAttribute(
    'uv',
    new BufferAttribute(new Float32Array(2 * VECTOR3_COMPONENTS), 2)
  );
  const quads = new Scene();
  for (const material of materials) quads.add(new Mesh(shape, material));
  await compile(renderer, quads, camera, signal);
  shape.dispose();
}

/**
 * Draws once, out of sight, what compileAsync() can't reach: first the shadows,
 * then the sky behind everything.
 * @param {WebGLRenderer} renderer
 * @param {Scene} scene
 * @param {Camera} camera
 * @param {import('three').RenderTargetOptions} like - The options of the target
 *   that the scene is really drawn to, because drivers prepare for each kind of
 *   target apart
 * @param {AbortSignal} signal
 */
export async function warmUp(renderer, scene, camera, like, signal) {
  const target = new WebGLRenderTarget(1, 1, like);
  const behind = new Scene();
  const { background } = scene;
  behind.background = background;
  /** @param {Scene} what */
  const draw = (what) => {
    renderer.setRenderTarget(target);
    renderer.render(what, camera);
    renderer.setRenderTarget(null);
  };
  scene.background = null;
  renderer.shadowMap.needsUpdate = true;
  try {
    try {
      draw(scene);
    } finally {
      scene.background = background;
    }
    await settled(renderer);
    if (signal.aborted) return;
    draw(behind);
    await settled(renderer);
    if (signal.aborted) return;
    checkAll(renderer);
  } finally {
    target.dispose();
  }
}
