// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

const KEY = 'trampFreighterStations3d';

// The store reads localStorage when it loads, so each case loads a fresh copy
async function load(stored = null) {
  localStorage.clear();
  if (stored !== null) localStorage.setItem(KEY, stored);
  vi.resetModules();
  return import('../../src/features/station-3d/station-3d-setting.js');
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('the 3D stations setting', () => {
  it('is off until the player turns it on', async () => {
    expect((await load()).getStations3d()).toBe(false);
  });

  it('is remembered for the next visit', async () => {
    (await load()).setStations3d(true);
    vi.resetModules();
    const again =
      await import('../../src/features/station-3d/station-3d-setting.js');
    expect(again.getStations3d()).toBe(true);
  });

  it.each(['yes', '1', 'null', '{}'])(
    'is off for a damaged %s',
    async (raw) => {
      expect((await load(raw)).getStations3d()).toBe(false);
    }
  );

  it('still changes when storage throws', async () => {
    const setting = await load();
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    setting.setStations3d(true);
    expect(write).toHaveBeenCalled();
    expect(setting.getStations3d()).toBe(true);
  });

  it('tells its listeners, once for each change', async () => {
    const setting = await load();
    const heard = vi.fn();
    const stop = setting.subscribeStations3d(heard);
    setting.setStations3d(true);
    setting.setStations3d(true);
    expect(heard).toHaveBeenCalledOnce();
    stop();
    setting.setStations3d(false);
    expect(heard).toHaveBeenCalledOnce();
  });

  it('follows a change made in another tab', async () => {
    const setting = await load();
    localStorage.setItem(KEY, 'true');
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(setting.getStations3d()).toBe(true);
    localStorage.clear();
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
    expect(setting.getStations3d()).toBe(false);
  });
});
