/**
 * @fileoverview Lays out the heads-up display, and picks the desktop or phone
 * version.
 */

import { useMobile } from '@context/MobileContext';

import { ActiveMissions } from './ActiveMissions.jsx';
import { DateDisplay } from './DateDisplay';
import { LocationDisplay } from './LocationDisplay';
import { MobileHUD } from './MobileHUD';
import { QuickAccessButtons } from './QuickAccessButtons';
import { ResourceBar } from './ResourceBar';
import { ShipStatus } from './ShipStatus';

import styles from './HUD.module.css';

/**
 * HUD component composes all HUD sub-components.
 *
 * On mobile devices, delegates to MobileHUD for a compact layout.
 * On desktop, renders the full HUD with all sub-components.
 *
 * Displays (desktop):
 * - ResourceBar: Credits and debt
 * - DateDisplay: Current game day
 * - ShipStatus: Ship name, fuel, hull, engine, life support, and cargo
 * - LocationDisplay: Current system and distance from Sol
 * - QuickAccessButtons: System info and dock buttons
 *
 * React Migration Spec: Requirements 7.5, 24.1, 24.2, 24.3
 *
 * @param {Object} props
 * @param {() => void} props.onDock - Callback to trigger docking at a station
 * @param {() => void} props.onSystemInfo - Callback to open system info panel
 * @param {boolean} props.panelActive - Whether a panel or encounter is currently active
 * @param {boolean} [props.compact] - Use the phone's bar on a wider window too
 */
export function HUD({ onDock, onSystemInfo, panelActive, compact = false }) {
  const { isMobile } = useMobile();

  if (isMobile || compact) {
    return (
      <MobileHUD
        onDock={onDock}
        onSystemInfo={onSystemInfo}
        panelActive={panelActive}
      />
    );
  }

  return (
    <div id="game-hud" className={styles.hud}>
      <ResourceBar />
      <DateDisplay />
      <ShipStatus />
      <LocationDisplay />
      <QuickAccessButtons onDock={onDock} onSystemInfo={onSystemInfo} />
      <ActiveMissions />
    </div>
  );
}
