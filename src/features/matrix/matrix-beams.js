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
    #include <encodings_fragment>
  }
`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

/**
 * An arc between two places on the sphere. Straight beams look like the star
 * map's wormholes, which these are not.
 * @param {THREE.Vector3} from
 * @param {THREE.Vector3} to
 * @param {number} radius - Half the beam's thickness
 */
export const createArc = (from, to, radius) =>
  new THREE.TubeGeometry(
    new THREE.QuadraticBezierCurve3(
      from,
      new THREE.Vector3()
        .addVectors(from, to)
        .multiplyScalar(MATRIX_CONFIG.arcPull / 2),
      to
    ),
    MATRIX_CONFIG.arcSegments,
    radius,
    MATRIX_CONFIG.laneSides
  );
