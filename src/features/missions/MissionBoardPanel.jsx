import { useEffect, useMemo, useState } from 'react';

import { useGame } from '@context/GameContext';
import { MISSION_CONFIG, PASSENGER_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { calculateAbandonFee } from '@game/utils/credits.js';
import { isIllegalMissionGood } from '@game/utils/danger-utils.js';
import {
  capitalizeFirst,
  formatCredits,
  pluralizeUnit,
} from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';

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
 * @param {Object} props
 * @param {() => void} props.onClose
 */
export function MissionBoardPanel({ onClose }) {
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // validateAcceptMission reads these: the Tanaka quest takes a mission
  // slot, and passengers and mission cargo need free cargo space
  useGameEvent(EVENT_NAMES.QUEST_CHANGED);
  useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const { acceptMission, refreshMissionBoard, validateAcceptMission } =
    useGameAction();
  const game = useGame();
  const banDays = game.getBoardBanDaysRemaining();
  const [feedback, setFeedback] = useState(/** @type {string|null} */ (null));

  useEffect(() => {
    refreshMissionBoard();
  }, [refreshMissionBoard]);

  // Pre-compute route indicators for all board missions
  const routeIndicators = useMemo(() => {
    if (!missions?.board) {
      return {};
    }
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
    const result = acceptMission(mission);
    if (!result.success) {
      setFeedback(result.reason);
    } else {
      setFeedback(`Accepted: ${mission.title}`);
    }
  };

  return (
    <div
      id="mission-board-panel"
      className={`${styles.panel} ${styles.visible}`}
    >
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close mission board"
      >
        &times;
      </button>
      <h2>Job Board</h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_jobs')}
        className={portraitStyles.sceneBanner}
      />
      {feedback && banDays === 0 && (
        <div className={styles.missionFeedback}>{feedback}</div>
      )}
      <div className={styles.missionList}>
        {missions?.board?.map((mission) => {
          const check = validateAcceptMission(mission);
          const passengerJob =
            mission.type === 'passenger' ? requirePassengerJob(mission) : null;
          return (
            <div key={mission.id} className={styles.missionCard}>
              <h3>
                {mission.title}
                {mission.priority && (
                  <span className={styles.priorityBadge}>PRIORITY</span>
                )}
              </h3>
              <p>{mission.description}</p>
              {routeIndicators[mission.id] && (
                <div className={styles.missionRouteInfo}>
                  {formatRouteIndicator(routeIndicators[mission.id])}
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
                          {capitalizeFirst(passengerJob.passenger.type)}
                        </div>
                        <div>
                          &ldquo;{passengerJob.passenger.dialogue}&rdquo;
                        </div>
                      </div>
                    </div>
                    <div>
                      Space Required: {pluralizeUnit(passengerJob.cargoSpace)}
                    </div>
                  </>
                ) : mission.missionCargo ? (
                  <>
                    <div>
                      <GoodIcon good={mission.missionCargo.good} />
                      Cargo: {mission.missionCargo.quantity}{' '}
                      {mission.missionCargo.good
                        .replace(/_/g, ' ')
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </div>
                    {isIllegalMissionGood(mission.missionCargo.good) && (
                      <div className={styles.illegalWarning}>
                        Discreet Delivery
                      </div>
                    )}
                  </>
                ) : mission.requirements?.cargo ? (
                  <div>
                    <GoodIcon good={mission.requirements.cargo} />
                    Deliver: {mission.requirements.quantity}{' '}
                    {mission.requirements.cargo}
                  </div>
                ) : null}
                <div>Deadline: {mission.requirements.deadline} days</div>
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
                  Pays:{' '}
                  {mission.rewards.credits !== undefined &&
                    formatCredits(mission.rewards.credits)}
                  {mission.saturated && (
                    <span
                      className={styles.saturationHint}
                      title="Haulers on this route are plentiful — reduced pay"
                      aria-label="Reduced pay: haulers on this route are plentiful"
                    >
                      {' '}
                      ▼
                    </span>
                  )}
                </div>
                {passengerJob && (
                  <div>{`+${ON_TIME_BONUS_PERCENT}% if delivered on time`}</div>
                )}
                <div>
                  {/* The fee before any shortfall waiver: the most it can cost */}
                  Miss the deadline or abandon:{' '}
                  {formatCredits(
                    calculateAbandonFee(
                      mission.rewards.credits ?? 0,
                      Number.POSITIVE_INFINITY
                    )
                  )}{' '}
                  fee, no work here for {MISSION_CONFIG.BOARD_BAN_DAYS} days.
                </div>
              </div>
              <button
                className={styles.acceptBtn}
                onClick={() => handleAccept(mission)}
                disabled={!check.valid}
                title={check.reason || ''}
              >
                Accept
              </button>
              {!check.valid && <div>{check.reason}</div>}
            </div>
          );
        })}
        {(!missions?.board || missions.board.length === 0) &&
          (banDays > 0 ? (
            <p>
              The station master remembers the contract you didn&apos;t finish.
              No work for you here for another {banDays}{' '}
              {banDays === 1 ? 'day' : 'days'}.
            </p>
          ) : (
            <p>No contracts available. Check back tomorrow.</p>
          ))}
      </div>
      <button className={buttonStyles.stationBtn} onClick={onClose}>
        Back to Station
      </button>
    </div>
  );
}
