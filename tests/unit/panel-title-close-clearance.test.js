import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Panels render <button class="close-btn"> just before their <h2>, so a long
// title would run up against the pinned x.
describe('Panel titles keep clear of the close button', () => {
  const variables = readFileSync(
    resolve('src/components/styles/panel.module.css'),
    'utf-8'
  );

  it('reserves room for the × on both sides of a panel title', () => {
    const rules = [
      ...variables.matchAll(/\.close-btn \+ h2\)\s*\{([^}]*)\}/g),
    ].map((m) => m[1]);
    expect(
      rules.some((r) =>
        /padding-inline:\s*calc\(\s*var\(--close-button-size\)/.test(r)
      )
    ).toBe(true);
  });

  // Media queries add no specificity, so the mobile rule must come after the
  // base rule or the base padding wins on phones too.
  it('widens the reserve to the 44px touch target on mobile', () => {
    const base = variables.search(
      /\.close-btn \+ h2\)\s*\{[^}]*padding-inline:\s*calc/
    );
    const mobile = variables.search(
      /\.close-btn \+ h2\)\s*\{[^}]*padding-inline:\s*44px/
    );
    expect(base).toBeGreaterThan(-1);
    expect(mobile).toBeGreaterThan(base);
    const before = variables.slice(0, mobile);
    expect(before.lastIndexOf('@media (max-width: 600px)')).toBeGreaterThan(
      base
    );
  });

  // On a phone "Améliorations" is one word wider than the room between the
  // reserves, so without hyphenation it runs under the x
  it('hyphenates a title word too long for the room beside the ×', () => {
    const rules = [
      ...variables.matchAll(/\.close-btn \+ h2\)\s*\{([^}]*)\}/g),
    ].map((m) => m[1]);
    expect(rules.some((r) => /hyphens:\s*auto/.test(r))).toBe(true);
  });

  // The conversation panel wraps its title in a header div, and "“老锈”罗德里格斯"
  // is wide enough to reach the × on a phone
  it('covers a title inside a header div, on desktop and mobile', () => {
    expect(
      variables.match(/\.close-btn \+ div > h2,\s*\.close-btn \+ h2\)/g)
    ).toHaveLength(2);
  });

  it('wraps an NPC name into even lines, not one stray character', () => {
    const css = readFileSync(
      resolve('src/features/dialogue/DialoguePanel.module.css'),
      'utf-8'
    );
    expect(css).toMatch(/\.npc-name \{[^}]*text-wrap:\s*balance/);
  });

  it('leaves no per-panel title padding that would override the shared rule', () => {
    for (const file of [
      'src/features/trade/TradePanel.module.css',
      'src/features/repair/RepairPanel.module.css',
    ]) {
      const css = readFileSync(resolve(file), 'utf-8');
      const h2Rules = [...css.matchAll(/[#.][\w-]+ h2\s*\{([^}]*)\}/g)];
      h2Rules.forEach((m) => expect(m[1]).not.toMatch(/padding-right/));
    }
  });
});
