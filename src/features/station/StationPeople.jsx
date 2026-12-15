import { useGame } from '@context/GameContext';
import { NPC_DISPLAY_EVENTS } from '@game/state/managers/npc.js';
import { useGameEvents } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';

import styles from './StationPeople.module.css';

/**
 * The PEOPLE section of a station: one button per NPC present, opening
 * their dialogue. Shared by the regular station and the post-credits colony.
 *
 * @param {Object} props
 * @param {import('@game/state/game-state').NPCDefinition[]} props.npcs
 * @param {(panelName: string, npcId?: string|null) => void} props.onOpenPanel
 */
export function StationPeople({ npcs, onOpenPanel }) {
  const t = useT();
  const game = useGame();
  useGameEvents(NPC_DISPLAY_EVENTS);

  if (npcs.length === 0) return null;

  return (
    <div className={styles.stationPeople}>
      <h3>{t('station.people.title')}</h3>
      <div className={styles.npcList}>
        {npcs.map((npc) => {
          const tierName = game.getRepTier(game.getNPCRep(npc.id)).name;
          return (
            <button
              key={npc.id}
              className={styles.npcBtn}
              onClick={() => onOpenPanel('dialogue', npc.id)}
            >
              <Portrait
                src={getPortraitUrl('npc', npc.id)}
                className={styles.npcPortrait}
              />
              <span className={styles.npcName}>{npc.name}</span>
              <span className={styles.npcRole}>{npc.role}</span>
              <span
                className={`${styles.npcTier} ${styles[`tier-${tierName.toLowerCase()}`]}`}
              >
                {tierName}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
