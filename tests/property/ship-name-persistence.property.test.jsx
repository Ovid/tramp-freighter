import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { readShipName } from '../../src/game/utils/ship-name.js';
import { saveGame, loadGame } from '../../src/game/state/save-load.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

beforeEach(() => {
  localStorage.clear();
});

/**
 * Feature: react-migration, Property 60: Ship name persists after submission
 * Validates: Requirements 48.7
 */
describe('Property: Ship name persists after submission', () => {
  it('should update game state with submitted ship name', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: SHIP_CONFIG.MAX_NAME_LENGTH }),
        (shipNameInput) => {
          cleanup();
          localStorage.clear();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          const onSubmit = (name) => {
            // Stands in for App.jsx
            game.updateShipName(name);
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('#ship-name');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: shipNameInput } });

          const confirmButton = container.querySelector('.modal-confirm');
          expect(confirmButton).toBeTruthy();

          fireEvent.click(confirmButton);

          const expectedName = readShipName(shipNameInput).name;
          const actualName = game.getState().ship.name;

          expect(actualName).toBe(expectedName);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should persist ship name to localStorage after submission', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: SHIP_CONFIG.MAX_NAME_LENGTH }),
        (shipNameInput) => {
          cleanup();
          localStorage.clear();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          const onSubmit = (name) => {
            game.updateShipName(name);
            saveGame(game.getState());
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('#ship-name');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: shipNameInput } });

          const confirmButton = container.querySelector('.modal-confirm');
          expect(confirmButton).toBeTruthy();

          fireEvent.click(confirmButton);

          const savedState = loadGame();
          expect(savedState).toBeTruthy();

          const expectedName = readShipName(shipNameInput).name;
          const savedName = savedState.ship.name;

          expect(savedName).toBe(expectedName);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should persist ship name via Enter key submission', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: SHIP_CONFIG.MAX_NAME_LENGTH }),
        (shipNameInput) => {
          cleanup();
          localStorage.clear();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          const onSubmit = (name) => {
            game.updateShipName(name);
            saveGame(game.getState());
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('#ship-name');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: shipNameInput } });

          fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

          const savedState = loadGame();
          expect(savedState).toBeTruthy();

          const expectedName = readShipName(shipNameInput).name;
          const savedName = savedState.ship.name;

          expect(savedName).toBe(expectedName);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should allow loading saved game with persisted ship name', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: SHIP_CONFIG.MAX_NAME_LENGTH }),
        (shipNameInput) => {
          cleanup();
          localStorage.clear();

          const game1 = createRealGame();

          const wrapper1 = createWrapper(game1);

          const onSubmit = (name) => {
            game1.updateShipName(name);
            saveGame(game1.getState());
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper: wrapper1,
            }
          );

          const input = container.querySelector('#ship-name');
          fireEvent.change(input, { target: { value: shipNameInput } });

          const confirmButton = container.querySelector('.modal-confirm');
          fireEvent.click(confirmButton);

          cleanup();

          const game2 = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

          const loadedState = game2.loadGame();
          expect(loadedState).toBeTruthy();

          const expectedName = readShipName(shipNameInput).name;
          const loadedName = loadedState.ship.name;

          expect(loadedName).toBe(expectedName);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle specific edge cases for ship name persistence', () => {
    const testCases = [
      { input: 'Simple Name', description: 'simple name' },
      { input: 'Name With Spaces', description: 'name with spaces' },
      {
        input: '  Trimmed  ',
        expected: 'Trimmed',
        description: 'name with leading/trailing spaces',
      },
      { input: 'Name123', description: 'name with numbers' },
      { input: 'Name-With-Dashes', description: 'name with dashes' },
      { input: 'With_Underscores', description: 'name with underscores' },
      { input: 'Name.With.Dots', description: 'name with dots' },
      { input: 'A', description: 'single character' },
      {
        input: 'A'.repeat(SHIP_CONFIG.MAX_NAME_LENGTH),
        description: 'maximum length name',
      },
    ];

    testCases.forEach(({ input, expected }) => {
      cleanup();
      localStorage.clear();

      const game = createRealGame();

      const wrapper = createWrapper(game);

      const onSubmit = (name) => {
        game.updateShipName(name);
        saveGame(game.getState());
      };

      const { container } = render(<ShipNamingDialog onSubmit={onSubmit} />, {
        wrapper,
      });

      const inputElement = container.querySelector('#ship-name');
      fireEvent.change(inputElement, { target: { value: input } });

      const confirmButton = container.querySelector('.modal-confirm');
      fireEvent.click(confirmButton);

      const savedState = loadGame();
      const expectedName = expected || readShipName(input).name;
      expect(savedState.ship.name).toBe(expectedName);
    });
  });
});
