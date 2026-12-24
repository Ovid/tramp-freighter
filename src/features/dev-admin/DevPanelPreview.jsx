/**
 * @fileoverview A developer gallery that opens any encounter panel with sample
 * data, without having to meet the encounter.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { CombatPanel } from '@features/danger/CombatPanel';
import { DangerWarningDialog } from '@features/danger/DangerWarningDialog';
import { DistressCallPanel } from '@features/danger/DistressCallPanel';
import { InspectionPanel } from '@features/danger/InspectionPanel';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel';
import { NegotiationPanel } from '@features/danger/NegotiationPanel';
import { OutcomePanel } from '@features/danger/OutcomePanel';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel';

import { PREVIEW_PANELS } from './panelPreviewData';

import styles from './DevPanelPreview.module.css';

// Each panel takes its own props, so the table can only promise components
// of unknown props; renderPanel narrows the one it renders
/** @type {Record<string, import('react').ComponentType<never>>} */
const PANEL_COMPONENTS = {
  PirateEncounterPanel,
  CombatPanel,
  NegotiationPanel,
  InspectionPanel,
  MechanicalFailurePanel,
  DistressCallPanel,
  DangerWarningDialog,
  OutcomePanel,
};

/** @typedef {keyof typeof PREVIEW_PANELS} PanelKey */

// Object.keys widens to string[]; these are exactly the entries' own keys
const PANEL_KEYS = /** @type {PanelKey[]} */ (Object.keys(PREVIEW_PANELS));

const noop = () => {};

/** @typedef {{panelName: string, children: import('react').ReactNode}} BoundaryProps */

/**
 * Lightweight error boundary for individual panel previews.
 * Catches render errors so one broken panel does not crash the entire previewer.
 *
 * @extends {React.Component<BoundaryProps, {hasError: boolean, error: Error|null}>}
 */
class PanelErrorBoundary extends React.Component {
  /** @param {BoundaryProps} props */
  constructor(props) {
    super(props);
    /** @type {{hasError: boolean, error: Error|null}} */
    this.state = { hasError: false, error: null };
  }

  /** @param {Error} error */
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  /** @param {BoundaryProps} prevProps */
  componentDidUpdate(prevProps) {
    if (prevProps.panelName !== this.props.panelName) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.devPreviewError}>
          <h3>Panel Render Error</h3>
          <p>
            <strong>{this.props.panelName}</strong> crashed during render.
          </p>
          <p>
            This panel likely depends on game state that is not available in the
            preview context.
          </p>
          {this.state.error && (
            <div className={styles.errorDetails}>
              {this.state.error.toString()}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * @param {Object} props
 * @param {() => void} props.onClose
 */
export function DevPanelPreview({ onClose }) {
  const [selectedPanel, setSelectedPanel] = useState(
    /** @type {PanelKey|null} */ (null)
  );

  const handleKeyDown = useCallback(
    /** @param {KeyboardEvent} e */
    (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  /** @param {import('react').MouseEvent<HTMLDivElement>} e */
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const renderPanel = () => {
    if (!selectedPanel) return null;

    const panelConfig = PREVIEW_PANELS[selectedPanel];

    // panelPreviewData checks each entry's props against its panel with
    // @satisfies; the no-op callbacks below complete them
    const Component =
      /** @type {import('react').ComponentType<Record<string, unknown>> | undefined} */ (
        PANEL_COMPONENTS[panelConfig.component]
      );
    if (!Component) return null;

    // Build props with no-op callbacks
    /** @type {Record<string, unknown>} */
    const props = { ...panelConfig.props };

    // Add appropriate no-op callbacks based on panel type
    if (panelConfig.component === 'DangerWarningDialog') {
      props.onProceed = noop;
      props.onCancel = noop;
    } else if (panelConfig.component === 'OutcomePanel') {
      props.onClose = noop;
      props.onContinue = noop;
    } else {
      props.onChoice = noop;
      props.onClose = noop;
    }

    return (
      <PanelErrorBoundary panelName={panelConfig.component}>
        <Component {...props} />
      </PanelErrorBoundary>
    );
  };

  return createPortal(
    // The overlay is the dialog, so other panels' click-outside checks see
    // aria-modal on its backdrop. Escape (above) matches the backdrop click.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <div
      className={styles.devPanelPreviewOverlay}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Panel Preview"
    >
      <div className={styles.devPreviewToolbar}>
        {PANEL_KEYS.map((key) => (
          <button
            key={key}
            className={selectedPanel === key ? styles.active : undefined}
            onClick={() => setSelectedPanel(key)}
          >
            {PREVIEW_PANELS[key].label}
          </button>
        ))}
        <button className={styles.closePreviewBtn} onClick={onClose}>
          Close Preview
        </button>
      </div>
      <div className={styles.devPreviewContainer}>{renderPanel()}</div>
    </div>,
    document.body
  );
}
