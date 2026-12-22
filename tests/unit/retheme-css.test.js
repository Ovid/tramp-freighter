import { expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'fs';

const read = (file) => readFileSync(file, 'utf-8');
const rule = (file, selector) => {
  const css = read(file);
  const at = css.indexOf(`\n${selector} {`);
  expect(at, `no rule for ${selector}`).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('}', at));
};

// A drop shadow has an offset; a glow spreads evenly from 0 0
it('no stylesheet hard-codes a glow', () => {
  const files = readdirSync('src', { recursive: true })
    .filter((name) => name.endsWith('.css'))
    .map((name) => `src/${name}`);
  const glows = files.flatMap((file) =>
    [...read(file).matchAll(/(?:box|text)-shadow:[^;]*\b0 0 [^;]*;/g)].map(
      ([text]) => `${file}: ${text.replace(/\s+/g, ' ')}`
    )
  );
  expect(glows).toEqual([]);
});

it.each([
  [
    'src/features/navigation/SystemPanel.module.css',
    '.jump-btn:hover:not(:disabled)',
  ],
  [
    'src/features/navigation/CameraControls.module.css',
    '.settings-action-btn:hover',
  ],
  [
    'src/features/info-broker/InfoBrokerPanel.module.css',
    '.info-broker-tab:hover',
  ],
])('%s %s takes the accent', (file, selector) => {
  expect(rule(file, selector)).toMatch(/[^-]color:\s*var\(--color-accent\)/);
});

it('the Jump button border takes the accent on hover', () => {
  expect(
    rule(
      'src/features/navigation/SystemPanel.module.css',
      '.jump-btn:hover:not(:disabled)'
    )
  ).toMatch(/border-color:\s*var\(--border-emphasis\)/);
});

it('the title menu has the same border width as other panels', () => {
  expect(
    rule('src/features/title-screen/TitleScreen.module.css', '.menu-content')
  ).toMatch(/border:\s*var\(--panel-border-width\) solid/);
});

// The HUD beside the panel shows the same fuel and life support
it.each([
  ['adequate', 'fair'],
  ['limited', 'poor'],
  ['critical', 'critical'],
])('the distress panel colours %s as the HUD colours %s', (name, level) => {
  expect(
    rule(
      'src/features/danger/DistressCallPanel.module.css',
      `.resource-value.${name}`
    )
  ).toMatch(new RegExp(`color:\\s*var\\(--condition-${level}\\)`));
});

it.each([
  ['CombatPanel', '.combat-btn'],
  ['DangerWarningDialog', '.warning-btn'],
  ['DistressCallPanel', '.distress-btn'],
  ['MechanicalFailurePanel', '.failure-btn'],
  ['NegotiationPanel', '.negotiation-btn'],
  ['OutcomePanel', '.outcome-btn'],
  ['PirateEncounterPanel', '.encounter-btn'],
])('%s: the secondary button takes the accent on hover', (panel, button) => {
  const file = `src/features/danger/${panel}.module.css`;
  expect(rule(file, `${button}.secondary`)).toMatch(
    /border-color:\s*var\(--border-primary\)/
  );
  const hover = rule(file, `${button}.secondary:hover`);
  expect(hover).toMatch(/border-color:\s*var\(--border-emphasis\)/);
  expect(hover).toMatch(/[^-]color:\s*var\(--color-accent\)/);
});

it.each([
  ['danger/CombatPanel', '.combat-option:hover'],
  ['danger/PirateEncounterPanel', '.tactical-option:hover'],
  ['danger/NegotiationPanel', '.negotiation-option:hover'],
  ['danger/InspectionPanel', '.inspection-option:hover'],
  ['danger/MechanicalFailurePanel', '.repair-option:hover'],
  ['danger/DistressCallPanel', '.moral-choice.available:hover:not(.selected)'],
  ['../components/CustomSelect', '.custom-select-trigger:hover'],
])('%s: %s takes the accent border', (name, selector) => {
  expect(rule(`src/features/${name}.module.css`, selector)).toMatch(
    /border-color:\s*var\(--border-emphasis\)/
  );
});

it('no stylesheet keeps the old navy backgrounds', () => {
  const navy = readdirSync('src', { recursive: true })
    .filter((name) => name.endsWith('.css'))
    .filter((name) => /rgba\(0, 40, 80|#1a1a2e/.test(read(`src/${name}`)));
  expect(navy).toEqual([]);
});

// It rests in the text colour, so hovering to that shows nothing
it.each([
  'navigation/SystemPanel',
  'trade/TradePanel',
  'refuel/RefuelPanel',
  'repair/RepairPanel',
  'finance/FinancePanel',
  'cargo/CargoManifestPanel',
  'missions/MissionBoardPanel',
  'info-broker/InfoBrokerPanel',
  'upgrades/UpgradesPanel',
  'ship-status/ShipStatusPanel',
  'dialogue/DialoguePanel',
])('%s: the × takes the accent on hover', (panel) => {
  expect(rule(`src/features/${panel}.module.css`, '.close-btn:hover')).toMatch(
    /[^-]color:\s*var\(--color-accent\)/
  );
});

// The border alone goes from one amber to another
it('a story choice takes the accent on hover', () => {
  expect(
    rule(
      'src/features/narrative/NarrativeEventPanel.module.css',
      '.event-choice-btn:hover'
    )
  ).toMatch(/[^-]color:\s*var\(--color-accent\)/);
});

it.each([
  ['components/styles/modal', ':where(.modal-cancel):hover'],
  ['components/styles/button', ':where(.station-btn.secondary):hover'],
  [
    'features/cargo/CargoManifestPanel',
    '.action-btn.secondary:hover:not(:disabled)',
  ],
])('%s: %s takes the accent', (name, selector) => {
  const hover = rule(`src/${name}.module.css`, selector);
  expect(hover).toMatch(/border-color:\s*var\(--border-emphasis\)/);
  expect(hover).toMatch(/[^-]color:\s*var\(--color-accent\)/);
});

it('a refused secondary button keeps its resting border under the pointer', () => {
  expect(
    rule(
      'src/components/styles/button.module.css',
      ':where(.station-btn.secondary):disabled:hover'
    )
  ).toMatch(/border-color:\s*rgba\(var\(--chrome-rgb\), 0\.5\)/);
});

it('the achievements and settings buttons take the accent border on hover', () => {
  expect(
    rule(
      'src/features/navigation/CameraControls.module.css',
      '.camera-controls-toggle:hover'
    )
  ).toMatch(/border-color:\s*var\(--border-emphasis\)/);
});

it('the shared modal frame matches the panels', () => {
  const dialog = rule(
    'src/components/styles/modal.module.css',
    ':where(.modal-dialog)'
  );
  expect(dialog).toMatch(/background-color:\s*var\(--bg-panel\)/);
  expect(dialog).toMatch(
    /border:\s*var\(--panel-border-width\) solid var\(--border-primary\)/
  );
});

it('the crash message uses no colours from the old theme', () => {
  expect(read('src/components/ErrorBoundary.module.css')).not.toMatch(
    /#[0-9a-f]{3,6}\b/i
  );
});

it('no stylesheet keeps the old cyan', () => {
  const cyan = readdirSync('src', { recursive: true })
    .filter((name) => name.endsWith('.css'))
    .filter((name) => /#00ccff/i.test(read(`src/${name}`)));
  expect(cyan).toEqual([]);
});

// Otherwise the browser draws sliders in its own blue
it('native controls take their colour from the palette', () => {
  expect(rule('css/base.css', 'body')).toMatch(
    /accent-color:\s*var\(--fill-primary\)/
  );
});
