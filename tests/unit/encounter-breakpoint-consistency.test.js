import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';

// A missing module falls back to css/panel/, which does not exist, so reading
// it fails the test
const sheet = (name, module) =>
  existsSync(module) ? module : `css/panel/${name}.css`;

const ENCOUNTER_FILES = [
  sheet('combat', 'src/features/danger/CombatPanel.module.css'),
  sheet('danger-warning', 'src/features/danger/DangerWarningDialog.module.css'),
  sheet('dialogue', 'src/features/dialogue/DialoguePanel.module.css'),
  sheet('distress-call', 'src/features/danger/DistressCallPanel.module.css'),
  sheet('inspection', 'src/features/danger/InspectionPanel.module.css'),
  sheet(
    'mechanical-failure',
    'src/features/danger/MechanicalFailurePanel.module.css'
  ),
  sheet('negotiation', 'src/features/danger/NegotiationPanel.module.css'),
  sheet('outcome', 'src/features/danger/OutcomePanel.module.css'),
  sheet(
    'pirate-encounter',
    'src/features/danger/PirateEncounterPanel.module.css'
  ),
];

const CANONICAL_BREAKPOINTS = [600, 900];

describe('Encounter panel breakpoint consistency', () => {
  it.each(ENCOUNTER_FILES)(
    '%s should only use canonical breakpoints (600px, 900px)',
    (file) => {
      const css = readFileSync(file, 'utf-8');
      const breakpoints = [
        ...css.matchAll(/@media\s*\(max-width:\s*(\d+)px\)/g),
      ];
      breakpoints.forEach((match) => {
        const value = parseInt(match[1], 10);
        expect(
          CANONICAL_BREAKPOINTS,
          `${file} uses non-canonical breakpoint ${value}px`
        ).toContain(value);
      });
    }
  );
});
