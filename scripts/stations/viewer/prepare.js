/** @fileoverview Compiles a scene's shaders in the background, before anything is drawn with them, so that the page doesn't freeze. */
import * as THREE from 'three';

/** Ends the task, so that the browser can draw the page and answer a finger. A timer, because hidden tabs stop animation frames */
const breathe = () => new Promise((done) => setTimeout(done));

/** Waits, without blocking, until the graphics process has done everything asked of it. The next question to it would block for that long */
async function settled(renderer) {
  const gl = renderer.getContext(),
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  // A lost context makes no fence, and would never signal one
  while (
    fence &&
    !gl.isContextLost() &&
    gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED
  )
    await new Promise((done) => setTimeout(done, 10));
  gl.deleteSync(fence);
  await breathe();
}

/** Has three.js's error check run now, while nothing waits for it. Left until the first draw, it blocks for 300 to 400 ms */
const checkAll = (renderer) =>
  renderer.info.programs.forEach((p) => p.getUniforms());

/** Without this, compileAsync() returns before the shaders are ready, and the first draw freezes after all */
export const canPrepare = (renderer) =>
  renderer.extensions.has('KHR_parallel_shader_compile');

/** Calls back with the name and the fault of each shader that the graphics driver turns down. */
export function onRejected(renderer, tell) {
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    const source = gl.getShaderSource(fragment) ?? '',
      name =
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

/** Compiles everything in the scene, whether or not it is visible, so take out what won't be drawn. */
export async function compile(renderer, scene, camera) {
  await renderer.compileAsync(scene, camera);
  checkAll(renderer);
  await breathe();
}

/** For the passes that draw over the whole picture. They use a shape without normals, and one with normals would need other shaders. */
export async function compilePasses(renderer, materials, camera) {
  const shape = new THREE.BufferGeometry(),
    quads = new THREE.Scene();
  for (const [name, size] of [
    ['position', 3],
    ['uv', 2],
  ])
    shape.setAttribute(
      name,
      new THREE.BufferAttribute(new Float32Array(3 * size), size)
    );
  for (const m of materials) quads.add(new THREE.Mesh(shape, m));
  await compile(renderer, quads, camera);
  shape.dispose();
}

/**
 * Draws once, out of sight, what compileAsync() can't reach: first the shadows, then the sky behind everything.
 * `like` holds the options of the target that the scene is really drawn to, because drivers prepare for each kind of target apart.
 */
export async function warmUp(renderer, scene, camera, like) {
  const target = new THREE.WebGLRenderTarget(1, 1, like),
    behind = new THREE.Scene(),
    draw = async (what) => {
      renderer.setRenderTarget(target);
      renderer.render(what, camera);
      renderer.setRenderTarget(null);
      await settled(renderer);
      checkAll(renderer);
    };
  behind.background = scene.background;
  scene.background = null;
  renderer.shadowMap.needsUpdate = true;
  try {
    const first = draw(scene); // draws before it waits, so the background is back before anyone can miss it
    scene.background = behind.background;
    await first;
    await draw(behind);
  } finally {
    scene.background = behind.background;
    target.dispose();
  }
}

/** Makes every shader new to the browser and the graphics driver. Both keep the ones they have seen, which hides the freeze of a first visit. */
export function neverSeen(renderer) {
  const gl = renderer.getContext(),
    send = gl.shaderSource.bind(gl),
    // Far too small to see. It has to reach the output, or the compiler drops it and finds the old shader
    grain = (1e-9 * (1 + Math.random())).toExponential(12);
  gl.shaderSource = (shader, source) => {
    const out = /gl_Position\s*=/.test(source)
      ? 'gl_Position.x'
      : /pc_fragColor/.test(source)
        ? 'pc_fragColor.r'
        : null;
    send(
      shader,
      out
        ? `${source.replace(/void\s+main\s*\(\s*(void)?\s*\)/, 'void seen()')}\nvoid main() { seen(); ${out} += ${grain}; }`
        : source
    );
  };
}
