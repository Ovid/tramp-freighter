/** @fileoverview Shows one station by id: ?id=0&frame=phone. The model says where its axle, sun, and camera go; this file only draws it. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import {
  canPrepare,
  compile,
  compilePasses,
  neverSeen,
  onRejected,
  warmUp,
} from './prepare.js';

const $ = (id) => document.getElementById(id),
  DEG = Math.PI / 180,
  V3 = THREE.Vector3;
// Who is there, and the system's name and distance, which show before the model loads, and beside the painting if it can't
const LIST = await (await fetch('stations.json')).json();
document.querySelector('select[name=id]').innerHTML = LIST.map(
  (s) => `<option value="${s.id}">${s.id} ${s.name}</option>`
).join('');
$('services').innerHTML = [
  ['jobs', 'Job Board'],
  ['trade', 'Trade'],
  ['refuel', 'Refuel'],
  ['repair', 'Repairs'],
  ['info_broker', 'Info Broker'],
  ['upgrades', 'Upgrades'],
  ['finance', 'Finance'],
  ['cargo', 'Cargo Manifest'],
  ['ship_status', 'Ship Status'],
]
  .map(
    ([f, n]) =>
      `<div class="card"><img alt="" src="/portraits/scene/service_${f}.webp">${n}</div>`
  )
  .join('');

// Everything the controls can set. The address bar can set the same things, for screenshots.
const q = new URLSearchParams(location.search),
  num = (k, d) => (q.has(k) && Number.isFinite(+q.get(k)) ? +q.get(k) : d),
  above0 = (k, d) => (num(k, d) > 0 ? num(k, d) : d),
  on = (k) => q.has(k) && q.get(k) !== '0';
const opt = {
  id: q.get('id') ?? '0',
  frame:
    q.get('frame') ??
    (matchMedia('(max-width: 760px)').matches ? 'phone' : 'desktop'),
  calm: q.has('calm')
    ? on('calm')
    : matchMedia('(prefers-reduced-motion: reduce)').matches,
  res: above0('res', 2),
  glow: q.get('glow') !== '0',
  msaa: above0('msaa', 4),
  shadow: q.get('shadow') ?? 'live',
  small: q.get('small') !== '0',
  fps: above0('fps', 60),
  painting: on('painting'),
};
const form = $('controls');
const syncForm = () => {
  for (const el of form.elements)
    if (el.type === 'checkbox') el.checked = opt[el.name];
    else el.value = String(opt[el.name]);
};

// Changes a line of three.js's own shaders, and stops if a new version has rewritten it
const swap = (shader, from, to) => {
  const swapped = shader.replace(from, to);
  if (swapped === shader) throw new Error(`three.js no longer has: ${from}`);
  return swapped;
};
// Every color and lamp was chosen with these, three.js's settings when the stations were built: colors as written, and
// lamps that fade evenly to nothing at their reach
THREE.ColorManagement.enabled = false;
THREE.ShaderChunk.lights_pars_begin = swap(
  THREE.ShaderChunk.lights_pars_begin,
  /float distanceFalloff = [^]*?return distanceFalloff;/,
  'return pow(saturate(1. - lightDistance / cutoffDistance), decayExponent);'
);
// three.js now takes the light that a surface reflects as shine out of its own color. surface() removes most of the
// shine, so that light would be lost, and the ground would turn dark and gray
for (const [lit, less] of [
  ['irradiance * diffuseBRDF', ' * ( 1.0 - F )'],
  [
    'irradiance * BRDF_Lambert( material.diffuseContribution )',
    ' * ( 1.0 - singleScattering - multiScattering )',
  ],
])
  THREE.ShaderChunk.lights_physical_pars_fragment = swap(
    THREE.ShaderChunk.lights_physical_pars_fragment,
    lit + less,
    lit
  );
const LIGHT = Math.PI; // three.js now divides every light by this

const renderer = new THREE.WebGLRenderer({
  canvas: $('view'),
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the last pass converts
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.info.autoReset = false;
if (on('fresh')) neverSeen(renderer);
const rejected = [];
onRejected(renderer, (name, why) => {
  rejected.push(name);
  console.error(`The graphics driver rejected the shader ${name}: ${why}`);
});
// Without this, a lost context leaves an empty picture and a count of 0 triangles, and nothing says so
renderer.domElement.addEventListener('webglcontextlost', () =>
  console.error('The browser lost the WebGL context')
);
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(32, 1, 1, 400),
  dpr = { value: 1 };
const orbit = Object.assign(new OrbitControls(camera, renderer.domElement), {
  enableDamping: true,
  enablePan: false,
  enableZoom: false,
});
// OrbitControls sets this to 'none' on the element itself, which beats the stylesheet
renderer.domElement.style.touchAction = 'pan-y';

// ---------------------------------------------------------------- picture: glow, a soft shoulder for the highlights, and a little grain
const final = new ShaderPass({
  uniforms: { tDiffuse: { value: null } },
  vertexShader:
    'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 v;
    void main(){ vec3 c = texture2D(tDiffuse, v).rgb * 1.28; c = c * (1. + c / 7.) / (1. + c * .62); c = sRGBTransferOETF(vec4(c, 1.)).rgb;
      float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (n - .5) * .018, 1.); }`,
});
// The glow was tuned at 0.42, but the old three.js multiplied by the strength twice
const bloom = new UnrealBloomPass(
  new THREE.Vector2(4, 4),
  0.42 ** 2,
  0.45,
  1.0
);
let composer;
function buildComposer() {
  // rebuilt when the number of edge samples changes. The glow is kept, or its shaders would compile again
  composer?.renderTarget1.dispose();
  composer?.renderTarget2.dispose();
  composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      samples: opt.msaa,
    })
  );
  for (const p of [new RenderPass(scene, camera), bloom, final])
    composer.addPass(p);
}

const NOISE = `
  float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;

// ---------------------------------------------------------------- sky: from the mockup. The sun is fixed where the light comes from
const FAR = 150,
  QUAD = 24,
  sunDir = new V3();
const sunMat = new THREE.ShaderMaterial({
  name: 'sun',
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  uniforms: {
    color: { value: new THREE.Color() },
    radius: { value: 0.5 },
    spots: { value: 0 },
    squash: { value: 1 }, // height over width: a star that spins fast is squashed
    bands: { value: 0 }, // cloud belts, for a brown dwarf
    flare: { value: 0 },
    time: { value: 0 },
  },
  vertexShader:
    'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform vec3 color; uniform float radius, spots, squash, bands, flare, time; varying vec2 p; ${NOISE}
    void main(){ float d = length(vec2(p.x, p.y / squash)), r = d / radius, aa = fwidth(r); vec3 c = vec3(0.);
      if (r < 1. + aa) { float mu = sqrt(max(0., 1. - r * r)); vec3 n = vec3(p / radius, mu);
        float cells = fbm(n * 9. + vec3(time * .02, 0., time * .03)), dark = smoothstep(.56, .68, fbm(n * 2.6 + 3.)) * spots;
        vec3 face = mix(color * color * color, color * color, mu) * (.7 + .5 * mu) * (.85 + .3 * cells) * (1. - .5 * dark);
        if (bands > 0.) face = color * (.35 + .65 * mu) * (.55 + .9 * bands * smoothstep(.3, .7, fbm(vec3(n.x * .8 + time * .01, n.y * 7. + .5 * fbm(n * 4.), 2.)))) * .32;
        c += face * 3.4 * (1. - smoothstep(1. - aa, 1. + aa, r)); }
      float q = max(r, 1.), glow = .42 * pow(q, -2.5) + .035 * pow(q, -1.25);
      c += color * glow * smoothstep(.9, 1.1, r) * smoothstep(1., .3, d / ${(QUAD / 2).toFixed(1)}); float e = length(p - radius * vec2(-.80, .55)) / radius; c += flare * vec3(.52, .66, 1.) * (2.2 * exp(-e * e * 9.) + .30 * exp(-e * 1.6)); gl_FragColor = vec4(c, 1.); }`,
});
const disc = new THREE.Mesh(new THREE.PlaneGeometry(QUAD, QUAD), sunMat);
disc.scale.setScalar(FAR / 46);
disc.frustumCulled = false;
scene.add(disc);
const companion = new THREE.Points(
  new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(new Float32Array(9), 3)
  ),
  new THREE.ShaderMaterial({
    name: 'companion',
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: { dpr },
    vertexShader:
      'attribute vec3 tint; attribute float size; uniform float dpr; varying vec3 c; void main(){ c = tint; gl_PointSize = size * dpr; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader:
      'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * (3. * exp(-d * d * 40.) + .3 * exp(-d * 5.)) * smoothstep(1., .6, d), 1.); }',
  })
);
companion.frustumCulled = false;
for (const [n, k] of [
  ['tint', 3],
  ['size', 1],
])
  companion.geometry.setAttribute(
    n,
    new THREE.Float32BufferAttribute(new Float32Array(3 * k), k)
  );
// A thin belt of dust across the whole sky, for the few systems whose pages ask for one
const belt = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 24),
  new THREE.ShaderMaterial({
    name: 'belt',
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      pole: { value: new V3() },
      color: { value: new THREE.Color() },
      width: { value: 0.05 },
    },
    vertexShader:
      'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 pole, color; uniform float width; varying vec3 v; ${NOISE}
      void main(){ vec3 n = normalize(v); float h = (dot(n, pole) + (fbm(n * 3.) - .5) * width * .7) / width; gl_FragColor = vec4(color * exp(-h * h) * (.35 + 1.1 * fbm(n * 9.)), 1.); }`,
  })
);
belt.scale.setScalar(FAR);
belt.frustumCulled = false;
belt.renderOrder = -1;
// The one sky with real air: haze round the horizon, a painted ring of cloud, and two nearer layers that slide past at their own speeds
const air = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 24),
  new THREE.ShaderMaterial({
    name: 'air',
    depthWrite: false,
    depthTest: false,
    side: THREE.BackSide,
    uniforms: {
      top: { value: new THREE.Color() },
      haze: { value: new THREE.Color() },
      deep: { value: new THREE.Color() },
      lit: { value: new THREE.Color() },
      shade: { value: new THREE.Color() },
      sunDir: { value: sunDir },
      sunLight: { value: new THREE.Color() },
      time: { value: 0 },
    },
    vertexShader:
      'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top, haze, deep, lit, shade, sunDir, sunLight; uniform float time; varying vec3 v; ${NOISE}
      vec3 cloud(vec3 c, vec3 n, float turn, float at, float tall, float scale, float far){
        vec3 q = vec3(n.x * cos(turn) - n.z * sin(turn), n.y * 2.2, n.x * sin(turn) + n.z * cos(turn));
        float puff = fbm(q * scale * 2.6 + 5.), edge = at + tall * (fbm(vec3(q.x, at * 9., q.z) * scale) - .5) + tall * .35 * (puff - .5);
        float in_ = smoothstep(edge + .012, edge - .012, n.y), under = clamp((edge - n.y) / tall, 0., 1.);
        float day = .55 + .45 * dot(normalize(n + vec3(0., .3, 0.)), sunDir);
        vec3 body = mix(lit * (.55 + .75 * day), shade, smoothstep(.0, .75, under + .9 * (puff - .5)));
        return mix(c, mix(body, haze, far), in_); }
      void main(){ vec3 n = normalize(v); float s = max(dot(n, sunDir), 0.);
        vec3 c = mix(haze, top, smoothstep(-.02, .62, n.y));
        c = cloud(c, n, 0., .045, .20, 2.4, .62);
        c = cloud(c, n, time * .0016, -.050, .20, 3.1, .34);
        c = cloud(c, n, time * .0042, -.170, .24, 3.7, .10);
        c = mix(c, deep, smoothstep(-.25, -.85, n.y));
        gl_FragColor = vec4(c + sunLight * (.10 * pow(s, 5.) + .22 * pow(s, 60.)), 1.); }`,
  })
);
air.scale.setScalar(FAR);
air.frustumCulled = false;
air.renderOrder = -2;
let stars;
{
  const GALAXY = new V3(0.75, 0.48, -0.46).normalize(),
    sky = new THREE.Scene(),
    target = new THREE.WebGLCubeRenderTarget(512, {
      type: THREE.HalfFloatType,
    });
  sky.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(10, 10, 10),
      new THREE.ShaderMaterial({
        name: 'galaxy',
        side: THREE.BackSide,
        uniforms: { pole: { value: GALAXY } },
        vertexShader:
          'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform vec3 pole; varying vec3 v; ${NOISE} void main(){ vec3 n = normalize(v); float h = dot(n, pole) + (fbm(n * 2.5) - .5) * .25;
      float band = exp(-h * h * 26.), dust = smoothstep(.42, .66, fbm(n * 5. + 11.)) * exp(-h * h * 110.);
      gl_FragColor = vec4(vec3(.0010, .0024, .0019) + .62 * band * (.25 + 1.1 * fbm(n * 7.)) * mix(vec3(.018, .022, .026), vec3(.040, .032, .024), exp(-h * h * 90.)) * (1. - .8 * dust), 1.); }`,
      })
    )
  );
  await compile(renderer, sky, camera);
  new THREE.CubeCamera(0.1, 50, target).update(renderer, sky);
  scene.background = target.texture;
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    p = [],
    c = [],
    z = [];
  const TINT = [
    [0xcad7ff, 0.18],
    [0xf2f3ff, 0.4],
    [0xfff1d8, 0.62],
    [0xffd9a0, 0.84],
    [0xffa050, 1],
  ].map(([h, k]) => [new THREE.Color(h), k]);
  while (z.length < 4200) {
    const v = new V3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1),
      l = v.length();
    if (l > 1 || l < 0.1) continue;
    v.divideScalar(l);
    const h = v.dot(GALAXY);
    if (rnd() > 0.3 + 0.7 * Math.exp(-h * h * 14)) continue;
    const mag = rnd() ** 7,
      k = rnd(),
      t = TINT.find((e) => k <= e[1])[0],
      b = 0.2 + 0.75 * mag;
    p.push(...v);
    c.push(t.r * b, t.g * b, t.b * b);
    z.push(1.6 + 2.2 * mag);
  }
  const g = new THREE.BufferGeometry();
  for (const [n, a, k] of [
    ['position', p, 3],
    ['tint', c, 3],
    ['size', z, 1],
  ])
    g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  stars = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      name: 'stars',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: { dpr },
      vertexShader:
        'attribute vec3 tint; attribute float size; uniform float dpr; varying vec3 c; void main(){ c = tint; gl_PointSize = size * dpr; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww * vec4(1., 1., .99999, 1.); }',
      fragmentShader:
        'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * exp(-d * d * 3.) * smoothstep(1., .7, d), 1.); }',
    })
  );
  stars.frustumCulled = false;
  stars.name = 'stars';
}
const sun = new THREE.DirectionalLight(0xffffff, 1);
sun.castShadow = true;
scene.add(sun, sun.target);
const sky = new THREE.HemisphereLight(0x9db8a4, 0x2a3326, 0.35),
  fill = new THREE.DirectionalLight(0x7fa892, 0.35);
scene.add(sky, fill); // the mockup's fill at half strength

// ---------------------------------------------------------------- materials
const tex = async (f, repeat) => {
  const t = await new THREE.TextureLoader().loadAsync(f).catch(() => {
    throw new Error(`${f} could not load`); // three.js rejects with a bare event, which names nothing
  });
  t.flipY = false;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const tiles = {},
  tileOf = (n) =>
    (tiles[n] ??= tex(`/stations/tile_${n}.webp`, true).catch((err) => {
      delete tiles[n]; // so that the next station asks for it again
      throw err;
    }));
const KINDS = {
  hull: { rough: 0.85, metal: 0.08 },
  steel: { rough: 0.75, metal: 0.25 },
  dark: { rough: 0.8, metal: 0.3 },
  brass: { rough: 0.55, metal: 0.6 },
  mirror: { rough: 0.42, metal: 0.35, bump: 0 },
  frost: { rough: 0.9, metal: 0, bump: 0 },
  rock: { rough: 1, metal: 0, tile: 'rock', dusty: 1, tileMix: 0.6 },
  dust: { rough: 1, metal: 0, tile: 'dust', dusty: 1 },
  fabric: { rough: 0.95, metal: 0, tileMix: 0.35 },
  tank: { rough: 0.9, metal: 0, tileMix: 0.45 },
  ice: { rough: 0.8, metal: 0, tile: 'rock', dusty: 1, tileMix: 0.45 },
  grow: { rough: 0.9, metal: 0, bump: 0, tileMix: 0.3, emit: 1 }, // frosted glass with lamps and crops behind it
  garden: { rough: 1, metal: 0, axis: 1, bump: 0 },
  land: { rough: 1, metal: 0, axis: 1, bump: 0 },
};
const lampColor = { value: new THREE.Color() },
  axisLight = { value: new THREE.Color(0, 0, 0) },
  breath = { value: 1 }; // a slow swell and fade in whatever glows, for a furnace or a beacon
const PARS = THREE.ShaderChunk.lights_physical_pars_fragment;
async function surface(kind, st, map) {
  const k = {
      bump: 1,
      tile: 'hull',
      ...KINDS[kind],
      ...(st.mats?.[kind] ?? {}),
    },
    tile = await tileOf(k.tile);
  const mat = new THREE.MeshStandardMaterial({
    name: kind,
    map,
    roughness: k.rough,
    metalness: k.metal,
    side: kind === 'land' || k.double ? THREE.DoubleSide : THREE.FrontSide,
    shadowSide: k.double ? THREE.BackSide : null, // as for a one-sided skin, or lit faces would shadow themselves
  });
  mat.customProgramCacheKey = () => `${kind}${st.id}`;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {
      tile: { value: tile },
      tileSize: { value: (k.scale ?? 1) * (st.tile ?? 4) },
      relief: { value: (k.relief ?? 0.035) * k.bump },
      axisLight,
      breath,
    });
    sh.vertexShader =
      'attribute float seed; varying vec3 vP, vG, vAx; varying vec3 vN3;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vP = position * sc + seed * vec3(3.17, 5.71, 7.33); vN3 = normal;
      vG = (instanceMatrix * vec4(position, 1.)).xyz; vAx = normalMatrix * vec3(0., 1., 0.);`
      );
    // The tile is laid on from the side each surface faces, in the part's own axes, and shifted from copy to copy so that copies don't match
    sh.fragmentShader =
      'uniform sampler2D tile; uniform float tileSize, relief; uniform float breath; uniform vec3 axisLight; varying vec3 vP, vG, vAx, vN3; float gHeight;\n' +
      sh.fragmentShader
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
        ${
          kind === 'land'
            ? 'gHeight = 0.;'
            : `vec3 tw = pow(abs(normalize(vN3)), vec3(6.)); tw /= tw.x + tw.y + tw.z; vec3 tp = vP / tileSize;
        vec3 tl = texture2D(tile, tp.yz).rgb * tw.x + texture2D(tile, tp.xz).rgb * tw.y + texture2D(tile, tp.xy).rgb * tw.z;
        ${k.dusty ? 'tl *= mix(vec3(1.), texture2D(tile, tp.zx * .23 + tp.yy * .11).rgb * 1.3, .6);' : ''}
        diffuseColor.rgb *= mix(vec3(1.), tl * 1.12, ${(k.tileMix ?? 1).toFixed(2)}); gHeight = dot(tl, vec3(.333));`
        }`
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
        { vec2 dh = vec2(dFdx(gHeight), dFdy(gHeight)) * relief * tileSize * (1. - smoothstep(.6, 1.5, max(length(dFdx(vP)), length(dFdy(vP))) / tileSize * 1024.)); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
          normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`
        )
        // Dust scatters light back out of its gaps, so a low sun still lights flat ground (the Lommel-Seeliger law). Plain shading would leave it black
        .replace(
          '#include <lights_physical_pars_fragment>',
          k.dusty
            ? swap(
                PARS,
                /float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);/,
                (m) =>
                  `${m} dotNL *= 1.5 / (dotNL + saturate(dot(geometryNormal, geometryViewDir)) + .28);`
              )
            : '#include <lights_physical_pars_fragment>'
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
        reflectedLight.indirectSpecular = vec3(0.); // the sky's glint, which grays the ground
        ${k.dusty ? 'reflectedLight.directSpecular = vec3(0.);' : 'reflectedLight.directSpecular *= min(1., .35 / max(.001, max(reflectedLight.directSpecular.r, max(reflectedLight.directSpecular.g, reflectedLight.directSpecular.b))));'}`
        ) // a flat that catches the sun must not wash out the picture
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
        ${k.axis ? `{ vec3 n = normalize(vN3g), a = -normalize(vec3(vG.x, 0., vG.z)); totalEmissiveRadiance += diffuseColor.rgb * axisLight * (.30 + .70 * max(0., dot(n, a) * .5 + .5)); }` : ''}
        ${k.emit ? `totalEmissiveRadiance += diffuseColor.rgb * breath * ${k.emit.toFixed(3)};` : ''}`
        );
    if (k.axis) {
      // land inside a drum: lit from the axle, whichever way it has turned
      sh.vertexShader =
        'varying vec3 vN3g;\n' +
        sh.vertexShader.replace(
          'vAx =',
          'vN3g = mat3(instanceMatrix) * normal; vAx ='
        );
      sh.fragmentShader = 'varying vec3 vN3g;\n' + sh.fragmentShader;
    }
  };
  return mat;
}
// Windows are drawn, not built: each strip is one rectangle, and the shader fills it with rooms. Averaging over a pixel's width stops them from shimmering
const windowMat = (st) =>
  new THREE.ShaderMaterial({
    name: 'window',
    uniforms: {
      lamp: lampColor,
      pitch: { value: new THREE.Vector2(...st.pitch) },
      dark: { value: st.dark },
      bay: { value: st.bay ?? 6 },
      power: { value: st.glow ?? 1.25 },
      back: {
        value: new THREE.Color(st.back ?? '#1c1c1a').convertSRGBToLinear(),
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
const glassMat = () =>
  new THREE.ShaderMaterial({
    name: 'glass',
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      tint: { value: new THREE.Color(0x9fae9f) },
      sunDir: { value: sunDir },
      sunCol: { value: sun.color },
    },
    vertexShader:
      'varying vec3 n, w; void main(){ mat4 m = modelMatrix * instanceMatrix; n = normalize(mat3(m) * normal); vec4 p = m * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader:
      'uniform vec3 tint, sunDir, sunCol; varying vec3 n, w; void main(){ vec3 v = normalize(cameraPosition - w), k = normalize(n) * sign(dot(n, v)); float f = pow(1. - max(0., dot(k, v)), 4.), s = pow(max(0., dot(reflect(-v, k), sunDir)), 60.); gl_FragColor = vec4(mix(tint * .02, tint * .10, f) + sunCol * s * .12, .03 + .22 * f); }',
  });
const signTime = { value: 0 };
const signMat = () =>
  new THREE.ShaderMaterial({
    name: 'sign',
    uniforms: { time: signTime },
    vertexShader:
      'attribute float seed; varying vec2 u; varying vec3 c; varying float s; void main(){ u = uv; c = instanceColor; s = seed; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float time; varying vec2 u; varying vec3 c; varying float s; float h(vec2 p){ return fract(sin(dot(p, vec2(12.7, 78.2))) * 43758.5); }
    float grid(float t){ vec2 g = u * vec2(6., 4.), i = floor(g); float a = step(.42, h(floor(i / vec2(2., 1.)) + s * 91. + t * 17.)) * step(.12, h(i + s * 37. + t * 5.)); return a; }
    void main(){ float t = s < .1 ? time : 0., k = floor(t), a = mix(grid(k), grid(k + 1.), smoothstep(.75, 1., fract(t))); vec2 e = min(u, 1. - u) * vec2(6., 4.); float in_ = smoothstep(.18, .26, min(e.x, e.y)); gl_FragColor = vec4(c * in_ * mix(.10, 1.7, a), 1.); }`,
  });

// ---------------------------------------------------------------- loading: read the parts, then place the copies
function creased(pos, idx, CREASE) {
  // flat faces, smoothed only where neighbours meet at a shallow angle
  const n = idx.length,
    P = new Float32Array(n * 3),
    N = new Float32Array(n * 3),
    F = [],
    at = new Map(),
    a = new V3(),
    b = new V3(),
    c = new V3();
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 3; k++) P[i * 3 + k] = pos[idx[i] * 3 + k];
  for (let i = 0; i < n; i += 3) {
    a.fromArray(P, i * 3);
    b.fromArray(P, i * 3 + 3).sub(a);
    c.fromArray(P, i * 3 + 6).sub(a);
    const f = b.clone().cross(c);
    F.push([f, f.clone().normalize()]);
    for (let k = 0; k < 3; k++) {
      const key = [0, 1, 2]
        .map((j) => Math.round(P[(i + k) * 3 + j] * 4000))
        .join();
      (at.get(key) ?? at.set(key, []).get(key)).push(i / 3);
    }
  }
  for (let i = 0; i < n; i++) {
    const own = F[(i / 3) | 0][1];
    a.set(0, 0, 0);
    for (const f of at.get(
      [0, 1, 2].map((j) => Math.round(P[i * 3 + j] * 4000)).join()
    ))
      if (F[f][1].dot(own) > CREASE) a.add(F[f][0]);
    a.normalize().toArray(N, i * 3);
  }
  return [P, N];
}
let st,
  root,
  groups = [],
  beaconMats = [],
  smallMeshes = [],
  fitPoints = [],
  pools = [];
async function load(id) {
  const [buf, map] = await Promise.all([
    fetch(`/stations/station_${id}.bin`).then((r) => {
      if (!r.ok) throw new Error(`station ${id}: ${r.status}`);
      return r.arrayBuffer();
    }),
    tex(`/stations/station_${id}.webp`),
  ]);
  const len = new DataView(buf).getUint32(0, true),
    s = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))),
    base = 4 + len;
  const r = new THREE.Group(),
    gs = s.groups.map((g) =>
      Object.assign(new THREE.Group(), {
        name: g.name,
        rpm: g.rpm,
        phase: g.phase,
      })
    );
  gs.forEach((g, i) => {
    const d = s.groups[i];
    g.position.fromArray(d.at);
    if (d.slide)
      g.userData = {
        at: d.at,
        slide: new V3().fromArray(d.slide),
        period: d.period,
        start: d.start ?? 0,
        steps: d.steps,
        back: d.back,
      };
    if (d.drift) g.userData.drift = d.drift;
    r.add(g);
  });
  const mats = {},
    small = [],
    points = [],
    beacons = [];
  let reach = 0; // the furthest corner of anything, framed or not, so that the near plane never cuts it
  const slice = (Type, o, n) =>
    new Type(buf.slice(base + o, base + o + n * Type.BYTES_PER_ELEMENT));
  for (const p of s.parts) {
    const raw = slice(Int16Array, p.pos, p.nv * 3),
      idx = slice(Uint16Array, p.idx, p.ni),
      at = slice(Float32Array, p.at, p.n * 10),
      tint = slice(Uint8Array, p.tint, p.n * 4),
      corners = Float32Array.from(raw, (v) => (v / 32767) * p.k),
      [P, N] = creased(
        corners,
        idx,
        Math.cos((['rock', 'dust'].includes(p.mat) ? 75 : 33) * DEG)
      );
    if (p.nor !== undefined) {
      const n = slice(Int8Array, p.nor, p.nv * 3);
      idx.forEach((v, i) => {
        for (let k = 0; k < 3; k++) N[i * 3 + k] = n[v * 3 + k] / 127;
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    if (p.uv >= 0) {
      const u = slice(Uint16Array, p.uv, p.nv * 2),
        U = new Float32Array(p.ni * 2);
      idx.forEach((v, i) => {
        U[i * 2] = u[v * 2] / 65535;
        U[i * 2 + 1] = u[v * 2 + 1] / 65535;
      });
      g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    }
    const mat = (mats[p.mat] ??=
      p.mat === 'window'
        ? windowMat(s)
        : p.mat === 'glass'
          ? glassMat()
          : p.mat === 'sign'
            ? signMat()
            : p.mat === 'lamp'
              ? new THREE.MeshBasicMaterial({ name: 'lamp', color: 0xffffff })
              : await surface(p.mat, s, map));
    const sets = new Map();
    for (let i = 0; i < p.n; i++) {
      const k = tint[i * 4 + 3];
      (sets.get(k) ?? sets.set(k, []).get(k)).push(i);
    }
    for (const [k, rows] of sets) {
      const geo = new THREE.InstancedBufferGeometry();
      geo.attributes = { ...g.attributes };
      const m = new THREE.InstancedMesh(geo, mat, rows.length),
        M = new THREE.Matrix4(),
        c = new THREE.Color(),
        corner = new V3(),
        seeds = new Float32Array(rows.length),
        pulse = p.name === 'beacon';
      rows.forEach((i, j) => {
        M.compose(
          new V3().fromArray(at, i * 10),
          new THREE.Quaternion().fromArray(at, i * 10 + 3),
          new V3().fromArray(at, i * 10 + 7)
        );
        m.setMatrixAt(j, M);
        m.setColorAt(
          j,
          c.setRGB(
            tint[i * 4] / 128,
            tint[i * 4 + 1] / 128,
            tint[i * 4 + 2] / 128
          )
        );
        seeds[j] = ((i * 7919 + 13) % 1009) / 1009;
        for (let v = 0; v < corners.length; v += 3)
          reach = Math.max(
            reach,
            corner
              .fromArray(corners, v)
              .applyMatrix4(M)
              .add(gs[k & 127].position)
              .length()
          );
        if (!s.nofit?.includes(p.name))
          for (let v = 0; v < P.length; v += 9)
            points.push(
              new V3()
                .fromArray(P, v)
                .applyMatrix4(M)
                .add(gs[k & 127].position)
            );
      });
      geo.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 1));
      const lit = !['window', 'lamp', 'glass', 'sign'].includes(p.mat);
      m.castShadow = lit && p.mat !== 'land' && !s.nocast?.includes(p.name);
      m.receiveShadow = lit && !s.noshadow?.includes(p.name);
      m.name = p.name;
      m.userData.small = k > 127;
      if (p.mat === 'glass') m.renderOrder = 2;
      if (k > 127) small.push(m);
      if (pulse) {
        m.material = mat.clone();
        beacons.push([
          m.material,
          (s.groups[k & 127].start ?? 0) * 2 * Math.PI,
        ]);
      }
      gs[k & 127].add(m);
    }
  }
  const lights = (s.pools ?? []).map(
    ({ at, color, power, reach, keep, swell }) => {
      const l = new THREE.PointLight(color, power, reach, 1.6);
      l.position.fromArray(at);
      l.userData = { power, keep, swell };
      r.add(l);
      return l;
    }
  );
  s.reach = reach;
  return { s, r, gs, small, points, beacons, lights };
}

// ---------------------------------------------------------------- framing
const view = () => st.view[opt.frame],
  Q = new THREE.Quaternion();
let turn = num('turn', 0),
  time = num('t', 0);
/** Hangs the station at the page's angle, and picks the distance at which it fills the right share of the square's width. */
function frame() {
  const v = view(),
    h = v.hang * DEG,
    l = v.lean * DEG;
  Q.setFromUnitVectors(
    new V3(0, 1, 0),
    new V3(Math.sin(h) * Math.sin(l), Math.cos(h), Math.sin(h) * Math.cos(l))
  );
  root.quaternion
    .copy(Q)
    .multiply(
      new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), v.roll * DEG)
    );
  // The phone's crop cuts off a sun seen from 10 degrees up, and no sideways drag can reach it. So its camera sits
  // lower, and the station tips toward it by the difference, which keeps the opening picture as it was. A moon's ground
  // can't tip, so there both cameras start low enough to see the sun
  const low = v.el === undefined && opt.frame === 'phone' && !st.ground ? 8 : 0;
  root.quaternion.premultiply(
    new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), low * DEG)
  );
  const el = ((v.el ?? (st.ground ? 5 : 10)) - low) * DEG,
    target = new V3(...(v.target ?? [0, 0, 0])),
    dir = new V3(0, Math.sin(el), Math.cos(el)),
    tan = Math.tan(16 * DEG);
  const right = new V3(1, 0, 0),
    up = new V3(0, Math.cos(el), -Math.sin(el)),
    pts = fitPoints
      .map((p) => p.clone().applyQuaternion(root.quaternion).sub(target))
      .map((p) => [p.dot(right), p.dot(up), p.dot(dir)]);
  let lo = 5,
    hi = 300,
    box;
  for (let i = 0; i < 24; i++) {
    const d = (lo + hi) / 2;
    box = [9, -9, 9, -9];
    for (const [x, y, z] of pts) {
      const w = Math.max(0.1, d - z) * tan * 2;
      box = [
        Math.min(box[0], x / w),
        Math.max(box[1], x / w),
        Math.min(box[2], y / w),
        Math.max(box[3], y / w),
      ];
    }
    if (box[1] - box[0] > v.fill) lo = d;
    else hi = d;
  }
  const R = Math.sqrt(
    Math.max(
      ...fitPoints.map((p) =>
        p.clone().applyQuaternion(root.quaternion).sub(target).lengthSq()
      )
    )
  );
  st.fit = {
    dist: hi,
    cx: v.cx ?? (box[0] + box[1]) / 2,
    cy: v.cyShift ?? (box[2] + box[3]) / 2,
    R,
  };
  camera.near = Math.max(
    0.5,
    st.near ??
      (st.ground ? 3 : hi - Math.max(R, st.reach + target.length()) - 1.5)
  );
  camera.far = st.ground ? 700 : hi + FAR;
  orbit.target.copy(target);
  camera.up.set(0, 1, 0);
  const a = turn * DEG;
  camera.position
    .set(Math.sin(a) * dir.z, dir.y, Math.cos(a) * dir.z)
    .multiplyScalar(hi)
    .add(target);
  const level = Math.PI / 2 - el; // phones drag sideways only
  [orbit.minPolarAngle, orbit.maxPolarAngle] =
    opt.frame === 'phone'
      ? [level, level]
      : st.ground
        ? (st.polar ?? [60, 85]).map((d) => d * DEG)
        : [25 * DEG, 155 * DEG];
  // A crater wall or a cave lets the camera swing only so far each way
  const swing = (st.swing ?? Infinity) * DEG;
  [orbit.minAzimuthAngle, orbit.maxAzimuthAngle] = [-swing, swing];
  orbit.update();
  const [az, e2] = st.sun;
  sunDir.set(
    Math.sin(az * DEG) * Math.cos(e2 * DEG),
    Math.sin(e2 * DEG),
    Math.cos(az * DEG) * Math.cos(e2 * DEG)
  );
  const sr = st.shadowR ?? R * 1.04;
  sun.position
    .copy(target)
    .addScaledVector(sunDir, sr * (st.ground ? 2.5 : 1.2));
  sun.target.position.copy(target);
  Object.assign(sun.shadow.camera, {
    left: -sr,
    right: sr,
    top: sr,
    bottom: -sr,
    near: 0.1,
    far: sr * (st.ground ? 6 : 2.5),
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = (2.2 * sr * 2) / sun.shadow.mapSize.x;
  fill.position.set(-Math.sin(az * DEG) * 10, 5, 12);
  shadowsDirty = true;
}
function fit() {
  // the shot is framed for the old square; on desktop the rest of the window is drawn around it
  const wide = opt.frame === 'desktop' && !painted(),
    home = $(wide ? 'hero' : 'stage'),
    canvas = renderer.domElement;
  $('hero').classList.toggle('wide', wide);
  document.body.classList.toggle('phone', opt.frame === 'phone');
  if (canvas.parentNode !== home) home.prepend(canvas);
  const { clientWidth: w, clientHeight: h } = home;
  if (!w || !h || !st?.fit || painted()) return;
  dpr.value = Math.min(
    devicePixelRatio,
    opt.res,
    opt.frame === 'phone' ? 1.5 : 2,
    Math.sqrt(8e6 / (w * h))
  );
  renderer.setPixelRatio(dpr.value);
  renderer.setSize(w, h, false);
  composer.setPixelRatio(dpr.value);
  composer.setSize(w, h);
  const s = $('stage').getBoundingClientRect(),
    o = canvas.getBoundingClientRect(),
    side = s.width,
    crop = opt.frame === 'phone' ? 0.1875 * side : 0,
    { cx, cy } = st.fit;
  camera.setViewOffset(
    side,
    side,
    o.left - s.left + cx * side,
    o.top - s.top + crop - cy * side + (0.5 - view().cy) * side,
    w,
    h
  );
  render(); // resizing cleared the canvas, so draw now
}
let shadowsDirty = true,
  lastShadow = 0;
const slideFrom = new V3();
function pose() {
  for (const g of groups) {
    g.rotation.y = (g.phase ?? 0) * DEG + (g.rpm * time * Math.PI) / 30;
    // Loose things in weightless places: a few degrees one way, and slowly back
    if (g.userData.drift)
      g.rotation.y = g.userData.drift * DEG * Math.sin(time / 17);
    if (g.userData.slide) {
      const { at, slide, period, start, steps, back } = g.userData;
      let way = THREE.MathUtils.euclideanModulo(time / period + start, 1);
      if (steps) {
        // a queue: move up one place, then wait
        const w = way * steps;
        way =
          (Math.floor(w) + THREE.MathUtils.smoothstep(w % 1, 0, 0.15)) / steps;
      }
      if (back) way = 1 - Math.abs(2 * way - 1); // a lift: out, and home again
      // on a turning arm, the way out turns with the arm
      g.position
        .copy(slide)
        .multiplyScalar(way)
        .applyQuaternion(g.quaternion)
        .add(slideFrom.fromArray(at));
      if (back) continue;
      // it grows from nothing and shrinks away again, so that starting over never shows
      g.scale.setScalar(Math.max(0.001, Math.min(1, 12 * way, 12 * (1 - way))));
    }
  }
  for (const [m, late] of beaconMats)
    m.color.setScalar(
      opt.calm ? 1 : 0.55 + 0.45 * Math.cos((time * Math.PI) / 1.6 + late)
    );
  const [period, depth] = st?.breathe ?? [1, 0];
  breath.value = opt.calm
    ? 1
    : 1 - depth * (0.5 - 0.5 * Math.cos((time * 2 * Math.PI) / period));
  for (const l of pools) {
    const { power, keep, swell } = l.userData;
    l.intensity =
      opt.small || keep ? LIGHT * power * (swell ? breath.value : 1) : 0;
  }
  signTime.value = opt.calm ? 0 : time / 5;
  sunMat.uniforms.time.value = opt.calm ? 0 : time;
  air.material.uniforms.time.value = opt.calm ? 0 : time;
  if (st?.star.flare === 'steady')
    sunMat.uniforms.flare.value = 0.5; // a spot that is always there, and lights nothing
  else if (st?.star.flare) {
    // once a minute: brighter over three seconds, and gone eight seconds later
    const at = ((time % 60) + 60) % 60,
      s = THREE.MathUtils.smoothstep,
      f = opt.calm ? 0 : s(at, 20, 23) * (1 - s(at, 23, 31));
    sunMat.uniforms.flare.value = f;
    sun.color.set(st.star.light).lerp(new THREE.Color('#bfd4ff'), 0.4 * f);
    sun.intensity = LIGHT * 1.85 * st.star.power * (1 + 0.5 * f);
  } else sunMat.uniforms.flare.value = 0;
  if (st?.sway && root)
    for (const g of groups)
      if (g.name === 'dish')
        g.rotation.y = opt.calm
          ? 0
          : 7 *
            DEG *
            THREE.MathUtils.smoothstep(
              Math.abs(((time / 24) % 2) - 1),
              0.35,
              0.65
            );
}
function render() {
  if (!ready || painted()) return;
  if (
    opt.shadow === 'live' ||
    shadowsDirty ||
    (opt.shadow === 'slow' && time - lastShadow > 1)
  ) {
    renderer.shadowMap.needsUpdate = true;
    shadowsDirty = false;
    lastShadow = time;
  }
  renderer.shadowMap.autoUpdate = false;
  disc.position.copy(camera.position).addScaledVector(sunDir, FAR);
  disc.quaternion.copy(camera.quaternion);
  companion.position.copy(camera.position);
  belt.position.copy(camera.position);
  air.position.copy(camera.position);
  renderer.info.reset();
  composer.render();
}
function apply(changed) {
  $('painting').hidden = !painted();
  $('view').style.visibility = painted() ? 'hidden' : '';
  if (!st) return fit();
  if (changed === 'msaa' || !composer) buildComposer();
  bloom.enabled = opt.glow;
  for (const m of smallMeshes) m.visible = opt.small;
  if (changed === 'frame') {
    sun.shadow.mapSize.setScalar(opt.frame === 'phone' ? 2048 : 4096);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    frame();
  }
  pose(); // before fit(), which may draw the only shadow map
  shadowsDirty = true;
  fit();
}
const cache = {};
// The longest time between two frames of the page since the station was picked, whether or not the station was drawn in them
const watch = { longest: 0, last: 0, shown: 0, since: 0 };
requestAnimationFrame(function beat(now) {
  // A hidden page has no frames, and coming back to it is not a freeze
  if (watch.last && !document.hidden)
    watch.longest = Math.max(watch.longest, now - watch.last);
  watch.last = document.hidden ? 0 : now;
  if (now - watch.since >= 1000) {
    const fps = ((viewer.frames - watch.shown) * 1000) / (now - watch.since);
    Object.assign(watch, { shown: viewer.frames, since: now });
    $('stats').textContent =
      `${fps.toFixed(0)} frames a second. Longest freeze: ${watch.longest.toFixed(0)} ms. ` +
      `Rejected shaders: ${rejected.length}. Compiles in the background: ${canPrepare(renderer) ? 'yes' : 'no'}.`;
  }
  requestAnimationFrame(beat);
});
document.addEventListener('visibilitychange', () => (watch.last = 0));
let ready = false; // drawing before the shaders are compiled freezes the page
let failed = false; // apart from opt.painting, which is the user's own choice
const painted = () => opt.painting || failed;
/** Compiles what the scene holds now, a task at a time. Rejects if the driver turns a shader down. */
async function prepare() {
  const before = rejected.length;
  await compilePasses(
    renderer,
    [
      bloom.materialHighPassFilter,
      ...bloom.separableBlurMaterials,
      bloom.compositeMaterial,
      bloom.blendMaterial,
      final.material,
    ],
    camera
  );
  await compile(renderer, scene, camera);
  await warmUp(renderer, scene, camera, {
    type: THREE.HalfFloatType,
    samples: opt.msaa,
  });
  if (rejected.length > before)
    throw new Error(`rejected shaders: ${rejected.slice(before).join(', ')}`);
}
/** Shows station opt.id. Rejects if it could not load, and then shows its painting, unless another station has been picked since. */
async function show() {
  const id = opt.id,
    p = LIST.find((s) => String(s.id) === id);
  failed = false;
  watch.longest = 0;
  $('note').textContent = 'Loading the model…';
  $('painting').src = `/portraits/scene/station_${id}.webp`;
  try {
    if (!p) throw new Error(`there is no station ${id}`);
    $('npcArt').hidden = !p.who;
    if (p.who) $('npcArt').src = `/portraits/npc/${p.who[0]}.webp`;
    $('npcName').textContent = p.who?.[1] ?? 'Nobody you know';
    $('npcRole').textContent = p.who?.[2] ?? '';
    $('title').textContent = `${p.name} Station`;
    $('hudSystem').textContent = p.name;
    $('dist').textContent = `${p.ly} LY`;
    const l = await (cache[id] ??= load(id));
    if (opt.id !== id) return;
    if (st !== l.s) ready = false;
    if (root) scene.remove(root);
    st = l.s;
    root = l.r;
    groups = l.gs;
    beaconMats = l.beacons;
    smallMeshes = l.small;
    fitPoints = l.points;
    pools = l.lights;
    scene.add(root);
    sun.color.set(st.star.light);
    sun.intensity = LIGHT * 1.85 * st.star.power;
    sunMat.uniforms.color.value.set(st.star.disc);
    sunMat.uniforms.radius.value = 0.5 * (st.star.size ?? 1);
    sunMat.uniforms.spots.value = st.star.spots ?? 0;
    sunMat.uniforms.squash.value = st.star.flat ?? 1;
    sunMat.uniforms.bands.value = st.star.bands ?? 0;
    // A sky that this station doesn't have stays out, or a fault in its shader would reject a good model
    for (const [part, has] of [
      [companion, st.companion],
      [belt, st.belt],
      [air, st.air],
      [stars, !st.air],
    ])
      if (has) scene.add(part);
      else scene.remove(part);
    if (st.companion) {
      // one [turn, height, color, size], or a list of them
      const { position, tint, size } = companion.geometry.attributes;
      const all = Array.isArray(st.companion[0])
        ? st.companion
        : [st.companion];
      for (let i = 0; i < 3; i++) {
        const [a = 0, e = 0, color = '#f6f8ff', big = 9] = all[i] ?? [
          0,
          0,
          '#000',
          0,
        ];
        position.setXYZ(
          i,
          Math.sin(a * DEG) * Math.cos(e * DEG) * FAR,
          Math.sin(e * DEG) * FAR,
          Math.cos(a * DEG) * Math.cos(e * DEG) * FAR
        );
        tint.setXYZ(i, ...new THREE.Color(color).toArray());
        size.setX(i, big);
      }
      for (const a of [position, tint, size]) a.needsUpdate = true;
    }
    sun.shadow.radius = st.air ? 4 : 1.6; // real air softens shadows
    sky.color.set(st.air?.lit ?? 0x9db8a4);
    sky.groundColor.set(st.air?.shade ?? 0x2a3326);
    if (st.air) {
      for (const [k, hex] of Object.entries(st.air))
        air.material.uniforms[k].value.set(hex);
      air.material.uniforms.sunLight.value.set(st.star.light);
    }
    if (st.belt) {
      belt.material.uniforms.pole.value.fromArray(st.belt.pole).normalize();
      belt.material.uniforms.color.value
        .set(st.belt.color)
        .multiplyScalar(st.belt.power);
      belt.material.uniforms.width.value = st.belt.width;
    }
    sky.intensity = fill.intensity = LIGHT * 0.35 * (st.fillLight ?? 1);
    lampColor.value.set(st.lamp);
    axisLight.value
      .set(st.axis?.color ?? '#000')
      .multiplyScalar(st.axis?.power ?? 0);
    apply('frame');
    if (!ready) {
      await prepare();
      if (opt.id !== id) return;
      ready = true;
      shadowsDirty = true;
      render();
    }
    $('note').textContent = 'Drag to turn';
    document.body.dataset.ready = id;
  } catch (err) {
    delete cache[id];
    if (opt.id === id) {
      $('note').textContent = 'The 3D view could not load.';
      failed = true;
      apply();
    }
    throw err;
  }
}
form.addEventListener('change', ({ target: el }) => {
  if (el.name === 'frame' || el.name === 'id') turn = 0;
  opt[el.name] =
    el.type === 'checkbox'
      ? el.checked
      : ['res', 'msaa', 'fps'].includes(el.name)
        ? +el.value
        : el.value;
  if (el.name === 'id') {
    delete document.body.dataset.ready;
    show();
  } else apply(el.name);
});
form.addEventListener('submit', (e) => e.preventDefault());
new ResizeObserver(fit).observe($('hero'));
new ResizeObserver(fit).observe($('stage'));
syncForm();
if (on('bare')) document.body.classList.add('bare');
show();
const clock = new THREE.Timer();
let due = 0;
const still = q.has('t');
const loop = (now) => {
  if (!ready || painted()) return;
  if (now < due - 2) return;
  due = Math.max(due + 1000 / opt.fps, now);
  if (opt.fps >= 60) due = 0;
  const dt = Math.min(clock.update(now).getDelta(), 0.1);
  if (!opt.calm && !still) time += dt;
  pose();
  orbit.update();
  render();
  viewer.frames++;
};
renderer.setAnimationLoop(loop);
// For the screenshot and measuring scripts
const viewer = (window.viewer = {
  frames: 0,
  apply,
  restart: () => renderer.setAnimationLoop(loop),
  set: async (o) => {
    Object.assign(opt, o);
    turn = o.turn ?? 0;
    time = o.t ?? 0;
    syncForm();
    delete document.body.dataset.ready;
    await show();
    pose();
    orbit.update();
    viewer.black(!!o.black);
    fit();
  },
  black: (on) => {
    scene.overrideMaterial = null;
    const bg = on ? new THREE.Color(0.75, 0.75, 0.72) : null;
    viewer.sky ??= scene.background;
    scene.background = bg ?? viewer.sky;
    disc.visible = !on;
    for (const part of [belt, air, companion, stars]) part.visible = !on;
    bloom.enabled = opt.glow && !on;
    root.traverse((m) => {
      if (!m.isInstancedMesh) return;
      m.userData.mat ??= m.material;
      m.material = on ? viewer.ink : m.userData.mat;
      m.visible =
        (!m.userData.small || opt.small) && !(on && m.name === 'ground');
    });
  },
  watch,
  rejected,
  ink: new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide }),
  renderer,
  scene,
  camera,
  opt,
  render,
  orbit,
  get st() {
    return st;
  },
  get time() {
    return time;
  },
  count: () => {
    let tris = 0,
      calls = 0;
    root.traverse((m) => {
      if (m.isInstancedMesh && m.visible) {
        tris += (m.geometry.attributes.position.count / 3) * m.count;
        calls++;
      }
    });
    render();
    return {
      tris,
      calls,
      total: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      pixels: renderer.domElement.width * renderer.domElement.height,
    };
  },
});
