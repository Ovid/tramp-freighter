/** @fileoverview One file's source in the code viewer. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useT } from '@hooks/useLocale.js';

import { highlight } from './highlight.js';
import { loadSource } from './source-files.js';

import styles from './SourceView.module.css';

/**
 * Takes focus when it opens, and again for each new file.
 *
 * @param {object} props
 * @param {import('virtual:code-map').CodeFile} props.file
 * @param {(path: string) => Promise<string>} [props.load] - Called again
 *   whenever a different function is passed, so keep it stable
 */
export function SourceView({ file, load = loadSource }) {
  const t = useT();
  const headingRef = useRef(/** @type {HTMLHeadingElement | null} */ (null));
  const { path, label } = file;
  // Kept with its path, so one file's text never shows under another's name
  const [result, setResult] = useState(
    /** @type {{path: string, parts: import('./highlight.js').Part[] | null} | null} */ (
      null
    )
  );
  const arrived = result?.path === path ? result : null;

  useLayoutEffect(() => {
    headingRef.current?.focus();
  }, [path]);

  useEffect(() => {
    let current = true;
    load(path).then(
      (text) => current && setResult({ path, parts: highlight(text) }),
      (error) => {
        if (!current) return;
        // The visitor is told to check the connection, but it may be a bug
        console.error(`The source of ${path} could not load:`, error);
        setResult({ path, parts: null });
      }
    );
    return () => {
      current = false;
    };
  }, [path, load]);

  return (
    <div className={styles.source}>
      <h2 ref={headingRef} tabIndex={-1} className={styles.heading} lang="en">
        {label}
      </h2>
      {!arrived ? (
        <p role="status">{t('matrix.source.loading')}</p>
      ) : arrived.parts === null ? (
        <p role="alert">{t('matrix.source.failed')}</p>
      ) : (
        <pre
          className={styles.text}
          role="region"
          aria-label={label}
          lang="en"
          // Focusable so that the keyboard can scroll it
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
        >
          {arrived.parts.map(({ text, kind }, index) =>
            kind ? (
              <span key={index} data-kind={kind}>
                {text}
              </span>
            ) : (
              text
            )
          )}
        </pre>
      )}
    </div>
  );
}
