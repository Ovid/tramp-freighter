/**
 * @fileoverview Downloads the 3D stations and the code that draws them. The
 * shell uses this, so it must never import the renderer except through
 * import().
 */

/** @param {string} file - In public/stations */
export const stationFileUrl = (file) =>
  `${import.meta.env.BASE_URL}stations/${file}`;

export const loadRenderer = () => import('./station-scene.js');

/**
 * Puts a station in the browser's cache, for when the ship docks. Says nothing
 * about a failure, because docking asks again.
 * @param {number} id
 */
export function preloadStation(id) {
  const files = [`station_${id}.bin`, `station_${id}.webp`];
  for (const download of [
    loadRenderer(),
    ...files.map((file) => fetch(stationFileUrl(file))),
  ])
    download.catch(() => {});
}
