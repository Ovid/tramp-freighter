import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const read = (file) => readFileSync(resolve(file), 'utf-8');
const variables = read('css/variables.css');

/** The value behind `var(--name)`, through any chain of variables */
function resolved(value, own = '') {
  const name = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  if (!name) return value;
  const declaration = new RegExp(`${name}:\\s*([^;]+);`);
  const next = (own.match(declaration) ?? variables.match(declaration))[1];
  return resolved(next.trim(), own);
}

// The shared rule that fills a phone's screen, which the station menu and its
// sub-panels all compose
const fullscreen = read('src/components/styles/panel.module.css').match(
  /@media\s*\(max-width:\s*600px\)\s*\{[^}]*\.fullscreen-mobile\.fullscreen-mobile\s*\{([^}]*)\}/s
)[1];
const property = (name) =>
  fullscreen.match(new RegExp(`(?:^|\\s)${name}:\\s*([^;]+);`))[1];

const STATION = 'src/features/station/StationMenu.module.css';
const SUB_PANELS = [
  'src/features/cargo/CargoManifestPanel.module.css',
  'src/features/dialogue/DialoguePanel.module.css',
  'src/features/finance/FinancePanel.module.css',
  'src/features/info-broker/InfoBrokerPanel.module.css',
  'src/features/missions/MissionBoardPanel.module.css',
  'src/features/refuel/RefuelPanel.module.css',
  'src/features/repair/RepairPanel.module.css',
  'src/features/ship-status/ShipStatusPanel.module.css',
  'src/features/trade/TradePanel.module.css',
  'src/features/upgrades/UpgradesPanel.module.css',
];

describe('Station menu mobile layering', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(SUB_PANELS)('%s is layered no lower than the station', (file) => {
    const layerIn = (css) => Number(resolved(property('z-index'), css));
    for (const css of [read(STATION), read(file)]) {
      expect(css).toMatch(/composes:[^;]*\bfullscreen-mobile\b/);
    }
    expect(layerIn(read(STATION))).toBeGreaterThan(0);
    expect(layerIn(read(file))).toBeGreaterThanOrEqual(layerIn(read(STATION)));
  });

  // The two share a layer, so the later one in the page is on top
  it('puts a sub-panel after the station menu in the page', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, and the errors it logs are expected
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const game = createRealGame();
    render(<App />, { wrapper: createWrapper(game) });
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByText('Dock', { selector: 'button' }));
    fireEvent.click(await screen.findByText('Trade', { selector: 'button *' }));

    const station = document.querySelector('#station-interface');
    const panel = document.querySelector('#trade-panel');
    expect(
      station.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('is opaque on a phone, so the map does not show through', () => {
    // Six digits: an eight-digit color would carry its own transparency
    expect(resolved(property('background-color'))).toMatch(/^#[0-9a-f]{6}$/i);
    expect(fullscreen).not.toMatch(/(?:^|\s)opacity:/);
  });
});
