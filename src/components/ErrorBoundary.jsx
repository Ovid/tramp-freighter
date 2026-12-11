/**
 * Error Boundary component for React error handling.
 *
 * Catches JavaScript errors anywhere in the child component tree,
 * logs the error, and displays a fallback UI instead of crashing
 * the entire application.
 *
 * Usage:
 *   <ErrorBoundary>
 *     <YourComponent />
 *   </ErrorBoundary>
 *
 * React Migration Spec: Requirements 36.1, 36.2, 36.3, 36.4, 36.5
 */
import React from 'react';

import styles from './ErrorBoundary.module.css';

/**
 * Error Boundary component to catch and handle React errors gracefully.
 *
 * Catches errors in child components and displays a fallback UI instead of
 * crashing the entire application. Logs error details for debugging.
 *
 * React Migration Spec: Requirements 36.1, 36.2, 36.3, 36.4, 36.5
 */
export class ErrorBoundary extends React.Component {
  /** @param {{children?: React.ReactNode}} props */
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
   * Update state when an error is caught.
   *
   * React Migration Spec: Requirements 36.1, 36.2
   *
   * @param {Error} error - The error that was thrown
   * @returns {{hasError: true, error: Error}} New state with error information
   */
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  /**
   * Log error details when an error is caught.
   *
   * React Migration Spec: Requirements 36.3
   *
   * @param {Error} error - The error that was thrown
   * @param {import('react').ErrorInfo} errorInfo - React error info with component stack
   */
  componentDidCatch(error, errorInfo) {
    // React already logs every error a boundary catches, in every build
    this.setState({ errorInfo });
  }

  /**
   * Handle reload button click.
   */
  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.fallback}>
          <h2 className={styles.heading}>Something went wrong</h2>
          <p className={styles.message}>
            An error occurred in the application. You can try reloading the page
            to recover.
          </p>
          {this.state.error && (
            <div className={styles.errorBox}>
              <strong>Error:</strong> {this.state.error.toString()}
              {this.state.errorInfo && (
                <details className={styles.stack}>
                  <summary className={styles.stackSummary}>
                    Component Stack
                  </summary>
                  <pre className={styles.stackTrace}>
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>
          )}
          <button onClick={this.handleReload} className={styles.reload}>
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
