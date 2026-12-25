/**
 * @fileoverview The general modal dialog, and a confirmation dialog built on
 * it. It draws in a portal, so no ancestor's stacking context can hold it under
 * the rest of the page.
 */

import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { isTopFocusTrap, useFocusTrap } from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';

import { firstClickOnly, isLaterClick } from '@components/first-click.js';
import modalStyles from '@components/styles/modal.module.css';

import styles from './Modal.module.css';

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose - Also runs on Escape and on a click on the
 *   backdrop, with or without the close button
 * @param {React.ReactNode} props.children
 * @param {string} [props.title] - Also the dialog's accessible name, which it
 *   has none of otherwise
 * @param {boolean} [props.showCloseButton]
 * @returns {JSX.Element|null}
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

  // On the document, so Escape works wherever the focus is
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
        // runs, and useClickOutside closes its panel when it sees no overlay
        event.stopImmediatePropagation();
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      // React removes this overlay before the cleanup runs, so any left are
      // other open modals still needing the page locked
      if (!document.querySelector('[data-scroll-lock]')) {
        document.body.style.overflow = '';
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modalContent = (
    // Presentational, because Escape gives keyboard users the same action
    <div
      className={modalStyles.modalOverlay}
      data-modal-overlay
      data-scroll-lock
      role="presentation"
      onClick={(e) => {
        // The second click of a double-click was aimed at whatever opened the
        // modal, such as Dock
        if (e.target === e.currentTarget && !isLaterClick(e)) onClose();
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
              // The second click of a double-click lands on whatever a caller
              // with a queue shows next
              onClick={firstClickOnly(onClose)}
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

  return createPortal(modalContent, document.body);
}

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onConfirm
 * @param {() => void} props.onCancel - Also runs on Escape and on a click on the
 *   backdrop
 * @param {string} [props.title] - Defaults to a generic title
 * @param {string} props.message
 * @param {string} [props.confirmText]
 * @param {string} [props.cancelText]
 * @returns {JSX.Element}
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
        <button
          className={modalStyles.modalConfirm}
          // A small screen can put this where the button that opened it was
          onClick={firstClickOnly(onConfirm)}
        >
          {confirmText ?? t('common.ok')}
        </button>
      </div>
    </Modal>
  );
}
