import { useState } from 'react';

import { useGame } from '@context/GameContext';
import {
  KARMA_CONFIG,
  MISSION_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { TANAKA_MISSION_DISPLAY_EVENTS } from '@game/state/managers/quest-manager.js';
import { calculateAbandonFee } from '@game/utils/credits.js';
import {
  failureFactionChanges,
  isIllegalMissionCargo,
  standingChange,
} from '@game/utils/danger-utils.js';
import { daysUntilDeadline } from '@game/utils/mission-deadlines.js';
import { capitalizeFirst, formatCredits } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { ConfirmModal } from '@components/Modal';
import { GoodIcon } from '@components/portraits/GoodIcon.jsx';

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
    .filter((c) => c.good === mission.requirements.cargo && !c.missionId)
    .reduce((sum, c) => sum + c.qty, 0);
  return {
    good: mission.requirements.cargo,
    held,
    needed: mission.requirements.quantity,
    complete: held >= mission.requirements.quantity,
  };
}

export function ActiveMissions() {
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const daysElapsed = useInGameEvent(EVENT_NAMES.TIME_CHANGED);
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const { abandonMission } = useGameAction();
  const [missionToAbandon, setMissionToAbandon] = useState(
    /** @type {import('@game/state/game-state').Mission|null} */ (null)
  );
  const game = useGame();
  const starData = useStarData();

  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const karma = useInGameEvent(EVENT_NAMES.KARMA_CHANGED);
  useGameEvents(TANAKA_MISSION_DISPLAY_EVENTS);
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
    // The changes failMission would make: it skips names it doesn't know
    // and stops each standing at its bounds, so a change of 0 isn't listed
    const failure = missionToAbandon.penalties?.failure ?? {};
    /** @param {string} what @param {number} amount */
    const change = (what, amount) => {
      if (amount !== 0)
        terms.push(
          `${what} ${amount < 0 ? 'drops' : 'rises'} by ${Math.abs(amount)}`
        );
    };
    const [factionChanges = {}] = failureFactionChanges(
      [missionToAbandon],
      factions
    );
    for (const [faction, amount] of Object.entries(factionChanges)) {
      change(`your ${faction} standing`, amount);
    }
    for (const [npcId, amount] of Object.entries(failure.rep ?? {})) {
      const npc = game.getAllNPCs().find((n) => n.id === npcId);
      if (npc)
        change(
          `${npc.name}'s opinion of you`,
          standingChange(game.getNPCRep(npcId), amount, REPUTATION_BOUNDS)
        );
    }
    if (failure.karma)
      change('your karma', standingChange(karma, failure.karma, KARMA_CONFIG));
    const question = `Abandon "${missionToAbandon.title}"?`;
    if (!terms.length) return question;
    // Non-empty, checked just above
    const last = /** @type {string} */ (terms.pop());
    const list = terms.length ? `${terms.join(', ')}, and ${last}` : last;
    return `${question} ${capitalizeFirst(list)}.`;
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
            {(cargo || []).some(
              (c) => c.missionId === mission.id && isIllegalMissionCargo(c)
            ) && <div className={styles.missionHudRumor}>Rumors spreading</div>}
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
        isOpen={Boolean(missionToAbandon)}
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
