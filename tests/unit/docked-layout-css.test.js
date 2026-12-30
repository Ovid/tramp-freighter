import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

const read = (file) => readFileSync(file, 'utf-8');
const STATION = read('src/features/station/StationMenu.module.css');
const PEOPLE = read('src/features/station/StationPeople.module.css');
const COLONY = read('src/features/endgame/PostCreditsStation.module.css');
const APP = read('src/App.module.css');
const CRASH = read('src/components/ErrorBoundary.module.css');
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
    ).toMatch(
      /padding-bottom:\s*calc\(80px \+ var\(--tutorial-height, 0px\)\)/
    );
  });

  // A small phone on its side is this wide
  it('the tutorial has the width of the stacked layout', () => {
    expect(
      rule(
        media(
          read('src/features/tutorial/Tutorial.module.css'),
          '(max-width: 700px)'
        ),
        '.at-station'
      )
    ).toMatch(/right:\s*20px/);
  });

  it('the corner buttons go under the expanded HUD bar', () => {
    expect(
      rule(media(CONTROLS, '(max-width: 1050px)'), '.over-station')
    ).toMatch(/z-index:\s*var\(--z-hud-collapsed\)/);
  });

  // Open settings raise the buttons, by a rule that beats the plain
  // .over-station one
  it('and stay under it with the settings menu open', () => {
    expect(
      rule(
        media(CONTROLS, '(max-width: 1050px)'),
        ":global(body:has([data-mobile-hud][aria-expanded='true'])) .over-station".replace(
          /[()[\]]/g,
          '\\$&'
        )
      )
    ).toMatch(/z-index:\s*var\(--z-hud-collapsed\)/);
  });

  // 88px: the HUD bar's 48, the controls' 20 from the bottom, and a gap
  it('the settings stop below the HUD bar on a short window', () => {
    expect(rule(CONTROLS, '.settings-panel')).toMatch(
      /max-height:\s*min\(400px, calc\(100vh - 88px\)\)/
    );
  });

  it('the docked screen fills a window of any width', () => {
    expect(rule(STATION, '.station-interface')).not.toMatch(/max-width/);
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

  // The boxes in front of the sky would otherwise take every drag
  it('a drag on the sky reaches the 3D station', () => {
    const wide = media(STATION, '(min-width: 701px)');
    expect(wide).toMatch(/\.place:has\([^{]*\{\s*pointer-events:\s*none/);
    // Without the pointer it can't scroll, so nothing may be scrolled away
    expect(wide).toMatch(/pointer-events:\s*none;[^}]*overflow:\s*visible/);
    expect(
      rule(read('src/features/station-3d/Station3d.module.css'), '.stage')
    ).toMatch(/pointer-events:\s*auto/);
  });

  it('a 3D station fades in with no painting first, unless motion is reduced', () => {
    const css = read('src/features/station-3d/Station3d.module.css');
    expect(css).toMatch(
      /\[data-station-3d='waiting'\] > img,\s*\.frame\[data-station-3d='showing'\] > img \{\s*opacity:\s*0;\s*visibility:\s*hidden;/
    );
    expect(rule(css, '.stage')).toMatch(/opacity:\s*0;[^}]*transition:/);
    expect(rule(css, '.frame > img')).toMatch(/transition:/);
    expect(media(css, '(prefers-reduced-motion: reduce)')).toMatch(
      /\.frame > img,\s*\.stage \{\s*transition:\s*none/
    );
  });

  it('the colony keeps a gap above Return to title', () => {
    expect(rule(COLONY, '.station-actions')).toMatch(/margin-top:\s*20px/);
  });

  // "Ravitaillement" and "Stationsleiter" need the width at 320px
  it('a long name or role fits its row', () => {
    expect(rule(PEOPLE, '.station-row')).toMatch(
      /grid-template-columns:\s*auto minmax\(0, 1fr\);/
    );
    expect(rule(PEOPLE, '.npc-btn .npc-role')).toMatch(
      /overflow-wrap:\s*anywhere/
    );
    expect(rule(media(PEOPLE, '(max-width: 600px)'), '.row-art')).toMatch(
      /width:\s*48px/
    );
  });

  // Otherwise the map's canvas or the docked screen paints over it, and the
  // player gets neither the message nor its button
  it('a crash message is drawn over the map and the station', () => {
    const fallback = rule(CRASH, '.fallback');
    expect(fallback).toMatch(/position:\s*relative/);
    expect(fallback).toMatch(/z-index:\s*var\(--z-panel\)/);
  });

  // The page itself never scrolls
  it('a crash message taller than the window scrolls to its button', () => {
    const fallback = rule(CRASH, '.fallback');
    expect(fallback).toMatch(/max-height:\s*calc\(100vh - 40px\)/);
    expect(fallback).toMatch(/overflow-y:\s*auto/);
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
