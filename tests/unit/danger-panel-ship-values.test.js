import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The ship values these panels read are never null, so a fallback would
// only hide a bug by showing a missing value as full. Conditions are rounded
// by a helper, not in the markup.
const PANELS = [
  'src/features/danger/DistressCallPanel.jsx',
  'src/features/danger/CombatPanel.jsx',
  'src/features/danger/MechanicalFailurePanel.jsx',
  'src/features/danger/ConditionStatus.jsx',
  'src/features/danger/PirateEncounterPanel.jsx',
  'src/features/danger/NegotiationPanel.jsx',
];

const FALLBACK =
  /\b(?:hull|engine|lifeSupport|fuel|credits|karma|value)\s*(?:\?\?|\|\|)\s*\d/;

describe('Danger panels show ship values as they are', () => {
  it.each(PANELS)('%s has no fallback for a ship value', (file) => {
    const lines = readFileSync(file, 'utf8')
      .split('\n')
      .map((text, i) => ({ text, line: i + 1 }))
      .filter(({ text }) => FALLBACK.test(text) || /Math\.round\(/.test(text))
      .map(({ text, line }) => `${line}: ${text.trim()}`);
    expect(lines).toEqual([]);
  });
});

// useInGameEvent throws before a game is loaded, so its value is never the
// title screen's null; a fallback on it is dead code that would hide a bug
const EVENT_FALLBACK = /useInGameEvent\(\s*[\w.]+\s*\)\s*(?:\?\?|\|\|)/g;

describe('In-game event values are used as they are', () => {
  const files = readdirSync('src', { recursive: true })
    .map((f) => join('src', String(f)))
    .filter((f) => /\.jsx?$/.test(f));

  it('no file falls back on a useInGameEvent value', () => {
    const hits = files.flatMap((file) => {
      const text = readFileSync(file, 'utf8');
      return [...text.matchAll(EVENT_FALLBACK)].map(
        (m) => `${file}:${text.slice(0, m.index).split('\n').length}`
      );
    });
    expect(hits).toEqual([]);
  });
});
