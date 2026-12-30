/**
 * @fileoverview Reads a station's model file, which scripts/stations/kit.py
 * writes, and builds the copies of its parts. Knows nothing of cameras or
 * light.
 */

import * as THREE from 'three';

import { STATION_3D_CONFIG, VECTOR3_COMPONENTS } from '@game/render-config.js';

import { breathe } from './prepare.js';
import { createMaterial, isLit, tileFor } from './station-materials.js';

/** @typedef {[azimuth: number, elevation: number, color?: string, size?: number]} Companion */

/**
 * How one frame shape shows the station. Angles are in degrees.
 * @typedef {object} StationView
 * @property {number} hang - How far the axle tips from upright
 * @property {number} lean - Which way it tips
 * @property {number} roll - About the axle
 * @property {number} fill - Share of the square's width that it fills
 * @property {number} cy - Where its middle sits, from the top of the square
 * @property {number} [el] - The camera's height above it
 * @property {number[]} [target] - What the camera looks at
 */

/**
 * @typedef {object} StationGroup
 * @property {string} name
 * @property {number[]} at
 * @property {number} rpm
 * @property {number} [phase]
 * @property {number} [drift] - Degrees it swings each way
 * @property {number[]} [slide] - How far it travels
 * @property {number} [period] - Seconds for that
 * @property {number} [start] - Where on the way it is at first, from 0 to 1
 * @property {number} [steps] - Moves up in this many steps, like a queue
 * @property {boolean} [back] - Returns the way it came
 */

/**
 * One part and where its bytes are, counted from the end of the header.
 * @typedef {object} StationPart
 * @property {string} name
 * @property {string} mat
 * @property {number} k - The size of the largest coordinate
 * @property {number} nv - Vertices
 * @property {number} ni - Indices
 * @property {number} n - Copies
 * @property {number} pos
 * @property {number} idx
 * @property {number} at
 * @property {number} tint
 * @property {number} uv - Below 0 for none
 * @property {number} [nor]
 */

/**
 * @typedef {object} StationPool
 * @property {number[]} at
 * @property {string} color
 * @property {number} power
 * @property {number} reach
 * @property {boolean} [keep] - Stays when the small things go
 * @property {boolean} [swell]
 */

/**
 * What a model file says about its station.
 * @typedef {object} StationHeader
 * @property {number} id
 * @property {string} lamp
 * @property {number} dark - Share of the windows with no light
 * @property {number[]} pitch - Width and height of a room
 * @property {number} bay - Rooms between two frames
 * @property {number} tile - Size of the shared textures
 * @property {number} glow - Strength of the windows
 * @property {string} [back] - The wall around the windows
 * @property {Record<string, Partial<import('./station-materials.js').MaterialKind>>} [mats]
 * @property {{disc: string, light: string, power: number, spots?: number, size?: number, flat?: number, bands?: number, flare?: boolean | 'steady'}} star
 * @property {[azimuth: number, elevation: number]} sun
 * @property {{desktop: StationView, phone: StationView}} view
 * @property {StationGroup[]} groups
 * @property {StationPart[]} parts
 * @property {StationPool[]} [pools]
 * @property {string[]} [nocast]
 * @property {string[]} [noshadow]
 * @property {string[]} [nofit] - Parts that may leave the picture
 * @property {Companion | Companion[]} [companion]
 * @property {{pole: number[], color: string, power: number, width: number}} [belt]
 * @property {{top: string, haze: string, deep: string, lit: string, shade: string}} [air]
 * @property {{color: string, power: number}} [axis]
 * @property {[period: number, depth: number]} [breathe]
 * @property {boolean} [sway]
 * @property {boolean} [ground] - Stands on a moon
 * @property {number} [fillLight]
 * @property {number} [shadowR]
 * @property {number} [swing] - How far a drag can turn it each way
 * @property {[lowest: number, highest: number]} [polar]
 * @property {number} [near]
 */

