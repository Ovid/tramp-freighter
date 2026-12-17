import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { setLocale } from '@i18n/index.js';

import App from '@/App.jsx';
import { GameProvider } from '@/context/GameContext.jsx';
import { NotificationProvider } from '@/context/NotificationContext.jsx';

import { createRealGame } from '../test-utils.js';

describe('App follows the language', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('sets html lang and retitles the page on a switch', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </GameProvider>
    );
    fireEvent.click(screen.getByText('New Game'));
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Name Your Ship - Tramp Freighter Blues');

    act(() => setLocale('fr'));

    expect(document.documentElement.lang).toBe('fr');
    expect(document.title).toBe('Baptême du vaisseau - Tramp Freighter Blues');
  });
});
