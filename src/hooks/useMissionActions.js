import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Each action forwards to the coordinator method of the same signature.
 *
 * @typedef {object} MissionActions
 * @property {GameCoordinator['acceptMission']} acceptMission
 * @property {GameCoordinator['validateAcceptMission']} validateAcceptMission
 * @property {GameCoordinator['completeMission']} completeMission
 * @property {GameCoordinator['abandonMission']} abandonMission
 * @property {GameCoordinator['refreshMissionBoard']} refreshMissionBoard
 * @property {GameCoordinator['getActiveMissions']} getActiveMissions
 * @property {GameCoordinator['getCompletableMissions']} getCompletableMissions
 * @property {GameCoordinator['dismissMissionFailureNotice']} dismissMissionFailureNotice
 */

/**
 * Hook providing mission-related game actions.
 *
 * @returns {MissionActions} Mission action methods
 */
export function useMissionActions() {
  const game = useGame();

  return useMemo(
    () => ({
      acceptMission: (mission) => game.acceptMission(mission),
      validateAcceptMission: (mission) => game.validateAcceptMission(mission),
      completeMission: (missionId) => game.completeMission(missionId),
      abandonMission: (missionId) => game.abandonMission(missionId),
      refreshMissionBoard: () => game.refreshMissionBoard(),
      getActiveMissions: () => game.getActiveMissions(),
      getCompletableMissions: () => game.getCompletableMissions(),
      dismissMissionFailureNotice: (missionId) =>
        game.dismissMissionFailureNotice(missionId),
    }),
    [game]
  );
}
