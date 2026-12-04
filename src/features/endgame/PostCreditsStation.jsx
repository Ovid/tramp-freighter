import { ENDGAME_CONFIG } from '@game/constants';
import { STAR_DATA } from '@game/data/star-data';
import { getNPCsAtSystem } from '@game/game-npcs';

import buttonStyles from '@components/styles/button.module.css';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';
import { StationPeople } from '@features/station/StationPeople.jsx';

import endgameStyles from './endgame.module.css';
import styles from './PostCreditsStation.module.css';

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
    <div id="station-interface" className={styles.stationInterface} data-panel>
      <h2>{system?.name || 'Delta Pavonis'} Colony</h2>
      <Portrait
        src={getPortraitUrl('scene', 'delta_pavonis_colony')}
        className={`${endgameStyles.endgameHero} ${endgameStyles.colonyBanner}`}
      />
      <div className={styles.stationInfo}>
        <div className={styles.infoRow}>
          <span className={styles.label}>System:</span>
          <span>{system?.name || 'Delta Pavonis'}</span>
        </div>
      </div>

      <StationPeople npcs={npcsAtSystem} onOpenPanel={onOpenPanel} />

      <div className={styles.stationActions}>
        <button className={buttonStyles.stationBtn} onClick={onReturnToTitle}>
          Return to Title
        </button>
      </div>
    </div>
  );
}
