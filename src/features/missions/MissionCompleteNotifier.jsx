import { useState } from 'react';

import { useNotificationContext } from '@context/NotificationContext.jsx';
import { PASSENGER_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText } from '@game/mission-text.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useInGameEvent } from '@hooks/useGameEvent';

import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import styles from './MissionCompleteNotifier.module.css';

const THRESHOLDS = PASSENGER_CONFIG.SATISFACTION_THRESHOLDS;
// Differs from every missions value, so the first render reads the set
const NOT_SEEN = Symbol('not seen');

/** @param {number} satisfaction */
function getSatisfactionLabel(satisfaction) {
  if (satisfaction >= THRESHOLDS.VERY_SATISFIED) return 'Very Satisfied';
  if (satisfaction >= THRESHOLDS.SATISFIED) return 'Satisfied';
  if (satisfaction >= THRESHOLDS.NEUTRAL) return 'Neutral';
  if (satisfaction >= THRESHOLDS.DISSATISFIED) return 'Dissatisfied';
  return 'Very Dissatisfied';
}

export function MissionCompleteNotifier() {
  const { completeMission, getCompletableMissions, calculateTradeWithholding } =
    useGameAction();
  const notificationCtx = useNotificationContext();
  // Re-render trigger only — getCompletableMissions() returns the derived view
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const [completable, setCompletable] = useState(
    /** @type {ReturnType<import('@game/state/game-coordinator.js').GameCoordinator['getCompletableMissions']>} */ ([])
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  // Re-read the completable set once per MISSIONS_CHANGED (a new missions
  // reference). Done during render rather than in an effect, so the modal
  // never shows a stale mission for a frame.
  const [seenMissions, setSeenMissions] = useState(
    /** @type {import('@game/state/game-state').MissionState | typeof NOT_SEEN} */ (
      NOT_SEEN
    )
  );
  const [seenIds, setSeenIds] = useState(/** @type {string|null} */ (null));
  if (missions !== seenMissions) {
    const found = getCompletableMissions();
    const ids = found.map((m) => m.id).join(',');
    setSeenMissions(missions);
    setCompletable(found);
    // Only restart at the first mission when the set itself changed; our own
    // completeMission call also fires MISSIONS_CHANGED
    if (ids !== seenIds) {
      setSeenIds(ids);
      setCurrentIndex(0);
    }
  }

  const current = completable[currentIndex];
  if (!current) return null;

  const handleComplete = () => {
    const result = completeMission(current.id);
    if (!result.success) {
      notificationCtx?.showError(result.reason);
      return;
    }
    const nextIndex = currentIndex + 1;
    if (nextIndex < completable.length) {
      setCurrentIndex(nextIndex);
    } else {
      setCompletable([]);
    }
  };

  const handleDismiss = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < completable.length) {
      setCurrentIndex(nextIndex);
    } else {
      setCompletable([]);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={handleDismiss}
      title="Job Complete!"
      showCloseButton={false}
    >
      <div>
        <p>{missionText(current).title}</p>
        {current.type === 'passenger' && current.passenger && (
          <div
            className={`${styles.passengerDeliveryInfo} ${portraitStyles.portraitRow}`}
          >
            <Portrait
              src={getPortraitUrl(
                'narrative',
                `passenger_${current.passenger.type}`
              )}
              className={portraitStyles.portraitThumb}
            />
            <div>
              <p>{current.passenger.name} disembarks.</p>
              <div className="passenger-satisfaction">
                Satisfaction: {current.passenger.satisfaction}% (
                {getSatisfactionLabel(current.passenger.satisfaction)})
              </div>
            </div>
          </div>
        )}
        {current.coleRepReward !== undefined && current.coleRepReward > 0 && (
          <div>
            <h4>Payment:</h4>
            <div>{`Unpaid. Cole rep +${current.coleRepReward}`}</div>
          </div>
        )}
        {current.grossCredits > 0 &&
          (() => {
            const gross = current.grossCredits;
            const { withheld, playerReceives } =
              calculateTradeWithholding(gross);
            return (
              <div>
                <h4>Payment:</h4>
                <div>{formatCredits(gross)}</div>
                {current.onTime && <div>Includes on-time bonus</div>}
                {withheld > 0 && (
                  <>
                    <div>
                      Cole&apos;s cut: -{formatCredits(withheld)} (does not
                      reduce your debt)
                    </div>
                    <div>You receive: {formatCredits(playerReceives)}</div>
                  </>
                )}
              </div>
            );
          })()}
      </div>
      <div className={modalStyles.modalActions}>
        <button className={modalStyles.modalCancel} onClick={handleDismiss}>
          Later
        </button>
        <button className={modalStyles.modalConfirm} onClick={handleComplete}>
          Collect Payment
        </button>
      </div>
    </Modal>
  );
}
