/**
 * @fileoverview The panel for story events. Conversations with NPCs use
 * DialoguePanel instead.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useGame } from '@context/GameContext.jsx';
import { useNotificationContext } from '@context/NotificationContext.jsx';
import { narrativeLine } from '@game/data/narrative-text.js';
import { npcName } from '@game/utils/npc-text.js';
import { useFocusTrap } from '@hooks/useFocusTrap.js';
import { useT } from '@hooks/useLocale.js';

import { firstClickOnly } from '@components/first-click.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getArtUrl } from '@components/portraits/portrait-url.js';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { formatChoiceCosts } from '@features/narrative/narrativeUtils.js';

import styles from './NarrativeEventPanel.module.css';

/**
 * @param {Object} props
 * @param {import('@game/state/game-state').NarrativeStep} props.event - Read
 *   only on mount, so a new event needs a new key
 * @param {() => void} props.onClose - Called once a choice leads to no further step,
 *   or throws
 */
export function NarrativeEventPanel({ event, onClose }) {
  const game = useGame();
  const t = useT();
  const notificationCtx = useNotificationContext();
  const [firstEvent] = useState(event);
  const [currentEvent, setCurrentEvent] = useState(firstEvent);
  const panelRef = useRef(null);
  const textRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  useFocusTrap(panelRef);

  // The buttons are reused across chained steps, so focus would stay on one,
  // and a repeated Enter could pick a choice the player never read. Focusing
  // the text also has screen readers announce it.
  useEffect(() => {
    if (currentEvent !== firstEvent) textRef.current?.focus();
  }, [currentEvent, firstEvent]);

  const handleChoice = useCallback(
    /** @param {import('@game/state/game-state').NarrativeChoice} choice */
    (choice) => {
      let resolved;
      try {
        resolved = game.resolveNarrativeChoice(currentEvent, choice);
      } catch (error) {
        // The game has closed the story
        onClose();
        throw error;
      }
      const { salvageMessages, favorRefusal, nextEvent } = resolved;
      if (notificationCtx) {
        salvageMessages.forEach((msg) => notificationCtx.showInfo(msg));
      }
      if (favorRefusal) notificationCtx?.showError(favorRefusal);

      if (nextEvent) {
        setCurrentEvent(nextEvent);
        return;
      }

      onClose();
    },
    [game, currentEvent, onClose, notificationCtx]
  );

  const { content } = currentEvent;
  // Keys are read at render, so the words follow a language switch; content
  // copied at emit holds text in the language of that moment.
  const paragraphs =
    content.textKeys?.map((key) => narrativeLine(key, content.params)) ??
    content.text;
  const art = content.art ?? (content.speaker && `npc/${content.speaker}`);

  // A click on the backdrop deliberately doesn't dismiss: the player must
  // choose before undocking or jumping. Portalled like Modal because they share
  // a z-index: the later in the DOM paints on top, and that has to be the one
  // whose focus trap (pushed last) takes the keys.
  return createPortal(
    <div className={modalStyles.modalOverlay} data-modal-overlay>
      <div
        ref={panelRef}
        id="narrative-event-panel"
        className={styles.panel}
        data-panel
        role="dialog"
        aria-modal="true"
        aria-label={t('app.narrative.label')}
      >
        {content.speaker && (
          <div className={styles.eventSpeaker}>{npcName(content.speaker)}</div>
        )}
        <div className={portraitStyles.portraitRow}>
          {art && <Portrait src={getArtUrl(art)} />}
          <div className={styles.eventText} ref={textRef} tabIndex={-1}>
            {paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className={styles.eventChoices} data-click-item={currentEvent.id}>
          {content.choices.map((choice, i) => {
            const cost =
              formatChoiceCosts(choice.effects?.costs) ||
              (choice.costLabelKey &&
                narrativeLine(choice.costLabelKey, choice.params));
            return (
              <button
                key={i}
                className={styles.eventChoiceBtn}
                // A double-click on Dock or Jump, or on an earlier step's choice,
                // must not make a choice the player hasn't read
                onClick={firstClickOnly(() => handleChoice(choice))}
              >
                <span>
                  {choice.textKey
                    ? narrativeLine(choice.textKey, choice.params)
                    : choice.text}
                </span>
                {cost && <span className={styles.eventChoiceCost}>{cost}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}
