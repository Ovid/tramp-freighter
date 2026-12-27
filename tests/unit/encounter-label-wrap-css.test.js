import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// At 320px, "Risikoeinschätzung" and "Triebwerksausfall" are wider than their
// boxes, and the threat badge is too wide to sit beside its label.
const phoneRule = (panel, selector) => {
  const css = readFileSync(
    `src/features/danger/${panel}.module.css`,
    'utf8'
  ).split('@media (max-width: 600px)')[1];
  const start = css.indexOf(`\n  ${selector} {`);
  return start < 0 ? '' : css.slice(start, css.indexOf('}', start));
};

describe('encounter labels stay inside their boxes on a phone', () => {
  it.each([
    ['CombatPanel', '.combat-threat'],
    ['PirateEncounterPanel', '.threat-level'],
  ])('%s: the threat badge wraps only when it must', (panel, selector) => {
    expect(phoneRule(panel, selector)).toMatch(/flex-wrap:\s*wrap;/);
    expect(phoneRule(panel, '.threat-label')).toMatch(/width:\s*min-content;/);
  });

  // Not break-word: it doesn't let a flex or grid child shrink
  it.each([
    ['DangerWarningDialog', '.panel h3'],
    ['DangerWarningDialog', '.risk-item'],
    ['DistressCallPanel', '.cost-label'],
    ['MechanicalFailurePanel', '.type-value'],
    ['NegotiationPanel', '.panel h3'],
  ])('%s: long words break in %s', (panel, selector) => {
    const rule = phoneRule(panel, selector);
    expect(rule).toMatch(/hyphens:\s*auto;/);
    expect(rule).toMatch(/overflow-wrap:\s*anywhere;/);
    expect(rule).toMatch(/hyphenate-limit-chars:\s*14;/);
  });
});
