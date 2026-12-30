/**
 * @fileoverview Everything behind a 3D station: its sun and other suns, the
 * stars and the galaxy, and the dust or air that a few systems have.
 */

import * as THREE from 'three';

import { STATION_3D_CONFIG, VECTOR3_COMPONENTS } from '@game/render-config.js';

import { float, NOISE, PLAIN_VERTEX } from './glsl.js';
import { compile } from './prepare.js';

/** @typedef {import('./station-model.js').StationHeader} StationHeader */
/** @typedef {{value: number}} NumberUniform */
/** @typedef {ReturnType<typeof createSky>} Sky */

const { sky: SKY } = STATION_3D_CONFIG;

/** The passes add these to the picture, or draw them behind everything. */
const GLOWING = {
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
};

/**
 * @param {number[]} values
 * @param {number} size
 */
const attribute = (values, size) =>
  new THREE.Float32BufferAttribute(values, size);

/**
 * A point on the sky.
 * @param {number} azimuthDeg - Toward the camera is 0
 * @param {number} elevationDeg
 */
export function skyDirection(azimuthDeg, elevationDeg) {
  const azimuth = THREE.MathUtils.degToRad(azimuthDeg);
  const elevation = THREE.MathUtils.degToRad(elevationDeg);
  return new THREE.Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation)
  );
}

