// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LOCALES } from '../../src/i18n/index.js';

const NOTICE = {
  en: /closed unexpectedly/,
  de: /unerwartet/,
  es: /inesperada/,
  fr: /inattendue/,
  id: /tiba-tiba/,
  ja: /予期せず/,
  'pt-BR': /inesperadamente/,
  ru: /неожиданно/,
  'zh-Hans': /意外/,
};

// The marker is read once a launch, so each case is a launch of its own
async function launch({ on = true, marker = true, locale = 'en' } = {}) {
  vi.resetModules();
  localStorage.clear();
  localStorage.setItem('trampFreighterStations3d', String(on));
  if (marker) localStorage.setItem('trampFreighterStations3dDrawing', 'true');
  const i18n = await import('../../src/i18n/index.js');
  await i18n.setLocale(locale);
  const [{ default: App }, game, notifications, coordinator, stars, lanes] =
    await Promise.all([
      import('../../src/App.jsx'),
      import('../../src/context/GameContext.jsx'),
      import('../../src/context/NotificationContext.jsx'),
      import('../../src/game/state/game-coordinator.js'),
      import('../../src/game/data/star-data.js'),
      import('../../src/game/data/wormhole-data.js'),
    ]);
  const setting =
    await import('../../src/features/station-3d/station-3d-setting.js');
  await act(async () => {
    render(
      <StrictMode>
        <game.GameProvider
          game={
            new coordinator.GameCoordinator(
              stars.STAR_DATA,
              lanes.WORMHOLE_DATA
            )
          }
        >
          <notifications.NotificationProvider>
            <App />
          </notifications.NotificationProvider>
        </game.GameProvider>
      </StrictMode>
    );
  });
  // Without Web Locks, as here, the answer takes a moment
  const { crashedLastTime } =
    await import('../../src/features/station-3d/crash-marker.js');
  await act(async () => {
    await crashedLastTime();
  });
  return { setting, i18n };
}

afterEach(() => {
  vi.resetModules();
});

describe('after a crash while a 3D station was drawn', () => {
  it.each(Object.keys(LOCALES))(
    'turns the setting off and says why, in %s',
    async (locale) => {
      const { setting } = await launch({ locale });
      expect(setting.getStations3d()).toBe(false);
      expect(screen.getAllByText(NOTICE[locale])).toHaveLength(1);
    }
  );

  it('says it once, though the language changes and 3D is back on', async () => {
    const { setting, i18n } = await launch();
    act(() => setting.setStations3d(true));
    await act(async () => {
      await i18n.setLocale('de');
    });
    expect(setting.getStations3d()).toBe(true);
    expect(screen.queryByText(NOTICE.de)).toBeNull();
  });

  it.each([
    ['nothing crashed', { marker: false }],
    ['the setting was already off', { on: false }],
  ])('says nothing when %s', async (_, options) => {
    await launch(options);
    expect(screen.queryByText(NOTICE.en)).toBeNull();
  });
});
