/**
 * @fileoverview Where each file goes on the code sphere, and how the regions
 * are linked. Pure geometry: matrix-scene.js draws it.
 */

import * as THREE from 'three';

import { MATRIX_CONFIG } from '@game/render-config.js';

/** @typedef {import('virtual:code-map').CodeFile} CodeFile */

const GOLDEN_ANGLE = Math.PI * (Math.sqrt(MATRIX_CONFIG.goldenRoot) + 1);

/**
 * `count` points spread evenly over the sphere, along a spiral from pole to
 * pole. Each has its own height, so no two can meet.
 *
 * @param {number} count
 */
function spreadPoints(count) {
  return Array.from({ length: count }, (_, i) =>
    new THREE.Vector3().setFromSphericalCoords(
      MATRIX_CONFIG.radius,
      Math.acos(1 - (2 * i + 1) / count),
      (i * GOLDEN_ANGLE) % (Math.PI * 2)
    )
  );
}

/** @param {string} a @param {string} b */
const byText = (a, b) => (a < b ? -1 : Number(a > b));

/**
 * Returns each file's place by path, spread evenly over the sphere with every
 * region in a patch of its own. The files' order makes no difference.
 *
 * @param {Array<Pick<CodeFile, 'path' | 'region'>>} files
 * @returns {Map<string, THREE.Vector3>}
 */
export function layoutSphere(files) {
  /** @type {Map<string, string[]>} */
  const waiting = new Map();
  const sorted = [...files].sort((a, b) => byText(a.path, b.path));
  for (const { path, region } of sorted) {
    waiting.set(region, [...(waiting.get(region) ?? []), path]);
  }
  const regions = [...waiting.keys()].sort(byText);
  const centers = spreadPoints(regions.length);

  // Every region bids for every point, nearest first, until it has enough
  const bids = spreadPoints(files.length).flatMap((point, index) =>
    regions.map((region, i) => ({
      point,
      index,
      region,
      distance: point.distanceTo(centers[i] ?? point),
    }))
  );
  bids.sort((a, b) => a.distance - b.distance);
  const taken = new Set();
  /** @type {Map<string, THREE.Vector3>} */
  const places = new Map();
  for (const { point, index, region } of bids) {
    if (taken.has(index)) continue;
    const path = waiting.get(region)?.shift();
    if (path === undefined) continue;
    taken.add(index);
    places.set(path, point);
  }
  return places;
}

/**
 * Returns how many links there are between each pair of regions, both
 * directions counted together. A pair with none is left out, and which of the
 * two is `from` means nothing.
 *
 * @param {Array<Pick<CodeFile, 'path' | 'region' | 'uses'>>} files
 * @returns {Array<{from: string, to: string, count: number}>}
 */
export function regionLinks(files) {
  const regionOf = new Map(files.map(({ path, region }) => [path, region]));
  /** @type {Array<{from: string, to: string, count: number}>} */
  const links = [];
  for (const { region: from, uses } of files) {
    for (const path of uses) {
      const to = regionOf.get(path);
      if (to === undefined || to === from) continue;
      const link = links.find(
        (l) =>
          (l.from === from && l.to === to) || (l.from === to && l.to === from)
      );
      if (link) link.count += 1;
      else links.push({ from, to, count: 1 });
    }
  }
  return links;
}
