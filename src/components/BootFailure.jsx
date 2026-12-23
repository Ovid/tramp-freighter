/**
 * @fileoverview The screen shown when the game can't start. A crash after it
 * has started goes to ErrorBoundary instead.
 */

import { useLocale, useT } from '@hooks/useLocale.js';

import styles from './BootFailure.module.css';

/**
 * What the player sees when initialization fails
 *
 * @param {{error: unknown}} props
 */
export function BootFailure({ error }) {
  const t = useT();
  // App sets the page's lang, and it never mounts on this path
  const locale = useLocale();
  return (
    <div lang={locale} className={styles.bootFailure}>
      <h1>{t('app.boot.title')}</h1>
      <p>{t('app.boot.message')}</p>
      {/* The player is asked to report it, so it stays as thrown */}
      <p className={styles.bootError}>
        <strong>{t('app.boot.errorLabel')}</strong>{' '}
        <span lang="en">
          {error instanceof Error ? error.message : String(error)}
        </span>
      </p>
      <button onClick={() => window.location.reload()} className={styles.retry}>
        {t('app.boot.retry')}
      </button>
    </div>
  );
}
