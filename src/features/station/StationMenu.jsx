import { useGame } from '@context/GameContext.jsx';
import { MISSION_CONFIG } from '@game/constants/missions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText } from '@game/mission-text.js';
import { starName } from '@game/utils/display-names.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';

import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { StationPeople } from '@features/station/StationPeople.jsx';

import styles from './StationMenu.module.css';

/**
 * Services that have a scene of their own, shown as its thumbnail.
 *
 * @type {{panel: string, label: import('@i18n/index.js').MessageKey, art: string}[]}
 */
const SERVICES = [
  {
    panel: 'mission-board',
    label: 'station.menu.jobBoard',
    art: 'service_jobs',
  },
  { panel: 'trade', label: 'station.menu.trade', art: 'service_trade' },
  { panel: 'refuel', label: 'station.menu.refuel', art: 'service_refuel' },
  { panel: 'repair', label: 'station.menu.repairs', art: 'service_repair' },
  {
    panel: 'info-broker',
    label: 'station.menu.infoBroker',
    art: 'service_info_broker',
  },
  {
    panel: 'upgrades',
    label: 'station.menu.upgrades',
    art: 'service_upgrades',
  },
];

/** @type {{panel: string, label: import('@i18n/index.js').MessageKey}[]} */
const PLAIN_ACTIONS = [
  { panel: 'finance', label: 'station.menu.finance' },
  { panel: 'cargo-manifest', label: 'station.menu.cargoManifest' },
  { panel: 'ship-status', label: 'station.menu.shipStatus' },
];

/**
 * Station menu component.
 *
 * The docked screen: the station's name and art, then the people here,
 * the services, and the way out (Undock, or the star map without undocking).
 *
 * React Migration Spec: Requirements 9.3
 * NPC Foundation Spec: Requirements 1.1, 1.2, 1.3, 1.4, 1.5
 *
 * @param {Object} props
 * @param {(panelName: string, npcId?: string|null) => void} props.onOpenPanel - Callback to open a specific panel
 * @param {() => void} props.onUndock - Callback to undock from station
 * @param {() => void} props.onShowMap - Shows the star map; the ship stays docked
 */
export function StationMenu({ onOpenPanel, onUndock, onShowMap }) {
  const t = useT();

  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  // No per-station data exists, so the exterior follows the security zone
  const dangerZone = useDangerZone(currentSystemId);
  const game = useGame();
  const starData = useStarData();
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const pendingNotices = missions.pendingFailureNotices;
  const currentNotice = pendingNotices[0] ?? null;
  const bannedSystem = starData.find((s) => s.id === currentNotice?.bannedFrom);
  const bannedStation = bannedSystem && starName(bannedSystem.id);

  // Get current system data
  const system = starData.find((s) => s.id === currentSystemId);

  if (!system) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  // Calculate distance from Sol
  const distance = calculateDistanceFromSol(system);

  // Get NPCs at current system (pass narrative flags to resolve quest-revealed NPCs)
  const npcsAtSystem = game.getNPCsHere();

  return (
    <div id="station-interface" className={styles.stationInterface} data-panel>
      <section className={styles.place}>
        <h2>{t('station.menu.title', { system: starName(system.id) })}</h2>
        <p className={styles.stationInfo}>
          <span>
            <span className={styles.label}>{t('station.menu.system')}</span>{' '}
            {starName(system.id)}
          </span>
          <span>
            <span className={styles.label}>
              {t('station.menu.distanceFromSol')}
            </span>{' '}
            {t('nav.distanceLy', { distance })}
          </span>
        </p>
        <Portrait
          src={getPortraitUrl('scene', `station_${dangerZone}`)}
          className={styles.stationArt}
        />
      </section>

      <div className={styles.menu}>
        <div className={styles.stationNav}>
          <button className={buttonStyles.stationBtn} onClick={onShowMap}>
            {t('station.menu.starMap')}
          </button>
          <button className={buttonStyles.stationBtn} onClick={onUndock}>
            {t('station.menu.undock')}
          </button>
        </div>

        <StationPeople npcs={npcsAtSystem} onOpenPanel={onOpenPanel} />

        <div>
          <h3 className={styles.sectionTitle}>{t('station.menu.services')}</h3>
          <div className={styles.rows}>
            {SERVICES.map(({ panel, label, art }) => (
              <button
                key={panel}
                className={styles.serviceBtn}
                onClick={() => onOpenPanel(panel)}
              >
                <Portrait
                  src={getPortraitUrl('scene', art)}
                  className={styles.serviceArt}
                />
                <span>{t(label)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.rows}>
          {PLAIN_ACTIONS.map(({ panel, label }) => (
            <button
              key={panel}
              className={`${buttonStyles.stationBtn} ${buttonStyles.secondary}`}
              onClick={() => onOpenPanel(panel)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>
      <Modal
        isOpen={currentNotice !== null}
        onClose={() =>
          currentNotice && game.dismissMissionFailureNotice(currentNotice.id)
        }
        title={t('station.jobFailed.title')}
        showCloseButton={true}
      >
        <div className={portraitStyles.portraitRow}>
          <Portrait
            src={getPortraitUrl('icon', 'job_failed')}
            className={portraitStyles.portraitThumb}
          />
          <p>
            {currentNotice &&
              (currentNotice.cargoLost
                ? t('station.jobFailed.cargoLost', {
                    title: missionText(currentNotice).title,
                  })
                : t('station.jobFailed.late', {
                    title: missionText(currentNotice).title,
                    destination: starName(
                      currentNotice.requirements.destination
                    ),
                  }))}
          </p>
        </div>
        {/* Older saves' notices carry no fee; a ₡0 fee isn't worth a line */}
        {currentNotice?.fee ? (
          <p>
            {t('station.jobFailed.fee', {
              fee: formatCredits(currentNotice.fee),
            })}
          </p>
        ) : null}
        {bannedStation && (
          <p>
            {t('station.jobFailed.ban', {
              station: bannedStation,
              days: MISSION_CONFIG.BOARD_BAN_DAYS,
            })}
          </p>
        )}
      </Modal>
    </div>
  );
}
