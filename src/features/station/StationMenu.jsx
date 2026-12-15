import { useRef } from 'react';

import { MISSION_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { missionText } from '@game/mission-text.js';
import { starName } from '@game/utils/display-names.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useClickOutside } from '@hooks/useClickOutside';
import { useDangerZone } from '@hooks/useDangerZone';
import { useGameAction } from '@hooks/useGameAction';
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
 * Station menu component.
 *
 * Displays station information and action buttons when docked.
 * Provides access to Trade, Refuel, Repairs, Info Broker, Upgrades,
 * Cargo Manifest, and Ship Status actions.
 * Shows NPCs present at the current station in a "PEOPLE" section.
 *
 * React Migration Spec: Requirements 9.3
 * NPC Foundation Spec: Requirements 1.1, 1.2, 1.3, 1.4, 1.5
 *
 * @param {Object} props
 * @param {(panelName: string, npcId?: string|null) => void} props.onOpenPanel - Callback to open a specific panel
 * @param {() => void} props.onUndock - Callback to undock from station
 */
export function StationMenu({ onOpenPanel, onUndock }) {
  const t = useT();
  const ref = useRef(null);
  useClickOutside(ref, onUndock);

  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  // No per-station data exists, so the exterior follows the security zone
  const dangerZone = useDangerZone(currentSystemId);
  const { getNPCsHere, dismissMissionFailureNotice } = useGameAction();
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
  const npcsAtSystem = getNPCsHere();

  return (
    <div
      id="station-interface"
      className={styles.stationInterface}
      ref={ref}
      data-panel
    >
      <div className={styles.stationHeader}>
        <button
          className={styles.closeBtn}
          onClick={onUndock}
          aria-label={t('station.menu.close')}
        >
          ×
        </button>
        <h2>{t('station.menu.title', { system: starName(system.id) })}</h2>
      </div>
      <Portrait
        src={getPortraitUrl('scene', `station_${dangerZone}`)}
        className={portraitStyles.sceneBanner}
      />
      <div className={styles.stationInfo}>
        <div className={styles.infoRow}>
          <span className={styles.label}>{t('station.menu.system')}</span>
          <span>{starName(system.id)}</span>
        </div>
        <div className={styles.infoRow}>
          <span className={styles.label}>
            {t('station.menu.distanceFromSol')}
          </span>
          <span>{t('nav.distanceLy', { distance })}</span>
        </div>
      </div>

      <StationPeople npcs={npcsAtSystem} onOpenPanel={onOpenPanel} />

      <div className={styles.stationActions}>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('mission-board')}
        >
          {t('station.menu.jobBoard')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('finance')}
        >
          {t('station.menu.finance')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('trade')}
        >
          {t('station.menu.trade')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('refuel')}
        >
          {t('station.menu.refuel')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('repair')}
        >
          {t('station.menu.repairs')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('info-broker')}
        >
          {t('station.menu.infoBroker')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('upgrades')}
        >
          {t('station.menu.upgrades')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('cargo-manifest')}
        >
          {t('station.menu.cargoManifest')}
        </button>
        <button
          className={buttonStyles.stationBtn}
          onClick={() => onOpenPanel('ship-status')}
        >
          {t('station.menu.shipStatus')}
        </button>
      </div>
      <Modal
        isOpen={currentNotice !== null}
        onClose={() =>
          currentNotice && dismissMissionFailureNotice(currentNotice.id)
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
