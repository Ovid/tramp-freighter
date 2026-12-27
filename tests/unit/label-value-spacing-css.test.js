import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

function rule(file, selector) {
  const css = readFileSync(resolve(file), 'utf-8');
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return css.match(new RegExp(`\\n${escaped}\\s*\\{([^}]*)\\}`))?.[1];
}

describe('labels keep their distance from their values', () => {
  // "NPCs at Trusted or higher:" fills the row, and space-between alone would
  // leave its value pressed against the colon.
  it('epilogue stat rows have a gap', () => {
    expect(
      rule('src/features/endgame/Epilogue.module.css', '.stat-row')
    ).toMatch(/gap:\s*\S+;/);
  });

  // The row's gap already parts them, and a full-width colon adds a blank half
  it.each([
    'src/features/trade/TradePanel.module.css',
    'src/features/cargo/CargoManifestPanel.module.css',
  ])('the capacity label in %s adds no margin to the gap', (file) => {
    expect(rule(file, '.cargo-capacity-display')).toMatch(/gap:\s*8px;/);
    expect(rule(file, '.cargo-capacity-display .capacity-label')).not.toMatch(
      /margin-right/
    );
  });

  // "Intégrité de la coque :" is wider than a 320px phone's row, and a label
  // that can't shrink doesn't wrap
  it('outcome change labels can wrap', () => {
    expect(
      rule('src/features/danger/OutcomePanel.module.css', '.change-label')
    ).not.toMatch(/flex-shrink:\s*0;/);
  });
});
