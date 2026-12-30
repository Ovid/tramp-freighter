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
 * @param {Object} props
 * @param {() => void} props.onDock
 * @param {() => void} props.onSystemInfo
 * @param {boolean} props.panelActive - True for an encounter too. Only
 *   MobileHUD reads it.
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
    <div id="game-hud" className={styles.hud} data-beside-panels>
      <ResourceBar />
      <DateDisplay />
      <ShipStatus />
      <LocationDisplay />
      <QuickAccessButtons onDock={onDock} onSystemInfo={onSystemInfo} />
      <ActiveMissions />
    </div>
  );
}
