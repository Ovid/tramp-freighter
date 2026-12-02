import { useState } from 'react';

import { useGame } from '@context/GameContext';
import { EVENT_NAMES } from '@game/constants.js';
import { daysUntilDeadline } from '@game/utils/mission-deadlines.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';

import { ConfirmModal } from '@components/Modal';
import { GoodIcon } from '@features/portraits/GoodIcon.jsx';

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
    /** @type {{id: string, title: string}|null} */ (null)
  );
  const game = useGame();

  // The Tanaka hint reads quest stage plus the ship, debt, credit and trust
  // requirements of the next stage, so any of those changing must re-render.
  useGameEvent(EVENT_NAMES.QUEST_CHANGED);
  useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  useGameEvent(EVENT_NAMES.DEBT_CHANGED);
  useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  useGameEvent(EVENT_NAMES.NPCS_CHANGED);
  const tanakaMission = game.getTanakaMissionDisplay();

  if (!missions?.active?.length && !tanakaMission) return null;

  const handleAbandonConfirm = () => {
    if (missionToAbandon) {
      abandonMission(missionToAbandon.id);
      setMissionToAbandon(null);
    }
  };

  return (
    <div className="active-missions-hud">
      <h2>Active Jobs</h2>
      {tanakaMission && (
        <div className="mission-hud-item quest-mission">
          <span className="mission-hud-quest-label">Quest</span>
          <div className="mission-hud-title">{tanakaMission.title}</div>
          {tanakaMission.progress && (
            <div className="mission-hud-cargo">{tanakaMission.progress}</div>
          )}
          <div className="mission-hud-deadline">Ongoing</div>
        </div>
      )}
      {missions?.active?.map((mission) => {
        const daysRemaining = daysUntilDeadline(mission, daysElapsed);
        const isUrgent = daysRemaining <= 2;
        const cargoProgress = getCargoProgress(mission, cargo);

        return (
          <div
            key={mission.id}
            className={`mission-hud-item ${isUrgent ? 'urgent' : ''}`}
          >
            <div className="mission-hud-title">{mission.title}</div>
            {mission.destination?.name && (
              <div className="mission-hud-destination">
                → {mission.destination.name}
              </div>
            )}
            {mission.missionCargo?.isIllegal &&
              (cargo || []).some((c) => c.missionId === mission.id) && (
                <div className="mission-hud-rumor">Rumors spreading</div>
              )}
            {cargoProgress && (
              <div
                className={`mission-hud-cargo ${cargoProgress.complete ? 'complete' : ''}`}
              >
                <GoodIcon good={cargoProgress.good} />
                {cargoProgress.held}/{cargoProgress.needed} {cargoProgress.good}
                {cargoProgress.complete ? ' \u2713' : ''}
              </div>
            )}
            <div className="mission-hud-deadline">
              {daysRemaining > 0
                ? `${daysRemaining}d remaining`
                : daysRemaining === 0
                  ? 'Due today'
                  : 'EXPIRED'}
            </div>
            {mission.abandonable !== false && (
              <button
                className="mission-abandon-btn"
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
        message={
          missionToAbandon
            ? `Abandon "${missionToAbandon.title}"? This will mark the job as failed and apply any penalties.`
            : ''
        }
        confirmText="Abandon"
        cancelText="Keep Job"
      />
    </div>
  );
}
