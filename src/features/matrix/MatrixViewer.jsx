/**
 * @fileoverview The part of the code viewer that downloads when it is opened.
 */

import codeMap from 'virtual:code-map';

import { MatrixPanel } from './MatrixPanel.jsx';
import { SourceView } from './SourceView.jsx';

const byPath = new Map(codeMap.files.map((file) => [file.path, file]));

/** @param {string} path */
export const labelOf = (path) => byPath.get(path)?.label ?? path;

/**
 * @param {object} props
 * @param {import('./matrix-navigation.js').Place} props.place
 * @param {(move: import('./matrix-navigation.js').Move) => void} props.onMove
 */
export function MatrixViewer({ place, onMove }) {
  const file = place.file ? byPath.get(place.file) : undefined;
  if (place.source && file) return <SourceView file={file} />;
  return (
    <MatrixPanel
      key={place.file ?? place.region ?? 'top'}
      map={codeMap}
      place={place}
      onMove={onMove}
    />
  );
}
