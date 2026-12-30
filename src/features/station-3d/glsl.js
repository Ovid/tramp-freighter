/** @fileoverview Small helpers for writing and patching shader code. */

/**
 * Writes a number the way a shader needs it: a whole number without a point
 * would be an integer there.
 * @param {number} value
 */
export const float = (value) =>
  Number.isInteger(value) ? `${value}.` : String(value);

/**
 * Changes a line of Three.js's own shaders, and stops if a new version has
 * rewritten it.
 * @param {string} shader
 * @param {string | RegExp} from
 * @param {string | ((match: string) => string)} to
 */
export function swap(shader, from, to) {
  const swapped = shader.replace(
    from,
    // A function, so that a $ in the new text isn't read as a pattern
    (match) => (typeof to === 'function' ? to(match) : to)
  );
  if (swapped === shader) throw new Error(`Three.js no longer has: ${from}`);
  return swapped;
}

// Cloud-like noise: hash is random per point, vnoise is smooth, and fbm adds
// five sizes of it
export const NOISE = `
  float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;

/** For anything placed in the scene that only needs its own corners. */
export const PLAIN_VERTEX =
  'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
