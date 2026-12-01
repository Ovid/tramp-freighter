import { useGame } from '@context/GameContext';
import { ENDGAME_CONFIG, EVENT_NAMES } from '@game/constants';
import { STAR_DATA } from '@game/data/star-data';
import { getNPCsAtSystem } from '@game/game-npcs';
import { useGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import './endgame.css';

export function PostCreditsStation({ onOpenPanel, onReturnToTitle }) {
  const game = useGame();
  const systemId = ENDGAME_CONFIG.DELTA_PAVONIS_ID;
  const system = STAR_DATA.find((s) => s.id === systemId);

  // Subscribed only to re-render tier badges when rep changes
  useGameEvent(EVENT_NAMES.NPCS_CHANGED);

  const npcsAtSystem = getNPCsAtSystem(systemId, { post_credits: true });

  const npcDisplayData = npcsAtSystem.map((npc) => ({
    id: npc.id,
    name: npc.name,
    role: npc.role,
    tierName: game.getRepTier(game.getNPCRep(npc.id)).name,
  }));

  return (
    <div id="station-interface" className="visible" data-panel>
      <h2>{system?.name || 'Delta Pavonis'} Colony</h2>
      <Portrait
        src={getPortraitUrl('scene', 'delta_pavonis_colony')}
        className="endgame-hero colony-banner"
      />
      <div className="station-info">
        <div className="info-row">
          <span className="label">System:</span>
          <span>{system?.name || 'Delta Pavonis'}</span>
        </div>
      </div>

      {npcsAtSystem.length > 0 && (
        <div className="station-people">
          <h3>PEOPLE</h3>
          <div className="npc-list">
            {npcDisplayData.map((npcDisplay) => (
              <button
                key={npcDisplay.id}
                className="npc-btn"
                onClick={() => onOpenPanel('dialogue', npcDisplay.id)}
              >
                <Portrait
                  src={getPortraitUrl('npc', npcDisplay.id)}
                  className="portrait-thumb"
                />
                <span className="npc-name">{npcDisplay.name}</span>
                <span className="npc-role">{npcDisplay.role}</span>
                <span
                  className={`npc-tier tier-${npcDisplay.tierName.toLowerCase()}`}
                >
                  {npcDisplay.tierName}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="station-actions">
        <button className="station-btn" onClick={onReturnToTitle}>
          Return to Title
        </button>
      </div>
    </div>
  );
}
