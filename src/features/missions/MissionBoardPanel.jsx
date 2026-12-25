/**
 * @fileoverview The job board panel, where the player reads and accepts jobs.
 */

import { useEffect, useMemo, useState } from 'react';

import { useGame } from '@context/GameContext';
import { MISSION_CONFIG, PASSENGER_CONFIG } from '@game/constants/missions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  missionText,
  missionTitleText,
  passengerLine,
} from '@game/mission-text.js';
import { MISSION_BOARD_EVENTS } from '@game/state/managers/mission.js';
import { calculateAbandonFee } from '@game/utils/credits.js';
import { goodName } from '@game/utils/display-names.js';
import { isIllegalMissionGood } from '@game/utils/restricted-goods.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { firstClickOnly } from '@components/first-click.js';
import { messageText } from '@components/message-text.js';
import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import portraitStyles from '@components/styles/portrait.module.css';

import {
  formatRouteIndicator,
  getFeasibilityWarning,
} from './missionRouteUtils.js';

import styles from './MissionBoardPanel.module.css';

/** @typedef {import('@game/state/game-state').Mission} Mission */

const ON_TIME_BONUS_PERCENT = Math.round(
  PASSENGER_CONFIG.PAYMENT_MULTIPLIERS.ON_TIME_BONUS * 100
);

/**
 * The passenger and berth size a passenger job's card shows.
 *
 * @param {Mission} mission - A passenger job
 * @returns {{passenger: NonNullable<Mission['passenger']>, cargoSpace: number}}
 * @throws {Error} If the job lacks either
 */
function requirePassengerJob(mission) {
  const { passenger } = mission;
  const { cargoSpace } = mission.requirements;
  if (!passenger || cargoSpace === undefined) {
    throw new Error(
      `Passenger job ${mission.id} has no passenger or cargo space`
    );
  }
  return { passenger, cargoSpace };
}

/**
 * Opening it refreshes the station's job board in the game.
 *
 * @param {Object} props
 * @param {() => void} props.onClose
 */
