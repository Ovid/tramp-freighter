import { afterEach, describe, expect, it } from 'vitest';
import { BUILT, LIST, picked } from '../../scripts/stations/ids.mjs';

const argv = process.argv;
const withArgs = (...args) => {
  process.argv = ['node', 'check.mjs', ...args];
};

describe('the ids named on a station script’s command line', () => {
  afterEach(() => {
    process.argv = argv;
  });

  it('takes a list of ids, and leaves flags alone', () => {
    withArgs('12', '--fps', '14');
    expect(picked()).toEqual([12, 14]);
  });

  it('skips the words that come before the ids', () => {
    withArgs('final', '12');
    expect(picked(1)).toEqual([12]);
  });

  it.each(['12,14', '14,15', 'twelve', ''])('refuses %j', (bad) => {
    withArgs('12', bad);
    expect(() => picked()).toThrow('is not a station id');
  });

  it('refuses a number that is no station', () => {
    expect(LIST.some((s) => s.id === 99)).toBe(false);
    withArgs('99');
    expect(() => picked()).toThrow('"99" is not a station id');
  });

  // The built models aren't in git, so a fresh clone has none
  it.runIf(BUILT.length)(
    'gives the built list itself when no id is named, so that a caller can tell',
    () => {
      withArgs('--fps');
      expect(picked()).toBe(BUILT);
    }
  );

  it.skipIf(BUILT.length)('says how to build when nothing is built', () => {
    withArgs('--fps');
    expect(() => picked()).toThrow('No station is built yet');
  });
});
