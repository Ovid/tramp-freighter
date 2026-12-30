/**
 * @fileoverview Shows the player what the game reports by event alone: a failed
 * save, an unexpected error, a scan, or a passenger's change of mood. A notice
 * about what the player just did is shown by the code that did it.
 */

import { useEffect } from 'react';

import { useNotificationContext } from '@context/NotificationContext.jsx';
import { EVENT_NAMES } from '@game/event-names.js';
import { useT } from '@hooks/useLocale.js';

// No numbers: exact values are in the Cargo Manifest and on Job Complete.
const PASSENGER_MOOD_MESSAGES = /** @type {const} */ ({
  delay: 'app.passengerMood.delay',
  combat: 'app.passengerMood.combat',
  low_life_support: 'app.passengerMood.lowLifeSupport',
  happier: 'app.passengerMood.happier',
  less_happy: 'app.passengerMood.lessHappy',
});

/** @param {import('@game/state/game-coordinator.js').GameCoordinator} game */
export function useGameNotices(game) {
  const t = useT();
  const notices = useNotificationContext();
  // The context object is rebuilt on every toast change, but its methods are
  // stable, so effects that depend on these don't resubscribe each time
  const showError = notices?.showError;
  const showInfo = notices?.showInfo;

  // Subscribed directly, because useGameEvent would re-render all of App for
  // each one
  useEffect(() => {
    if (!showError) return;
    const handleSaveFailed = () => showError(t('game.save.failed'));
    const handleUnexpectedError = () => showError(t('game.unexpectedError'));
    game.subscribe(EVENT_NAMES.SAVE_FAILED, handleSaveFailed);
    game.subscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleUnexpectedError);
    return () => {
      game.unsubscribe(EVENT_NAMES.SAVE_FAILED, handleSaveFailed);
      game.unsubscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleUnexpectedError);
    };
  }, [game, showError, t]);

  useEffect(() => {
    if (!showInfo) return;

    /** @param {{count: number, total: number}} data */
    const handleCollected = ({ count, total }) => {
      showInfo(t('app.scanner.collected', { count, total }));
    };
    const handleAlreadySampled = () => {
      showInfo(t('app.scanner.alreadyScanned'));
    };
    const handleNotFound = () => {
      showInfo(t('app.scanner.notFound'));
    };

    game.subscribe(EVENT_NAMES.EXOTIC_MATTER_COLLECTED, handleCollected);
    game.subscribe(
      EVENT_NAMES.EXOTIC_MATTER_ALREADY_SAMPLED,
      handleAlreadySampled
    );
    game.subscribe(EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND, handleNotFound);
    return () => {
      game.unsubscribe(EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND, handleNotFound);
      game.unsubscribe(EVENT_NAMES.EXOTIC_MATTER_COLLECTED, handleCollected);
      game.unsubscribe(
        EVENT_NAMES.EXOTIC_MATTER_ALREADY_SAMPLED,
        handleAlreadySampled
      );
    };
  }, [game, showInfo, t]);

  useEffect(() => {
    if (!showInfo) return;
    /** @param {{reason: import('@game/state/game-state').PassengerMoodReason}} data */
    const handleSatisfaction = ({ reason }) => {
      showInfo(t(PASSENGER_MOOD_MESSAGES[reason]));
    };
    game.subscribe(
      EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED,
      handleSatisfaction
    );
    return () =>
      game.unsubscribe(
        EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED,
        handleSatisfaction
      );
  }, [game, showInfo, t]);
}
