/**
 * @fileoverview The dialog that pays the player for each job they can complete
 * where they are.
 */

import { useEffect, useRef, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { useNotificationContext } from '@context/NotificationContext.jsx';
import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText, passengerName } from '@game/mission-text.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { firstClickOnly } from '@components/first-click.js';
import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import modalStyles from '@components/styles/modal.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import styles from './MissionCompleteNotifier.module.css';

/** @type {Record<import('@game/state/game-state').SatisfactionTier, import('@i18n/index.js').MessageKey>} */
const SATISFACTION_LABEL_KEYS = {
  VERY_SATISFIED: 'jobs.complete.satisfaction.verySatisfied',
  SATISFIED: 'jobs.complete.satisfaction.satisfied',
  NEUTRAL: 'jobs.complete.satisfaction.neutral',
  DISSATISFIED: 'jobs.complete.satisfaction.dissatisfied',
  VERY_DISSATISFIED: 'jobs.complete.satisfaction.veryDissatisfied',
};
// Differs from every missions value, so the first render reads the set
const NOT_SEEN = Symbol('not seen');

export function MissionCompleteNotifier() {
  const game = useGame();
  const t = useT();
  const notificationCtx = useNotificationContext();
  // Only its identity is used: every MISSIONS_CHANGED brings a new reference
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const [completable, setCompletable] = useState(
    /** @type {ReturnType<import('@game/state/game-coordinator.js').GameCoordinator['getCompletableMissions']>} */ ([])
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  // The completable set is re-read during render rather than in an effect, so
  // the modal never shows a stale mission for a frame
  const [seenMissions, setSeenMissions] = useState(
    /** @type {import('@game/state/game-state').MissionState | typeof NOT_SEEN} */ (
      NOT_SEEN
    )
  );
  const [seenIds, setSeenIds] = useState(/** @type {string|null} */ (null));
  if (missions !== seenMissions) {
    const found = game.getCompletableMissions();
    const ids = found.map((m) => m.id).join(',');
    setSeenMissions(missions);
    setCompletable(found);
    // MISSIONS_CHANGED can leave the set as it was, and a restart then would
    // bring back a job whose claim was refused
    if (ids !== seenIds) {
      setSeenIds(ids);
      setCurrentIndex(0);
    }
  }

  const current = completable[currentIndex];
  const titleRef = useRef(/** @type {HTMLParagraphElement|null} */ (null));
  // Runs after the Modal's focus trap has focused Collect, where a quick
  // second Enter would pay the next job unread
  const currentId = current?.id;
  useEffect(() => {
    if (currentId !== undefined) titleRef.current?.focus();
  }, [currentId]);
  if (!current) return null;

  const handleCollect = () => {
    // Before the claim, which can be refused or throw on a corrupt job: this
    // modal has no other way out, so staying would trap them at the station
    setCurrentIndex(currentIndex + 1);
    const result = game.completeMission(current.id);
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
                    SATISFACTION_LABEL_KEYS[
                      game.getSatisfactionTier(current.passenger.satisfaction)
                    ]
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
            const fareCut =
              current.type === 'passenger' &&
              current.passenger &&
              PASSENGER_CONFIG.PAYMENT_MULTIPLIERS[
                game.getSatisfactionTier(current.passenger.satisfaction)
              ] < 1;
            const { withheld, playerReceives } =
              game.calculateTradeWithholding(gross);
            return (
              <div>
                <h4>{t('jobs.complete.payment')}</h4>
                <div>{formatCredits(gross)}</div>
                {fareCut && <div>{t('jobs.complete.fareCut')}</div>}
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
          // The second click of a double-click lands on the next job
          onClick={firstClickOnly(handleCollect)}
        >
          {t('jobs.complete.collect')}
        </button>
      </div>
    </Modal>
  );
}
