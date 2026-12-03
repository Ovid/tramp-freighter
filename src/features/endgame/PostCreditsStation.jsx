import { ENDGAME_CONFIG } from '@game/constants';
import { STAR_DATA } from '@game/data/star-data';
import { getNPCsAtSystem } from '@game/game-npcs';

import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';
import { StationPeople } from '@features/station/StationPeople.jsx';

import './endgame.css';

/**
 * @param {Object} props
 * @param {(panelName: string, npcId?: string|null) => void} props.onOpenPanel
 * @param {() => void} props.onReturnToTitle
 */
export function PostCreditsStation({ onOpenPanel, onReturnToTitle }) {
  const systemId = ENDGAME_CONFIG.DELTA_PAVONIS_ID;
  const system = STAR_DATA.find((s) => s.id === systemId);

  const npcsAtSystem = getNPCsAtSystem(systemId, { post_credits: true });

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

      <StationPeople npcs={npcsAtSystem} onOpenPanel={onOpenPanel} />

      <div className="station-actions">
        <button className="station-btn" onClick={onReturnToTitle}>
          Return to Title
        </button>
      </div>
    </div>
  );
}
