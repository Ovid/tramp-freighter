import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// On phones every station, encounter and narrative panel fills the screen
// below the HUD bar. They all compose one shared rule instead of each
// being listed by id in a global stylesheet.
const shared = readFileSync(
  resolve('src/components/styles/panel.module.css'),
  'utf-8'
);
const phoneRule = shared.match(
  /@media\s*\(max-width:\s*600px\)\s*\{\s*\.fullscreen-mobile\.fullscreen-mobile\s*\{([^}]*)\}/
)?.[1];

const PANEL_MODULES = {
  refuel: 'src/features/refuel/RefuelPanel.module.css',
  trade: 'src/features/trade/TradePanel.module.css',
  repair: 'src/features/repair/RepairPanel.module.css',
  finance: 'src/features/finance/FinancePanel.module.css',
  infoBroker: 'src/features/info-broker/InfoBrokerPanel.module.css',
  missionBoard: 'src/features/missions/MissionBoardPanel.module.css',
  narrativeEvent: 'src/features/narrative/NarrativeEventPanel.module.css',
  upgrades: 'src/features/upgrades/UpgradesPanel.module.css',
  cargoManifest: 'src/features/cargo/CargoManifestPanel.module.css',
  shipStatus: 'src/features/ship-status/ShipStatusPanel.module.css',
  dialogue: 'src/features/dialogue/DialoguePanel.module.css',
  systemPanel: 'src/features/navigation/SystemPanel.module.css',
  combat: 'src/features/danger/CombatPanel.module.css',
  dangerWarning: 'src/features/danger/DangerWarningDialog.module.css',
  mechanicalFailure: 'src/features/danger/MechanicalFailurePanel.module.css',
  negotiation: 'src/features/danger/NegotiationPanel.module.css',
  pirateEncounter: 'src/features/danger/PirateEncounterPanel.module.css',
  // #station-interface's phone rule lived in hud.css, not variables.css,
  // but it now composes the same rule
  stationMenu: 'src/features/station/StationMenu.module.css',
  postCreditsStation: 'src/features/endgame/PostCreditsStation.module.css',
};

describe('panels go full-screen on phones', () => {
  it('has one shared rule inside the 600px query', () => {
    expect(phoneRule).toBeDefined();
    expect(phoneRule).toContain('position: fixed');
    expect(phoneRule).toContain('top: var(--mobile-hud-height');
    expect(phoneRule).toContain(
      'height: calc(100% - var(--mobile-hud-height, 0px))'
    );
    expect(phoneRule).toContain('transform: none');
    // Opaque, so the starmap doesn't show through a phone panel
    expect(phoneRule).toMatch(/background-color:\s*var\(--bg-panel\)/);
    // The HUD bar stays above the panel
    expect(phoneRule).toContain('z-index: var(--z-fullscreen-mobile)');
  });

  // Doubled because a panel's own desktop size (800px for Upgrades, 700px
  // for Cargo Manifest) is a single class and would otherwise win, running
  // the panel off-screen with its × out of reach
  it('outranks a panel class and sets full width', () => {
    expect(shared).toMatch(/\.fullscreen-mobile\.fullscreen-mobile\s*\{/);
    expect(phoneRule).toMatch(/width:\s*100%/);
    expect(phoneRule).toMatch(/max-height:\s*none/);
  });

  it.each(Object.entries(PANEL_MODULES))('%s composes it', (_, path) => {
    expect(readFileSync(resolve(path), 'utf-8')).toMatch(
      /composes:[^;]*fullscreen-mobile/
    );
  });
});
