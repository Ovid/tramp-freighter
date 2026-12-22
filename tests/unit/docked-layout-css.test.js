import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

const read = (file) => readFileSync(file, 'utf-8');
const STATION = read('src/features/station/StationMenu.module.css');
const PEOPLE = read('src/features/station/StationPeople.module.css');
const COLONY = read('src/features/endgame/PostCreditsStation.module.css');
const APP = read('src/App.module.css');
const CONTROLS = read('src/features/navigation/CameraControls.module.css');

/** The text inside the media block with this exact query */
const media = (css, query) => {
  const start = css.indexOf(`@media ${query} {`);
  expect(start, `no @media ${query}`).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('\n}', start));
};
const rule = (css, selector) => {
  const at = css.search(
    new RegExp(`(^|\\n)\\s*${selector.replace(/[.*]/g, '\\$&')} \\{`)
  );
  expect(at, `no rule for ${selector}`).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('}', at));
};

// jsdom has no layout, so these pin the rules that a browser check showed
// were needed
describe('docked screen and its map: nothing covers anything', () => {
  it('Back to station leaves the top row where the HUD and system panel are', () => {
    const block = rule(
      media(APP, '(min-width: 601px) and (max-width: 1000px)'),
      '.back-to-station'
    );
    expect(block).toMatch(/top:\s*auto/);
    expect(block).toMatch(/bottom:/);
    expect(block).toMatch(/transform:\s*none/);
  });

  it('the stacked layout scrolls Undock clear of the corner buttons', () => {
    expect(
      rule(media(STATION, '(max-width: 700px)'), '.station-interface')
    ).toMatch(/padding-bottom:\s*80px/);
  });

  it('the corner buttons go under the expanded HUD bar', () => {
    expect(
      rule(media(CONTROLS, '(max-width: 1050px)'), '.over-station')
    ).toMatch(/z-index:\s*var\(--z-hud-collapsed\)/);
  });

  // 88px: the HUD bar's 48, the controls' 20 from the bottom, and a gap
  it('the settings stop below the HUD bar on a short window', () => {
    expect(rule(CONTROLS, '.settings-panel')).toMatch(
      /max-height:\s*min\(400px, calc\(100vh - 88px\)\)/
    );
  });

  it('a two-line station button grows instead of spilling', () => {
    const button = rule(
      read('src/components/styles/button.module.css'),
      ':where(.station-btn)'.replace(/[()]/g, '\\$&')
    );
    expect(button).toMatch(/min-height:\s*40px/);
    expect(button).not.toMatch(/\n\s*height:/);
    expect(rule(STATION, '.station-nav button')).toMatch(/padding:\s*8px 16px/);
  });

  it('the colony keeps a gap above Return to title', () => {
    expect(rule(COLONY, '.station-actions')).toMatch(/margin-top:\s*20px/);
  });

  it("a long role wraps instead of pushing the badge out of a person's row", () => {
    expect(rule(PEOPLE, '.station-row')).toMatch(
      /grid-template-columns:\s*auto minmax\(0, 1fr\) auto/
    );
    expect(rule(PEOPLE, '.npc-btn .npc-role')).toMatch(
      /overflow-wrap:\s*anywhere/
    );
    expect(rule(media(PEOPLE, '(max-width: 600px)'), '.npc-portrait')).toMatch(
      /width:\s*48px/
    );
  });

  it.each([
    ['the station', STATION],
    ['the colony', COLONY],
  ])('on a phone, the rows stand out from %s behind them', (_name, css) => {
    expect(
      rule(media(css, '(max-width: 600px)'), '.station-interface')
    ).toMatch(/--bg-panel:\s*var\(--bg-page\)/);
  });
});
