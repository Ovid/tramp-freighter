import { readdirSync, readFileSync } from 'fs';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';

import { swap } from '../../src/features/station-3d/glsl.js';
import {
  dragLimits,
  frameShot,
  viewOffset,
} from '../../src/features/station-3d/station-framing.js';
import {
  createMaterial,
  createSharedUniforms,
  tileFor,
} from '../../src/features/station-3d/station-materials.js';
import {
  buildStation,
  creased,
  readModelFile,
} from '../../src/features/station-3d/station-model.js';
import { pose } from '../../src/features/station-3d/station-motion.js';
import { createSky } from '../../src/features/station-3d/station-sky.js';

const IDS = readdirSync('public/stations')
  .map((name) => /^station_(\d+)\.bin$/.exec(name)?.[1])
  .filter(Boolean)
  .map(Number);

const fileOf = (id) => {
  const bytes = readFileSync(`public/stations/station_${id}.bin`);
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  );
};
const build = async (id, shared = createSharedUniforms()) => {
  const map = new THREE.Texture();
  const model = await buildStation(fileOf(id), {
    map,
    loadTile: async () => new THREE.Texture(),
    shared,
  });
  return { model, map, shared };
};
const meshes = (model) => {
  const found = [];
  model.root.traverse((o) => o.isInstancedMesh && found.push(o));
  return found;
};

describe('reading a model file', () => {
  it('places every copy of every part', async () => {
    const { model } = await build(0);
    const { parts } = readModelFile(fileOf(0)).station;
    const copies = meshes(model).reduce((n, mesh) => n + mesh.count, 0);
    expect(copies).toBe(parts.reduce((n, part) => n + part.n, 0));
    expect(model.reach).toBeGreaterThan(0);
    expect(model.fitPoints.length).toBeGreaterThan(0);
  });

  it('keeps every corner finite, and every normal one long', async () => {
    const { model } = await build(7);
    for (const mesh of meshes(model)) {
      const { position, normal } = mesh.geometry.attributes;
      expect(position.array.every(Number.isFinite)).toBe(true);
      const first = new THREE.Vector3().fromBufferAttribute(normal, 0);
      expect(first.length()).toBeCloseTo(1, 1);
    }
  });

  it('frees everything it made, and the texture it was given', async () => {
    const { model, map } = await build(0);
    const freed = vi.fn();
    const owned = [
      map,
      ...meshes(model).flatMap((mesh) => [mesh, mesh.geometry, mesh.material]),
    ];
    for (const one of new Set(owned)) one.addEventListener('dispose', freed);
    model.dispose();
    expect(freed).toHaveBeenCalledTimes(new Set(owned).size);
  });

  it('frees what it had made if a shared texture is missing', async () => {
    const map = new THREE.Texture();
    const freed = vi.fn();
    map.addEventListener('dispose', freed);
    await expect(
      buildStation(fileOf(0), {
        map,
        loadTile: () => Promise.reject(new Error('no tile')),
        shared: createSharedUniforms(),
      })
    ).rejects.toThrow('no tile');
    expect(freed).toHaveBeenCalledOnce();
  });
});

