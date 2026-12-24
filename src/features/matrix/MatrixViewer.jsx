/**
 * @fileoverview The part of the code viewer that downloads when it is opened.
 */

import codeMap from 'virtual:code-map';

import { MatrixPanel } from './MatrixPanel.jsx';
import { MatrixSphere } from './MatrixSphere.jsx';
import { SourceView } from './SourceView.jsx';
import { SplitView } from './SplitView.jsx';

const byPath = new Map(codeMap.files.map((file) => [file.path, file]));

/**
 * Returns the file's label, or `path` itself if it isn't on the code map.
 *
 * @param {string} path
 */
export const labelOf = (path) => byPath.get(path)?.label ?? path;

/**
 * @param {object} props
 * @param {import('./matrix-navigation.js').Place} props.place
 * @param {(move: import('./matrix-navigation.js').Move) => void} props.onMove
 */
export function MatrixViewer({ place, onMove }) {
  const file = place.file ? byPath.get(place.file) : undefined;
  const reading = place.source && file;
  return (
    <SplitView
      reading={Boolean(reading)}
      sphere={<MatrixSphere map={codeMap} place={place} onMove={onMove} />}
      text={
        reading ? (
          <SourceView file={file} />
        ) : (
          <MatrixPanel
            key={place.file ?? place.region ?? 'top'}
            map={codeMap}
            place={place}
            onMove={onMove}
          />
        )
      }
    />
  );
}
