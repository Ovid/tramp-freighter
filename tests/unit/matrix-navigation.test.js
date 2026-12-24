import { describe, expect, it } from 'vitest';

import {
  levelOf,
  navigate,
  TOP,
} from '../../src/features/matrix/matrix-navigation.js';

const go = (...actions) => actions.reduce(navigate, TOP);
const region = { type: 'open', region: 'trade' };
const file = { type: 'open', region: 'trade', file: 'src/a.js' };
const source = { type: 'openSource' };
const up = { type: 'up' };

describe('moving around the code viewer', () => {
  it('goes down one level at a time', () => {
    expect(levelOf(TOP)).toBe('top');
    expect(levelOf(go(region))).toBe('region');
    expect(levelOf(go(region, file))).toBe('file');
    expect(levelOf(go(region, file, source))).toBe('source');
  });

  it('goes up one level at a time, and remembers what it left', () => {
    const atFile = go(region, file, source, up);
    expect(levelOf(atFile)).toBe('file');
    expect(atFile.left).toBe(null);
    const atRegion = navigate(atFile, up);
    expect(atRegion).toEqual({ ...go(region), left: 'src/a.js' });
    expect(navigate(atRegion, up)).toEqual({ ...TOP, left: 'trade' });
  });

  it('stays put when there is nothing above', () => {
    expect(go(up)).toBe(TOP);
  });

  it('jumps to any level above, and remembers what it left there', () => {
    const deep = go(region, file, source);
    expect(navigate(deep, { type: 'goTo', level: 'top' })).toEqual({
      ...TOP,
      left: 'trade',
    });
    expect(navigate(deep, { type: 'goTo', level: 'region' })).toEqual({
      ...go(region),
      left: 'src/a.js',
    });
    expect(navigate(deep, { type: 'goTo', level: 'file' })).toEqual(
      go(region, file)
    );
  });

  it('forgets what it left once it goes down again', () => {
    expect(go(region, file, up, file).left).toBe(null);
  });

  it('moves to the region of a file that is opened from another', () => {
    const next = { type: 'open', region: 'state', file: 'src/b.js' };
    expect(go(region, file, source, next)).toEqual({
      region: 'state',
      file: 'src/b.js',
      source: false,
      left: null,
    });
  });
});
