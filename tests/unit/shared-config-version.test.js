import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';

// A ZIP export, a git-less machine or a "dubious ownership" refusal all make
// git fail; the build must still load its config.
vi.mock('node:child_process', () => ({
  execSync: () => {
    throw new Error('git: command not found');
  },
}));

const { define } = await import('../../shared-config.js');

describe('build version without git', () => {
  it('falls back to a patch of 0 when git cannot count commits', () => {
    const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
    const [major, minor] = version.split('.');
    expect(JSON.parse(define.__APP_VERSION__)).toBe(`${major}.${minor}.0`);
  });
});

describe('app version', () => {
  // A new save-format major changes what old saves hold, and the release
  // that ships it is bumped by hand; this catches the forgotten bump
  it('shares its major with the save format', async () => {
    const { SAVE_FORMAT_VERSION } = await import('@game/save-format.js');
    const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(version.split('.')[0]).toBe(SAVE_FORMAT_VERSION.split('.')[0]);
  });
});
