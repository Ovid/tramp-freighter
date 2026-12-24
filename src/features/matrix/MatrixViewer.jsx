/**
 * @fileoverview The part of the code viewer that downloads when it is opened.
 */

import codeMap from 'virtual:code-map';

import { MatrixPanel } from './MatrixPanel.jsx';
import { MatrixSphere } from './MatrixSphere.jsx';
import { SourceView } from './SourceView.jsx';

import styles from './MatrixViewer.module.css';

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
  const reading = place.source && file;
  return (
    <div className={`${styles.viewer} ${reading ? styles.reading : ''}`}>
      <MatrixSphere map={codeMap} place={place} onMove={onMove} />
      <div className={styles.text}>
        {reading ? (
          <SourceView file={file} />
        ) : (
          <MatrixPanel
            key={place.file ?? place.region ?? 'top'}
            map={codeMap}
            place={place}
            onMove={onMove}
          />
        )}
      </div>
    </div>
  );
}