/**
 * @typedef {object} StationModel
 * @property {StationHeader} station
 * @property {THREE.Group} root
 * @property {Array<{group: THREE.Group, spec: StationGroup}>} groups
 * @property {Array<{material: THREE.MeshBasicMaterial, late: number}>} beacons
 * @property {THREE.Object3D[]} small
 * @property {Array<{light: THREE.PointLight, spec: StationPool}>} pools
 * @property {THREE.Vector3[]} fitPoints - What the framing keeps in the picture
 * @property {number} reach - The furthest corner of anything, framed or not
 * @property {() => void} dispose
 */

const { file: FILE, shape: SHAPE, seed: SEED } = STATION_3D_CONFIG;
const DUSTY = ['rock', 'dust'];

/**
 * A number that is known to be there: the file's own counts say so.
 * @param {ArrayLike<number>} values
 * @param {number} i
 */
const valueAt = (values, i) => /** @type {number} */ (values[i]);

/**
 * @param {ArrayBuffer} buffer
 * @returns {{station: StationHeader, body: ArrayBuffer}}
 * @internal
 */
export function readModelFile(buffer) {
  const length = new DataView(buffer).getUint32(0, true);
  const start = FILE.headerStart + length;
  const text = new TextDecoder().decode(
    new Uint8Array(buffer, FILE.headerStart, length)
  );
  return { station: JSON.parse(text), body: buffer.slice(start) };
}

/**
 * Gives every face its own three corners. Faces are flat, and smoothed only
 * where neighbours meet at a shallow angle.
 * @param {Float32Array} corners
 * @param {Uint16Array} indices
 * @param {number} creaseDeg
 * @internal
 */
export function creased(corners, indices, creaseDeg) {
  const count = indices.length;
  const crease = Math.cos(THREE.MathUtils.degToRad(creaseDeg));
  const positions = new Float32Array(count * VECTOR3_COMPONENTS);
  const normals = new Float32Array(count * VECTOR3_COMPONENTS);
  indices.forEach((vertex, i) => {
    for (let axis = 0; axis < VECTOR3_COMPONENTS; axis += 1)
      positions[i * VECTOR3_COMPONENTS + axis] = valueAt(
        corners,
        vertex * VECTOR3_COMPONENTS + axis
      );
  });

  /** @type {Map<string, number[]>} */
  const facesAt = new Map();
  /** @type {string[]} */
  const keys = [];
  /** @type {Array<{weighted: THREE.Vector3, unit: THREE.Vector3}>} */
  const faces = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let face = 0; face * VECTOR3_COMPONENTS < count; face += 1) {
    const first = face * VECTOR3_COMPONENTS;
    const [p, q, r] = [first, first + 1, first + 2].map(
      (corner) => corner * VECTOR3_COMPONENTS
    );
    a.fromArray(positions, p);
    b.fromArray(positions, q).sub(a);
    c.fromArray(positions, r).sub(a);
    // Longer for a larger face, so that it counts for more
    const weighted = b.clone().cross(c);
    faces.push({ weighted, unit: weighted.clone().normalize() });
    for (let i = first; i < first + VECTOR3_COMPONENTS; i += 1) {
      a.fromArray(positions, i * VECTOR3_COMPONENTS)
        .multiplyScalar(SHAPE.weldSteps)
        .round();
      const key = a.toArray().join();
      keys.push(key);
      const shared = facesAt.get(key);
      if (shared) shared.push(face);
      else facesAt.set(key, [face]);
    }
  }
  faces.forEach(({ unit }, face) => {
    const first = face * VECTOR3_COMPONENTS;
    for (let i = first; i < first + VECTOR3_COMPONENTS; i += 1) {
      a.set(0, 0, 0);
      for (const other of facesAt.get(/** @type {string} */ (keys[i])) ?? []) {
        const near = faces[other];
        if (near && near.unit.dot(unit) > crease) a.add(near.weighted);
      }
      a.normalize().toArray(normals, i * VECTOR3_COMPONENTS);
    }
  });
  return { positions, normals };
}

/**
 * @param {ArrayBuffer} body
 * @param {StationPart} part
 */
