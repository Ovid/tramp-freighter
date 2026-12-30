/**
 * @fileoverview Shapes and lights the beams between linked regions and files
 * on the code sphere. matrix-scene.js decides which to draw, and frees them.
 */

import * as THREE from 'three';

import { MATRIX_CONFIG } from '@game/render-config.js';

/**
 * Light that fades from one colour to the other along the beam.
 * @param {number} from
 * @param {number} [to]
 */
export const createBeamMaterial = (from, to = from) =>
  new THREE.ShaderMaterial({
    uniforms: {
      from: { value: new THREE.Color(from) },
      to: { value: new THREE.Color(to) },
      opacity: { value: MATRIX_CONFIG.laneOpacity },
    },
    // The normal and the way to the eye are both in the camera's space
    vertexShader: `
  varying float along;
  varying vec3 facing;
  varying vec3 toEye;
  void main() {
    along = uv.x;
    facing = normalMatrix * normal;
    vec4 place = modelViewMatrix * vec4(position, 1.0);
    toEye = -place.xyz;
    gl_Position = projectionMatrix * place;
  }
`,
    // Brightest where the surface faces the eye, so a beam has no hard edge
    fragmentShader: `
  uniform vec3 from;
  uniform vec3 to;
  uniform float opacity;
  varying float along;
  varying vec3 facing;
  varying vec3 toEye;
  void main() {
    float core = abs(dot(normalize(facing), normalize(toEye)));
    gl_FragColor = vec4(mix(from, to, along), opacity * core * core);
    #include <colorspace_fragment>
  }
`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

/** The rain's glyphs in white on black. */
export function createGlyphSheet() {
  const { firstGlyph, glyphCount } = MATRIX_CONFIG.rain;
  const { sheetColumns, cellPx, fontPx, glowPx } = MATRIX_CONFIG.code;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = sheetColumns * cellPx;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.shadowColor = 'white';
    ctx.shadowBlur = glowPx;
    ctx.font = `bold ${fontPx}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < glyphCount; i += 1) {
      ctx.fillText(
        String.fromCharCode(firstGlyph + i),
        ((i % sheetColumns) + 1 / 2) * cellPx,
        (Math.floor(i / sheetColumns) + 1 / 2) * cellPx
      );
    }
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Glyphs that run along a beam: a bright head, and a tail that fades.
 * @param {object} options
 * @param {{time: THREE.IUniform<number>, viewPx: THREE.IUniform<number>,
 *   sheet: THREE.IUniform<THREE.Texture>}} options.shared - The scene updates
 *   these for every beam at once. viewPx is the height of the view in the
 *   screen's own pixels.
 * @param {number} options.size - Height of a glyph
 * @param {number} options.color
 */
export const createCodeMaterial = ({ shared, size, color }) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      size: { value: size },
      color: { value: new THREE.Color(color) },
      columns: { value: MATRIX_CONFIG.code.sheetColumns },
      glyphs: { value: MATRIX_CONFIG.rain.glyphCount },
    },
    vertexShader: `
      attribute float run; // distance along the beam, from its own start
      attribute float along; // from 0 to 1
      uniform float time;
      uniform float viewPx;
      uniform float size;
      uniform float columns;
      uniform float glyphs;
      varying float light;
      varying float head;
      varying vec2 cell;
      float random(vec2 seed) {
        return fract(sin(dot(seed, vec2(12.9898, 78.233))) * 43758.5453);
      }
      void main() {
        // 0 at the head of a stream, 1 where the next begins
        float behind = fract((time * 45.0 - run) / 170.0);
        light = exp(-behind * 2.8);
        head = 1.0 - smoothstep(0.0, 0.06, behind);
        // Beams meet at their ends, where this many glyphs would be a blot
        light *= smoothstep(0.0, 0.1, along);
        light *= 1.0 - smoothstep(0.9, 1.0, along);
        float turn = random(vec2(run, 1.0));
        float glyph = floor(
          random(vec2(run, floor(time * (0.5 + turn * 3.0) + turn))) * glyphs
        );
        cell = vec2(mod(glyph, columns), floor(glyph / columns));
        vec4 place = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * place;
        gl_PointSize = size * projectionMatrix[1][1] * viewPx * 0.5 / -place.z;
      }
    `,
    fragmentShader: `
      uniform sampler2D sheet;
      uniform vec3 color;
      uniform float columns;
      varying float light;
      varying float head;
      varying vec2 cell;
      void main() {
        // Mirrored, as they are in the film
        vec2 at = cell + vec2(1.0 - gl_PointCoord.x, gl_PointCoord.y);
        float ink = texture2D(sheet, vec2(at.x, columns - at.y) / columns).r;
        gl_FragColor = vec4(mix(color, vec3(1.0), head), ink * light);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

/**
 * Where the glyphs of a beam sit.
 * @param {THREE.Curve<THREE.Vector3>} curve
 * @param {number} length - Of the beam as it will be drawn
 * @param {number} size - Height of a glyph
 * @param {number} index - A different one for each beam
 */
export function createCodeShape(curve, length, size, index) {
  const count = Math.max(
    Math.floor(length / (size * MATRIX_CONFIG.code.spacing)),
    1
  );
  const alongs = Array.from({ length: count + 1 }, (_, i) => i / count);
  const shape = new THREE.BufferGeometry().setFromPoints(
    alongs.map((along) => curve.getPointAt(along))
  );
  shape.setAttribute('along', new THREE.Float32BufferAttribute(alongs, 1));
  shape.setAttribute(
    'run',
    new THREE.Float32BufferAttribute(
      alongs.map(
        (along) => along * length + index * MATRIX_CONFIG.code.stagger
      ),
      1
    )
  );
  return shape;
}

/**
 * An arc between two places on the sphere. Straight beams look like the star
 * map's wormholes, which these are not.
 * @param {THREE.Vector3} from
 * @param {THREE.Vector3} to
 */
export const createArc = (from, to) =>
  new THREE.QuadraticBezierCurve3(
    from,
    new THREE.Vector3()
      .addVectors(from, to)
      .multiplyScalar(MATRIX_CONFIG.arcPull / 2),
    to
  );
