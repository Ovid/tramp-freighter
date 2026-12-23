import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FakeAudioContext, loadWithFakeAudio } from '../fake-audio-context.js';

let withJumpSound;
let sound;
const ctx = () => FakeAudioContext.instances[0];
const firstStart = () => Math.min(...ctx().sources.map((s) => s.startedAt));

beforeEach(async () => {
  localStorage.clear();
  [{ withJumpSound }, sound] = await loadWithFakeAudio(() =>
    Promise.all([import('@/sound/jump-sound.js'), import('@/sound/index.js')])
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('withJumpSound', () => {
  it.each([
    [2, 0],
    [4, 2],
  ])('arriving at %s s starts the sound at %s s', async (arrival, start) => {
    await withJumpSound(arrival, async () => {});
    expect(firstStart()).toBe(start);
  });

  it('stops the sound when the animation fails, and passes the error on', async () => {
    const error = new Error('frame broke');
    await expect(withJumpSound(4, () => Promise.reject(error))).rejects.toBe(
      error
    );
    // Unstopped, the sound would run from 2 s to past 4 s
    expect(ctx().playing(3)).toEqual([]);
  });

  it('lets the arrival thump finish with reduced motion', async () => {
    await withJumpSound(null, async () => {});
    const thump = ctx().sources.find((s) => s.frequency === 130);
    expect(thump.startedAt).toBe(0);
    expect(thump.stoppedAt).toBeGreaterThan(0.8);
  });

  it('returns what the animation returns when Jump is off', async () => {
    sound.setSoundSetting('jump', false);
    await expect(withJumpSound(4, async () => 'arrived')).resolves.toBe(
      'arrived'
    );
    expect(FakeAudioContext.instances).toHaveLength(0);
  });
});
