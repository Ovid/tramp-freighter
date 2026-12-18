import { useEffect, useRef, useState } from 'react';

import { useNotificationContext } from '@context/NotificationContext.jsx';
import { PASSENGER_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText, passengerName } from '@game/mission-text.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import styles from './MissionCompleteNotifier.module.css';

const THRESHOLDS = PASSENGER_CONFIG.SATISFACTION_THRESHOLDS;
// Differs from every missions value, so the first render reads the set
const NOT_SEEN = Symbol('not seen');

/**
 * @param {number} satisfaction
 * @returns {import('@i18n/index.js').MessageKey}
 */
function getSatisfactionLabelKey(satisfaction) {
  if (satisfaction >= THRESHOLDS.VERY_SATISFIED)
    return 'jobs.complete.satisfaction.verySatisfied';
  if (satisfaction >= THRESHOLDS.SATISFIED)
    return 'jobs.complete.satisfaction.satisfied';
  if (satisfaction >= THRESHOLDS.NEUTRAL)
    return 'jobs.complete.satisfaction.neutral';
  if (satisfaction >= THRESHOLDS.DISSATISFIED)
    return 'jobs.complete.satisfaction.dissatisfied';
  return 'jobs.complete.satisfaction.veryDissatisfied';
}

export function MissionCompleteNotifier() {
  const { completeMission, getCompletableMissions, calculateTradeWithholding } =
    useGameAction();
  const t = useT();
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
  const titleRef = useRef(/** @type {HTMLParagraphElement|null} */ (null));
  // Runs after the Modal's focus trap has focused Collect. An Enter
  // repeating from Dock, or held on Collect, would pay a job unread.
  const currentId = current?.id;
  useEffect(() => {
    if (currentId !== undefined) titleRef.current?.focus();
  }, [currentId]);
  if (!current) return null;

  const handleCollect = () => {
    // Before the claim, which can be refused or throw on a corrupt job: this
    // modal has no other way out, so staying would trap them at the station
    setCurrentIndex(currentIndex + 1);
    const result = completeMission(current.id);
    if (!result.success) notificationCtx?.showError(result.reason);
  };

  return (
    <Modal
      isOpen={true}
      onClose={handleCollect}
      title={t('jobs.complete.title')}
      showCloseButton={false}
    >
      <div>
        <p ref={titleRef} tabIndex={-1}>
          {missionText(current).title}
        </p>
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
              <p>
                {t('jobs.complete.disembarks', {
                  name: passengerName(current),
                })}
              </p>
              <div className="passenger-satisfaction">
                {t('jobs.complete.satisfaction', {
                  value: current.passenger.satisfaction,
                  label: t(
                    getSatisfactionLabelKey(current.passenger.satisfaction)
                  ),
                })}
              </div>
            </div>
          </div>
        )}
        {current.coleRepReward !== undefined && current.coleRepReward > 0 && (
          <div>
            <h4>{t('jobs.complete.payment')}</h4>
            <div>
              {t('jobs.complete.unpaid', { rep: current.coleRepReward })}
            </div>
          </div>
        )}
        {current.grossCredits > 0 &&
          (() => {
            const gross = current.grossCredits;
            const { withheld, playerReceives } =
              calculateTradeWithholding(gross);
            return (
              <div>
                <h4>{t('jobs.complete.payment')}</h4>
                <div>{formatCredits(gross)}</div>
                {current.onTime && <div>{t('jobs.complete.onTimeBonus')}</div>}
                {withheld > 0 && (
                  <>
                    <div>
                      {t('jobs.complete.coleCut', {
                        amount: formatCredits(withheld),
                      })}
                    </div>
                    <div>
                      {t('jobs.complete.youReceive', {
                        amount: formatCredits(playerReceives),
                      })}
                    </div>
                  </>
                )}
              </div>
            );
          })()}
      </div>
      <div className={modalStyles.modalActions}>
        <button
          className={modalStyles.modalConfirm}
          onClick={(e) => {
            // The second click of a double-click lands on the next job
            if (e.detail < 2) handleCollect();
          }}
        >
          {t('jobs.complete.collect')}
        </button>
      </div>
    </Modal>
  );
}
