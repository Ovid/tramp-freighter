/**
 * @fileoverview Shows whichever station panel is open. A new station panel is
 * registered here.
 */

import { useEffect, useRef } from 'react';

import { CargoManifestPanel } from '@features/cargo/CargoManifestPanel';
import { DialoguePanel } from '@features/dialogue/DialoguePanel';
import { FinancePanel } from '@features/finance/FinancePanel';
import { InfoBrokerPanel } from '@features/info-broker/InfoBrokerPanel';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { RefuelPanel } from '@features/refuel/RefuelPanel';
import { RepairPanel } from '@features/repair/RepairPanel';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel';
import { TradePanel } from '@features/trade/TradePanel';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel';

/**
 * Panel container component.
 *
 * Conditionally renders the active panel based on the activePanel prop.
 * Handles panel closing and provides a consistent container for all panels.
 *
 * React Migration Spec: Requirements 9.4
 * NPC Foundation Spec: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 *
 * @param {Object} props
 * @param {string} props.activePanel - Name of the currently active panel
 * @param {string|null} [props.npcId] - NPC ID for dialogue panel (optional)
 * @param {() => void} props.onClose - Callback to close just this panel
 */
export function PanelContainer({ activePanel, npcId, onClose }) {
  const containerRef = useRef(/** @type {HTMLDivElement|null} */ (null));

  useEffect(() => {
    /** @param {KeyboardEvent} e */
    const handleKeyDown = (e) => {
      // A held key repeats after the dialog it closed is gone
      if (e.key !== 'Escape' || e.repeat) return;
      // A modal over the panel (cargo storage picker, upgrade confirmation,
      // narrative event) owns Escape
      if (document.querySelector('[data-modal-overlay]')) return;
      // The dialogue panel is itself an aria-modal dialog inside this
      // container; only a modal outside it owns Escape
      const modals = document.querySelectorAll('[aria-modal="true"]');
      if (
        Array.from(modals).some(
          (modal) => !containerRef.current?.contains(modal)
        )
      )
        return;
      // Focus in another panel (dev admin, camera controls) means Escape is
      // for it. The colony's menu is exempt: focus stays on the menu button
      // that opened this panel.
      const focusedPanel = document.activeElement?.closest('[data-panel]');
      if (
        focusedPanel &&
        focusedPanel !== containerRef.current &&
        focusedPanel.id !== 'station-interface'
      )
        return;
      // Capture phase + stopPropagation: one Escape closes one thing, so no
      // other document listener (useClickOutside) may act on it as well
      e.stopPropagation();
      onClose();
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const renderPanel = () => {
    switch (activePanel) {
      case 'trade':
        return <TradePanel onClose={onClose} />;
      case 'refuel':
        return <RefuelPanel onClose={onClose} />;
      case 'repair':
        return <RepairPanel onClose={onClose} />;
      case 'upgrades':
        return <UpgradesPanel onClose={onClose} />;
      case 'info-broker':
        return <InfoBrokerPanel onClose={onClose} />;
      case 'cargo-manifest':
        return <CargoManifestPanel onClose={onClose} />;
      case 'ship-status':
        return <ShipStatusPanel onClose={onClose} />;
      case 'dialogue':
        if (!npcId) throw new Error('Dialogue panel opened with no NPC');
        return <DialoguePanel npcId={npcId} onClose={onClose} />;
      case 'mission-board':
        return <MissionBoardPanel onClose={onClose} />;
      case 'finance':
        return <FinancePanel onClose={onClose} />;
      default:
        return null;
    }
  };

  return (
    <div ref={containerRef} data-panel>
      {renderPanel()}
    </div>
  );
}