describe('smoothing', () => {
  // Two square faces that share an edge, the second folded by this angle
  const fold = (degrees) => {
    const bend = THREE.MathUtils.degToRad(degrees);
    const corners = [
      [-1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [Math.cos(bend), 0, -Math.sin(bend)],
    ].flat();
    return creased(
      Float32Array.from(corners),
      Uint16Array.from([0, 1, 2, 1, 3, 2]),
      33
    ).normals;
  };
  const normalAt = (normals, corner) => [
    ...normals.slice(corner * 3, corner * 3 + 3),
  ];

  it('blends faces that meet at a shallow angle', () => {
    const normals = fold(20);
    expect(normalAt(normals, 1)[0]).toBeGreaterThan(0.1);
    expect(normalAt(normals, 1)).toEqual(normalAt(normals, 3));
  });

  it('keeps a sharp edge sharp', () => {
    const [x, y, z] = normalAt(fold(60), 1);
    expect([x, y, z]).toEqual([0, 0, 1]);
  });
});

describe('materials', () => {
  const kinds = IDS.flatMap((id) => {
    const { station } = readModelFile(fileOf(id));
    const used = new Set(station.parts.map(({ mat }) => mat));
    return [...used].map((kind) => [kind, station]);
  });

  it('patches the shaders of every material that a station uses', () => {
    for (const [kind, station] of kinds) {
      const tile = tileFor(kind, station) && new THREE.Texture();
      const material = createMaterial(kind, {
        station,
        map: new THREE.Texture(),
        tile,
        shared: createSharedUniforms(),
      });
      expect(material.name).toBe(kind);
      if (!tile) continue;
      const { uniforms, vertexShader, fragmentShader } =
        THREE.ShaderLib.physical;
      const shader = {
        uniforms: { ...uniforms },
        vertexShader,
        fragmentShader,
      };
      material.onBeforeCompile(shader);
      // A whole number without a point is a type error in a shader
      expect(shader.fragmentShader).not.toMatch(/tl \* 1\.12, \d+\)/);
      expect(shader.fragmentShader).not.toMatch(/breath \* \d+;/);
      expect(shader.uniforms.tile.value).toBe(tile);
    }
  });

  it("leaves Three.js's own shaders as they are, for the star map", () => {
    expect(THREE.ShaderChunk.lights_pars_begin).toContain('distanceFalloff');
  });

  it('refuses a material that nobody described', () => {
    expect(() => tileFor('cheese', { mats: {} })).toThrow('cheese');
  });

  it('stops when a new Three.js has rewritten a line it patches', () => {
    expect(() => swap('void main(){}', 'missing', 'x')).toThrow('missing');
    expect(swap('a', 'a', '$&$&')).toBe('$&$&');
  });
});

describe('framing', () => {
  it.each(
    IDS.flatMap((id) => [
      [id, 'desktop'],
      [id, 'phone'],
    ])
  )('station %i fills its share of the %s picture', async (id, shape) => {
    const { model } = await build(id);
    const shot = frameShot(model, shape);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 1000);
    camera.position
      .copy(shot.toCamera)
      .multiplyScalar(shot.distance)
      .add(shot.target);
    camera.lookAt(shot.target);
    camera.updateMatrixWorld();
    const across = model.fitPoints.map(
      (point) => point.clone().applyQuaternion(shot.hung).project(camera).x
    );
    const width =
      (across.reduce((a, b) => Math.max(a, b)) -
        across.reduce((a, b) => Math.min(a, b))) /
      2;
    expect(width).toBeCloseTo(model.station.view[shape].fill, 2);
    expect(shot.near).toBeGreaterThan(0);
    expect(shot.far).toBeGreaterThan(shot.distance);
  });

  it('puts a square that is off the corner of the canvas where it lies', () => {
    const { station } = readModelFile(fileOf(0));
    const shot = { centerX: 0, centerY: 0 };
    const at = (left, top) =>
      viewOffset(shot, station, 'desktop', { left, top, side: 100 });
    expect(at(30, 20).x).toBe(at(0, 0).x - 30);
    expect(at(30, 20).y).toBe(at(0, 0).y - 20);
  });

  it('lets a phone turn a station sideways only', () => {
    const { station } = readModelFile(fileOf(0));
    const limits = dragLimits(station, 'phone', 0.1);
    expect(limits.minPolarAngle).toBe(limits.maxPolarAngle);
    const wide = dragLimits(station, 'desktop', 0.1);
    expect(wide.minPolarAngle).toBeLessThan(wide.maxPolarAngle);
    expect(wide.maxAzimuthAngle).toBe(Infinity);
  });

  it('keeps the camera out of the rock around a crater', () => {
    const swinging = IDS.map((id) => readModelFile(fileOf(id)).station).filter(
      (station) => station.swing
    );
    expect(swinging.length).toBeGreaterThan(0);
    for (const station of swinging) {
      const { maxAzimuthAngle } = dragLimits(station, 'desktop', 0.1);
      expect(maxAzimuthAngle).toBeCloseTo((station.swing * Math.PI) / 180);
    }
  });
});

