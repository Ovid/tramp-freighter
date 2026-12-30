/**
 * @fileoverview What a 3D station's parts are made of. Three.js's own lit
 * material, patched to lay on the shared textures, and a few drawn from
 * nothing: windows, glass, and signs.
 */

import * as THREE from 'three';

import { STATION_3D_CONFIG } from '@game/render-config.js';

import { float, swap } from './glsl.js';

/** @typedef {import('./station-model.js').StationHeader} StationHeader */

/**
 * @typedef {object} MaterialKind
 * @property {number} rough
 * @property {number} metal
 * @property {number} [bump]
 * @property {string} [tile]
 * @property {number} [scale]
 * @property {number} [relief]
 * @property {number} [tileMix]
 * @property {number} [emit]
 * @property {boolean} [dusty] - Scatters light like the ground of a moon
 * @property {string} [lit] - 'axle' for land inside a drum
 * @property {boolean} [double] - Seen from both sides
 */

/** Values that the scene changes while it draws, shared by every material. */
export function createSharedUniforms() {
  return {
    lamp: { value: new THREE.Color() },
    axisLight: { value: new THREE.Color(0, 0, 0) },
    // A slow swell and fade in whatever glows, for a furnace or a beacon
    breath: { value: 1 },
    signTime: { value: 0 },
    sunDirection: { value: new THREE.Vector3() },
    sunColor: { value: new THREE.Color() },
    dpr: { value: 1 },
  };
}
/** @typedef {ReturnType<typeof createSharedUniforms>} SharedUniforms */

const { materials: MATERIALS } = STATION_3D_CONFIG;
/** @type {Record<string, MaterialKind>} */
const KINDS = MATERIALS.kinds;

/** @param {string} kind @param {StationHeader} station */
function describeKind(kind, station) {
  const known = KINDS[kind];
  if (!known) throw new Error(`No material is called ${kind}`);
  /** @type {MaterialKind & typeof MATERIALS.base} */
  const described = { ...MATERIALS.base, ...known, ...station.mats?.[kind] };
  return described;
}

/**
 * The shared texture that a kind of material shows, or null if it has none.
 * @param {string} kind
 * @param {StationHeader} station
 */
export const tileFor = (kind, station) =>
  kind in DRAWN ? null : describeKind(kind, station).tile;

// Every lamp was placed with lights that fade evenly to nothing at their reach,
// as in the Three.js the stations were built with
const lightsWithOldFalloff = () =>
  swap(
    THREE.ShaderChunk.lights_pars_begin,
    /float distanceFalloff = [^]*?return distanceFalloff;/,
    'return pow(saturate(1. - lightDistance / cutoffDistance), decayExponent);'
  );

/**
 * Three.js now takes the light that a surface reflects as shine out of its own
 * color. The patches below remove most of the shine, so that light would be
 * lost, and the ground would turn dark and gray.
 * @param {boolean | undefined} dusty
 */
function physicalLight(dusty) {
  let shader = THREE.ShaderChunk.lights_physical_pars_fragment;
  for (const [lit, less] of /** @type {const} */ ([
    ['irradiance * diffuseBRDF', ' * ( 1.0 - F )'],
    [
      'irradiance * BRDF_Lambert( material.diffuseContribution )',
      ' * ( 1.0 - singleScattering - multiScattering )',
    ],
  ])) {
    shader = swap(shader, lit + less, lit);
  }
  if (!dusty) return shader;
  // Dust scatters light back out of its gaps, so a low sun still lights flat
  // ground (the Lommel-Seeliger law). Plain shading would leave it black
  return swap(
    shader,
    /float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);/,
    (match) =>
      `${match} dotNL *= 1.5 / (dotNL + saturate(dot(geometryNormal, geometryViewDir)) + .28);`
  );
}

/**
 * @param {string} kind
 * @param {StationHeader} station
 * @param {THREE.Texture} map - The station's own texture
 * @param {THREE.Texture} tile
 * @param {SharedUniforms} shared
 */
