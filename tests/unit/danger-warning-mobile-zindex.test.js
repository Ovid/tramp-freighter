import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// On phones the shared full-screen rule drops panels to --z-panel-fullscreen,
// the System Panel's layer. These modal panels open over the System Panel, so
// without the override they would sit behind it.
const MODAL_PANELS = [
  'src/features/danger/DangerWarningDialog.module.css',
  'src/features/danger/NegotiationPanel.module.css',
  'src/features/danger/PirateEncounterPanel.module.css',
  'src/features/danger/OutcomePanel.module.css',
  'src/features/danger/InspectionPanel.module.css',
  'src/features/danger/DistressCallPanel.module.css',
];

describe('modal danger panels stay above the System Panel on phones', () => {
  it.each(MODAL_PANELS)('%s keeps the modal layer full-screen', (file) => {
    const css = readFileSync(resolve(file), 'utf-8');
    const panelRule = css.match(/^\.panel\s*\{([^}]*)\}/m)?.[1];
    expect(panelRule).toBeDefined();
    expect(panelRule).toMatch(/composes:[^;]*\bfullscreen-mobile\b/);
    expect(panelRule).toMatch(/--z-fullscreen-mobile:\s*var\(--z-modal\)/);
  });
});
