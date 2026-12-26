/**
 * @fileoverview The code viewer's dialog shell: the trail, the way back to the
 * game, and what shows while the rest downloads or after it fails. It ships
 * with the game, so it must stay small and never import the viewer itself,
 * except through import().
 */

import { useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import {
  isTopFocusTrap,
  mayTakeFocus,
  useFocusTrap,
} from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';

import { ErrorBoundary } from '@components/ErrorBoundary';
import { DoubleClickGuard } from '@features/danger/DoubleClickGuard';

import { loadViewer } from './load-viewer.js';
import { levelOf, navigate, regionKey, TOP } from './matrix-navigation.js';

import styles from './MatrixDialog.module.css';

/** @typedef {import('./matrix-navigation.js').Level} Level */
/** @typedef {Awaited<ReturnType<typeof loadViewer>>} ViewerModule */

/** @type {Level[]} */
const LEVELS = ['top', 'region', 'file', 'source'];

/**
 * Escape goes up one level, and closes the dialog only from the top.
 *
 * @param {object} props
 * @param {() => void} props.onClose
 * @param {() => Promise<ViewerModule>} [props.load] - Called again whenever a
 *   different function is passed, so keep it stable
 */
export function MatrixDialog({ onClose, load = loadViewer }) {
  const t = useT();
  const dialogRef = useRef(null);
  const backRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const [place, move] = useReducer(navigate, TOP);
  const [viewer, setViewer] = useState(
    /** @type {ViewerModule | null} */ (null)
  );
  const [failed, setFailed] = useState(false);
  const [crashed, setCrashed] = useState(false);
  // With nothing left to navigate, the only step is out
  const level = crashed ? 'top' : levelOf(place);

  useFocusTrap(dialogRef);

  // Not React.lazy, which remembers a failure until the page is reloaded
  useEffect(() => {
    let current = true;
    load().then(
      (loaded) => current && setViewer(loaded),
      (error) => {
        if (!current) return;
        // The visitor is told to check the connection, but it may be a bug
        console.error('The code viewer could not load:', error);
        setFailed(true);
      }
    );
    return () => {
      current = false;
    };
  }, [load]);

  // Whatever had focus went down with the viewer
  useEffect(() => {
    const back = backRef.current;
    if (crashed && back && mayTakeFocus(back)) back.focus();
  }, [crashed]);

  useEffect(() => {
    /** @param {KeyboardEvent} event */
    const handleEscape = (event) => {
      if (
        event.key !== 'Escape' ||
        event.repeat ||
        !isTopFocusTrap(dialogRef)
      ) {
        return;
      }
      // React can remove this dialog before the next document listener runs,
      // which would then take the key for its own panel
      event.stopImmediatePropagation();
      if (level === 'top') onClose();
      else move({ type: 'up' });
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [level, onClose]);

  /** @type {Record<Level, () => string>} */
  const stepText = {
    top: () => t('matrix.trail.top'),
    region: () => (place.region ? t(regionKey(place.region)) : ''),
    file: () => viewer?.labelOf(place.file ?? '') ?? '',
    source: () => t('matrix.trail.source'),
  };

  // A file's name is quoted from the project, so it stays in English
  /** @param {Level} step */
  const stepLang = (step) => (step === 'file' ? 'en' : undefined);

  return createPortal(
    <div
      ref={dialogRef}
      className={styles.dialog}
      role="dialog"
      aria-modal="true"
      aria-label={t('matrix.open')}
      data-modal-overlay
    >
      <DoubleClickGuard>
        <header className={styles.header}>
          <nav aria-label={t('matrix.trail.label')} className={styles.trail}>
            <ol role="list" className={styles.steps}>
              {LEVELS.slice(0, LEVELS.indexOf(level) + 1).map((step) => (
                <li key={step} className={styles.step}>
                  {step === level ? (
                    <span aria-current="page" lang={stepLang(step)}>
                      {stepText[step]()}
                    </span>
                  ) : (
                    <button
                      className={styles.stepButton}
                      lang={stepLang(step)}
                      onClick={() => move({ type: 'goTo', level: step })}
                    >
                      {stepText[step]()}
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {level !== 'top' && (
            <button
              className={styles.headerButton}
              onClick={() => move({ type: 'up' })}
            >
              {t('matrix.up')}
            </button>
          )}
          <button
            ref={backRef}
            className={styles.headerButton}
            onClick={() => onClose()}
          >
            {t('matrix.back')}
          </button>
          <a
            className={styles.headerButton}
            href="https://github.com/Ovid/tramp-freighter/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('navigation.cameraControls.github')}
          </a>
        </header>
        <div className={styles.content}>
          {failed ? (
            <p role="alert" className={styles.message}>
              {t('matrix.failed')}
            </p>
          ) : viewer ? (
            <ErrorBoundary onError={() => setCrashed(true)} onClose={onClose}>
              <viewer.MatrixViewer place={place} onMove={move} />
            </ErrorBoundary>
          ) : (
            <p role="status" className={styles.message}>
              {t('matrix.loading')}
            </p>
          )}
        </div>
      </DoubleClickGuard>
    </div>,
    document.body
  );
}
