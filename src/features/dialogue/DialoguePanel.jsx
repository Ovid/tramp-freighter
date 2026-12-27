/**
 * @fileoverview The conversation panel. It draws the current dialogue node;
 * the dialogue engine decides what is said and which choices exist.
 */

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { useNotificationContext } from '@context/NotificationContext.jsx';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { tierName } from '@game/utils/npc-text.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useDialogue } from '@hooks/useDialogue';
import { useFocusTrap } from '@hooks/useFocusTrap.js';
import { useT } from '@hooks/useLocale.js';

import { isLaterClick } from '@components/first-click.js';
import { messageText } from '@components/message-text.js';
import { Modal } from '@components/Modal.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';
import { CargoStoragePicker } from '@features/cargo-storage/CargoStoragePicker.jsx';

import styles from './DialoguePanel.module.css';

// An asterisk with a word joiner after it is part of the captain's name, not an
// end of the emphasis (shownCaptainName in src/i18n/index.js)
const EMPHASIS = /\*(?!\u2060)((?:[^*]|\*\u2060)+)\*(?!\u2060)/;

/**
 * Returns dialogue text as React children, with each `*...*` as emphasis.
 *
 * @param {string} text
 */
function withEmphasis(text) {
  // Splitting on a group puts what it matched at the odd indexes
  return text
    .split(EMPHASIS)
    .map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

/**
 * Starts the conversation with `npcId` on mount, and again if it changes.
 * Calls `onClose` if the conversation can't start, when it ends, or if a choice
 * fails, except one made in the cargo picker, which stays open and shows why.
 * Unmounting the panel ends the conversation.
 *
 * @param {Object} props
 * @param {string} props.npcId
 * @param {() => void} props.onClose
 */
export function DialoguePanel({ npcId, onClose }) {
  const t = useT();
  const { dialogueState, startDialogue, selectChoice, clearDialogue } =
    useDialogue();
  // Null in tests that render without NotificationProvider
  const notificationCtx = useNotificationContext();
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

  // Read through refs, since neither a language switch nor a toast, which
  // re-renders App and gives onClose a new identity, may restart the dialogue
  const onCloseRef = useRef(onClose);
  const notificationRef = useRef(notificationCtx);
  const tRef = useRef(t);
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
    notificationRef.current = notificationCtx;
    tRef.current = t;
  });

  // The first effect pass starts the dialogue but still sees the first
  // render's inactive state, which must not read as "ended"
  const wasActiveRef = useRef(false);

  const panelRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  const nameId = useId();
  // The panel renders only once the display arrives, and the picker's Modal
  // has a trap of its own
  useFocusTrap(
    panelRef,
    dialogueState.isActive && dialogueState.display !== null && picker === null
  );

  useEffect(() => {
    if (!npcId) {
      return;
    }

    if (startDialogue(npcId, 'greeting')) {
      return;
    }
    notificationRef.current?.showError(tRef.current('app.dialogue.failed'));
    clearDialogue();
    onCloseRef.current();
  }, [npcId, startDialogue, clearDialogue]);

  // Escape, undocking, and jumping unmount the panel without handleClose, and
  // a conversation left active would flash on the next open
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

    // On success the dialogueChanged event re-renders the panel, or closes it
    // if the dialogue ended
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
      wasActiveRef.current = false;
      onClose();
    }
  }, [dialogueState.isActive, dialogueState.display, onClose]);

  // A loading state would play dialogueFadeIn early, then jump in position
  // when the taller dialogue replaced it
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

      {dialogueDisplay.questProgress && (
        <div className={styles.questProgress}>
          <div className={styles.questProgressLabel}>
            {t('app.dialogue.trust', {
              rep: dialogueDisplay.questProgress.currentRep,
              max: REPUTATION_BOUNDS.MAX,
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
            aria-valuemax={REPUTATION_BOUNDS.MAX}
            aria-label={t('app.dialogue.questProgress')}
          >
            <div
              className={styles.questProgressFill}
              style={{
                width: `${toPercent(Math.max(0, dialogueDisplay.questProgress.currentRep) / REPUTATION_BOUNDS.MAX)}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className={styles.dialogueContent}>
        <div className={portraitStyles.portraitRow}>
          <Portrait src={getPortraitUrl('npc', npcId)} />
          <div className={styles.dialogueText}>
            <p>{withEmphasis(dialogueDisplay.text)}</p>
          </div>
        </div>

        <div className={styles.dialogueChoices}>
          <h3>{t('app.dialogue.yourResponse')}</h3>
          <div
            className={styles.choicesList}
            data-click-item={dialogueState.currentNodeId}
          >
            {dialogueDisplay.choices.map((choice) => (
              <button
                key={choice.index}
                className={styles.choiceBtn}
                // The reply's own choices take these ones' places
                onClick={(click) => {
                  if (!isLaterClick(click)) handleChoiceSelection(choice);
                }}
              >
                <span className={styles.choiceText}>
                  {withEmphasis(choice.text)}
                </span>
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