function readPart(body, part) {
  const { nv, ni, n } = part;
  const indices = new Uint16Array(
    body.slice(part.idx, part.idx + ni * Uint16Array.BYTES_PER_ELEMENT)
  );
  const raw = new Int16Array(
    body.slice(
      part.pos,
      part.pos + nv * VECTOR3_COMPONENTS * Int16Array.BYTES_PER_ELEMENT
    )
  );
  const corners = Float32Array.from(
    raw,
    (value) => (value / FILE.positionUnit) * part.k
  );
  const { positions, normals } = creased(
    corners,
    indices,
    DUSTY.includes(part.mat) ? SHAPE.softCreaseDeg : SHAPE.creaseDeg
  );
  if (part.nor !== undefined) {
    const own = new Int8Array(body, part.nor, nv * VECTOR3_COMPONENTS);
    indices.forEach((vertex, i) => {
      for (let axis = 0; axis < VECTOR3_COMPONENTS; axis += 1)
        normals[i * VECTOR3_COMPONENTS + axis] =
          valueAt(own, vertex * VECTOR3_COMPONENTS + axis) / FILE.normalUnit;
    });
  }
  /** @type {Float32Array | null} */
  let uvs = null;
  if (part.uv >= 0) {
    const packed = new Uint16Array(
      body.slice(part.uv, part.uv + nv * 2 * Uint16Array.BYTES_PER_ELEMENT)
    );
    const unpacked = new Float32Array(ni * 2);
    indices.forEach((vertex, i) => {
      unpacked[i * 2] = valueAt(packed, vertex * 2) / FILE.uvUnit;
      unpacked[i * 2 + 1] = valueAt(packed, vertex * 2 + 1) / FILE.uvUnit;
    });
    uvs = unpacked;
  }
  return {
    corners,
    positions,
    normals,
    uvs,
    copies: new Float32Array(
      body.slice(
        part.at,
        part.at + n * FILE.copyStride * Float32Array.BYTES_PER_ELEMENT
      )
    ),
    tints: new Uint8Array(body, part.tint, n * FILE.tintStride),
  };
}

/** @param {StationPart} part @param {Uint8Array} tints */
function copiesByGroup(part, tints) {
  /** @type {Map<number, number[]>} */
  const sets = new Map();
  for (let copy = 0; copy < part.n; copy += 1) {
    const mark = valueAt(tints, copy * FILE.tintStride + FILE.tintGroup);
    const set = sets.get(mark);
    if (set) set.push(copy);
    else sets.set(mark, [copy]);
  }
  return sets;
}

/** @param {Float32Array} copies @param {number} copy */
function placeOf(copies, copy) {
  const at = copy * FILE.copyStride;
  return new THREE.Matrix4().compose(
    new THREE.Vector3().fromArray(copies, at),
    new THREE.Quaternion().fromArray(copies, at + FILE.copyTurn),
    new THREE.Vector3().fromArray(copies, at + FILE.copyScale)
  );
}

/**
 * Builds a station a slice at a time, so that a slow phone can still answer.
 *
 * @param {ArrayBuffer} buffer - The model file
 * @param {object} from
 * @param {THREE.Texture} from.map - The station's own texture. The model
 *   disposes it.
 * @param {(name: string) => Promise<THREE.Texture>} from.loadTile - The shared
 *   textures stay the caller's
 * @param {import('./station-materials.js').SharedUniforms} from.shared
 * @returns {Promise<StationModel>}
 */
