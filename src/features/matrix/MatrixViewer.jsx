/**
 * @fileoverview The part of the code viewer that downloads when it is opened.
 */

import codeMap from 'virtual:code-map';

const byPath = new Map(codeMap.files.map((file) => [file.path, file]));

/** @param {string} path */
export const labelOf = (path) => byPath.get(path)?.label ?? path;

/**
 * @param {object} props
 * @param {import('./matrix-navigation.js').Place} props.place
 * @param {(move: import('./matrix-navigation.js').Move) => void} props.onMove
 */
export function MatrixViewer({ place }) {
  return <h2>{place.file ?? place.region ?? codeMap.totals.files}</h2>;
}
