import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';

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

  // word-break here would override the root's, and split a star's name
  it.each(['trade/TradePanel', 'repair/RepairPanel'])(
    'reaches the heading of %s',
    (panel) => {
      const css = readFileSync(`src/features/${panel}.module.css`, 'utf8');
      expect(css).not.toMatch(/word-break/);
    }
  );
});
