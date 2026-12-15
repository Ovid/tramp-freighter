import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

import EN from '../../src/i18n/locales/en/index.js';

describe('Starting Cargo in Briefing (#7)', () => {
  it('InstructionsModal should mention starting grain cargo', () => {
    const source = readFileSync(
      'src/features/instructions/InstructionsModal.jsx',
      'utf-8'
    );
    expect(EN['instructions.goal.cargo']).toContain('grain');
    expect(source).toContain('instructions.goal.cargo');
    expect(EN['station.menu.cargoManifest']).toBe('Cargo Manifest');
    expect(source).toContain('station.menu.cargoManifest');
  });
});
