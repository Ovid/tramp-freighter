/**
 * @fileoverview The error boundary for encounter panels, which must not offer
 * ErrorBoundary's reload.
 */

import React from 'react';

/**
 * Catches a crash in an encounter or outcome panel and reports it, rendering
 * nothing. The generic ErrorBoundary offers only a reload, and the open
 * encounter is saved, so a reload would show the same crash.
 *
 * App renders this only in the encounter view, so leaving that view
 * unmounts it and the next encounter starts with a fresh boundary.
 */
export class EncounterErrorBoundary extends React.Component {
  /** @param {{children?: React.ReactNode, onError: (error: unknown) => void}} props */
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  /** @param {unknown} error */
  componentDidCatch(error) {
    this.props.onError(error);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}