export function MissionBoardPanel({ onClose }) {
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  useGameEvents(MISSION_BOARD_EVENTS);
  const game = useGame();
  const t = useT();
  const banDays = game.getBoardBanDaysRemaining();
  const [feedback, setFeedback] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );

  useEffect(() => {
    game.refreshMissionBoard();
  }, [game]);

  const routeIndicators = useMemo(() => {
    /** @type {Record<string, ReturnType<import('@game/state/game-coordinator.js').GameCoordinator['getRouteIndicator']>>} */
    const indicators = {};
    for (const mission of missions.board) {
      const destId = mission.destination?.systemId;
      const originId = mission.giverSystem;
      if (destId !== undefined && originId !== undefined) {
        indicators[mission.id] = game.getRouteIndicator(originId, destId);
      }
    }
    return indicators;
  }, [missions, game]);

  /** @param {import('@game/state/game-state').Mission} mission */
  const handleAccept = (mission) => {
    const result = game.acceptMission(mission.id);
    if (!result.success) {
      setFeedback(result);
    } else {
      setFeedback({
        key: 'jobs.board.accepted',
        params: { title: missionTitleText(mission) },
      });
    }
  };

  return (
    <div id="mission-board-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('jobs.board.close')}
      >
        &times;
      </button>
      <h2>{t('jobs.board.title')}</h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_jobs')}
        className={portraitStyles.sceneBanner}
      />
      {feedback && banDays === 0 && (
        <div className={styles.missionFeedback}>{messageText(t, feedback)}</div>
      )}
      <div className={styles.missionList}>
        {missions.board.map((mission) => {
          const check = game.validateAcceptMission(mission.id);
          const passengerJob =
            mission.type === 'passenger' ? requirePassengerJob(mission) : null;
          const route = routeIndicators[mission.id];
          return (
            <div key={mission.id} className={styles.missionCard}>
              <h3>
                {missionText(mission).title}
                {mission.priority && (
                  <span className={styles.priorityBadge}>
                    {t('jobs.board.priority')}
                  </span>
                )}
              </h3>
              <p>{missionText(mission).description}</p>
              {route && (
                <div className={styles.missionRouteInfo}>
                  {formatRouteIndicator(route)}
                </div>
              )}
              <div className={styles.missionDetails}>
                {passengerJob ? (
                  <>
                    <div className={portraitStyles.portraitRow}>
                      <Portrait
                        src={getPortraitUrl(
                          'narrative',
                          `passenger_${passengerJob.passenger.type}`
                        )}
                        className={portraitStyles.portraitThumb}
                      />
                      <div>
                        <div>
                          {t('jobs.board.passengerType', {
                            type: passengerJob.passenger.type,
                          })}
                        </div>
                        <div>
                          {t('jobs.board.passengerLine', {
                            line: passengerLine(mission),
                          })}
                        </div>
                      </div>
                    </div>
                    <div>
                      {t('jobs.board.spaceRequired', {
                        count: passengerJob.cargoSpace,
                      })}
                    </div>
                  </>
                ) : mission.missionCargo ? (
                  <>
                    <div>
                      <GoodIcon good={mission.missionCargo.good} />
                      {t('jobs.board.cargo', {
                        quantity: mission.missionCargo.quantity,
                        good: goodName(mission.missionCargo.good),
                      })}
                    </div>
                    {isIllegalMissionGood(mission.missionCargo.good) && (
                      <div className={styles.illegalWarning}>
                        {t('jobs.board.discreet')}
                      </div>
                    )}
                  </>
                ) : mission.requirements?.cargo ? (
                  <div>
                    <GoodIcon good={mission.requirements.cargo} />
                    {t('jobs.board.deliver', {
                      quantity: mission.requirements.quantity,
                      good: goodName(mission.requirements.cargo),
                    })}
                  </div>
                ) : null}
                <div>
                  {t('jobs.board.deadline', {
                    count: mission.requirements.deadline,
                  })}
                </div>
                {(() => {
                  const warning = getFeasibilityWarning(
                    routeIndicators[mission.id]?.totalDays,
                    mission.requirements.deadline
                  );
                  return warning ? (
                    <div
                      className={`${styles.feasibilityWarning} ${styles[`feasibility-${warning.level}`]}`}
                    >
                      {warning.text}
                    </div>
                  ) : null;
                })()}
                <div
                  className={
                    mission.saturated ? styles.rewardSaturated : undefined
                  }
                >
                  {t('jobs.board.pays', {
                    credits:
                      mission.rewards.credits !== undefined
                        ? formatCredits(mission.rewards.credits)
                        : '',
                  })}
                  {mission.saturated && (
                    <span
                      className={styles.saturationHint}
                      title={t('jobs.board.saturatedTitle')}
                      aria-label={t('jobs.board.saturatedLabel')}
                    >
                      {' '}
                      ▼
                    </span>
                  )}
                </div>
                {passengerJob && (
                  <div>
                    {t('jobs.board.onTimeBonus', {
                      percent: ON_TIME_BONUS_PERCENT,
                    })}
                  </div>
                )}
                <div>
                  {/* The fee before any shortfall waiver: the most it can cost */}
                  {t('jobs.board.failureCost', {
                    fee: formatCredits(
                      calculateAbandonFee(
                        mission.rewards.credits ?? 0,
                        Number.POSITIVE_INFINITY
                      )
                    ),
                    days: MISSION_CONFIG.BOARD_BAN_DAYS,
                  })}
                </div>
              </div>
              <button
                className={styles.acceptBtn}
                onClick={firstClickOnly(() => handleAccept(mission))}
                disabled={!check.valid}
                title={check.reason || ''}
              >
                {t('jobs.board.accept')}
              </button>
              {!check.valid && <div>{check.reason}</div>}
            </div>
          );
        })}
        {missions.board.length === 0 &&
          (banDays > 0 ? (
            <p>{t('jobs.board.banned', { days: banDays })}</p>
          ) : (
            <p>{t('jobs.board.empty')}</p>
          ))}
      </div>
      <button className={buttonStyles.stationBtn} onClick={onClose}>
        {t('jobs.board.back')}
      </button>
    </div>
  );
}