function createSun() {
  const material = new THREE.ShaderMaterial({
    name: 'sun',
    ...GLOWING,
    uniforms: {
      color: { value: new THREE.Color() },
      radius: { value: SKY.sunRadius },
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
      c += color * glow * smoothstep(.9, 1.1, r) * smoothstep(1., .3, d / ${float(SKY.sunQuad / 2)}); float e = length(p - radius * vec2(-.80, .55)) / radius; c += flare * vec3(.52, .66, 1.) * (2.2 * exp(-e * e * 9.) + .30 * exp(-e * 1.6)); gl_FragColor = vec4(c, 1.); }`,
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(SKY.sunQuad, SKY.sunQuad),
    material
  );
  mesh.scale.setScalar(SKY.sunScale);
  mesh.name = 'sun';
  return mesh;
}

/**
 * Suns too far away to be more than a point of light.
 * @param {NumberUniform} dpr
 */
function createCompanions(dpr) {
  const geometry = new THREE.BufferGeometry();
  const vectors = Array(SKY.companions * VECTOR3_COMPONENTS).fill(0);
  geometry.setAttribute('position', attribute(vectors, VECTOR3_COMPONENTS));
  geometry.setAttribute('tint', attribute(vectors, VECTOR3_COMPONENTS));
  geometry.setAttribute('size', attribute(Array(SKY.companions).fill(0), 1));
  const points = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      name: 'companion',
      ...GLOWING,
      uniforms: { dpr },
      vertexShader:
        'attribute vec3 tint; attribute float size; uniform float dpr; varying vec3 c; void main(){ c = tint; gl_PointSize = size * dpr; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:
        'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * (3. * exp(-d * d * 40.) + .3 * exp(-d * 5.)) * smoothstep(1., .6, d), 1.); }',
    })
  );
  points.name = 'companion';
  return points;
}

function ball() {
  const { widthSegments, heightSegments } = SKY.ball;
  return new THREE.SphereGeometry(1, widthSegments, heightSegments);
}

/** A thin belt of dust across the whole sky. */
function createBelt() {
  const mesh = new THREE.Mesh(
    ball(),
    new THREE.ShaderMaterial({
      name: 'belt',
      ...GLOWING,
      side: THREE.BackSide,
      uniforms: {
        pole: { value: new THREE.Vector3() },
        color: { value: new THREE.Color() },
        width: { value: SKY.beltWidth },
      },
      vertexShader: PLAIN_VERTEX,
      fragmentShader: `uniform vec3 pole, color; uniform float width; varying vec3 v; ${NOISE}
      void main(){ vec3 n = normalize(v); float h = (dot(n, pole) + (fbm(n * 3.) - .5) * width * .7) / width; gl_FragColor = vec4(color * exp(-h * h) * (.35 + 1.1 * fbm(n * 9.)), 1.); }`,
    })
  );
  mesh.scale.setScalar(SKY.distance);
  mesh.renderOrder = -1;
  mesh.name = 'belt';
  return mesh;
}

/**
 * The one sky with real air: haze round the horizon, a painted ring of cloud,
 * and two nearer layers that slide past at their own speeds.
 * @param {THREE.Vector3} sunDirection
 */
function createAir(sunDirection) {
  const mesh = new THREE.Mesh(
    ball(),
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
        sunDir: { value: sunDirection },
        sunLight: { value: new THREE.Color() },
        time: { value: 0 },
      },
      vertexShader: PLAIN_VERTEX,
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
  mesh.scale.setScalar(SKY.distance);
  mesh.renderOrder = -2;
  mesh.name = 'air';
  return mesh;
}

const galaxyPole = () =>
  new THREE.Vector3().fromArray(SKY.galaxyPole).normalize();

/** @param {NumberUniform} dpr */
function createStars(dpr) {
  const { stars: STARS } = SKY;
  const pole = galaxyPole();
  const tints = STARS.tints.map(({ color, upTo }) => ({
    color: new THREE.Color(color),
    upTo,
  }));
  let seed = STARS.seed;
  const random = () => {
    seed = (seed * STARS.multiplier) % STARS.modulus;
    return seed / STARS.modulus;
  };
  /** @type {number[]} */
  const positions = [];
  /** @type {number[]} */
  const colors = [];
  /** @type {number[]} */
  const sizes = [];
  while (sizes.length < STARS.count) {
    const at = new THREE.Vector3(
      random() * 2 - 1,
      random() * 2 - 1,
      random() * 2 - 1
    );
    const length = at.length();
    if (length > 1 || length < STARS.minLength) continue;
    at.divideScalar(length);
    const height = at.dot(pole);
    const crowding = Math.exp(-height * height * STARS.bandSharpness);
    if (random() > STARS.sparse + STARS.dense * crowding) continue;
    const magnitude = random() ** STARS.magnitudePower;
    const pick = random();
    const tint = tints.find(({ upTo }) => pick <= upTo)?.color;
    const brightness = STARS.dimmest + STARS.brightness * magnitude;
    positions.push(...at.toArray());
    colors.push(...new THREE.Color(tint).multiplyScalar(brightness).toArray());
    sizes.push(STARS.minSize + STARS.size * magnitude);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', attribute(positions, VECTOR3_COMPONENTS));
  geometry.setAttribute('tint', attribute(colors, VECTOR3_COMPONENTS));
  geometry.setAttribute('size', attribute(sizes, 1));
  const points = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      name: 'stars',
      ...GLOWING,
      uniforms: { dpr },
      vertexShader:
        'attribute vec3 tint; attribute float size; uniform float dpr; varying vec3 c; void main(){ c = tint; gl_PointSize = size * dpr; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww * vec4(1., 1., .99999, 1.); }',
      fragmentShader:
        'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * exp(-d * d * 3.) * smoothstep(1., .7, d), 1.); }',
    })
  );
  points.name = 'stars';
  return points;
}

/**
 * Paints the galaxy once, onto the inside of a cube.
 * @param {THREE.WebGLRenderer} renderer
 * @param {THREE.Camera} camera
 * @param {AbortSignal} signal
 * @returns {Promise<THREE.WebGLCubeRenderTarget>} The caller disposes it
 * @throws When the signal is aborted, or a shader is rejected
 */
export async function paintGalaxy(renderer, camera, signal) {
  const scene = new THREE.Scene();
  const { galaxyBox, galaxyNear, galaxyFar } = SKY;
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(galaxyBox, galaxyBox, galaxyBox),
    new THREE.ShaderMaterial({
      name: 'galaxy',
      side: THREE.BackSide,
      uniforms: { pole: { value: galaxyPole() } },
      vertexShader: PLAIN_VERTEX,
      fragmentShader: `uniform vec3 pole; varying vec3 v; ${NOISE} void main(){ vec3 n = normalize(v); float h = dot(n, pole) + (fbm(n * 2.5) - .5) * .25;
      float band = exp(-h * h * 26.), dust = smoothstep(.42, .66, fbm(n * 5. + 11.)) * exp(-h * h * 110.);
      gl_FragColor = vec4(vec3(.0010, .0024, .0019) + .62 * band * (.25 + 1.1 * fbm(n * 7.)) * mix(vec3(.018, .022, .026), vec3(.040, .032, .024), exp(-h * h * 90.)) * (1. - .8 * dust), 1.); }`,
    })
  );
  scene.add(box);
  const target = new THREE.WebGLCubeRenderTarget(SKY.galaxyPixels, {
    type: THREE.HalfFloatType,
  });
  try {
    await compile(renderer, scene, camera, signal);
    signal.throwIfAborted();
    new THREE.CubeCamera(galaxyNear, galaxyFar, target).update(renderer, scene);
  } catch (error) {
    target.dispose();
    throw error;
  } finally {
    box.geometry.dispose();
    box.material.dispose();
  }
  return target;
}

/**
 * @param {ReturnType<typeof createCompanions>} points
 * @param {NonNullable<StationHeader['companion']>} companion
 */
function placeCompanions(points, companion) {
  const all = /** @type {import('./station-model.js').Companion[]} */ (
    Array.isArray(companion[0]) ? companion : [companion]
  );
  const { position, tint, size } = points.geometry.attributes;
  for (let i = 0; i < SKY.companions; i += 1) {
    const [
      azimuth = 0,
      elevation = 0,
      color = SKY.companionColor,
      px = SKY.companionSize,
    ] = all[i] ?? [0, 0, '#000', 0];
    const at = skyDirection(azimuth, elevation).multiplyScalar(SKY.distance);
    const { r, g, b } = new THREE.Color(color);
    position?.setXYZ(i, at.x, at.y, at.z);
    tint?.setXYZ(i, r, g, b);
    size?.setX(i, px);
  }
  for (const changed of [position, tint, size])
    if (changed) changed.needsUpdate = true;
}

/**
 * @param {object} shared - What the station's scene keeps up to date
 * @param {NumberUniform} shared.dpr
 * @param {THREE.Vector3} shared.sunDirection
 */
export function createSky({ dpr, sunDirection }) {
  const sun = createSun();
  const companions = createCompanions(dpr);
  const belt = createBelt();
  const air = createAir(sunDirection);
  const stars = createStars(dpr);
  const all = [sun, companions, belt, air, stars];
  for (const part of all) part.frustumCulled = false;
  const uniforms = {
    sun: sun.material.uniforms,
    air: air.material.uniforms,
    belt: belt.material.uniforms,
  };
  /**
   * @param {Record<string, THREE.IUniform>} group
   * @param {Record<string, unknown>} values
   */
  const set = (group, values) => {
    for (const [name, value] of Object.entries(values)) {
      const uniform = group[name];
      if (uniform?.value instanceof THREE.Color)
        uniform.value.set(/** @type {string} */ (value));
      else if (uniform) uniform.value = value;
    }
  };

  return {
    parts: { sun, companions, belt, air, stars },

    /**
     * Puts this station's sky in the scene. What it doesn't have stays out, or
     * a fault in that shader would reject a good model.
     * @param {THREE.Scene} scene
     * @param {StationHeader} station
     */
    dress(scene, station) {
      const { star, companion, belt: dust, air: weather } = station;
      scene.remove(...all);
      scene.add(sun);
      set(uniforms.sun, {
        color: star.disc,
        radius: SKY.sunRadius * (star.size ?? 1),
        spots: star.spots ?? 0,
        squash: star.flat ?? 1,
        bands: star.bands ?? 0,
      });
      if (companion) {
        placeCompanions(companions, companion);
        scene.add(companions);
      }
      if (dust) {
        uniforms.belt.pole?.value.fromArray(dust.pole).normalize();
        uniforms.belt.color?.value.set(dust.color).multiplyScalar(dust.power);
        set(uniforms.belt, { width: dust.width });
        scene.add(belt);
      }
      if (weather) {
        set(uniforms.air, { ...weather, sunLight: star.light });
        scene.add(air);
      } else {
        scene.add(stars);
      }
      // Three.js keeps a shader that the driver rejected for as long as its
      // material lives, and that would fail every later station
      for (const part of all) if (!part.parent) part.material.dispose();
    },

    /**
     * Keeps the sky out of reach, however the camera turns.
     * @param {THREE.Camera} camera
     */
    follow(camera) {
      sun.position
        .copy(camera.position)
        .addScaledVector(sunDirection, SKY.distance);
      sun.quaternion.copy(camera.quaternion);
      for (const part of [companions, belt, air])
        part.position.copy(camera.position);
    },

    /**
     * @param {number} time
     * @param {number} flare
     */
    animate(time, flare) {
      set(uniforms.sun, { time, flare });
      set(uniforms.air, { time });
    },

    dispose() {
      for (const part of all) {
        part.geometry.dispose();
        part.material.dispose();
      }
    },
  };
}
