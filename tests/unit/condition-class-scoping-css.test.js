import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Every panel's CSS loads globally, so an unscoped .condition-item in
// repair.css turned the Combat panel's Ship Condition rows into stacked columns
const PANELS = {
  'css/panel/combat.css': '#combat-panel',
  'css/panel/repair.css': '#repair-panel',
  'css/panel/negotiation.css': '#negotiation-panel',
};

describe('condition-* classes stay inside their own panel', () => {
  it.each(Object.entries(PANELS))('%s scopes them to %s', (file, scope) => {
    const css = readFileSync(resolve(file), 'utf-8');
    const selectors = [...css.matchAll(/([^{}]+)\{/g)]
      .flatMap((m) => m[1].split(','))
      .map((s) => s.replace(/\/\*[\s\S]*?\*\//g, '').trim())
      .filter((s) => /\.condition-/.test(s));

    expect(selectors.length).toBeGreaterThan(0);
    expect(selectors.filter((s) => !s.startsWith(`${scope} `))).toEqual([]);
  });
});
