import { useCallback, useEffect, useRef, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { useNotificationContext } from '@context/NotificationContext.jsx';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { useFocusTrap } from '@hooks/useFocusTrap.js';

import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { formatChoiceCosts } from '@features/narrative/narrativeUtils.js';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getArtUrl } from '@features/portraits/portrait-url.js';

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
 * @param {Callback} props.onClose - Called when event is dismissed
 */
export function NarrativeEventPanel({ event, onClose }) {
  const game = useGame();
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
      // Checked before any mutation: the panel stays open after a throw, so
      // each further click would re-apply the choice's effects.
      // Generated chains carry the next step inline; authored chains name it.
      const authored =
        !choice.nextEvent && choice.next
          ? game.getEventById(choice.next)
          : null;
      if (authored && authored.category !== 'narrative') {
        throw new Error(
          `Narrative chain to ${choice.next}, which is not a narrative event`
        );
      }

      // Apply effects if any
      if (choice.effects) {
        const hasEffects =
          (choice.effects.costs &&
            Object.keys(choice.effects.costs).length > 0) ||
          (choice.effects.rewards &&
            Object.keys(choice.effects.rewards).length > 0);

        if (hasEffects) {
          const result = game.applyEncounterOutcome(choice.effects);
          if (result.salvageMessages.length > 0 && notificationCtx) {
            result.salvageMessages.forEach((msg) =>
              notificationCtx.showInfo(msg)
            );
          }
          if (result.favorRefusal) {
            notificationCtx?.showError(result.favorRefusal);
          }
        }
      }

      // Apply flags from choice if specified
      if (choice.flags) {
        choice.flags.forEach((flag) => game.setNarrativeFlag(flag));
      }

      // Mark event as fired and set cooldown
      game.markEventFired(currentEvent.id);
      if (currentEvent.cooldown) {
        game.setEventCooldown(currentEvent.id, currentEvent.cooldown);
      }

      // Persist narrative event state (fired, cooldowns, flags)
      game.markDirty();

      const nextEvent = choice.nextEvent ?? authored;
      if (nextEvent) {
        setCurrentEvent(nextEvent);
        return;
      }

      // No chain — close the panel
      onClose();
    },
    [game, currentEvent, onClose, notificationCtx]
  );

  const { content } = currentEvent;
  // Events name their speaker by display name, so match it to an NPC for art.
  // Events without an NPC speaker name their art as 'category/key' instead.
  const speakerNpc = ALL_NPCS.find((npc) => npc.name === content.speaker);
  const art = content.art ?? (speakerNpc && `npc/${speakerNpc.id}`);

  // Backdrop blocks the starmap and station: the player must choose before
  // undocking or jumping. Deliberately not click-to-dismiss.
  return (
    <div className={modalStyles.modalOverlay} data-modal-overlay>
      <div
        ref={panelRef}
        id="narrative-event-panel"
        className={`${styles.panel} ${styles.visible}`}
        data-panel
        role="dialog"
        aria-modal="true"
        aria-label="Narrative event"
      >
        {content.speaker && (
          <div className={styles.eventSpeaker}>{content.speaker}</div>
        )}
        <div className={portraitStyles.portraitRow}>
          {art && <Portrait src={getArtUrl(art)} />}
          <div className={styles.eventText} ref={textRef} tabIndex={-1}>
            {content.text.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className={styles.eventChoices}>
          {content.choices.map((choice, i) => {
            const cost =
              formatChoiceCosts(choice.effects?.costs) || choice.costLabel;
            return (
              <button
                key={i}
                className={styles.eventChoiceBtn}
                onClick={() => handleChoice(choice)}
              >
                <span>{choice.text}</span>
                {cost && <span className={styles.eventChoiceCost}>{cost}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
