import { afterEach, describe, expect, it, vi } from 'vitest';

import { SOUND_DEFAULTS } from '@/sound/recipes.js';

// The store reads localStorage when it loads, so each case loads a fresh copy
async function load(stored) {
  localStorage.clear();
  if (stored !== null) localStorage.setItem('trampFreighterSound', stored);
  vi.resetModules();
  return import('@/sound/sound-settings.js');
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('sound settings', () => {
  it('starts with everything on except background', async () => {
    const s = await load(null);
    expect(s.getSoundSettings()).toEqual({
      click: true,
      jump: true,
      docking: true,
      alert: true,
      background: false,
      volume: 50,
    });
  });

  it('remembers a change for the next visit', async () => {
    const s = await load(null);
    s.setSoundSetting('jump', false);
    vi.resetModules();
    const again = await import('@/sound/sound-settings.js');
    expect(again.getSoundSettings().jump).toBe(false);
  });

  it('replaces damaged fields and keeps good ones', async () => {
    const s = await load('{"click":"yes","volume":900,"jump":false,"junk":1}');
    expect(s.getSoundSettings()).toEqual({
      click: true,
      jump: false,
      docking: true,
      alert: true,
      background: false,
      volume: 50,
    });
  });

  it.each(['not json', 'null', '[]', '3'])(
    'uses the defaults for %s',
    async (raw) => {
      const s = await load(raw);
      expect(s.getSoundSettings()).toEqual(SOUND_DEFAULTS);
    }
  );

  it('still changes when storage throws', async () => {
    const s = await load(null);
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    s.setSoundSetting('volume', 20);
    expect(s.getSoundSettings().volume).toBe(20);
  });

  it('keeps the same object until a setting changes', async () => {
    const s = await load(null);
    const before = s.getSoundSettings();
    s.setSoundSetting('click', true);
    expect(s.getSoundSettings()).toBe(before);
    s.setSoundSetting('click', false);
    expect(s.getSoundSettings()).not.toBe(before);
  });

  it('tells subscribers until they unsubscribe', async () => {
    const s = await load(null);
    const listener = vi.fn();
    const off = s.subscribeSound(listener);
    s.setSoundSetting('click', false);
    off();
    s.setSoundSetting('click', true);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
