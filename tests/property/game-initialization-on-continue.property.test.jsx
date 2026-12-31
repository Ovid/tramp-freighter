import { describe, it, expect, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { SAVE_KEY } from '@game/save-format.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 54: Game initialization on continue
 * Validates: Requirements 47.4
 */
describe('Property: Game initialization on continue', () => {
  it('should preserve game state when continuing from saved game', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 100000 }),
        fc.integer({ min: 1, max: 365 }),
        fc.integer({ min: 0, max: 100 }),
        (credits, daysElapsed, fuel) => {
          cleanup();

          localStorage.removeItem(SAVE_KEY);

          const game1 = createRealGame();

          const state1 = game1.state;
          state1.player.credits = credits;
          state1.player.daysElapsed = daysElapsed;
          state1.ship.fuel = fuel;

          game1.saveGame();

          expect(game1.hasSavedGame()).toBe(true);

          // A second coordinator stands in for an app reload
          const game2 = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

          expect(game2.hasSavedGame()).toBe(true);

          const wrapper = createWrapper(game2);

          const onStartGame = vi.fn((isNewGame) => {
            if (!isNewGame) {
              game2.loadGame();
            }
          });

          const { container } = render(
            <TitleScreen onStartGame={onStartGame} />,
            { wrapper }
          );

          const buttons = Array.from(container.querySelectorAll('.menu-btn'));
          const continueButton = buttons.find(
            (btn) => btn.textContent === 'Continue Game'
          );

          expect(continueButton).toBeTruthy();

          fireEvent.click(continueButton);

          expect(onStartGame.mock.calls).toEqual([[false]]);

          const loadedState = game2.state;

          expect(loadedState.player.credits).toBe(credits);
          expect(loadedState.player.daysElapsed).toBe(daysElapsed);
          expect(loadedState.ship.fuel).toBe(fuel);

          localStorage.removeItem(SAVE_KEY);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should load saved game with all cargo and ship state preserved', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            good: fc.constantFrom('grain', 'ore', 'tritium'),
            qty: fc.integer({ min: 1, max: 100 }),
            buyPrice: fc.integer({ min: 10, max: 1000 }),
            buySystem: fc.integer({ min: 1, max: 10 }),
            buyDate: fc.integer({ min: 0, max: 100 }),
          }),
          { minLength: 0, maxLength: 5 }
        ),
        fc.record({
          hull: fc.integer({ min: 0, max: 100 }),
          engine: fc.integer({ min: 0, max: 100 }),
          lifeSupport: fc.integer({ min: 0, max: 100 }),
        }),
        (cargo, shipCondition) => {
          cleanup();

          localStorage.removeItem(SAVE_KEY);

          const game1 = createRealGame();

          const state1 = game1.state;
          state1.ship.cargo = cargo;
          state1.ship.hull = shipCondition.hull;
          state1.ship.engine = shipCondition.engine;
          state1.ship.lifeSupport = shipCondition.lifeSupport;

          game1.saveGame();

          expect(game1.hasSavedGame()).toBe(true);

          const game2 = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

          const wrapper = createWrapper(game2);

          const onStartGame = vi.fn((isNewGame) => {
            if (!isNewGame) {
              game2.loadGame();
            }
          });

          const { container } = render(
            <TitleScreen onStartGame={onStartGame} />,
            { wrapper }
          );

          const buttons = Array.from(container.querySelectorAll('.menu-btn'));
          const continueButton = buttons.find(
            (btn) => btn.textContent === 'Continue Game'
          );

          expect(continueButton).toBeTruthy();

          fireEvent.click(continueButton);

          const loadedState = game2.state;

          expect(loadedState).toBeTruthy();

          expect(loadedState.ship.cargo.length).toBe(cargo.length);

          for (let i = 0; i < cargo.length; i++) {
            const loadedItem = loadedState.ship.cargo[i];
            const expectedItem = cargo[i];

            expect(loadedItem.good).toBe(expectedItem.good);
            expect(loadedItem.qty).toBe(expectedItem.qty);
            expect(loadedItem.buyPrice).toBe(expectedItem.buyPrice);
            expect(loadedItem.buySystem).toBe(expectedItem.buySystem);
            expect(loadedItem.buyDate).toBe(expectedItem.buyDate);
          }

          expect(loadedState.ship.hull).toBe(shipCondition.hull);
          expect(loadedState.ship.engine).toBe(shipCondition.engine);
          expect(loadedState.ship.lifeSupport).toBe(shipCondition.lifeSupport);

          localStorage.removeItem(SAVE_KEY);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('shows what it had to repair in a save, then goes on with the next press', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    fc.assert(
      fc.property(
        fc.subarray(['extended_tank', 'medical_bay']),
        fc.boolean(),
        (upgrades, broken) => {
          cleanup();
          warn.mockClear();
          const before = createRealGame();
          before.state.ship.upgrades = upgrades;
          before.saveGame();
          if (broken) {
            const save = JSON.parse(localStorage.getItem(SAVE_KEY));
            save.ship.upgrades.push('no_such_upgrade');
            localStorage.setItem(SAVE_KEY, JSON.stringify(save));
          }

          const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
          const onStartGame = vi.fn();
          const { container } = render(
            <TitleScreen onStartGame={onStartGame} />,
            { wrapper: createWrapper(game) }
          );
          const notice = () => container.querySelector('.menu-load-repair');
          const press = () =>
            fireEvent.click(screen.getByText('Continue Game'));
          expect(notice()).toBeNull();

          press();
          if (broken) {
            expect(notice()).not.toBeNull();
            expect(onStartGame).not.toHaveBeenCalled();
            press();
          }

          expect(warn.mock.calls.flat().join()).toMatch(
            broken ? /no_such_upgrade/ : /^$/
          );
          expect(onStartGame.mock.calls).toEqual([[false]]);
          expect(game.state.ship.upgrades).toEqual(upgrades);
        }
      ),
      { numRuns: 100 }
    );
    warn.mockRestore();
  });
});
