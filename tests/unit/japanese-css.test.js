import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';

import JA from '@i18n/locales/ja/index.js';

const base = readFileSync('css/base.css', 'utf8');
const upgrades = readFileSync(
  'src/features/upgrades/UpgradesPanel.module.css',
  'utf8'
);

describe('Japanese line breaking', () => {
  // On :lang(ja) alone the rule matches every element, and beats a component
  // class. On the root it is inherited, so a component can override it
  it('is set on the root only', () => {
    const rules = [...base.matchAll(/([^{}]*:lang\(ja\))\s*\{([^}]*)\}/g)]
      .filter(([, , body]) => /word-break|overflow-wrap|line-break/.test(body))
      .map(([, selector]) => selector.replace(/\/\*[^]*?\*\//g, '').trim());
    expect(rules).toEqual([':root:lang(ja)']);
  });

  // anywhere lets every box shrink to one character: the Finance buttons then
  // stay on one row and break inside their amounts
  it('leaves the narrowest width of a box alone', () => {
    expect(base).not.toMatch(/overflow-wrap:\s*anywhere/);
    expect(base).toMatch(/overflow-wrap:\s*break-word/);
  });

  // A flex item in a flex item, so break-word cannot shrink it
  it('still breaks a long upgrade name on a phone', () => {
    const [, body] = upgrades.match(/\.upgrade-name\s*\{([^}]*)\}/);
    expect(body).toMatch(/overflow-wrap:\s*anywhere/);
  });

  // Without the zero-width space the browser sees one phrase, and cuts
  // ステーション in two on a phone
  it('can break a station’s title after the name of the star', () => {
    expect(JA['station.menu.title']).toBe('{system}\u200bステーション');
  });

  // Only Chrome and Edge know auto-phrase. The others would cut ステーション
  // wherever the line is full
  it('keeps the words of a station’s title whole in every browser', () => {
    const css = readFileSync(
      'src/features/station/StationMenu.module.css',
      'utf8'
    );
    expect(css).toMatch(
      /\.station-interface h2:lang\(ja\)\s*\{[^}]*word-break:\s*keep-all/
    );
  });

  // Full-width brackets make （₡1,250） the widest price of any language: with
  // 12px at the sides, two buttons ran 5px past the panel on a 320px phone
  it('leaves room for a repair price on a phone', () => {
    const css = readFileSync(
      'src/features/repair/RepairPanel.module.css',
      'utf8'
    );
    const [, side] = css.match(/\.repair-btn\s*\{[^}]*?padding:\s*\S+ (\d+)px/);
    expect(Number(side)).toBeLessThanOrEqual(8);
  });

  // word-break here would override the root's, and split a star's name
  it.each(['trade/TradePanel', 'repair/RepairPanel'])(
    'reaches the heading of %s',
    (panel) => {
      const css = readFileSync(`src/features/${panel}.module.css`, 'utf8');
      expect(css).not.toMatch(/word-break/);
    }
  );
});
