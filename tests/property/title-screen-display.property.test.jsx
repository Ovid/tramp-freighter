import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 51: Title screen displays on load
 * Validates: Requirements 47.1
 */
describe('Property: Title screen displays on load', () => {
  it('should display title screen with game title and menu options', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        const wrapper = createWrapper(game);

        const onStartGame = vi.fn();

        const { container } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const titleScreen = container.querySelector('.title-screen');
        expect(titleScreen).toBeTruthy();

        const menuTitle = container.querySelector('.menu-title');
        expect(menuTitle).toBeTruthy();
        expect(menuTitle.textContent).toBe('Tramp Freighter Blues');

        const menuSubtitle = container.querySelector('.menu-subtitle');
        expect(menuSubtitle).toBeTruthy();
        expect(menuSubtitle.textContent).toBe(
          'An old ship, a deep debt, and a sky to cross'
        );

        const menuButtons = container.querySelector('.menu-buttons');
        expect(menuButtons).toBeTruthy();

        const buttons = menuButtons.querySelectorAll('.menu-btn');
        expect(buttons.length).toBeGreaterThan(0);

        // The patch number is the commit count, or 0 when built without git
        const menuVersion = container.querySelector('.menu-version');
        expect(menuVersion).toBeTruthy();
        expect(menuVersion.textContent).toMatch(/^v\d+\.\d+\.\d+$/);
      }),
      { numRuns: 100 }
    );
  });

  it('should display title screen before game components', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        const wrapper = createWrapper(game);

        const onStartGame = vi.fn();

        const { container } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const titleScreen = container.querySelector('.title-screen');
        expect(titleScreen).toBeTruthy();

        const starmap = container.querySelector('.starmap-container');
        expect(starmap).toBeFalsy();

        const hud = container.querySelector('#game-hud');
        expect(hud).toBeFalsy();

        const stationMenu = container.querySelector('#station-interface');
        expect(stationMenu).toBeFalsy();

        return titleScreen && !starmap && !hud && !stationMenu;
      }),
      { numRuns: 100 }
    );
  });

  it('should display New Game button on title screen', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        const wrapper = createWrapper(game);

        const onStartGame = vi.fn();

        const { container } = render(
          <TitleScreen onStartGame={onStartGame} />,
          { wrapper }
        );

        const buttons = Array.from(container.querySelectorAll('.menu-btn')).map(
          (btn) => btn.textContent
        );
        expect(buttons).toContain('New Game');

        return buttons.includes('New Game');
      }),
      { numRuns: 100 }
    );
  });
});
