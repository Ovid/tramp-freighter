import { useState } from 'react';

import { useGame } from '@context/GameContext';
import { EVENT_NAMES, MISSION_CONFIG } from '@game/constants.js';
import { calculateAbandonFee } from '@game/utils/credits.js';
import { daysUntilDeadline } from '@game/utils/mission-deadlines.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { ConfirmModal } from '@components/Modal';
import { GoodIcon } from '@features/portraits/GoodIcon.jsx';

import styles from './ActiveMissions.module.css';

/**
 * @param {import('@game/state/game-state').Mission} mission
 * @param {readonly import('@game/state/game-state').CargoStack[] | undefined} cargo
 */
function getCargoProgress(mission, cargo) {
  if (!mission.requirements?.cargo || !mission.requirements?.quantity) {
    return null;
  }
  const held = (cargo || [])
    .filter((c) => c.good === mission.requirements.cargo)
    .reduce((sum, c) => sum + c.qty, 0);
  return {
    good: mission.requirements.cargo,
    held,
    needed: mission.requirements.quantity,
    complete: held >= mission.requirements.quantity,
  };
}

export function ActiveMissions() {
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const daysElapsed = useGameEvent(EVENT_NAMES.TIME_CHANGED);
  const cargo = useGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const { abandonMission } = useGameAction();
  const [missionToAbandon, setMissionToAbandon] = useState(
    /** @type {import('@game/state/game-state').Mission|null} */ (null)
  );
  const game = useGame();
  const starData = useStarData();

  // The Tanaka hint reads quest stage plus the ship, debt, credit and trust
  // requirements of the next stage, so any of those changing must re-render.
  useGameEvent(EVENT_NAMES.QUEST_CHANGED);
  useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  useGameEvent(EVENT_NAMES.DEBT_CHANGED);
  const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  useGameEvent(EVENT_NAMES.NPCS_CHANGED);
  const tanakaMission = game.getTanakaMissionDisplay();

  if (!missions?.active?.length && !tanakaMission) return null;

  const handleAbandonConfirm = () => {
    if (missionToAbandon) {
      abandonMission(missionToAbandon.id);
      setMissionToAbandon(null);
    }
  };

  const abandonMessage = (() => {
    if (!missionToAbandon) return '';
    const fee = calculateAbandonFee(
      missionToAbandon.rewards?.credits ?? 0,
      credits
    );
    const giver = starData.find(
      (s) => s.id === missionToAbandon.giverSystem
    )?.name;
    const terms = [];
    if (fee > 0) {
      terms.push(`You'll pay a ${formatCredits(fee)} contract-breaking fee`);
    }
    // failMission bans only a known giving station
    if (giver) {
      terms.push(
        `${giver} won't offer you work for ${MISSION_CONFIG.BOARD_BAN_DAYS} days`
      );
    }
    const question = `Abandon "${missionToAbandon.title}"?`;
    return terms.length ? `${question} ${terms.join(', and ')}.` : question;
  })();

  return (
    <div className={styles.activeMissionsHud}>
      <h2>Active Jobs</h2>
      {tanakaMission && (
        <div className={styles.missionHudItem}>
          <span className={styles.missionHudQuestLabel}>Quest</span>
          <div className={styles.missionHudTitle}>{tanakaMission.title}</div>
          {tanakaMission.progress && (
            <div className={styles.missionHudCargo}>
              {tanakaMission.progress}
            </div>
          )}
          <div className={styles.missionHudDeadline}>Ongoing</div>
        </div>
      )}
      {missions?.active?.map((mission) => {
        const daysRemaining = daysUntilDeadline(mission, daysElapsed);
        const isUrgent = daysRemaining <= 2;
        const cargoProgress = getCargoProgress(mission, cargo);

        return (
          <div
            key={mission.id}
            className={`${styles.missionHudItem}${isUrgent ? ` ${styles.urgent}` : ''}`}
          >
            <div className={styles.missionHudTitle}>{mission.title}</div>
            {mission.destination?.name && (
              <div className={styles.missionHudDestination}>
                → {mission.destination.name}
              </div>
            )}
            {mission.missionCargo?.isIllegal &&
              (cargo || []).some((c) => c.missionId === mission.id) && (
                <div className={styles.missionHudRumor}>Rumors spreading</div>
              )}
            {cargoProgress && (
              <div
                className={`${styles.missionHudCargo}${cargoProgress.complete ? ` ${styles.complete}` : ''}`}
              >
                <GoodIcon good={cargoProgress.good} />
                {cargoProgress.held}/{cargoProgress.needed} {cargoProgress.good}
                {cargoProgress.complete ? ' \u2713' : ''}
              </div>
            )}
            <div className={styles.missionHudDeadline}>
              {daysRemaining > 0
                ? `${daysRemaining}d remaining`
                : daysRemaining === 0
                  ? 'Due today'
                  : 'EXPIRED'}
            </div>
            {mission.abandonable !== false && (
              <button
                className={styles.missionAbandonBtn}
                onClick={() => setMissionToAbandon(mission)}
              >
                Abandon
              </button>
            )}
          </div>
        );
      })}
      <ConfirmModal
        isOpen={!!missionToAbandon}
        onConfirm={handleAbandonConfirm}
        onCancel={() => setMissionToAbandon(null)}
        title="Abandon Job?"
        message={abandonMessage}
        confirmText="Abandon"
        cancelText="Keep Job"
      />
    </div>
  );
}
