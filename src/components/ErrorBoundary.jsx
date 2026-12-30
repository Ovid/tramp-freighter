/**
 * @fileoverview The general error boundary: shows a fallback screen in place of
 * the components it wraps when one of them crashes. It doesn't log, because
 * React logs every error a boundary catches, in every build.
 */

import React from 'react';

import { useT } from '@hooks/useLocale.js';

import styles from './ErrorBoundary.module.css';

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

/**
 * A class component can't call hooks, so the translated fallback lives here.
 *
 * @param {object} props
 * @param {Error|null} props.error
 * @param {React.ErrorInfo|null} props.errorInfo
 * @param {() => void} props.onReload
 * @param {(() => void)|undefined} props.onClose
 * @param {MessageKey|undefined} props.reloadMessageKey
 */
function ErrorFallback({
  error,
  errorInfo,
  onReload,
  onClose,
  reloadMessageKey,
}) {
  const t = useT();
  const messageKey =
    reloadMessageKey ??
    (onClose
      ? 'components.errorBoundary.closeMessage'
      : 'components.errorBoundary.message');
  return (
    <div className={styles.fallback}>
      <h2 className={styles.heading}>
        {t('components.errorBoundary.heading')}
      </h2>
      <p className={styles.message}>{t(messageKey)}</p>
      {error && (
        <div className={styles.errorBox}>
          <strong>{t('components.errorBoundary.errorLabel')}</strong>
          <span lang="en">{error.toString()}</span>
          {errorInfo && (
            <details className={styles.stack}>
              <summary className={styles.stackSummary}>
                {t('components.errorBoundary.componentStack')}
              </summary>
              <pre lang="en" className={styles.stackTrace}>
                {errorInfo.componentStack}
              </pre>
            </details>
          )}
        </div>
      )}
      <div className={styles.actions}>
        {(!onClose || reloadMessageKey) && (
          <button onClick={onReload} className={styles.button}>
            {t('components.errorBoundary.reload')}
          </button>
        )}
        {/* No arguments: a close handler can read the click event as its own */}
        {onClose && (
          <button onClick={() => onClose()} className={styles.button}>
            {t('components.errorBoundary.close')}
          </button>
        )}
      </div>
    </div>
  );
}

export class ErrorBoundary extends React.Component {
  /**
   * @param {{children?: React.ReactNode, onClose?: () => void, onError?: () => void, resetKey?: unknown, reloadMessageKey?: MessageKey}} props
   *   onClose: offered in place of Reload, for an overlay the player can
   *   close and keep playing without. It must unmount the boundary, which
   *   clears its own error only on a new resetKey.
   *   reloadMessageKey: replaces the message, for a crash that closing leaves
   *   unrepaired; Reload is then offered beside Close.
   *   resetKey: a change to it after a crash tries the children again. Unlike a
   *   React key, a change with no crash leaves them mounted.
   */
  constructor(props) {
    super(props);
    /** @type {{hasError: boolean, error: Error|null, errorInfo: React.ErrorInfo|null}} */
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  /**
   * @param {Error} error
   * @returns {{hasError: true, error: Error}}
   */
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  /**
   * @param {Error} error
   * @param {import('react').ErrorInfo} errorInfo
   */
  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    this.props.onError?.();
  }

  /**
   * @param {{resetKey?: unknown}} prevProps
   * @param {{hasError: boolean}} prevState
   */
  componentDidUpdate(prevProps, prevState) {
    // The new key may be what crashed the children, and clearing that error
    // would only crash them again
    if (prevState.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null, errorInfo: null });
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          onReload={this.handleReload}
          onClose={this.props.onClose}
          reloadMessageKey={this.props.reloadMessageKey}
        />
      );
    }

    return this.props.children;
  }
}
