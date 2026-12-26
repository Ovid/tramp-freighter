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

  // XXX: .change-item wraps, so the badge moves to its own line before the label
  // would shrink, and this rule prevents nothing
  it('outcome change labels do not shrink', () => {
    expect(
      rule('src/features/danger/OutcomePanel.module.css', '.change-label')
    ).toMatch(/flex-shrink:\s*0;/);
  });
});
