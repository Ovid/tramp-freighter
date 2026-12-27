import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog';
import { sanitizeShipName } from '../../src/game/utils/ship-name.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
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
 * Feature: react-migration, Property 58: A ship name with nothing in it is refused
 * Validates: Requirements 48.5
 */
describe('Property: A ship name with nothing in it is refused', () => {
  it('should refuse an empty string', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          '',
          '   ',
          '\t',
          '\n',
          '\r\n',
          '  \t  ',
          '\t\n\r',
          '     \n     ',
          // Invisible, though trim() keeps them
          '\u200B',
          '\u2800',
          '\u3164'
        ),
        (emptyInput) => {
          cleanup();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          let submittedName = null;
          const onSubmit = (name) => {
            submittedName = name;
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('.ship-name-input');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: emptyInput } });

          const confirmButton = container.querySelector('.modal-confirm');
          expect(confirmButton).toBeTruthy();

          fireEvent.click(confirmButton);

          expect(submittedName).toBeNull();
          expect(container.querySelector('[role="alert"]')).toBeTruthy();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should refuse empty input via Enter key', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('', '   ', '\t\n', '  \t  '),
        (emptyInput) => {
          cleanup();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          let submittedName = null;
          const onSubmit = (name) => {
            submittedName = name;
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('.ship-name-input');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: emptyInput } });

          fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

          expect(submittedName).toBeNull();
          expect(container.querySelector('[role="alert"]')).toBeTruthy();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should refuse input that contains only HTML tags', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          '<div></div>',
          '<span></span>',
          '<p></p>',
          '<b></b>',
          '<i></i>',
          '<script></script>',
          '<div><span></span></div>',
          '  <div></div>  '
        ),
        (htmlOnlyInput) => {
          cleanup();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          let submittedName = null;
          const onSubmit = (name) => {
            submittedName = name;
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('.ship-name-input');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: htmlOnlyInput } });

          const confirmButton = container.querySelector('.modal-confirm');
          expect(confirmButton).toBeTruthy();

          fireEvent.click(confirmButton);

          expect(submittedName).toBeNull();
          expect(container.querySelector('[role="alert"]')).toBeTruthy();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should refuse specific edge cases', () => {
    const testCases = [
      { input: '', description: 'empty string' },
      { input: '   ', description: 'spaces only' },
      { input: '\t', description: 'tab only' },
      { input: '\n', description: 'newline only' },
      { input: '\r\n', description: 'carriage return + newline' },
      { input: '  \t\n  ', description: 'mixed whitespace' },
      { input: '<div></div>', description: 'empty HTML tags' },
      { input: '<script></script>', description: 'empty script tags' },
      { input: '  <div></div>  ', description: 'empty HTML with whitespace' },
    ];

    testCases.forEach(({ input }) => {
      cleanup();

      const game = createRealGame();

      const wrapper = createWrapper(game);

      let submittedName = null;
      const onSubmit = (name) => {
        submittedName = name;
      };

      const { container } = render(<ShipNamingDialog onSubmit={onSubmit} />, {
        wrapper,
      });

      const inputElement = container.querySelector('.ship-name-input');
      fireEvent.change(inputElement, { target: { value: input } });

      const confirmButton = container.querySelector('.modal-confirm');
      fireEvent.click(confirmButton);

      expect(submittedName).toBeNull();
      expect(container.querySelector('[role="alert"]')).toBeTruthy();
    });
  });

  it('should submit input that has valid content', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }).filter((s) => {
          const sanitized = sanitizeShipName(s);
          return sanitized !== SHIP_CONFIG.DEFAULT_NAME;
        }),
        (validInput) => {
          cleanup();

          const game = createRealGame();

          const wrapper = createWrapper(game);

          let submittedName = null;
          const onSubmit = (name) => {
            submittedName = name;
          };

          const { container } = render(
            <ShipNamingDialog onSubmit={onSubmit} />,
            {
              wrapper,
            }
          );

          const input = container.querySelector('.ship-name-input');
          expect(input).toBeTruthy();

          fireEvent.change(input, { target: { value: validInput } });

          const confirmButton = container.querySelector('.modal-confirm');
          expect(confirmButton).toBeTruthy();

          fireEvent.click(confirmButton);

          const expectedName = sanitizeShipName(validInput);
          expect(submittedName).toBe(expectedName);

          expect(submittedName).not.toBe(SHIP_CONFIG.DEFAULT_NAME);
        }
      ),
      { numRuns: 100 }
    );
  });
});
