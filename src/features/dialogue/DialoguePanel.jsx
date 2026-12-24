/**
 * @fileoverview The conversation panel. It draws the current dialogue node;
 * the dialogue engine decides what is said and which choices exist.
 */

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { useNotificationContext } from '@context/NotificationContext.jsx';
import { tierName } from '@game/utils/npc-text.js';
import { useDialogue } from '@hooks/useDialogue';
import { useFocusTrap } from '@hooks/useFocusTrap.js';
import { useT } from '@hooks/useLocale.js';

import { messageText } from '@components/message-text.js';
import { Modal } from '@components/Modal.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';
import { CargoStoragePicker } from '@features/cargo-storage/CargoStoragePicker.jsx';

import styles from './DialoguePanel.module.css';

/**
 * DialoguePanel - React component for NPC dialogue interactions
 *
 * Displays NPC information, dialogue text, and the list of choices.
 * Handles choice selection and dialogue advancement through the Bridge Pattern.
 * Uses GameCoordinator as single source of truth for dialogue state.
 *
 * NPC Foundation Spec: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 *
 * @param {Object} props
 * @param {string} props.npcId - NPC identifier to start dialogue with
 * @param {() => void} props.onClose - Callback to close the dialogue panel
 */
export function DialoguePanel({ npcId, onClose }) {
  const t = useT();
  // Bridge Pattern: Use dialogue hook for state and actions
  const { dialogueState, startDialogue, selectChoice, clearDialogue } =
    useDialogue();
  // Null-safe: tests and some trees render without NotificationProvider
  const notificationCtx = useNotificationContext();
  // { mode, choiceIndex } while the storage picker is open
  const [picker, setPicker] = useState(
    /** @type {{mode: 'store'|'retrieve', choiceIndex: number}|null} */ (null)
  );
  const [pickerError, setPickerError] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );
  // A restarted dialogue invalidates the open picker's choiceIndex
  const [pickerNpcId, setPickerNpcId] = useState(npcId);
  if (npcId !== pickerNpcId) {
    setPickerNpcId(npcId);
    setPicker(null);
    setPickerError(null);
  }

  // Parents pass inline onClose callbacks that change on every render (App
  // re-renders on each toast); depending on it would restart the dialogue
  const onCloseRef = useRef(onClose);
  // Same reason: a toast re-renders App, which must not restart the dialogue
  const notificationRef = useRef(notificationCtx);
  // And a language switch must not restart it either
  const tRef = useRef(t);
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
    notificationRef.current = notificationCtx;
    tRef.current = t;
  });

  // Set only once this panel has rendered an active dialogue: the start
  // emits during the first effect pass, while that pass still sees the first
  // render's inactive state, which must not read as "ended"
  const wasActiveRef = useRef(false);

  const panelRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  const nameId = useId();
  // The panel renders only once the display arrives; the picker runs its own
  // trap, and two document-level traps would fight over Tab
  useFocusTrap(
    panelRef,
    dialogueState.isActive && dialogueState.display !== null && picker === null
  );

  // Initialize dialogue when component mounts or npcId changes
  useEffect(() => {
    if (!npcId) {
      return;
    }

    // useDialogue reports a failed start as false rather than throwing
    if (startDialogue(npcId, 'greeting')) {
      return;
    }
    notificationRef.current?.showError(tRef.current('app.dialogue.failed'));
    clearDialogue();
    onCloseRef.current();
  }, [npcId, startDialogue, clearDialogue]);

  // Escape, undock, dock and jump unmount the panel without handleClose;
  // stale active dialogue would be saved and flash on the next open
  useEffect(() => clearDialogue, [clearDialogue]);

  const handleClose = () => {
    // This closes the panel itself, so the auto-close effect must not
    // read the cleared dialogue as "ended" and close it a second time
    wasActiveRef.current = false;
    clearDialogue();
    onClose();
  };

  /** @param {import('@game/game-dialogue.js').DialogueDisplay['choices'][number]} choice */
  const handleChoiceSelection = (choice) => {
    if (!dialogueState.display || !npcId) return;

    // Picker choices only run once the player confirms selections, so
    // opening the picker must not advance the dialogue or grant reputation
    if (choice.picker) {
      setPickerError(null);
      setPicker({ mode: choice.picker, choiceIndex: choice.index });
      return;
    }

    // useDialogue reports a thrown choice as { success: false }. On success the
    // dialogueChanged event re-renders the panel, or closes it if it ended.
    const result = selectChoice(npcId, choice.index);
    if (!result.success) {
      notificationCtx?.showError(t('app.dialogue.failed'));
      handleClose();
      return;
    }
    if (result.warning) {
      notificationCtx?.showError(result.warning);
    }
    if (result.message !== undefined) {
      notificationCtx?.showSuccess(result.message);
    }
  };

  // The node can't change while the modal is open, so choiceIndex stays valid
  /** @param {ReturnType<typeof import('@features/cargo-storage/cargoStorageUtils.js').buildSelections>} selections */
  const handlePickerConfirm = (selections) => {
    // The picker, and so this handler, renders only while picker is set
    if (!picker) throw new Error('Picker confirmed with no picker open');
    const result = selectChoice(npcId, picker.choiceIndex, {
      selections,
    });
    if (!result.success) {
      // selectChoice returns no reason when the call throws
      setPickerError(
        result.reason ? result : { key: 'app.dialogue.pickerFailed' }
      );
      return;
    }
    // Picker operations always report a message; the result type is shared
    // with plain choices, where it is optional
    if (result.message === undefined) {
      throw new Error(`Picker choice for ${npcId} reported no message`);
    }
    notificationCtx?.showSuccess(result.message);
    setPicker(null);
  };

  const handlePickerCancel = () => {
    setPicker(null);
    setPickerError(null);
  };

  // Auto-close panel when dialogue ends (was active, now inactive)
  useEffect(() => {
    if (dialogueState.isActive) {
      wasActiveRef.current = true;
      return;
    }
    if (
      wasActiveRef.current &&
      !dialogueState.isActive &&
      dialogueState.display === null
    ) {
      wasActiveRef.current = false; // Reset for next time
      onClose();
    }
  }, [dialogueState.isActive, dialogueState.display, onClose]);

  // Render nothing until data arrives so the dialogueFadeIn animation fires
  // on the full-content panel, avoiding a positional jump from small
  // loading content to the taller dialogue.
  if (!dialogueState.isActive || !dialogueState.display) {
    return null;
  }

  const dialogueDisplay = dialogueState.display;

  return (
    <div
      ref={panelRef}
      className={styles.panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={nameId}
    >
      <button
        className={styles.closeBtn}
        onClick={handleClose}
        aria-label={t('app.dialogue.close')}
      >
        ×
      </button>

      {/* NPC Header with name, role, station, and reputation tier */}
      <div className={styles.dialogueHeader}>
        <h2 id={nameId} className={styles.npcName}>
          {dialogueDisplay.npcName}
        </h2>
        <div className={styles.npcInfo}>
          <span className={styles.npcRole}>{dialogueDisplay.npcRole}</span>
          <span className={styles.npcStation}>
            {dialogueDisplay.npcStation}
          </span>
          <span
            className={`${styles.reputationTier} ${styles[`tier-${dialogueDisplay.reputationTier.id}`]}`}
          >
            {tierName(dialogueDisplay.reputationTier)}
          </span>
        </div>
      </div>

      {/* Quest Progress (Tanaka and other quest NPCs) */}
      {dialogueDisplay.questProgress && (
        <div className={styles.questProgress}>
          <div className={styles.questProgressLabel}>
            {t('app.dialogue.trust', {
              rep: dialogueDisplay.questProgress.currentRep,
              max: 100,
            })}
            {dialogueDisplay.questProgress.nextRepThreshold !== null && (
              <span className={styles.questStageName}>
                {t('app.dialogue.questStage', {
                  state:
                    dialogueDisplay.questProgress.currentRep <
                    dialogueDisplay.questProgress.nextRepThreshold
                      ? 'next'
                      : dialogueDisplay.questProgress.allRequirementsMet
                        ? 'ready'
                        : 'tier',
                  tier: tierName(dialogueDisplay.reputationTier),
                  stage: dialogueDisplay.questProgress.stageName,
                  threshold: dialogueDisplay.questProgress.nextRepThreshold,
                })}
              </span>
            )}
          </div>
          <div
            className={styles.questProgressBar}
            role="progressbar"
            aria-valuenow={Math.max(
              0,
              dialogueDisplay.questProgress.currentRep
            )}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('app.dialogue.questProgress')}
          >
            <div
              className={styles.questProgressFill}
              style={{
                width: `${Math.max(0, Math.min(100, dialogueDisplay.questProgress.currentRep))}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Dialogue Content */}
      <div className={styles.dialogueContent}>
        {/* NPC Dialogue Text */}
        <div className={portraitStyles.portraitRow}>
          <Portrait src={getPortraitUrl('npc', npcId)} />
          <div className={styles.dialogueText}>
            <p>{dialogueDisplay.text}</p>
          </div>
        </div>

        {/* Player Response Choices */}
        <div className={styles.dialogueChoices}>
          <h3>{t('app.dialogue.yourResponse')}</h3>
          <div className={styles.choicesList}>
            {dialogueDisplay.choices.map((choice) => (
              <button
                key={choice.index}
                className={styles.choiceBtn}
                onClick={() => handleChoiceSelection(choice)}
              >
                <span className={styles.choiceText}>{choice.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Modal
        isOpen={picker !== null}
        onClose={handlePickerCancel}
        title={
          picker?.mode === 'store'
            ? t('app.dialogue.storeCargo', { npc: dialogueDisplay.npcName })
            : t('app.dialogue.retrieveCargo', {
                npc: dialogueDisplay.npcName,
              })
        }
      >
        {pickerError && (
          <div
            className={`${validationStyles.validationMessage} ${validationStyles.error}`}
            role="alert"
          >
            {messageText(t, pickerError)}
          </div>
        )}
        {picker && (
          <CargoStoragePicker
            mode={picker.mode}
            npcId={npcId}
            npcName={dialogueDisplay.npcName}
            onConfirm={handlePickerConfirm}
            onCancel={handlePickerCancel}
          />
        )}
      </Modal>
    </div>
  );
}