describe('motion', () => {
  const stage = async (id) => {
    const { model, shared } = await build(id);
    const sky = createSky({
      dpr: shared.dpr,
      sunDirection: shared.sunDirection.value,
    });
    const sunlight = new THREE.DirectionalLight();
    const at = (time, rest) =>
      pose(model, {
        time,
        calm: false,
        small: true,
        shared,
        sunlight,
        sky,
        ...rest,
      });
    return { model, shared, sky, sunlight, at };
  };
  const has = (test) =>
    IDS.find((id) => test(readModelFile(fileOf(id)).station));
  const flareOf = ({ sky }) => sky.parts.sun.material.uniforms.flare.value;

  it('turns a wheel at its own rate', async () => {
    const { model, at } = await stage(0);
    const { group, spec } = model.groups.find((g) => g.spec.name === 'wheel');
    at(30);
    expect(group.rotation.y).toBeCloseTo(spec.rpm * Math.PI);
  });

  it('shrinks a traveller to nothing where it starts over', async () => {
    const { model, at } = await stage(
      has((s) => s.groups.some((g) => g.slide && !g.back && !g.steps))
    );
    const { group, spec } = model.groups.find(
      (g) => g.spec.slide && !g.spec.back && !g.spec.steps
    );
    at(-(spec.start ?? 0) * spec.period);
    expect(group.scale.x).toBeLessThan(0.01);
    at((1 / 2 - (spec.start ?? 0)) * spec.period);
    expect(group.scale.x).toBe(1);
  });

  it('brings a lift home again', async () => {
    const id = has((s) => s.groups.some((g) => g.slide && g.back));
    const { model, at } = await stage(id);
    const { group, spec } = model.groups.find((g) => g.spec.back);
    at(-(spec.start ?? 0) * spec.period);
    expect(group.position.toArray()).toEqual(
      spec.at.map((v) => expect.closeTo(v))
    );
    expect(group.scale.x).toBe(1);
  });

  it('flares once a minute, and not under reduced motion', async () => {
    const scene = await stage(has((s) => s.star.flare === true));
    scene.at(10);
    const usual = scene.sunlight.intensity;
    expect(flareOf(scene)).toBe(0);
    scene.at(23);
    expect(flareOf(scene)).toBe(1);
    expect(scene.sunlight.intensity).toBeGreaterThan(usual);
    scene.at(23, { calm: true });
    expect(flareOf(scene)).toBe(0);
    expect(scene.sunlight.intensity).toBe(usual);
  });

  it('holds a steady spot, whatever the time', async () => {
    const scene = await stage(has((s) => s.star.flare === 'steady'));
    scene.at(0);
    const spot = flareOf(scene);
    expect(spot).toBeGreaterThan(0);
    scene.at(23);
    expect(flareOf(scene)).toBe(spot);
  });

  it('holds beacons, signs, dishes, and furnaces still for reduced motion', async () => {
    const scene = await stage(has((s) => s.sway));
    scene.at(7, { calm: true });
    const { model, shared } = scene;
    for (const { material } of model.beacons) expect(material.color.r).toBe(1);
    expect(shared.signTime.value).toBe(0);
    expect(shared.breath.value).toBe(1);
    const dish = model.groups.find((g) => g.spec.name === 'dish');
    expect(dish.group.rotation.y).toBe(0);
  });

  it('puts out the small lights when the small things go', async () => {
    const { model, at } = await stage(
      has((s) => s.pools?.some((p) => !p.keep))
    );
    at(0, { small: false });
    for (const { light, spec } of model.pools)
      expect(light.intensity > 0).toBe(Boolean(spec.keep));
  });
});

describe('sky', () => {
  it('puts in only what the station has, so a fault elsewhere is no matter', () => {
    const shared = createSharedUniforms();
    const sky = createSky({
      dpr: shared.dpr,
      sunDirection: shared.sunDirection.value,
    });
    const scene = new THREE.Scene();
    for (const id of IDS) {
      const { station } = readModelFile(fileOf(id));
      sky.dress(scene, station);
      expect(scene.children.map(({ name }) => name).sort()).toEqual(
        [
          'sun',
          station.companion && 'companion',
          station.belt && 'belt',
          station.air ? 'air' : 'stars',
        ]
          .filter(Boolean)
          .sort()
      );
    }
  });
});
