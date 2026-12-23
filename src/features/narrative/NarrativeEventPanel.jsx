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

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getArtUrl } from '@components/portraits/portrait-url.js';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { formatChoiceCosts } from '@features/narrative/narrativeUtils.js';

import styles from './NarrativeEventPanel.module.css';

/**
 * NarrativeEventPanel — displays narrative events with text and choices.
 *
 * Handles event chains: when a choice has `next`, fetches the chained
 * event and re-renders without leaving the panel. A choice may instead
 * carry the chained event inline as `nextEvent`.
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').NarrativeStep} props.event
 * @param {() => void} props.onClose - Called when event is dismissed
 */
export function NarrativeEventPanel({ event, onClose }) {
  const game = useGame();
  const t = useT();
  const notificationCtx = useNotificationContext();
  const [currentEvent, setCurrentEvent] = useState(event);
  const panelRef = useRef(null);
  const textRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  useFocusTrap(panelRef);

  // The buttons are reused across chained steps, so focus would stay on
  // whatever is now first, and a repeated Enter could pick a choice the
  // player never read. Focusing the text also has screen readers announce it.
  useEffect(() => {
    if (currentEvent !== event) textRef.current?.focus();
  }, [currentEvent, event]);

  const handleChoice = useCallback(
    /** @param {import('@game/state/game-state').NarrativeChoice} choice */
    (choice) => {
      const { salvageMessages, favorRefusal, nextEvent } =
        game.resolveNarrativeChoice(currentEvent, choice);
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
  // Keys are read now, so the words follow a language switch; content
  // copied at emit holds text in the language of that moment.
  const paragraphs =
    content.textKeys?.map((key) => narrativeLine(key, content.params)) ??
    content.text;
  // An NPC speaker is named by id, which also picks their portrait. Events
  // without one name their art as 'category/key' instead.
  const art = content.art ?? (content.speaker && `npc/${content.speaker}`);

  // Backdrop blocks the starmap and station: the player must choose before
  // undocking or jumping. Deliberately not click-to-dismiss. Portalled like
  // Modal: they share a z-index, so the later in the DOM paints on top, and
  // that has to be the one whose focus trap (pushed last) takes the keys.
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
        <div className={styles.eventChoices}>
          {content.choices.map((choice, i) => {
            const cost =
              formatChoiceCosts(choice.effects?.costs) ||
              (choice.costLabelKey &&
                narrativeLine(choice.costLabelKey, choice.params));
            return (
              <button
                key={i}
                className={styles.eventChoiceBtn}
                onClick={() => handleChoice(choice)}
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
