// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { readdirSync } from 'fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { setStations3d } from '../../src/features/station-3d/station-3d-setting.js';
import { useStationPreload } from '../../src/features/station-3d/useStationPreload.js';

const TILES = readdirSync('public/stations')
  .filter((file) => file.startsWith('tile_'))
  .sort();
const asked = () => fetch.mock.calls.map(([url]) => url);
const saveData = (on) =>
  Object.defineProperty(navigator, 'connection', {
    configurable: true,
    value: { saveData: on },
  });

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(''))
  );
});

afterEach(() => {
  setStations3d(false);
  delete navigator.connection;
  vi.unstubAllGlobals();
});

describe('downloading a station before the ship docks', () => {
  it('downloads nothing with the setting off', () => {
    renderHook(() => useStationPreload(0));
    expect(fetch).not.toHaveBeenCalled();
  });

  it('starts on arrival', () => {
    setStations3d(true);
    const { rerender } = renderHook(({ id }) => useStationPreload(id), {
      initialProps: { id: null },
    });
    expect(fetch).not.toHaveBeenCalled();
    rerender({ id: 7 });
    expect(asked()).toEqual([
      '/stations/station_7.bin',
      '/stations/station_7.webp',
      ...TILES.map((file) => `/stations/${file}`),
    ]);
  });

  it('starts when the player turns the setting on', () => {
    renderHook(() => useStationPreload(7));
    act(() => setStations3d(true));
    expect(asked()).toContain('/stations/station_7.bin');
  });

  it('waits for the dock when the browser asks to save data', () => {
    saveData(true);
    setStations3d(true);
    renderHook(() => useStationPreload(7));
    expect(fetch).not.toHaveBeenCalled();
  });

  it('says nothing about a download that fails', async () => {
    fetch.mockRejectedValue(new Error('offline'));
    setStations3d(true);
    renderHook(() => useStationPreload(7));
    await Promise.resolve();
    expect(fetch).toHaveBeenCalled();
  });
});
