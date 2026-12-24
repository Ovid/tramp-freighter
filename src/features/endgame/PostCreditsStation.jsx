/**
 * @fileoverview The colony the player can visit after the credits. It has
 * people to talk to but none of a station's services.
 */

import { useGame } from '@context/GameContext.jsx';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { starName } from '@game/utils/display-names.js';
import { useT } from '@hooks/useLocale.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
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
  const t = useT();
  const systemName = starName(systemId);

  const npcsAtSystem = useGame().getPostCreditsNPCs();

  return (
    <div id="station-interface" className={styles.stationInterface} data-panel>
      <h2>{t('endgame.postCredits.colony', { system: systemName })}</h2>
      <Portrait
        src={getPortraitUrl('scene', 'delta_pavonis_colony')}
        className={`${endgameStyles.endgameHero} ${endgameStyles.colonyBanner}`}
      />
      <div className={styles.stationInfo}>
        <div className={styles.infoRow}>
          <span className={styles.label}>
            {t('endgame.postCredits.system')}
          </span>
          <span>{systemName}</span>
        </div>
      </div>

      <StationPeople npcs={npcsAtSystem} onOpenPanel={onOpenPanel} />

      <div className={styles.stationActions}>
        <button className={buttonStyles.stationBtn} onClick={onReturnToTitle}>
          {t('endgame.postCredits.returnToTitle')}
        </button>
      </div>
    </div>
  );
}