export async function buildStation(buffer, { map, loadTile, shared }) {
  const { station, body } = readModelFile(buffer);
  const root = new THREE.Group();
  const groups = station.groups.map((spec) => {
    const group = new THREE.Group();
    group.name = spec.name;
    group.position.fromArray(spec.at);
    root.add(group);
    return { group, spec };
  });
  /** @type {Set<{dispose: () => void}>} */
  const owned = new Set([map]);
  /** @type {StationModel} */
  const model = {
    station,
    root,
    groups,
    beacons: [],
    small: [],
    pools: [],
    fitPoints: [],
    reach: 0,
    dispose: () => {
      for (const resource of owned) resource.dispose();
      owned.clear();
    },
  };
  /** @type {Map<string, THREE.Material>} */
  const materials = new Map();
  /** @param {string} kind */
  const materialFor = async (kind) => {
    const made = materials.get(kind);
    if (made) return made;
    const tileName = tileFor(kind, station);
    const tile = tileName ? await loadTile(tileName) : null;
    const material = createMaterial(kind, { station, map, tile, shared });
    materials.set(kind, material);
    owned.add(material);
    return material;
  };

  try {
    let sliceStart = performance.now();
    for (const part of station.parts) {
      if (performance.now() - sliceStart > STATION_3D_CONFIG.loadSliceMs) {
        await breathe();
        sliceStart = performance.now();
      }
      addPart(part, readPart(body, part), await materialFor(part.mat));
    }
  } catch (error) {
    model.dispose();
    throw error;
  }

  for (const spec of station.pools ?? []) {
    const light = new THREE.PointLight(
      spec.color,
      spec.power,
      spec.reach,
      STATION_3D_CONFIG.light.poolDecay
    );
    light.position.fromArray(spec.at);
    root.add(light);
    model.pools.push({ light, spec });
  }
  return model;

  /**
   * @param {StationPart} part
   * @param {ReturnType<typeof readPart>} read
   * @param {THREE.Material} material
   */
  function addPart(part, read, material) {
    const shape = {
      position: new THREE.BufferAttribute(read.positions, VECTOR3_COMPONENTS),
      normal: new THREE.BufferAttribute(read.normals, VECTOR3_COMPONENTS),
      ...(read.uvs && { uv: new THREE.BufferAttribute(read.uvs, 2) }),
    };
    const lit = isLit(part.mat);
    for (const [mark, copies] of copiesByGroup(part, read.tints)) {
      const place = groups[mark & FILE.groupMask];
      if (!place) throw new Error(`${part.name} is in no group`);
      const geometry = new THREE.InstancedBufferGeometry();
      for (const [name, values] of Object.entries(shape))
        geometry.setAttribute(name, values);
      const mesh = new THREE.InstancedMesh(geometry, material, copies.length);
      const seeds = new Float32Array(copies.length);
      const color = new THREE.Color();
      copies.forEach((copy, i) => {
        const matrix = placeOf(read.copies, copy);
        const tint = copy * FILE.tintStride;
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(
          i,
          color.setRGB(
            valueAt(read.tints, tint) / FILE.tintUnit,
            valueAt(read.tints, tint + 1) / FILE.tintUnit,
            valueAt(read.tints, tint + 2) / FILE.tintUnit
          )
        );
        seeds[i] = ((copy * SEED.step + SEED.offset) % SEED.count) / SEED.count;
        measure(part, read, matrix, place.group.position);
      });
      geometry.setAttribute(
        'seed',
        new THREE.InstancedBufferAttribute(seeds, 1)
      );
      mesh.name = part.name;
      mesh.castShadow =
        lit && part.mat !== 'land' && !station.nocast?.includes(part.name);
      mesh.receiveShadow = lit && !station.noshadow?.includes(part.name);
      mesh.userData.small = Boolean(mark & FILE.smallBit);
      if (mesh.userData.small) model.small.push(mesh);
      if (part.mat === 'glass')
        mesh.renderOrder = STATION_3D_CONFIG.materials.glassOrder;
      if (part.name === 'beacon') {
        // Its own copy, because each beacon pulses at its own moment
        const pulsing = /** @type {THREE.MeshBasicMaterial} */ (
          material.clone()
        );
        mesh.material = pulsing;
        owned.add(pulsing);
        model.beacons.push({
          material: pulsing,
          late: (place.spec.start ?? 0) * 2 * Math.PI,
        });
      }
      owned.add(geometry);
      owned.add(mesh);
      place.group.add(mesh);
    }
  }

  /**
   * @param {StationPart} part
   * @param {ReturnType<typeof readPart>} read
   * @param {THREE.Matrix4} matrix
   * @param {THREE.Vector3} offset
   */
  function measure(part, read, matrix, offset) {
    const corner = new THREE.Vector3();
    for (let v = 0; v < read.corners.length; v += VECTOR3_COMPONENTS) {
      corner.fromArray(read.corners, v).applyMatrix4(matrix).add(offset);
      model.reach = Math.max(model.reach, corner.length());
    }
    if (station.nofit?.includes(part.name)) return;
    for (let v = 0; v < read.positions.length; v += SHAPE.fitStride)
      model.fitPoints.push(
        new THREE.Vector3()
          .fromArray(read.positions, v)
          .applyMatrix4(matrix)
          .add(offset)
      );
  }
}
