import { expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'fs';

const read = (file) => readFileSync(file, 'utf-8');
const rule = (file, selector) => {
  const css = read(file);
  const at = css.indexOf(`\n${selector} {`);
  expect(at, `no rule for ${selector}`).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('}', at));
};

// A drop shadow has an offset; a glow spreads evenly from 0 0
it('no stylesheet hard-codes a glow', () => {
  const files = readdirSync('src', { recursive: true })
    .filter((name) => name.endsWith('.css'))
    .map((name) => `src/${name}`);
  const glows = files.flatMap((file) =>
    [...read(file).matchAll(/(?:box|text)-shadow:[^;]*\b0 0 [^;]*;/g)].map(
      ([text]) => `${file}: ${text.replace(/\s+/g, ' ')}`
    )
  );
  expect(glows).toEqual([]);
});

it.each([
  [
    'src/features/navigation/SystemPanel.module.css',
    '.jump-btn:hover:not(:disabled)',
  ],
  [
    'src/features/navigation/CameraControls.module.css',
    '.settings-action-btn:hover',
  ],
  [
    'src/features/info-broker/InfoBrokerPanel.module.css',
    '.info-broker-tab:hover',
  ],
])('%s %s takes the accent', (file, selector) => {
  expect(rule(file, selector)).toMatch(/[^-]color:\s*var\(--color-accent\)/);
});

it('the Jump button border takes the accent on hover', () => {
  expect(
    rule(
      'src/features/navigation/SystemPanel.module.css',
      '.jump-btn:hover:not(:disabled)'
    )
  ).toMatch(/border-color:\s*var\(--border-emphasis\)/);
});

it('the title menu has the same border width as other panels', () => {
  expect(
    rule('src/features/title-screen/TitleScreen.module.css', '.menu-content')
  ).toMatch(/border:\s*var\(--panel-border-width\) solid/);
});

// The HUD beside the panel shows the same fuel and life support
it.each([
  ['adequate', 'fair'],
  ['limited', 'poor'],
  ['critical', 'critical'],
])('the distress panel colours %s as the HUD colours %s', (name, level) => {
  expect(
    rule(
      'src/features/danger/DistressCallPanel.module.css',
      `.resource-value.${name}`
    )
  ).toMatch(new RegExp(`color:\\s*var\\(--condition-${level}\\)`));
});