function createSurface(kind, station, map, tile, shared) {
  const look = describeKind(kind, station);
  const axleLit = look.lit === 'axle';
  const isLand = kind === 'land';
  const material = new THREE.MeshStandardMaterial({
    name: kind,
    map,
    roughness: look.rough,
    metalness: look.metal,
    side: isLand || look.double ? THREE.DoubleSide : THREE.FrontSide,
    // As for a one-sided skin, or lit faces would shadow themselves
    shadowSide: look.double ? THREE.BackSide : null,
  });
  material.customProgramCacheKey = () => `${kind}${station.id}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      tile: { value: tile },
      tileSize: { value: look.scale * station.tile },
      relief: { value: look.relief * look.bump },
      axisLight: shared.axisLight,
      breath: shared.breath,
    });
    shader.vertexShader =
      'attribute float seed; varying vec3 vP, vG, vAx; varying vec3 vN3;\n' +
      swap(
        shader.vertexShader,
        '#include <begin_vertex>',
        `#include <begin_vertex>
      vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vP = position * sc + seed * vec3(3.17, 5.71, 7.33); vN3 = normal;
      vG = (instanceMatrix * vec4(position, 1.)).xyz; vAx = normalMatrix * vec3(0., 1., 0.);`
      );
    // The tile is laid on from the side each surface faces, in the part's own axes, and shifted from copy to copy so that copies don't match
    const textured = `vec3 tw = pow(abs(normalize(vN3)), vec3(6.)); tw /= tw.x + tw.y + tw.z; vec3 tp = vP / tileSize;
        vec3 tl = texture2D(tile, tp.yz).rgb * tw.x + texture2D(tile, tp.xz).rgb * tw.y + texture2D(tile, tp.xy).rgb * tw.z;
        ${look.dusty ? 'tl *= mix(vec3(1.), texture2D(tile, tp.zx * .23 + tp.yy * .11).rgb * 1.3, .6);' : ''}
        diffuseColor.rgb *= mix(vec3(1.), tl * 1.12, ${float(look.tileMix)}); gHeight = dot(tl, vec3(.333));`;
    /** @type {Array<[string, string]>} */
    const patches = [
      ['#include <lights_pars_begin>', lightsWithOldFalloff()],
      ['#include <lights_physical_pars_fragment>', physicalLight(look.dusty)],
      [
        '#include <map_fragment>',
        `#include <map_fragment>
        ${isLand ? 'gHeight = 0.;' : textured}`,
      ],
      [
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        { vec2 dh = vec2(dFdx(gHeight), dFdy(gHeight)) * relief * tileSize * (1. - smoothstep(.6, 1.5, max(length(dFdx(vP)), length(dFdy(vP))) / tileSize * 1024.)); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
          normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`,
      ],
      [
        '#include <lights_fragment_end>',
        // A flat that catches the sun must not wash out the picture
        `#include <lights_fragment_end>
        reflectedLight.indirectSpecular = vec3(0.); // the sky's glint, which grays the ground
        ${look.dusty ? 'reflectedLight.directSpecular = vec3(0.);' : 'reflectedLight.directSpecular *= min(1., .35 / max(.001, max(reflectedLight.directSpecular.r, max(reflectedLight.directSpecular.g, reflectedLight.directSpecular.b))));'}`,
      ],
      [
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        ${axleLit ? `{ vec3 n = normalize(vN3g), a = -normalize(vec3(vG.x, 0., vG.z)); totalEmissiveRadiance += diffuseColor.rgb * axisLight * (.30 + .70 * max(0., dot(n, a) * .5 + .5)); }` : ''}
        ${look.emit ? `totalEmissiveRadiance += diffuseColor.rgb * breath * ${float(look.emit)};` : ''}`,
      ],
    ];
    let { fragmentShader } = shader;
    for (const [from, to] of patches)
      fragmentShader = swap(fragmentShader, from, to);
    shader.fragmentShader =
      'uniform sampler2D tile; uniform float tileSize, relief; uniform float breath; uniform vec3 axisLight; varying vec3 vP, vG, vAx, vN3; float gHeight;\n' +
      fragmentShader;
    if (!axleLit) return;
    // Land inside a drum is lit from the axle, whichever way it has turned
    shader.vertexShader =
      'varying vec3 vN3g;\n' +
      swap(
        shader.vertexShader,
        'vAx =',
        'vN3g = mat3(instanceMatrix) * normal; vAx ='
      );
    shader.fragmentShader = `varying vec3 vN3g;\n${shader.fragmentShader}`;
  };
  return material;
}

/**
 * Windows are drawn, not built: each strip is one rectangle, and the shader
 * fills it with rooms. Averaging over a pixel's width stops them from
 * shimmering.
 * @param {StationHeader} station
 * @param {SharedUniforms} shared
 */
const createWindows = (station, shared) =>
  new THREE.ShaderMaterial({
    name: 'window',
    uniforms: {
      lamp: shared.lamp,
      pitch: { value: new THREE.Vector2().fromArray(station.pitch) },
      dark: { value: station.dark },
      bay: { value: station.bay },
      power: { value: station.glow },
      back: {
        value: new THREE.Color(
          station.back ?? MATERIALS.windowBack
        ).convertSRGBToLinear(),
      },
    },
    vertexShader: `attribute float seed; varying vec2 vW; varying float vS, vFace; varying vec3 vT; void main(){ vW = vec2(length(instanceMatrix[2].xyz) * position.z, length(instanceMatrix[1].xyz) * position.y); vW += .5 * vec2(length(instanceMatrix[2].xyz), length(instanceMatrix[1].xyz));
    vS = seed; vT = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 lamp, back; uniform vec2 pitch; uniform float dark, bay, power; varying vec2 vW; varying float vS; varying vec3 vT;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float I(float x, float d){ return floor(x) * d + min(fract(x), d); } float pulse(float x, float d, float w){ w = max(w, 1e-4); return (I(x + w * .5, d) - I(x - w * .5, d)) / w; }
    void main(){ vec2 c = vW / pitch, w = fwidth(c); vec2 id = floor(c) + floor(vS * 997.); float near = 1. - smoothstep(.35, 1.1, max(w.x, w.y));
      float r = h2(id), room = h2(id + 7.7), group = h2(vec2(floor(c.x / bay), floor(c.y)) + floor(vS * 313.));
      float cut = dark < .409 ? sqrt(.495 * dark) : dark < .591 ? .55 * dark + .225 : 1. - sqrt(.495 * (1. - dark)); // a mix of two random numbers isn't evenly spread, so this turns the share into the value that cuts off that share
      float lit = step(cut, mix(group, r, .45)), one = lit * (.55 + .75 * room), mean = (1. - dark) * .92;
      float m = pulse(c.x - .22, .56, w.x) * pulse(c.y - .30, .40, w.y) * mix(1., pulse(c.x / bay + .22 / bay, 1. - .56 / bay, w.x / bay), .85);
      vec3 warm = pow(lamp, vec3(1.9)), col = mix(warm, warm * vec3(1.06, .84, .6), step(.72, room) * near); gl_FragColor = vec4(vT * (back + col * power * m * mix(mean, one, near)), 1.); }`,
  });

/**
 * @param {StationHeader} _station
 * @param {SharedUniforms} shared
 */
const createGlass = (_station, shared) =>
  new THREE.ShaderMaterial({
    name: 'glass',
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      tint: { value: new THREE.Color(MATERIALS.glassTint) },
      sunDir: shared.sunDirection,
      sunCol: shared.sunColor,
    },
    vertexShader:
      'varying vec3 n, w; void main(){ mat4 m = modelMatrix * instanceMatrix; n = normalize(mat3(m) * normal); vec4 p = m * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader:
      'uniform vec3 tint, sunDir, sunCol; varying vec3 n, w; void main(){ vec3 v = normalize(cameraPosition - w), k = normalize(n) * sign(dot(n, v)); float f = pow(1. - max(0., dot(k, v)), 4.), s = pow(max(0., dot(reflect(-v, k), sunDir)), 60.); gl_FragColor = vec4(mix(tint * .02, tint * .10, f) + sunCol * s * .12, .03 + .22 * f); }',
  });

/**
 * @param {StationHeader} _station
 * @param {SharedUniforms} shared
 */
const createSign = (_station, shared) =>
  new THREE.ShaderMaterial({
    name: 'sign',
    uniforms: { time: shared.signTime },
    vertexShader:
      'attribute float seed; varying vec2 u; varying vec3 c; varying float s; void main(){ u = uv; c = instanceColor; s = seed; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float time; varying vec2 u; varying vec3 c; varying float s; float h(vec2 p){ return fract(sin(dot(p, vec2(12.7, 78.2))) * 43758.5); }
    float grid(float t){ vec2 g = u * vec2(6., 4.), i = floor(g); float a = step(.42, h(floor(i / vec2(2., 1.)) + s * 91. + t * 17.)) * step(.12, h(i + s * 37. + t * 5.)); return a; }
    void main(){ float t = s < .1 ? time : 0., k = floor(t), a = mix(grid(k), grid(k + 1.), smoothstep(.75, 1., fract(t))); vec2 e = min(u, 1. - u) * vec2(6., 4.); float in_ = smoothstep(.18, .26, min(e.x, e.y)); gl_FragColor = vec4(c * in_ * mix(.10, 1.7, a), 1.); }`,
  });

/**
 * The materials that no light falls on, so they cast and catch no shadows.
 * @type {Record<string, (station: StationHeader, shared: SharedUniforms) => THREE.Material>}
 */
const DRAWN = {
  window: createWindows,
  glass: createGlass,
  sign: createSign,
  lamp: () => new THREE.MeshBasicMaterial({ name: 'lamp', color: 0xffffff }),
};

/** @param {string} kind */
export const isLit = (kind) => !(kind in DRAWN);

/**
 * @param {string} kind
 * @param {object} from
 * @param {StationHeader} from.station
 * @param {THREE.Texture} from.map
 * @param {THREE.Texture | null} from.tile - For a kind that tileFor() gives one
 * @param {SharedUniforms} from.shared
 */
export function createMaterial(kind, { station, map, tile, shared }) {
  const drawn = DRAWN[kind];
  if (drawn) return drawn(station, shared);
  if (!tile) throw new Error(`${kind} needs its shared texture`);
  return createSurface(kind, station, map, tile, shared);
}
