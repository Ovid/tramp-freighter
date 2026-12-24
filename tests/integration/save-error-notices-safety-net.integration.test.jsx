import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { GameProvider } from '@context/GameContext.jsx';
import { NotificationProvider } from '@context/NotificationContext.jsx';
import App from '@/App.jsx';
import { LOCALES, setLocale, t } from '@i18n/index.js';
import { createRealGame } from '../test-utils.js';

// Each notice is raised the way the game raises it, and checked by what the
// player reads, so the checks hold however the event carries its text.

function renderApp(game) {
  render(
    <GameProvider game={game}>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </GameProvider>
  );
}

function quietConsole() {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
}

function errorNoticeText() {
  return document.querySelector('.notification-error')?.textContent ?? '';
}

// tests/setup.js puts its own class behind localStorage, so a spy on
// Storage.prototype catches nothing
function failEveryWrite() {
  vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {
      throw new DOMException('full', 'QuotaExceededError');
    },
    removeItem: () => {},
    clear: () => {},
  });
}

describe.each(Object.keys(LOCALES))('save and error notices in %s', (lang) => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    setLocale('en');
    localStorage.clear();
  });

  it('another tab taking the save shows the reload notice', () => {
    quietConsole();
    setLocale(lang);
    const game = createRealGame();
    renderApp(game);

    act(() => game.suspendSaves());

    expect(screen.getByRole('dialog').textContent).toContain(
      t('game.save.suspended')
    );
  });

  it('a write that fails shows the save-failed notice', () => {
    quietConsole();
    setLocale(lang);
    const game = createRealGame();
    renderApp(game);
    failEveryWrite();

    act(() => {
      game.saveGame();
    });

    expect(errorNoticeText()).toContain(t('game.save.failed'));
  });

  it('an error no handler caught shows the unexpected-error notice', () => {
    quietConsole();
    setLocale(lang);
    const game = createRealGame();
    renderApp(game);

    act(() => game.reportUnexpectedError(new Error('boom')));

    expect(errorNoticeText()).toContain(t('game.unexpectedError'));
  });
});
