/** @fileoverview Makes a first visit happen again: ?fresh=1 measures the freeze that a cached shader hides. */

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
