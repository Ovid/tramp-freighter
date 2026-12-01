import { useRef } from 'react';

import { useGame } from '@context/GameContext';
import { EVENT_NAMES } from '@game/constants.js';
import { STAR_DATA } from '@game/data/star-data';
import { getNPCsAtSystem } from '@game/game-npcs';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { useClickOutside } from '@hooks/useClickOutside';
import { useDangerZone } from '@hooks/useDangerZone';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';

import { Modal } from '@components/Modal';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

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
 * @param {Callback} props.onOpenPanel - Callback to open a specific panel
 * @param {Callback} props.onUndock - Callback to undock from station
 */
export function StationMenu({ onOpenPanel, onUndock }) {
  const ref = useRef(null);
  useClickOutside(ref, onUndock);

  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  // No per-station data exists, so the exterior follows the security zone
  const dangerZone = useDangerZone(currentSystemId);
  const game = useGame();
  const { getNarrativeFlags, dismissMissionFailureNotice } = useGameAction();
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // Subscribed only to re-render tier badges when rep changes while docked
  useGameEvent(EVENT_NAMES.NPCS_CHANGED);
  const pendingNotices = missions?.pendingFailureNotices ?? [];
  const currentNotice = pendingNotices[0] ?? null;

  // Get current system data
  const system = STAR_DATA.find((s) => s.id === currentSystemId);

  if (!system) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  // Calculate distance from Sol
  const distance = calculateDistanceFromSol(system);

  // Get NPCs at current system (pass narrative flags to resolve quest-revealed NPCs)
  const npcsAtSystem = getNPCsAtSystem(currentSystemId, getNarrativeFlags());

  // Handle NPC selection to open dialogue
  const handleNPCClick = (npcId) => {
    onOpenPanel('dialogue', npcId);
  };

  const npcDisplayData = npcsAtSystem.map((npc) => ({
    id: npc.id,
    name: npc.name,
    role: npc.role,
    tierName: game.getRepTier(game.getNPCRep(npc.id)).name,
  }));

  return (
    <div id="station-interface" className="visible" ref={ref} data-panel>
      <div className="station-header">
        <button className="close-btn" onClick={onUndock} aria-label="Close">
          ×
        </button>
        <h2>{system.name} Station</h2>
      </div>
      <Portrait
        src={getPortraitUrl('scene', `station_${dangerZone}`)}
        className="scene-banner"
      />
      <div className="station-info">
        <div className="info-row">
          <span className="label">System:</span>
          <span>{system.name}</span>
        </div>
        <div className="info-row">
          <span className="label">Distance from Sol:</span>
          <span>{distance.toFixed(1)} LY</span>
        </div>
      </div>

      {/* PEOPLE section - only shown when NPCs are present */}
      {npcsAtSystem.length > 0 && (
        <div className="station-people">
          <h3>PEOPLE</h3>
          <div className="npc-list">
            {npcDisplayData.map((npcDisplay) => (
              <button
                key={npcDisplay.id}
                className="npc-btn"
                onClick={() => handleNPCClick(npcDisplay.id)}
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
        <button
          className="station-btn"
          onClick={() => onOpenPanel('mission-board')}
        >
          Job Board
        </button>
        <button className="station-btn" onClick={() => onOpenPanel('finance')}>
          Finance
        </button>
        <button className="station-btn" onClick={() => onOpenPanel('trade')}>
          Trade
        </button>
        <button className="station-btn" onClick={() => onOpenPanel('refuel')}>
          Refuel
        </button>
        <button className="station-btn" onClick={() => onOpenPanel('repair')}>
          Repairs
        </button>
        <button
          className="station-btn"
          onClick={() => onOpenPanel('info-broker')}
        >
          Info Broker
        </button>
        <button className="station-btn" onClick={() => onOpenPanel('upgrades')}>
          Upgrades
        </button>
        <button
          className="station-btn"
          onClick={() => onOpenPanel('cargo-manifest')}
        >
          Cargo Manifest
        </button>
        <button
          className="station-btn"
          onClick={() => onOpenPanel('ship-status')}
        >
          Ship Status
        </button>
      </div>
      <Modal
        isOpen={currentNotice !== null}
        onClose={() => dismissMissionFailureNotice(currentNotice?.id)}
        title="Job Failed"
        showCloseButton={true}
      >
        <div className="portrait-row">
          <Portrait
            src={getPortraitUrl('icon', 'job_failed')}
            className="portrait-thumb"
          />
          <p>
            {currentNotice?.title}
            {currentNotice?.destination
              ? ` — delivery to ${currentNotice.destination} was not completed in time.`
              : ' — the deadline has passed.'}
          </p>
        </div>
        <p>The contact won&apos;t be working with you again.</p>
      </Modal>
    </div>
  );
}
