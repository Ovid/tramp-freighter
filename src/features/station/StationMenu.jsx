/**
 * @fileoverview The docked screen: the station's art, people, and services,
 * and the way out.
 */

import { useEffect, useRef, useSyncExternalStore } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText } from '@game/mission-text.js';
import { MISSION_BOARD_EVENTS } from '@game/state/managers/mission.js';
import { NPC_DISPLAY_EVENTS } from '@game/state/managers/npc.js';
import { starName } from '@game/utils/display-names.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';

import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import { StationPeople } from '@features/station/StationPeople.jsx';
import {
  getStations3d,
  subscribeStations3d,
} from '@features/station-3d/station-3d-setting.js';
import { Station3d } from '@features/station-3d/Station3d.jsx';

import styles from './StationMenu.module.css';

/**
 * The station's services, each shown with a thumbnail of its scene. `panel` is
 * an id PanelContainer renders.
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
  { panel: 'finance', label: 'station.menu.finance', art: 'service_finance' },
  {
    panel: 'cargo-manifest',
    label: 'station.menu.cargoManifest',
    art: 'service_cargo',
  },
  {
    panel: 'ship-status',
    label: 'station.menu.shipStatus',
    art: 'service_ship_status',
  },
];

/**
 * @param {ReturnType<typeof useT>} t
 * @param {import('@game/state/game-state').MissionState['pendingFailureNotices'][number]} notice
 */
function jobFailedText(t, notice) {
  const { title } = missionText(notice);
  if (notice.cargoLost) return t('station.jobFailed.cargoLost', { title });
  if (notice.kidnapped) return t('station.jobFailed.kidnapped', { title });
  return t('station.jobFailed.late', {
    title,
    destination: starName(notice.requirements.destination),
  });
}

/**
 * Throws if the current system isn't in the star data. Also shows the notices of
 * failed jobs, one at a time, and closing one dismisses it from the game.
 *
 * @param {Object} props
 * @param {(panelName: string, npcId?: string|null) => void} props.onOpenPanel
 * @param {() => void} props.onUndock
 * @param {boolean} [props.covered] - Something hides the whole screen, so a 3D
 *   station needn't be drawn
 */
export function StationMenu({ onOpenPanel, onUndock, covered = false }) {
  const t = useT();
  const stations3d = useSyncExternalStore(subscribeStations3d, getStations3d);

  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const game = useGame();
  const starData = useStarData();
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  useGameEvents(NPC_DISPLAY_EVENTS);
  useGameEvents(MISSION_BOARD_EVENTS);
  const pendingNotices = missions.pendingFailureNotices;
  const currentNotice = pendingNotices[0] ?? null;
  const bannedSystem = starData.find((s) => s.id === currentNotice?.bannedFrom);
  const bannedStation = bannedSystem && starName(bannedSystem.id);
  // The notice waits for the ship to dock, and the ban runs meanwhile
  const banDays = bannedSystem
    ? game.getBoardBanDaysRemaining(bannedSystem.id)
    : 0;

  const noticeRef = useRef(/** @type {HTMLParagraphElement|null} */ (null));
  // Runs after the Modal's focus trap has focused the close button, where a
  // quick second Enter would dismiss the next notice unread
  const noticeId = currentNotice?.id;
  useEffect(() => {
    if (noticeId !== undefined) noticeRef.current?.focus();
  }, [noticeId]);

  const system = starData.find((s) => s.id === currentSystemId);

  if (!system) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  const distance = calculateDistanceFromSol(system);

  const npcsAtSystem = game.getNPCsHere();

  const painting = (
    <Portrait
      src={getPortraitUrl('scene', `station_${system.id}`)}
      className={styles.stationArt}
    />
  );

  return (
    // No data-panel: it fills the window, so a click on it is a click outside
    // any open popover
    <div id="station-interface" className={styles.stationInterface}>
      <section className={styles.place}>
        <h2>{t('station.menu.title', { system: starName(system.id) })}</h2>
        <p className={styles.stationInfo}>
          <span>
            <span className={styles.label}>{t('station.menu.system')}</span>
            {starName(system.id)}
          </span>
          <span>
            <span className={styles.label}>
              {t('station.menu.distanceFromSol')}
            </span>
            {t('nav.distanceLy', { distance })}
          </span>
        </p>
        {stations3d ? (
          <Station3d systemId={system.id} covered={covered}>
            {painting}
          </Station3d>
        ) : (
          painting
        )}
      </section>

      <div className={styles.menu}>
        <div className={styles.stationNav}>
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
          <p ref={noticeRef} tabIndex={-1}>
            {currentNotice && jobFailedText(t, currentNotice)}
          </p>
        </div>
        {/* Only a missed deadline's notice carries a fee, though not in an
            older save, and a zero fee isn't worth a line */}
        {currentNotice?.fee ? (
          <p>
            {t('station.jobFailed.fee', {
              fee: formatCredits(currentNotice.fee),
            })}
          </p>
        ) : null}
        {bannedStation && banDays > 0 && (
          <p>
            {t('station.jobFailed.ban', {
              station: bannedStation,
              days: banDays,
            })}
          </p>
        )}
      </Modal>
    </div>
  );
}
