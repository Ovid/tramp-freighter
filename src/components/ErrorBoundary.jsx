/**
 * @fileoverview The general error boundary: shows a fallback screen in place of
 * the components it wraps when one of them crashes. It doesn't log, because
 * React logs every error a boundary catches, in every build.
 */

import React from 'react';

import { useT } from '@hooks/useLocale.js';

import styles from './ErrorBoundary.module.css';

/**
 * A class component can't call hooks, so the translated fallback lives here.
 *
 * @param {object} props
 * @param {Error|null} props.error
 * @param {React.ErrorInfo|null} props.errorInfo
 * @param {() => void} props.onReload
 * @param {(() => void)|undefined} props.onClose
 */
function ErrorFallback({ error, errorInfo, onReload, onClose }) {
  const t = useT();
  return (
    <div className={styles.fallback}>
      <h2 className={styles.heading}>
        {t('components.errorBoundary.heading')}
      </h2>
      <p className={styles.message}>
        {t(
          onClose
            ? 'components.errorBoundary.closeMessage'
            : 'components.errorBoundary.message'
        )}
      </p>
      {error && (
        <div className={styles.errorBox}>
          <strong>{t('components.errorBoundary.errorLabel')}</strong>{' '}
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
      {/* No arguments: a close handler can read the click event as its own */}
      {onClose ? (
        <button onClick={() => onClose()} className={styles.reload}>
          {t('components.errorBoundary.close')}
        </button>
      ) : (
        <button onClick={onReload} className={styles.reload}>
          {t('components.errorBoundary.reload')}
        </button>
      )}
    </div>
  );
}

export class ErrorBoundary extends React.Component {
  /**
   * @param {{children?: React.ReactNode, onClose?: () => void, onError?: () => void}} props
   *   onClose: offered in place of Reload, for an overlay the player can
   *   close and keep playing without. It must unmount the boundary, which never
   *   clears its own error.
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
        />
      );
    }

    return this.props.children;
  }
}
