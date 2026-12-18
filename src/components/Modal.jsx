// Open modals, so nested ones restore body scroll only when the last closes
let openModalCount = 0;

/**
 * Modal dialog component using React Portals.
 *
 * Renders modal content in a portal to ensure proper z-index stacking
 * and blocks interaction with underlying UI elements.
 *
 * React Migration Spec: Requirements 33.2, 33.4, 33.5, 42.1, 42.2, 42.3, 42.4, 42.5
 */
import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { isTopFocusTrap, useFocusTrap } from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';

import modalStyles from '@components/styles/modal.module.css';

import styles from './Modal.module.css';

/**
 * Modal component that renders content in a portal.
 *
 * Uses React Portals to render modal content at the document root level,
 * ensuring proper z-index stacking and blocking underlying UI interaction.
 *
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether modal is visible
 * @param {() => void} props.onClose - Close handler
 * @param {React.ReactNode} props.children - Modal content
 * @param {string} [props.title] - Modal title
 * @param {boolean} [props.showCloseButton] - Whether to show close button
 * @returns {JSX.Element|null} Modal component or null if not open
 */
export function Modal({
  isOpen,
  onClose,
  children,
  title,
  showCloseButton = true,
}) {
  const t = useT();
  const dialogRef = useRef(null);
  const titleId = useId();

  useFocusTrap(dialogRef, isOpen);

  // Handle escape key to close modal (document-level so it works regardless of focus)
  useEffect(() => {
    if (!isOpen) return;

    /** @param {KeyboardEvent} event */
    const handleEscape = (event) => {
      // A modal stacked over this one takes the key. A held key repeats
      // into whatever modal opens after this one closes.
      if (
        event.key === 'Escape' &&
        !event.repeat &&
        isTopFocusTrap(dialogRef)
      ) {
        // React can remove the overlay before the next document listener
        // runs, and the station menu undocks when it sees no overlay
        event.stopImmediatePropagation();
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open (reference-counted for nested modals)
  useEffect(() => {
    if (!isOpen) return;

    openModalCount++;
    document.body.style.overflow = 'hidden';

    return () => {
      openModalCount--;
      if (openModalCount <= 0) {
        openModalCount = 0;
        document.body.style.overflow = '';
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modalContent = (
    // The backdrop is presentational: a click on it closes the modal, and
    // Escape (above) gives keyboard users the same action
    <div
      className={modalStyles.modalOverlay}
      data-modal-overlay
      role="presentation"
      onClick={(e) => {
        // The second click of a double-click was aimed at whatever opened the
        // modal, such as Dock
        if (e.target === e.currentTarget && e.detail < 2) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={modalStyles.modalDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        <div className={modalStyles.modalContent}>
          {title && (
            <div className={styles.modalHeader}>
              <h2 id={titleId} className={modalStyles.modalTitle}>
                {title}
              </h2>
            </div>
          )}
          {showCloseButton && (
            <button
              className={styles.modalClose}
              onClick={onClose}
              aria-label={t('components.modal.close')}
            >
              ×
            </button>
          )}
          <div className={styles.modalBody}>{children}</div>
        </div>
      </div>
    </div>
  );

  // Render modal in a portal at document root
  return createPortal(modalContent, document.body);
}

/**
 * Confirmation modal with OK/Cancel buttons.
 *
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether modal is visible
 * @param {() => void} props.onConfirm - Confirm handler
 * @param {() => void} props.onCancel - Cancel handler
 * @param {string} [props.title] - Modal title
 * @param {string} props.message - Confirmation message
 * @param {string} [props.confirmText] - Confirm button text
 * @param {string} [props.cancelText] - Cancel button text
 * @returns {JSX.Element} Confirmation modal
 */
export function ConfirmModal({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  confirmText,
  cancelText,
}) {
  const t = useT();
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title ?? t('components.confirmModal.title')}
      showCloseButton={false}
    >
      <p className={styles.modalMessage}>{message}</p>
      <div className={modalStyles.modalActions}>
        <button className={modalStyles.modalCancel} onClick={onCancel}>
          {cancelText ?? t('common.cancel')}
        </button>
        <button className={modalStyles.modalConfirm} onClick={onConfirm}>
          {confirmText ?? t('common.ok')}
        </button>
      </div>
    </Modal>
  );
}
